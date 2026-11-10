import type {
  ProductIntent,
  RequirementClassification,
  StrategyPrinciple,
  StrategyBlueprint,
  GenerationRequest,
  GenerationStage,
  GenerationStatus,
  GenerationJobEvent,
  GenerationJob,
  GenerationArtifacts,
  GenerationResult,
} from '@dso/schemas'

export type {
  ProductIntent,
  RequirementClassification,
  StrategyPrinciple,
  StrategyBlueprint,
  GenerationRequest,
  GenerationStage,
  GenerationStatus,
  GenerationJobEvent,
  GenerationJob,
  GenerationArtifacts,
  GenerationResult,
}

export interface GenerationProgressCallback {
  (stage: GenerationStage, progress: number, message: string): void | Promise<void>
}

