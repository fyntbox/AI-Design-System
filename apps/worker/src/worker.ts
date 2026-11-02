import { prisma, JobStatus } from '@ds-os/database'
import { processGenerationJob, type GenerationJobPayload } from './processors/generation-processor'

const pollIntervalMs = parseInt(process.env.WORKER_POLL_INTERVAL_MS || '1500', 10)
let isRunning = true

console.log('[Worker] Initializing PostgreSQL job queue worker (Zero Redis)...')
console.log(`[Worker] Polling database every ${pollIntervalMs}ms for pending generation jobs...`)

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
    if (err.code === 'P1001' || err.message?.includes('connect')) {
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
  console.log('[Worker] Worker loop started. Ready to process generation jobs.')

  while (isRunning) {
    try {
      const job = await claimNextJob()

      if (job) {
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
    } catch (err: any) {
      console.error('[Worker] Loop cycle error:', err.message)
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
