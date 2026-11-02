import { Worker, type Job } from 'bullmq'
import { processGenerationJob, type GenerationJobPayload } from './processors/generation-processor'

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379'
const queueName = 'generation-jobs'

console.log(`[Worker] Connecting to Redis at ${redisUrl}...`)

export const generationWorker = new Worker(
  queueName,
  async (job: Job<GenerationJobPayload>) => {
    console.log(`[Worker] Processing job ${job.id} (${job.data.jobType})...`)
    await processGenerationJob(job.data)
    console.log(`[Worker] Job ${job.id} completed successfully.`)
  },
  {
    connection: {
      url: redisUrl,
    },
    concurrency: 2,
  }
)

generationWorker.on('completed', (job) => {
  console.log(`[Worker] Job ${job.id} marked completed.`)
})

generationWorker.on('failed', (job, err) => {
  console.error(`[Worker] Job ${job?.id} failed:`, err.message)
})

console.log(`[Worker] Listening on queue "${queueName}"...`)
