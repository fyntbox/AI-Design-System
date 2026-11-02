import { prisma, JobStatus } from '@ds-os/database'
import {
  calculateBackoffDelay,
  evaluateJobStaleness,
  isTransientError,
  DEFAULT_RETRY_POLICY,
} from '@ds-os/shared'
import { processGenerationJob, type GenerationJobPayload } from './processors/generation-processor'

const pollIntervalMs = parseInt(process.env.WORKER_POLL_INTERVAL_MS || '1500', 10)
const staleTimeoutMs = parseInt(process.env.WORKER_STALE_TIMEOUT_MS || '300000', 10) // 5 minutes
let isRunning = true
let consecutiveErrors = 0
let lastStaleSweep = 0
const STALE_SWEEP_INTERVAL_MS = 60 * 1000 // 1 minute

console.log('[Worker] Initializing PostgreSQL job queue worker (Zero Redis)...')
console.log(`[Worker] Polling database every ${pollIntervalMs}ms for pending generation jobs...`)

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
          attempts: 1, // Default baseline if column untracked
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
 * Claim the oldest pending job atomically from PostgreSQL
 */
async function claimNextJob(): Promise<GenerationJobPayload | null> {
  try {
    const pending = await prisma.generationJob.findFirst({
      where: { status: JobStatus.PENDING },
      orderBy: { createdAt: 'asc' },
    })

    if (!pending) return null

    // Atomically claim the job using updateMany with status condition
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

    if (claim.count === 0) {
      // Another worker claimed this job concurrently
      return null
    }

    return {
      jobId: pending.id,
      projectId: pending.projectId,
      jobType: pending.jobType as any,
      input: pending.input as any,
    }
  } catch (err: any) {
    // Graceful error log if DB connection is intermittent
    if (isTransientError(err)) {
      console.warn('[Worker] Database currently unreachable. Waiting for connection...')
    } else {
      console.error('[Worker] Error polling for pending jobs:', err.message)
    }
    return null
  }
}

/**
 * Main worker loop
 */
async function runWorker() {
  console.log('[Worker] Worker loop started. Performing initial stale job sweep...')
  await recoverStaleJobs()
  lastStaleSweep = Date.now()

  while (isRunning) {
    try {
      // Periodically sweep for stale jobs
      if (Date.now() - lastStaleSweep > STALE_SWEEP_INTERVAL_MS) {
        lastStaleSweep = Date.now()
        await recoverStaleJobs()
      }

      const job = await claimNextJob()

      if (job) {
        consecutiveErrors = 0
        console.log(`[Worker] Claimed job ${job.jobId} (${job.jobType}) for project ${job.projectId}`)
        try {
          await processGenerationJob(job)
          console.log(`[Worker] Successfully completed job ${job.jobId}`)
        } catch (jobErr: any) {
          console.error(`[Worker] Failed processing job ${job.jobId}:`, jobErr.message)
        }
        // Immediately check if there is another job before sleeping
        continue
      }

      consecutiveErrors = 0
    } catch (err: any) {
      consecutiveErrors++
      const backoffDelay = calculateBackoffDelay(consecutiveErrors)
      console.error(
        `[Worker] Loop cycle error (consecutive: ${consecutiveErrors}). Backing off for ${backoffDelay}ms:`,
        err.message
      )
      await new Promise((resolve) => setTimeout(resolve, backoffDelay))
      continue
    }

    // Idle sleep
    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs))
  }

  console.log('[Worker] Worker loop stopped gracefully.')
}

// Graceful shutdown handlers
process.on('SIGINT', () => {
  console.log('\n[Worker] Caught SIGINT. Shutting down worker...')
  isRunning = false
})

process.on('SIGTERM', () => {
  console.log('\n[Worker] Caught SIGTERM. Shutting down worker...')
  isRunning = false
})

// Start if executed directly
if (process.argv[1]?.includes('worker')) {
  runWorker().catch((err) => {
    console.error('[Worker] Fatal error in worker loop:', err)
    process.exit(1)
  })
}

export { runWorker, claimNextJob }
