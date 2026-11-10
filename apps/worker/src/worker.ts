import { prisma, JobStatus } from '@ds-os/database'
import {
  calculateBackoffDelay,
  evaluateJobStaleness,
  isTransientError,
  DEFAULT_RETRY_POLICY,
} from '@ds-os/shared'
import {
  type IAsyncJobQueue,
  type JobRecord,
  MemoryAsyncJobQueue,
  PostgresAsyncJobQueue,
} from './queues/job-queue'
import { GenerationHandler } from './handlers/generation-handler'
import { FigmaPublishingHandler } from './handlers/figma-handler'
import { ValidationHandler } from './handlers/validation-handler'
import { ExportHandler } from './handlers/export-handler'
import { processGenerationJob, type GenerationJobPayload } from './processors/generation-processor'

const pollIntervalMs = parseInt(process.env.WORKER_POLL_INTERVAL_MS || '1500', 10)
const staleTimeoutMs = parseInt(process.env.WORKER_STALE_TIMEOUT_MS || '300000', 10)
const STALE_SWEEP_INTERVAL_MS = 60 * 1000

let isRunning = true
let consecutiveErrors = 0
let lastStaleSweep = 0

// Initialize Queues & Handlers
export const memoryJobQueue = new MemoryAsyncJobQueue()
export const postgresJobQueue = new PostgresAsyncJobQueue(staleTimeoutMs)

export const generationHandler = new GenerationHandler()
export const figmaHandler = new FigmaPublishingHandler()
export const validationHandler = new ValidationHandler()
export const exportHandler = new ExportHandler()

console.log('[Worker] Initializing Background Worker Architecture (Zero Redis)...')
console.log(`[Worker] Handlers registered: generation.task, figma-publishing.task, validation.task, export.task`)

/**
 * Sweeps and recovers zombie/stale jobs that were left running after an ungraceful crash.
 */
export async function recoverStaleJobs(): Promise<number> {
  try {
    const cutoff = new Date(Date.now() - staleTimeoutMs)
    const staleCandidates = await prisma.generationJob.findMany({
      where: {
        status: JobStatus.RUNNING,
        startedAt: { lt: cutoff },
      },
    })

    if (staleCandidates.length === 0) return 0

    let recovered = 0
    for (const job of staleCandidates) {
      const action = evaluateJobStaleness(
        {
          id: job.id,
          projectId: job.projectId,
          status: job.status,
          attempts: 1,
          startedAt: job.startedAt || new Date(),
        },
        staleTimeoutMs,
        DEFAULT_RETRY_POLICY.maxRetries
      )

      if (action) {
        if (action.action === 'RESET_TO_PENDING') {
          await prisma.generationJob.update({
            where: { id: job.id },
            data: {
              status: JobStatus.PENDING,
              error: action.reason,
            },
          })
          console.warn(`[Worker] Stale job ${job.id} recovered and reset to PENDING.`)
          recovered++
        } else {
          await prisma.generationJob.update({
            where: { id: job.id },
            data: {
              status: JobStatus.FAILED,
              error: action.reason,
              completedAt: new Date(),
            },
          })
          console.error(`[Worker] Stale job ${job.id} marked as FAILED (exceeded retry threshold).`)
          recovered++
        }
      }
    }

    return recovered
  } catch (err: any) {
    if (!isTransientError(err)) {
      console.warn('[Worker] Stale job sweep warning:', err.message)
    }
    return 0
  }
}

/**
 * Dispatches a claimed job to its appropriate specialized handler.
 */
export async function dispatchJob(job: JobRecord, queue: IAsyncJobQueue): Promise<any> {
  switch (job.type) {
    case 'generation.task':
      return generationHandler.handle(job, queue)
    case 'figma-publishing.task':
      return figmaHandler.handle(job, queue)
    case 'validation.task':
      return validationHandler.handle(job, queue)
    case 'export.task':
      return exportHandler.handle(job, queue)
    case 'full_system':
    case 'components':
    case 'motion':
      // Legacy processor backward compatibility
      return processGenerationJob({
        jobId: job.id,
        projectId: job.projectId,
        jobType: job.type as any,
        input: job.data,
      })
    default:
      console.warn(`[Worker] Unknown task type '${job.type}', fallback to legacy processor`)
      return processGenerationJob({
        jobId: job.id,
        projectId: job.projectId,
        jobType: job.type as any,
        input: job.data,
      })
  }
}

/**
 * Claim the oldest pending job atomically from PostgreSQL or In-Memory queue
 */
async function claimNextJob(): Promise<JobRecord | null> {
  // If explicitly configured for in-memory queue, skip PostgreSQL entirely
  if (process.env.WORKER_QUEUE_DRIVER === 'memory') {
    return memoryJobQueue.claimNext()
  }

  // Check in-memory queue first (for local jobs or offline execution)
  const memJob = await memoryJobQueue.claimNext()
  if (memJob) return memJob

  return postgresJobQueue.claimNext()
}

/**
 * Main worker loop
 */
async function runWorker() {
  const driver = process.env.WORKER_QUEUE_DRIVER || 'auto'
  console.log(`[Worker] Worker loop started (queue driver: ${driver}). Performing initial stale job sweep...`)
  await recoverStaleJobs()
  lastStaleSweep = Date.now()

  while (isRunning) {
    try {
      if (Date.now() - lastStaleSweep > STALE_SWEEP_INTERVAL_MS) {
        lastStaleSweep = Date.now()
        await recoverStaleJobs()
      }

      const job = await claimNextJob()

      if (job) {
        consecutiveErrors = 0
        console.log(`[Worker] Claimed job ${job.id} (${job.type}) for project ${job.projectId}`)
        try {
          const queue = job.id.startsWith('mem_') ? memoryJobQueue : postgresJobQueue
          await dispatchJob(job, queue)
          console.log(`[Worker] Successfully completed job ${job.id}`)
        } catch (jobErr: any) {
          console.error(`[Worker] Failed processing job ${job.id}:`, jobErr.message)
        }
        continue
      }

      consecutiveErrors = 0
    } catch (err: any) {
      consecutiveErrors++
      const backoffDelay = calculateBackoffDelay(consecutiveErrors)
      const cleanMsg = (err.message || '').split('\n')[0]
      if (consecutiveErrors === 1 || consecutiveErrors % 10 === 0) {
        console.warn(
          `[Worker] Database unavailable (${cleanMsg}). Backing off for ${Math.round(backoffDelay / 1000)}s (attempt ${consecutiveErrors})...`
        )
      }
      await new Promise((resolve) => setTimeout(resolve, backoffDelay))
      continue
    }

    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs))
  }

  console.log('[Worker] Worker loop stopped gracefully.')
}

process.on('SIGINT', () => {
  console.log('\n[Worker] Caught SIGINT. Shutting down worker...')
  isRunning = false
})

process.on('SIGTERM', () => {
  console.log('\n[Worker] Caught SIGTERM. Shutting down worker...')
  isRunning = false
})

const isMain =
  (process.argv[1]?.endsWith('worker.ts') ||
    process.argv[1]?.endsWith('worker.js') ||
    process.argv[1]?.endsWith('worker.mjs')) &&
  !process.argv[1]?.includes('.test.') &&
  !process.env.NODE_TEST_CONTEXT

if (isMain) {
  runWorker().catch((err) => {
    console.error('[Worker] Fatal error in worker loop:', err)
    process.exit(1)
  })
}

export { runWorker, claimNextJob }
