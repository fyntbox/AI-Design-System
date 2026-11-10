export type InferenceTaskType =
  | 'input_normalization'
  | 'intent_extraction'
  | 'clarification_generation'
  | 'design_strategy'
  | 'color_synthesis'
  | 'typography_synthesis'
  | 'component_planning'
  | 'component_specification'
  | 'code_generation'
  | 'design_auditing'
  | 'documentation_generation'

export type ModelTier = 'tier_0_deterministic' | 'tier_1_fast' | 'tier_2_reasoning' | 'tier_3_coding'

export interface ModelRouteDecision {
  taskType: InferenceTaskType
  tier: ModelTier
  isDeterministic: boolean
  recommendedModel?: string
  fallbackModel?: string
  latencyBudgetMs: number
  costCeilingUsd: number
  rationale: string
}

export class ModelRouter {
  /**
   * Routes each specialized task to the optimal model tier based on reasoning complexity,
   * latency constraints, and cost efficiency. Per PRD §16.2.
   */
  public routeTask(taskType: InferenceTaskType): ModelRouteDecision {
    switch (taskType) {
      case 'input_normalization':
        return {
          taskType,
          tier: 'tier_0_deterministic',
          isDeterministic: true,
          latencyBudgetMs: 150,
          costCeilingUsd: 0.0,
          rationale: 'Deterministic string parsing and regex directive extraction. No LLM needed.',
        }

      case 'intent_extraction':
      case 'clarification_generation':
        return {
          taskType,
          tier: 'tier_1_fast',
          isDeterministic: false,
          recommendedModel: 'z-ai/glm-5.3-flash',
          fallbackModel: 'deepseek/deepseek-v4.1-flash',
          latencyBudgetMs: 2500,
          costCeilingUsd: 0.003,
          rationale: 'Fast structured reasoning with strict JSON schema compliance.',
        }

      case 'design_strategy':
      case 'design_auditing':
        return {
          taskType,
          tier: 'tier_2_reasoning',
          isDeterministic: false,
          recommendedModel: 'moonshotai/kimi-k2.6',
          fallbackModel: 'anthropic/claude-3.5-sonnet',
          latencyBudgetMs: 4000,
          costCeilingUsd: 0.015,
          rationale: 'High-level architectural reasoning and cross-dimensional quality critique.',
        }

      case 'component_planning':
      case 'component_specification':
      case 'code_generation':
        return {
          taskType,
          tier: 'tier_3_coding',
          isDeterministic: false,
          recommendedModel: 'deepseek/deepseek-v4.1-flash',
          fallbackModel: 'anthropic/claude-3.5-sonnet',
          latencyBudgetMs: 5000,
          costCeilingUsd: 0.025,
          rationale: 'Code synthesis with TypeScript interfaces and Tailwind v4 class accuracy.',
        }

      case 'color_synthesis':
      case 'typography_synthesis':
      case 'documentation_generation':
      default:
        return {
          taskType,
          tier: 'tier_0_deterministic',
          isDeterministic: true,
          latencyBudgetMs: 200,
          costCeilingUsd: 0.0,
          rationale: 'Mathematical color curves, typography scale tables, and Markdown templating.',
        }
    }
  }
}

export const modelRouter = new ModelRouter()

