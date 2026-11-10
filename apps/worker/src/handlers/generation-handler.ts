import { GenerationPipeline } from '@dso/generation-engine'
import type { IAsyncJobQueue, JobRecord } from '../queues/job-queue'

export interface GenerationTaskPayload {
  projectId: string
  prompt: string
  brandAnchors?: {
    primaryHex?: string
    secondaryHex?: string
    fontFamily?: string
  }
  autoApprove?: boolean
}

export class GenerationHandler {
  private pipeline: GenerationPipeline

  constructor(pipeline?: GenerationPipeline) {
    this.pipeline = pipeline ?? new GenerationPipeline()
  }

  async handle(job: JobRecord<GenerationTaskPayload>, queue: IAsyncJobQueue): Promise<any> {
    const { projectId, prompt, brandAnchors, autoApprove } = job.data

    await queue.updateProgress(job.id, {
      stage: 'SANITIZATION',
      percentage: 15,
      message: 'Sanitizing input and evaluating prompt security firewall',
    })

    await queue.updateProgress(job.id, {
      stage: 'ASSEMBLY',
      percentage: 45,
      message: 'Generating harmonic 11-step scales, typography and canonical components',
    })

    const result = await this.pipeline.execute({
      projectId,
      prompt,
      brandAnchors,
      autoApprove: autoApprove ?? false,
    })

    await queue.updateProgress(job.id, {
      stage: 'QUALITY_GATES',
      percentage: 85,
      message: `Quality Gate evaluation scored ${result.qualityScore}%`,
    })

    await queue.completeJob(job.id, result)
    return result
  }
}

