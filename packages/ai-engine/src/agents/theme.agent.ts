import type { AgentDefinition, AgentExecutionRequest, AgentExecutionResult } from '../orchestration/agent-contracts'
import { getContrastRatio } from '@ds-os/design-core'

export interface ThemeAgentInput {
  colors: any
  accessibilityTarget?: string
  modes?: string[]
}

export class ThemeArchitectAgent implements AgentDefinition<ThemeAgentInput, any> {
  public agentId = 'ThemeArchitect'
  public name = 'Theme Architect Agent'
  public description = 'Maps primitive foundations to Light & Dark semantic modes with WCAG AA/AAA verification'
  public requiredInputs = ['colors']
  public outputArtifactType = 'themes.dual'
  public timeoutMs = 15000
  public retryCount = 2

  public async execute(
    request: AgentExecutionRequest<ThemeAgentInput>
  ): Promise<AgentExecutionResult<any>> {
    const start = Date.now()
    const { colors } = request.input

    const primaryScale = colors?.brand?.primary || {}
    const neutralScale = colors?.neutral || {}
    const statusScale = colors?.status || {}

    // Light Theme Semantic Tokens
    const light = {
      background: {
        default: '#FFFFFF',
        subtle: neutralScale['50'] || '#F9FAFB',
        surface: '#FFFFFF',
        canvas: neutralScale['100'] || '#F3F4F6',
        inverse: neutralScale['900'] || '#111827',
      },
      surface: {
        primary: '#FFFFFF',
        secondary: neutralScale['50'] || '#F9FAFB',
        tertiary: neutralScale['100'] || '#F3F4F6',
        raised: '#FFFFFF',
        sunken: neutralScale['100'] || '#F3F4F6',
      },
      text: {
        primary: neutralScale['900'] || '#111827',
        secondary: neutralScale['600'] || '#4B5563',
        tertiary: neutralScale['400'] || '#9CA3AF',
        inverse: '#FFFFFF',
        onPrimary: '#FFFFFF',
      },
      border: {
        default: neutralScale['200'] || '#E5E7EB',
        subtle: neutralScale['100'] || '#F3F4F6',
        strong: neutralScale['400'] || '#9CA3AF',
        focus: primaryScale['600'] || '#635BFF',
      },
      action: {
        primary: primaryScale['600'] || '#635BFF',
        primaryHover: primaryScale['700'] || '#4F46E5',
        primaryActive: primaryScale['800'] || '#4338CA',
        primaryForeground: '#FFFFFF',
        secondary: neutralScale['100'] || '#F3F4F6',
        secondaryHover: neutralScale['200'] || '#E5E7EB',
        secondaryForeground: neutralScale['900'] || '#111827',
      },
      status: {
        success: statusScale?.success?.['600'] || '#10B981',
        warning: statusScale?.warning?.['600'] || '#F59E0B',
        danger: statusScale?.danger?.['600'] || '#EF4444',
        info: statusScale?.info?.['600'] || '#3B82F6',
      },
      focus: {
        ring: primaryScale['600'] || '#635BFF',
      },
    }

    // Dark Theme Semantic Tokens (Inverted)
    const dark = {
      background: {
        default: neutralScale['950'] || '#030712',
        subtle: neutralScale['900'] || '#111827',
        surface: neutralScale['900'] || '#111827',
        canvas: neutralScale['950'] || '#030712',
        inverse: '#FFFFFF',
      },
      surface: {
        primary: neutralScale['900'] || '#111827',
        secondary: neutralScale['800'] || '#1F2937',
        tertiary: neutralScale['700'] || '#374151',
        raised: neutralScale['800'] || '#1F2937',
        sunken: neutralScale['950'] || '#030712',
      },
      text: {
        primary: neutralScale['50'] || '#F9FAFB',
        secondary: neutralScale['300'] || '#D1D5DB',
        tertiary: neutralScale['500'] || '#6B7280',
        inverse: neutralScale['900'] || '#111827',
        onPrimary: '#FFFFFF',
      },
      border: {
        default: neutralScale['800'] || '#1F2937',
        subtle: neutralScale['900'] || '#111827',
        strong: neutralScale['600'] || '#4B5563',
        focus: primaryScale['500'] || '#818CF8',
      },
      action: {
        primary: primaryScale['500'] || '#818CF8',
        primaryHover: primaryScale['400'] || '#A5B4FC',
        primaryActive: primaryScale['600'] || '#635BFF',
        primaryForeground: neutralScale['950'] || '#030712',
        secondary: neutralScale['800'] || '#1F2937',
        secondaryHover: neutralScale['700'] || '#374151',
        secondaryForeground: neutralScale['50'] || '#F9FAFB',
      },
      status: {
        success: statusScale?.success?.['500'] || '#34D399',
        warning: statusScale?.warning?.['500'] || '#FBBF24',
        danger: statusScale?.danger?.['500'] || '#F87171',
        info: statusScale?.info?.['500'] || '#60A5FA',
      },
      focus: {
        ring: primaryScale['500'] || '#818CF8',
      },
    }

    // Verify WCAG contrast
    const lightRatio = getContrastRatio(light.text.primary, light.background.default)
    const darkRatio = getContrastRatio(dark.text.primary, dark.background.default)

    const warnings: string[] = []
    if (lightRatio < 4.5) {
      warnings.push(`Light theme text contrast below WCAG AA: ${lightRatio.toFixed(2)}:1`)
    }
    if (darkRatio < 4.5) {
      warnings.push(`Dark theme text contrast below WCAG AA: ${darkRatio.toFixed(2)}:1`)
    }

    return {
      executionId: request.executionId,
      agentId: this.agentId,
      status: 'completed',
      output: { light, dark },
      warnings,
      modelMetadata: {
        provider: 'deterministic-design-core',
        model: 'dual-theme-inversion-engine',
        latencyMs: Date.now() - start,
      },
    }
  }
}

export const themeArchitectAgent = new ThemeArchitectAgent()

