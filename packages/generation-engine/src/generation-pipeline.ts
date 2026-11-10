import type { GenerationRequest, GenerationResult } from '@dso/schemas'
import { InputSanitizer, QualityGateEngine, RefinementController } from '@dso/ai-guardrails'
import { assembleDeterministicSpecification } from './deterministic-assembler'

export interface GenerationPipelineOptions {
  sanitizer?: InputSanitizer
  qualityGates?: QualityGateEngine
  refinementController?: RefinementController
}

export class GenerationPipeline {
  private sanitizer: InputSanitizer
  private qualityGates: QualityGateEngine
  private refinementController: RefinementController

  constructor(options: GenerationPipelineOptions = {}) {
    this.sanitizer = options.sanitizer ?? new InputSanitizer()
    this.qualityGates = options.qualityGates ?? new QualityGateEngine()
    this.refinementController = options.refinementController ?? new RefinementController()
  }

  /**
   * Executes the full generation pipeline:
   * 1. Sanitization & security firewall
   * 2. Assembly (deterministic or agent-orchestrated)
   * 3. 4-layer independent Quality Gate review
   * 4. Bounded self-healing refinement if needed
   * 5. Generation result packaging
   */
  async execute(request: GenerationRequest): Promise<GenerationResult> {
    const startTime = Date.now()

    // 1. Sanitize user input
    const sanitizedPrompt = this.sanitizer.sanitize(request.prompt)

    // 2. Assemble canonical specification
    let spec = assembleDeterministicSpecification({
      name: request.projectId.replace(/[^a-zA-Z0-9_-]/g, '') || 'EnterpriseDesignSystem',
      description: `Generated from prompt: "${sanitizedPrompt}"`,
      brandHex: request.brandAnchors?.primaryHex,
      neutralHex: request.brandAnchors?.secondaryHex,
      fontFamily: request.brandAnchors?.fontFamily,
    })

    // 3. Quality Gate review
    let review = await this.qualityGates.evaluate(spec, request.blueprint)

    // 4. Bounded self-healing refinement if needed
    if (!review.passed) {
      const refinementResult = await this.refinementController.refine(
        spec,
        review,
        request.blueprint
      )
      spec = refinementResult.specification
      review = refinementResult.finalReview
    }

    const duration = Date.now() - startTime

    return {
      jobId: `job_${Date.now()}`,
      projectId: request.projectId,
      version: spec.version || '1.0.0',
      specification: spec,
      artifacts: {
        componentsCount: spec.components.length,
      },
      qualityScore: review.score,
      generationDurationMs: duration,
      completedAt: new Date().toISOString(),
    }
  }
}
