import { exportDocumentationBundle, type DocumentationBundle } from '@dso/documentation-engine'
import type { IAsyncJobQueue, JobRecord } from '../queues/job-queue'

export interface ExportTaskPayload {
  projectId: string
  specification: any
  extraFiles?: Record<string, string>
}

export class ExportHandler {
  async handle(job: JobRecord<ExportTaskPayload>, queue: IAsyncJobQueue): Promise<{
    fileCount: number
    byteLength: number
    files: string[]
  }> {
    const { specification, extraFiles } = job.data

    await queue.updateProgress(job.id, {
      stage: 'COMPILING_DOCS',
      percentage: 30,
      message: 'Compiling living style guide and component documentation',
    })

    const bundle: DocumentationBundle = await exportDocumentationBundle(specification, extraFiles)

    await queue.updateProgress(job.id, {
      stage: 'PACKAGING',
      percentage: 80,
      message: 'Compressing in-memory ZIP bundle with level 6 DEFLATE',
    })

    const result = {
      fileCount: Object.keys(bundle.files).length,
      byteLength: bundle.zipBuffer.byteLength,
      files: Object.keys(bundle.files),
    }

    await queue.completeJob(job.id, result)
    return result
  }
}

