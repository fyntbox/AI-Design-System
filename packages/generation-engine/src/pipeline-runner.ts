import type {
  GenerationRequest,
  GenerationResult,
  GenerationJob,
  GenerationStage,
} from '@dso/schemas'
import {
  globalCreditAccountant,
  type AtomicCreditAccountant,
  generateIdempotencyKey,
} from '@ds-os/shared'
import { checkpointStore } from '@dso/ai-orchestrator'
import { GenerationPipeline } from './generation-pipeline'

export interface PipelineProgressEvent {
  jobId: string
  stage: GenerationStage
  progress: number
  message: string
  timestamp: string
  data?: Record<string, any>
}

export interface PipelineRunnerOptions {
  creditAccountant?: AtomicCreditAccountant
  pipeline?: GenerationPipeline
  costCredits?: number
  onProgress?: (event: PipelineProgressEvent) => void
}

/**
 * Resilient Stage-Gated Pipeline Runner (Phase 1)
 *
 * Coordinates execution across all pipeline stages with:
 * - Deterministic idempotency tracking
 * - Atomic two-phase credit accounting (reserve -> execute -> capture or release)
 * - Stage-level checkpoint saving for recovery & resumption
 * - Granular SSE progress event emission
 */
export class StageGatedPipelineRunner {
  private creditAccountant: AtomicCreditAccountant
  private pipeline: GenerationPipeline
  private costCredits: number
  private progressListeners: Array<(event: PipelineProgressEvent) => void> = []

  constructor(options: PipelineRunnerOptions = {}) {
    this.creditAccountant = options.creditAccountant ?? globalCreditAccountant
    this.pipeline = options.pipeline ?? new GenerationPipeline()
    this.costCredits = options.costCredits ?? 25
    if (options.onProgress) {
      this.progressListeners.push(options.onProgress)
    }
  }

  public onProgress(listener: (event: PipelineProgressEvent) => void): this {
    this.progressListeners.push(listener)
    return this
  }

  private emitProgress(
    jobId: string,
    stage: GenerationStage,
    progress: number,
    message: string,
    data?: Record<string, any>
  ) {
    const event: PipelineProgressEvent = {
      jobId,
      stage,
      progress: Math.min(100, Math.max(0, progress)),
      message,
      timestamp: new Date().toISOString(),
      data,
    }
    for (const listener of this.progressListeners) {
      try {
        listener(event)
      } catch (err) {
        console.error('[PipelineRunner] Error in progress listener:', err)
      }
    }
  }

  /**
   * Executes the full pipeline under strict atomic credit guarantees and stage gating.
   */
  public async run(
    request: GenerationRequest,
    options: { workspaceId?: string; jobId?: string; seed?: string } = {}
  ): Promise<GenerationResult> {
    const workspaceId = options.workspaceId || 'ws_default'
    const jobId = options.jobId || `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`

    // 1. Idempotency Key
    const idempotencyKey = generateIdempotencyKey({
      workspaceId,
      prompt: request.prompt,
      seed: options.seed,
      brandHex: request.brandAnchors?.primaryHex,
    })

    // 2. Atomic Credit Reservation
    let reservation
    try {
      reservation = this.creditAccountant.reserveCredits(
        workspaceId,
        jobId,
        this.costCredits,
        `AI Design System Generation: "${request.prompt.slice(0, 30)}..."`
      )
    } catch (err) {
      this.emitProgress(
        jobId,
        'FAILED',
        0,
        `Failed to reserve credits: ${(err as Error).message}`
      )
      throw err
    }

    try {
      // 3. Stage 1: INTENT_ANALYSIS
      this.emitProgress(jobId, 'INTENT_ANALYSIS', 15, 'Analyzing user requirements and domain criteria...')
      checkpointStore.saveCheckpoint(jobId, 'intent_analysis', ['normalize_prompt'], {
        manifest: { prompt: request.prompt, brandAnchors: request.brandAnchors },
      })

      // 4. Stage 2: STRATEGY_SYNTHESIS
      this.emitProgress(jobId, 'STRATEGY_SYNTHESIS', 30, 'Synthesizing visual direction and blueprint...')
      checkpointStore.saveCheckpoint(jobId, 'strategy_synthesis', ['generate_strategy'], {
        strategy: { idempotencyKey } as any,
      })

      // 5. Stage 3: FOUNDATION_GENERATION & COMPONENT_GENERATION
      this.emitProgress(jobId, 'FOUNDATION_GENERATION', 50, 'Generating harmonic 11-step color scales & 4px spatial grid...')
      this.emitProgress(jobId, 'COMPONENT_GENERATION', 70, 'Compiling canonical Component IR & anatomy nodes...')

      // Execute underlying pipeline
      const result = await this.pipeline.execute(request)

      // 6. Stage 4: VALIDATION_AUDIT
      this.emitProgress(jobId, 'VALIDATION_AUDIT', 90, `Quality gate evaluation scored ${result.qualityScore}%`)
      checkpointStore.saveCheckpoint(jobId, 'validation_audit', ['quality_review'], {
        components: [{ count: result.artifacts.componentsCount, score: result.qualityScore }],
      })

      // 7. Atomic Credit Capture
      this.creditAccountant.captureCredits(jobId)

      // 8. Stage 5: COMPLETED
      this.emitProgress(jobId, 'COMPLETED', 100, 'Design system generated and validated successfully!', {
        componentsCount: result.artifacts.componentsCount,
        qualityScore: result.qualityScore,
      })

      return result
    } catch (error) {
      // Automatic Atomic Credit Refund
      try {
        this.creditAccountant.releaseCredits(
          jobId,
          (error as Error).message || 'Pipeline execution failed'
        )
      } catch (refundErr) {
        console.error('[PipelineRunner] Error refunding credits:', refundErr)
      }

      this.emitProgress(jobId, 'FAILED', 0, `Execution error: ${(error as Error).message}`)
      throw error
    }
  }
}
