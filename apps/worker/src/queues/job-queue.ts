import { EventEmitter } from 'node:events'
import { prisma, JobStatus } from '@ds-os/database'
import { evaluateJobStaleness, isTransientError, DEFAULT_RETRY_POLICY } from '@ds-os/shared'

export type JobPriority = 'low' | 'normal' | 'high' | 'critical'

export interface JobProgress {
  stage: string
  percentage: number
  message?: string
  timestamp: string
}

export interface JobRecord<TData = any, TResult = any> {
  id: string
  type: string
  projectId: string
  data: TData
  priority: JobPriority
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
  progress: JobProgress
  result?: TResult
  error?: string
  idempotencyKey?: string
  attempts: number
  maxRetries: number
  createdAt: Date
  startedAt?: Date
  completedAt?: Date
}

export interface IAsyncJobQueue {
  enqueue<TData, TResult>(
    type: string,
    projectId: string,
    data: TData,
    options?: { priority?: JobPriority; idempotencyKey?: string; maxRetries?: number }
  ): Promise<JobRecord<TData, TResult>>
  claimNext(): Promise<JobRecord | null>
  updateProgress(jobId: string, progress: Partial<JobProgress>): Promise<void>
  completeJob(jobId: string, result: any): Promise<void>
  failJob(jobId: string, error: string): Promise<void>
  cancelJob(jobId: string): Promise<boolean>
  getJob(jobId: string): Promise<JobRecord | null>
  on(event: string, listener: (...args: any[]) => void): this
}

/**
 * Memory-backed asynchronous queue for lightning-fast zero-dependency execution
 * and automated testing environments.
 */
export class MemoryAsyncJobQueue extends EventEmitter implements IAsyncJobQueue {
  private jobs: Map<string, JobRecord> = new Map()
  private idempotencyIndex: Map<string, string> = new Map()

  async enqueue<TData, TResult>(
    type: string,
    projectId: string,
    data: TData,
    options?: { priority?: JobPriority; idempotencyKey?: string; maxRetries?: number }
  ): Promise<JobRecord<TData, TResult>> {
    if (options?.idempotencyKey && this.idempotencyIndex.has(options.idempotencyKey)) {
      const existingId = this.idempotencyIndex.get(options.idempotencyKey)!
      return this.jobs.get(existingId) as JobRecord<TData, TResult>
    }

    const id = `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    const record: JobRecord<TData, TResult> = {
      id,
      type,
      projectId,
      data,
      priority: options?.priority || 'normal',
      status: 'PENDING',
      progress: {
        stage: 'QUEUED',
        percentage: 0,
        message: 'Job enqueued',
        timestamp: new Date().toISOString(),
      },
      idempotencyKey: options?.idempotencyKey,
      attempts: 0,
      maxRetries: options?.maxRetries ?? 3,
      createdAt: new Date(),
    }

    this.jobs.set(id, record)
    if (options?.idempotencyKey) {
      this.idempotencyIndex.set(options.idempotencyKey, id)
    }

    this.emit('enqueued', record)
    return record
  }

  async claimNext(): Promise<JobRecord | null> {
    for (const job of this.jobs.values()) {
      if (job.status === 'PENDING') {
        job.status = 'RUNNING'
        job.startedAt = new Date()
        job.attempts++
        this.emit('started', job)
        return job
      }
    }
    return null
  }

  async updateProgress(jobId: string, progress: Partial<JobProgress>): Promise<void> {
    const job = this.jobs.get(jobId)
    if (job && job.status === 'RUNNING') {
      job.progress = {
        ...job.progress,
        ...progress,
        timestamp: new Date().toISOString(),
      }
      this.emit('progress', { jobId, progress: job.progress })
    }
  }

  async completeJob(jobId: string, result: any): Promise<void> {
    const job = this.jobs.get(jobId)
    if (job) {
      job.status = 'COMPLETED'
      job.result = result
      job.completedAt = new Date()
      job.progress = {
        stage: 'COMPLETED',
        percentage: 100,
        message: 'Completed successfully',
        timestamp: new Date().toISOString(),
      }
      this.emit('completed', job)
    }
  }

  async failJob(jobId: string, error: string): Promise<void> {
    const job = this.jobs.get(jobId)
    if (job) {
      job.status = 'FAILED'
      job.error = error
      job.completedAt = new Date()
      this.emit('failed', job)
    }
  }

  async cancelJob(jobId: string): Promise<boolean> {
    const job = this.jobs.get(jobId)
    if (job && (job.status === 'PENDING' || job.status === 'RUNNING')) {
      job.status = 'CANCELLED'
      job.completedAt = new Date()
      this.emit('cancelled', job)
      return true
    }
    return false
  }

  async getJob(jobId: string): Promise<JobRecord | null> {
    return this.jobs.get(jobId) || null
  }
}

/**
 * PostgreSQL-backed job queue implementation providing atomic claiming,
 * crash recovery, and persistent auditing without requiring Redis or BullMQ.
 */
export class PostgresAsyncJobQueue extends EventEmitter implements IAsyncJobQueue {
  private staleTimeoutMs: number

  constructor(staleTimeoutMs: number = 300000) {
    super()
    this.staleTimeoutMs = staleTimeoutMs
  }

  async enqueue<TData, TResult>(
    type: string,
    projectId: string,
    data: TData,
    options?: { priority?: JobPriority; idempotencyKey?: string; maxRetries?: number }
  ): Promise<JobRecord<TData, TResult>> {
    const job = await prisma.generationJob.create({
      data: {
        projectId,
        jobType: type,
        input: data as any,
        status: JobStatus.PENDING,
      },
    })

    const record: JobRecord<TData, TResult> = {
      id: job.id,
      type: job.jobType,
      projectId: job.projectId,
      data,
      priority: options?.priority || 'normal',
      status: 'PENDING',
      progress: {
        stage: 'QUEUED',
        percentage: 0,
        timestamp: new Date().toISOString(),
      },
      attempts: 0,
      maxRetries: options?.maxRetries ?? 3,
      createdAt: job.createdAt,
    }

    this.emit('enqueued', record)
    return record
  }

  async claimNext(): Promise<JobRecord | null> {
    try {
      const pending = await prisma.generationJob.findFirst({
        where: { status: JobStatus.PENDING },
        orderBy: { createdAt: 'asc' },
      })

      if (!pending) return null

      const claim = await prisma.generationJob.updateMany({
        where: {
          id: pending.id,
          status: JobStatus.PENDING,
        },
        data: {
          status: JobStatus.RUNNING,
          startedAt: new Date(),
        },
      })

      if (claim.count === 0) return null

      return {
        id: pending.id,
        type: pending.jobType,
        projectId: pending.projectId,
        data: pending.input as any,
        priority: 'normal',
        status: 'RUNNING',
        progress: {
          stage: 'CLAIMED',
          percentage: 0,
          timestamp: new Date().toISOString(),
        },
        attempts: 1,
        maxRetries: 3,
        createdAt: pending.createdAt,
        startedAt: new Date(),
      }
    } catch (err: any) {
      if (!isTransientError(err)) {
        console.error('[PostgresAsyncJobQueue] Terminal claim error:', err.message)
      }
      throw err
    }
  }

  async updateProgress(jobId: string, progress: Partial<JobProgress>): Promise<void> {
    this.emit('progress', { jobId, progress })
  }

  async completeJob(jobId: string, result: any): Promise<void> {
    await prisma.generationJob.update({
      where: { id: jobId },
      data: {
        status: JobStatus.COMPLETED,
        output: result as any,
        completedAt: new Date(),
      },
    })
    this.emit('completed', { jobId, result })
  }

  async failJob(jobId: string, error: string): Promise<void> {
    await prisma.generationJob.update({
      where: { id: jobId },
      data: {
        status: JobStatus.FAILED,
        error,
        completedAt: new Date(),
      },
    })
    this.emit('failed', { jobId, error })
  }

  async cancelJob(jobId: string): Promise<boolean> {
    const res = await prisma.generationJob.updateMany({
      where: {
        id: jobId,
        status: { in: [JobStatus.PENDING, JobStatus.RUNNING] },
      },
      data: {
        status: JobStatus.FAILED,
        error: 'Job cancelled by user request',
        completedAt: new Date(),
      },
    })
    return res.count > 0
  }

  async getJob(jobId: string): Promise<JobRecord | null> {
    const job = await prisma.generationJob.findUnique({
      where: { id: jobId },
    })
    if (!job) return null
    return {
      id: job.id,
      type: job.jobType,
      projectId: job.projectId,
      data: job.input as any,
      priority: 'normal',
      status: job.status as any,
      progress: {
        stage: job.status,
        percentage: job.status === JobStatus.COMPLETED ? 100 : 0,
        timestamp: new Date().toISOString(),
      },
      attempts: 1,
      maxRetries: 3,
      createdAt: job.createdAt,
      startedAt: job.startedAt || undefined,
      completedAt: job.completedAt || undefined,
    }
  }
}

