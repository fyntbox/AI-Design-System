import {
  DesignSystemSpecificationSchema,
  type DesignSystemSpecification,
  ComponentSpecificationSchema,
  type ComponentSpecification,
  MotionSpecificationSchema,
  type MotionSpecification,
} from '@ds-os/design-core'
import { openRouterClient, type OpenRouterResponse } from './openrouter-client'

export interface GenerateDesignSystemPromptInput {
  projectName: string
  description: string
  framework?: string
  platform?: string
  visualDirection?: string
  targetAudience?: string
}

/**
 * Stage 1 & 2: Generate complete canonical design system from user intent & requirements.
 * Model: Kimi K2.6 (role: 'design')
 */
export async function generateDesignSystem(
  input: GenerateDesignSystemPromptInput
): Promise<OpenRouterResponse<DesignSystemSpecification>> {
  const systemPrompt = `You are an elite principal design systems architect.
You produce complete, production-grade canonical design systems following the strict JSON schema provided.
Rules:
1. Return pure valid JSON only.
2. Follow the 3-level token hierarchy: primitive, semantic, component.
3. Neutral scale must include 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950.
4. Independent light and dark semantic themes. Do NOT merely invert colors for dark theme. Ensure WCAG AA contrast.
5. 4px base spacing scale.
6. Provide core components: Button, Input, Card, Badge with variants, states, dimensions, and token mappings.`

  const userPrompt = `Generate a complete design system for:
Project Name: ${input.projectName}
Description: ${input.description}
Framework: ${input.framework || 'react'}
Platform: ${input.platform || 'web'}
Visual Direction: ${input.visualDirection || 'Modern, clean, minimal'}
Target Audience: ${input.targetAudience || 'General'}`

  return openRouterClient.generate<DesignSystemSpecification>({
    role: 'design',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    schema: DesignSystemSpecificationSchema,
  })
}

/**
 * Generate a single component specification.
 * Model: DeepSeek V4.1 Flash (role: 'components')
 */
export async function generateComponentSpecification(
  componentName: string,
  context: { category: string; designSystemSummary?: string }
): Promise<OpenRouterResponse<ComponentSpecification>> {
  const systemPrompt = `You are a design system component engineer.
Generate complete anatomy, dimensions, states (default, hover, focus, active, disabled), variants, token references, and accessibility specs.
Return pure valid JSON matching ComponentSpecificationSchema.`

  const userPrompt = `Generate component specification for "${componentName}" in category "${context.category}".`

  return openRouterClient.generate<ComponentSpecification>({
    role: 'components',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    schema: ComponentSpecificationSchema,
  })
}

/**
 * Generate micro-interaction motion specification.
 * Model: DeepSeek V4.1 Flash (role: 'components')
 */
export async function generateMotionSpecification(
  componentName: string,
  interactionType: string
): Promise<OpenRouterResponse<MotionSpecification>> {
  const systemPrompt = `You are a micro-interaction and motion design engineer.
Generate spring/easing curves, durations, keyframes, and reduced-motion fallbacks.
Return pure valid JSON matching MotionSpecificationSchema.`

  const userPrompt = `Generate motion specification for "${componentName}" on "${interactionType}".`

  return openRouterClient.generate<MotionSpecification>({
    role: 'components',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    schema: MotionSpecificationSchema,
  })
}

