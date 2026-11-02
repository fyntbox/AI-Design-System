/**
 * AI Cost & Token Usage Tracking Engine
 * Calculates model token expenditures based on OpenRouter pricing tiers.
 */

export interface ModelPricing {
  inputPerMillionUsd: number
  outputPerMillionUsd: number
}

export const OPENROUTER_PRICING: Record<string, ModelPricing> = {
  // Kimi K2.6 (Design Intelligence)
  'moonshotai/kimi-k2.6': {
    inputPerMillionUsd: 0.4,
    outputPerMillionUsd: 1.8,
  },
  // DeepSeek V4.1 Flash (Component & Code Generator)
  'deepseek/deepseek-v4.1-flash': {
    inputPerMillionUsd: 0.14,
    outputPerMillionUsd: 0.28,
  },
  // GLM 5.3 Flash (Fast Validation)
  'z-ai/glm-5.3-flash': {
    inputPerMillionUsd: 0.1,
    outputPerMillionUsd: 0.2,
  },
}

const DEFAULT_PRICING: ModelPricing = {
  inputPerMillionUsd: 0.2,
  outputPerMillionUsd: 0.5,
}

export interface AiCostCalculation {
  model: string
  promptTokens: number
  completionTokens: number
  totalTokens: number
  inputCostUsd: number
  outputCostUsd: number
  totalCostUsd: number
}

export interface ProjectAiUsageSummary {
  projectId: string
  totalCalls: number
  totalPromptTokens: number
  totalCompletionTokens: number
  totalCostUsd: number
  byModel: Record<
    string,
    {
      calls: number
      tokens: number
      costUsd: number
    }
  >
}

// In-memory global usage aggregator
const projectUsageStore = new Map<string, ProjectAiUsageSummary>()

/**
 * Calculates exact dollar cost for prompt and completion tokens.
 */
export function calculateAiCost(
  model: string,
  promptTokens: number,
  completionTokens: number
): AiCostCalculation {
  const normModel = model.toLowerCase().trim()
  const pricing = OPENROUTER_PRICING[normModel] || DEFAULT_PRICING

  const inputCostUsd = (promptTokens / 1_000_000) * pricing.inputPerMillionUsd
  const outputCostUsd = (completionTokens / 1_000_000) * pricing.outputPerMillionUsd
  const totalCostUsd = inputCostUsd + outputCostUsd

  return {
    model,
    promptTokens,
    completionTokens,
    totalTokens: promptTokens + completionTokens,
    inputCostUsd: Math.round(inputCostUsd * 100000) / 100000,
    outputCostUsd: Math.round(outputCostUsd * 100000) / 100000,
    totalCostUsd: Math.round(totalCostUsd * 100000) / 100000,
  }
}

/**
 * Records AI token expenditure for a project.
 */
export function recordProjectAiUsage(
  projectId: string,
  model: string,
  promptTokens: number,
  completionTokens: number
): AiCostCalculation {
  const cost = calculateAiCost(model, promptTokens, completionTokens)

  let summary = projectUsageStore.get(projectId)
  if (!summary) {
    summary = {
      projectId,
      totalCalls: 0,
      totalPromptTokens: 0,
      totalCompletionTokens: 0,
      totalCostUsd: 0,
      byModel: {},
    }
    projectUsageStore.set(projectId, summary)
  }

  summary.totalCalls += 1
  summary.totalPromptTokens += promptTokens
  summary.totalCompletionTokens += completionTokens
  summary.totalCostUsd = Math.round((summary.totalCostUsd + cost.totalCostUsd) * 100000) / 100000

  if (!summary.byModel[model]) {
    summary.byModel[model] = { calls: 0, tokens: 0, costUsd: 0 }
  }

  const modelRecord = summary.byModel[model]!
  modelRecord.calls += 1
  modelRecord.tokens += cost.totalTokens
  modelRecord.costUsd = Math.round((modelRecord.costUsd + cost.totalCostUsd) * 100000) / 100000

  return cost
}

/**
 * Returns total aggregated AI usage for a project.
 */
export function getProjectAiUsage(projectId: string): ProjectAiUsageSummary {
  let summary = projectUsageStore.get(projectId)
  if (!summary) {
    summary = {
      projectId,
      totalCalls: 0,
      totalPromptTokens: 0,
      totalCompletionTokens: 0,
      totalCostUsd: 0,
      byModel: {},
    }
    projectUsageStore.set(projectId, summary)
  }
  return summary
}

/**
 * Returns system-wide AI usage across all projects.
 */
export function getSystemAiUsage(): {
  totalProjects: number
  totalCalls: number
  totalTokens: number
  totalCostUsd: number
} {
  let totalCalls = 0
  let totalTokens = 0
  let totalCostUsd = 0

  for (const summary of projectUsageStore.values()) {
    totalCalls += summary.totalCalls
    totalTokens += summary.totalPromptTokens + summary.totalCompletionTokens
    totalCostUsd += summary.totalCostUsd
  }

  return {
    totalProjects: projectUsageStore.size,
    totalCalls,
    totalTokens,
    totalCostUsd: Math.round(totalCostUsd * 100000) / 100000,
  }
}

