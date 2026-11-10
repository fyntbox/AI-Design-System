import {
  publishDesignSystemToFigma,
  type FigmaPublishOptions,
  type FigmaPublishResult,
} from '@dso/figma-integration'
import type { IAsyncJobQueue, JobRecord } from '../queues/job-queue'

export interface FigmaPublishingTaskPayload {
  projectId: string
  fileKey: string
  accessToken: string
  specification: any
  options?: FigmaPublishOptions
}

export class FigmaPublishingHandler {
  async handle(job: JobRecord<FigmaPublishingTaskPayload>, queue: IAsyncJobQueue): Promise<FigmaPublishResult> {
    const { fileKey, accessToken, specification, options } = job.data

    await queue.updateProgress(job.id, {
      stage: 'VALIDATING',
      percentage: 20,
      message: 'Validating Figma file access and schema prerequisites',
    })

    await queue.updateProgress(job.id, {
      stage: 'VARIABLE_COLLECTIONS',
      percentage: 50,
      message: 'Creating and synchronizing Figma variable collections (Light/Dark)',
    })

    const result = await publishDesignSystemToFigma(fileKey, accessToken, specification, options)

    await queue.updateProgress(job.id, {
      stage: 'PAGE_LAYOUTS',
      percentage: 85,
      message: `Published ${result.pagesCreated} canvas pages and ${result.variablesCreated} variables`,
    })

    await queue.completeJob(job.id, result)
    return result
  }
}

