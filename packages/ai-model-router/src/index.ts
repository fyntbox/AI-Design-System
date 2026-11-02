export type AiModelRole = 'design' | 'components' | 'fast' | 'fallback'

export const DEFAULT_AI_MODELS: Record<AiModelRole, string> = {
  design: 'moonshotai/kimi-k2.6',
  components: 'deepseek/deepseek-v4.1-flash',
  fast: 'z-ai/glm-5.3-flash',
  fallback: 'deepseek/deepseek-v4.1-flash',
}

export function resolveModel(role: AiModelRole): string {
  const envMap: Record<AiModelRole, string | undefined> = {
    design: process.env.AI_MODEL_DESIGN,
    components: process.env.AI_MODEL_COMPONENTS,
    fast: process.env.AI_MODEL_FAST,
    fallback: process.env.AI_MODEL_FALLBACK,
  }

  const model = envMap[role] || DEFAULT_AI_MODELS[role]
  if (!model) {
    throw new Error(`AI model not configured for role: ${role}`)
  }
  return model
}

export const AI_MODELS = {
  get design() {
    return resolveModel('design')
  },
  get components() {
    return resolveModel('components')
  },
  get fast() {
    return resolveModel('fast')
  },
  get fallback() {
    return resolveModel('fallback')
  },
}
