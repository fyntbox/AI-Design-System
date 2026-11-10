import { QualityGateEngine, type QualityGateReport } from '@dso/ai-guardrails'
import type { IAsyncJobQueue, JobRecord } from '../queues/job-queue'

export interface ValidationTaskPayload {
  projectId: string
  specification: any
  blueprint?: any
}

export class ValidationHandler {
  private engine: QualityGateEngine

  constructor(engine?: QualityGateEngine) {
    this.engine = engine ?? new QualityGateEngine()
  }

  async handle(job: JobRecord<ValidationTaskPayload>, queue: IAsyncJobQueue): Promise<QualityGateReport> {
    const { specification, blueprint } = job.data

    await queue.updateProgress(job.id, {
      stage: 'AUDITING',
      percentage: 30,
      message: 'Running 4-layer independent review (Design, Accessibility, Technical, Requirements)',
    })

    const report = this.engine.auditDesignSystem(specification, undefined, blueprint)

    await queue.updateProgress(job.id, {
      stage: 'REPORT_SYNTHESIS',
      percentage: 90,
      message: `Audit completed with overall score: ${report.overallScore}%`,
    })

    await queue.completeJob(job.id, report)
    return report
  }
}

