import type { AgentDefinition, AgentExecutionRequest, AgentExecutionResult } from '../orchestration/agent-contracts'
import {
  generateHarmonious11StepScale,
} from '@ds-os/design-core'

export interface ColorAgentInput {
  intent: {
    category?: string
    primaryColor?: string
    secondaryColor?: string
    brandPersonality?: string[]
    accessibilityTarget?: string
  }
  strategy?: {
    contrast?: string
    surfaceStyle?: string
  }
}

export class ColorArchitectAgent implements AgentDefinition<ColorAgentInput, any> {
  public agentId = 'ColorArchitect'
  public name = 'Color Architect Agent'
  public description = 'Generates 11-step harmonious primitive palettes and status scales'
  public requiredInputs = ['intent.primaryColor', 'strategy.contrast']
  public outputArtifactType = 'foundation.color'
  public timeoutMs = 15000
  public retryCount = 2

  public async execute(
    request: AgentExecutionRequest<ColorAgentInput>
  ): Promise<AgentExecutionResult<any>> {
    const start = Date.now()
    const input = request.input

    // Extract anchor or domain fallback
    const primaryAnchor = input.intent?.primaryColor || (
      input.intent?.category?.toLowerCase().includes('fintech')
        ? '#10B981' // Emerald
        : input.intent?.category?.toLowerCase().includes('developer')
        ? '#06B6D4' // Cyan
        : '#635BFF' // Indigo Default
    )

    const secondaryAnchor = input.intent?.secondaryColor || (
      input.intent?.category?.toLowerCase().includes('fintech')
        ? '#06B6D4'
        : '#EC4899'
    )

    // Generate 11-step harmonic tonal scales with 600 anchor preservation
    const primaryScale = generateHarmonious11StepScale(primaryAnchor, '600')
    const secondaryScale = generateHarmonious11StepScale(secondaryAnchor, '600')

    // Standard 11-step neutral scale
    const neutralScale = {
      '50': '#F9FAFB',
      '100': '#F3F4F6',
      '200': '#E5E7EB',
      '300': '#D1D5DB',
      '400': '#9CA3AF',
      '500': '#6B7280',
      '600': '#4B5563',
      '700': '#374151',
      '800': '#1F2937',
      '900': '#111827',
      '950': '#030712',
    }

    // 11-step status scales
    const successScale = generateHarmonious11StepScale('#10B981', '600')
    const warningScale = generateHarmonious11StepScale('#F59E0B', '600')
    const errorScale = generateHarmonious11StepScale('#EF4444', '600')
    const infoScale = generateHarmonious11StepScale('#3B82F6', '600')

    const output = {
      brand: {
        primary: primaryScale,
        secondary: secondaryScale,
      },
      neutral: neutralScale,
      status: {
        success: successScale,
        warning: warningScale,
        danger: errorScale,
        error: errorScale,
        info: infoScale,
      },
    }

    return {
      executionId: request.executionId,
      agentId: this.agentId,
      status: 'completed',
      output,
      modelMetadata: {
        provider: 'deterministic-design-core',
        model: 'harmonic-11-step-engine',
        latencyMs: Date.now() - start,
      },
    }
  }
}

export const colorArchitectAgent = new ColorArchitectAgent()
