import type { DesignIntent } from '../intent/intent-analyzer'
import type { DesignStrategy } from '../strategy/design-strategy'
import type { DesignSystemBlueprint } from '../strategy/blueprint-builder'
import type { DesignDecision } from '../strategy/decision-registry'

export interface OrchestrationContext {
  requestId: string
  designSystemId: string
  version: number

  // Layer 1: User Intent Context
  intent?: DesignIntent

  // Layer 2: Design Strategy Context
  strategy?: DesignStrategy
  blueprint?: DesignSystemBlueprint
  decisions: DesignDecision[]

  // Layer 3: Foundation Context
  foundations: {
    colors?: any
    typography?: any
    spacing?: any
    radius?: any
    motion?: any
    grids?: any
    themes?: {
      light?: any
      dark?: any
    }
  }

  // Layer 4: Component Context
  components: {
    plan?: string[]
    specifications: Map<string, any>
  }

  // Layer 5: Implementation Context
  implementation: {
    framework: string
    styling: string
    language: string
    runtime: string
  }

  // Layer 6: Validation Context
  validation: {
    auditReports: any[]
    failedRules: string[]
    refinementHistory: Array<{
      targetArtifact: string
      attempt: number
      reason: string
      resolved: boolean
    }>
  }
}

export class ScopedContextManager {
  private context: OrchestrationContext

  constructor(requestId: string, designSystemId: string) {
    this.context = {
      requestId,
      designSystemId,
      version: 1,
      decisions: [],
      foundations: {},
      components: {
        specifications: new Map(),
      },
      implementation: {
        framework: 'react',
        styling: 'tailwind-v4',
        language: 'typescript',
        runtime: 'browser',
      },
      validation: {
        auditReports: [],
        failedRules: [],
        refinementHistory: [],
      },
    }
  }

  public setIntent(intent: DesignIntent): void {
    this.context.intent = intent
  }

  public setStrategy(strategy: DesignStrategy, blueprint: DesignSystemBlueprint): void {
    this.context.strategy = strategy
    this.context.blueprint = blueprint
    this.context.decisions = [...strategy.decisions]
  }

  public updateFoundation(category: 'colors' | 'typography' | 'spacing' | 'radius' | 'motion' | 'grids', data: any): void {
    this.context.foundations[category] = data
  }

  public updateThemes(themes: { light?: any; dark?: any }): void {
    this.context.foundations.themes = themes
  }

  public setComponentPlan(components: string[]): void {
    this.context.components.plan = components
  }

  public setComponentSpec(name: string, spec: any): void {
    this.context.components.specifications.set(name, spec)
  }

  public getRawContext(): OrchestrationContext {
    return this.context
  }

  /**
   * Scopes context specifically for an individual agent to minimize token bloat
   * and prevent cross-boundary contamination.
   */
  public getScopedContextForAgent(agentId: string): Record<string, any> {
    const { intent, strategy, blueprint, foundations, implementation } = this.context

    switch (agentId) {
      case 'ColorArchitect':
        return {
          intent: {
            category: intent?.product?.category?.value,
            primaryColor: intent?.visualDirection?.primaryColor?.value,
            secondaryColor: intent?.visualDirection?.secondaryColor?.value,
            brandPersonality: intent?.brand?.personality?.value,
            accessibilityTarget: intent?.technicalRequirements?.accessibility?.value,
          },
          strategy: {
            contrast: strategy?.visualDirection?.contrast,
            surfaceStyle: strategy?.visualDirection?.surfaceStyle,
          },
        }

      case 'TypographyArchitect':
        return {
          intent: {
            category: intent?.product?.category?.value,
            typographyMood: intent?.visualDirection?.typographyMood?.value,
            platform: intent?.product?.platform?.value,
            audience: intent?.audience?.primary?.value,
          },
          strategy: {
            density: strategy?.visualDirection?.density,
          },
        }

      case 'LayoutArchitect':
        return {
          density: intent?.visualDirection?.density?.value || 'comfortable',
          shapeLanguage: intent?.visualDirection?.shapeLanguage?.value || 'rounded',
          category: intent?.product?.category?.value,
        }

      case 'MotionArchitect':
        return {
          personality: intent?.brand?.personality?.value || [],
          density: intent?.visualDirection?.density?.value || 'comfortable',
        }

      case 'ComponentPlanner':
        return {
          category: intent?.product?.category?.value,
          mandatoryCategories: intent?.functionalRequirements?.mandatoryCategories?.value || [],
          audience: intent?.audience?.primary?.value || [],
        }

      case 'ThemeArchitect':
        return {
          colors: foundations.colors,
          accessibilityTarget: intent?.technicalRequirements?.accessibility?.value || 'WCAG_AA',
          modes: strategy?.systemScope?.themes || ['light', 'dark'],
        }

      case 'ComponentArchitect':
      case 'CodeGenerator':
        return {
          foundations: {
            colors: foundations.colors,
            themes: foundations.themes,
            typography: foundations.typography,
            spacing: foundations.spacing,
            radius: foundations.radius,
            motion: foundations.motion,
          },
          implementation,
        }

      default:
        return {
          intent,
          strategy,
          blueprint,
        }
    }
  }
}

