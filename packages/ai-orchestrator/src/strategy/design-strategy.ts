import type { DesignIntent } from '../intent/intent-analyzer'
import {
  type DesignDecision,
  type DecisionRegistry,
  globalDecisionRegistry,
} from './decision-registry'
import { openRouterClient } from '../openrouter-client'

export interface DesignStrategy {
  designPrinciples: string[]
  visualDirection: {
    aesthetic: string
    density: 'compact' | 'comfortable' | 'spacious'
    contrast: 'standard' | 'high' | 'maximum'
    shapeLanguage: 'sharp' | 'rounded' | 'pill'
    surfaceStyle: 'flat' | 'elevated' | 'bordered' | 'glass'
  }
  brandExpression: {
    primaryAttributes: string[]
    supportingAttributes: string[]
    prohibitedAttributes: string[]
  }
  experiencePrinciples: {
    accessibilityStandard: 'WCAG_AA' | 'WCAG_AAA'
    responsiveBreakpoints: string[]
    interactionFeel: string
  }
  systemScope: {
    foundations: string[]
    themes: string[]
    components: string[]
    patterns: string[]
  }
  decisions: DesignDecision[]
}

/**
 * Synthesizes a deterministic DesignStrategy from intent and registers all design decisions.
 */
export function synthesizeDeterministicStrategy(
  intent: DesignIntent,
  registry: DecisionRegistry = globalDecisionRegistry
): DesignStrategy {
  const decisions: DesignDecision[] = []

  // 1. Color Decision
  const primaryExplicit = intent.visualDirection.primaryColor.value
  const colorDec = registry.register({
    category: 'color',
    decision: primaryExplicit
      ? `Preserve user-specified primary brand anchor: ${primaryExplicit}`
      : `Generate accessible 11-step harmonic palette tailored for ${intent.product.category.value}`,
    source: primaryExplicit ? 'user_explicit' : 'design_strategy',
    basedOn: primaryExplicit ? [primaryExplicit] : intent.brand.personality.value,
    confidence: primaryExplicit ? 1.0 : 0.9,
    reason: primaryExplicit
      ? 'Mandatory user brand guideline anchor'
      : 'Harmonious brand scale ensures high readability and brand trust',
  })
  decisions.push(colorDec)

  // 2. Density & Layout Decision
  const densityVal = intent.visualDirection.density.value
  const densityDec = registry.register({
    category: 'layout',
    decision: `Adopt ${densityVal} spacing baseline with 4px grid increments`,
    source: intent.visualDirection.density.classification === 'explicit' ? 'user_explicit' : 'design_strategy',
    basedOn: [intent.product.category.value, ...intent.audience.primary.value],
    confidence: 0.92,
    reason: densityVal === 'compact'
      ? 'Optimizes data-dense screens for power users and analysts'
      : 'Provides comfortable breathing room and clear touch targets',
  })
  decisions.push(densityDec)

  // 3. Shape & Radius Decision
  const shapeVal = intent.visualDirection.shapeLanguage.value
  const shapeDec = registry.register({
    category: 'layout',
    decision: `Standardize on ${shapeVal} geometry (${shapeVal === 'sharp' ? '2px-4px' : shapeVal === 'pill' ? '9999px' : '6px-8px'} radius scale)`,
    source: 'design_strategy',
    basedOn: [intent.product.category.value],
    confidence: 0.88,
    reason: `Reinforces ${intent.brand.personality.value.join(', ')} brand personality without compromising container bounding boxes`,
  })
  decisions.push(shapeDec)

  // 4. Accessibility Decision
  const a11yVal = intent.technicalRequirements.accessibility.value
  const a11yDec = registry.register({
    category: 'accessibility',
    decision: `Enforce ${a11yVal} contrast thresholds (minimum 4.5:1 text contrast)`,
    source: intent.technicalRequirements.accessibility.classification === 'explicit' ? 'user_explicit' : 'deterministic_rule',
    basedOn: ['Enterprise accessibility standard'],
    confidence: 1.0,
    reason: 'Non-negotiable product accessibility compliance across light and dark themes',
  })
  decisions.push(a11yDec)

  // 5. Theme Architecture Decision
  const themeModes = intent.functionalRequirements.themes.value
  const themeDec = registry.register({
    category: 'theme',
    decision: `Support ${themeModes.join(' and ')} theme(s) with synchronized semantic token bindings`,
    source: 'user_explicit',
    basedOn: themeModes,
    confidence: 0.98,
    reason: 'Guarantees seamless day/night ambient viewing without breaking token aliasing',
  })
  decisions.push(themeDec)

  // Compile Design Principles
  const designPrinciples = [
    'Purposeful Restraint: Visual styling elevates content hierarchy rather than competing with it.',
    'Systemic Consistency: Every component derives strictly from semantic tokens, never raw hex codes.',
    'Accessible by Construction: All text, icons, and interactive surfaces conform to WCAG contrast standards.',
    'Fluid Responsiveness: Layout grids and typography scale predictably from mobile views to 4K displays.',
  ]

  return {
    designPrinciples,
    visualDirection: {
      aesthetic: intent.visualDirection.aesthetic.value.join(', '),
      density: densityVal,
      contrast: intent.technicalRequirements.accessibility.value === 'WCAG_AAA' ? 'high' : 'standard',
      shapeLanguage: shapeVal,
      surfaceStyle: densityVal === 'compact' ? 'bordered' : 'elevated',
    },
    brandExpression: {
      primaryAttributes: intent.brand.personality.value,
      supportingAttributes: intent.brand.emotionalAttributes.value,
      prohibitedAttributes: ['Cluttered layouts', 'Unverified contrast', 'Inconsistent corner radii'],
    },
    experiencePrinciples: {
      accessibilityStandard: a11yVal,
      responsiveBreakpoints: ['640px (sm)', '768px (md)', '1024px (lg)', '1280px (xl)', '1536px (2xl)'],
      interactionFeel: 'Crisp, sub-150ms transitions with predictable focus outlines',
    },
    systemScope: {
      foundations: ['colors', 'typography', 'spacing', 'radius', 'motion', 'grids'],
      themes: themeModes,
      components: intent.functionalRequirements.mandatoryComponents.value,
      patterns: intent.functionalRequirements.patterns.value,
    },
    decisions,
  }
}

/**
 * Builds the Design Strategy using LLM if available, falling back to deterministic synthesis.
 */
export async function createDesignStrategy(
  intent: DesignIntent,
  registry: DecisionRegistry = globalDecisionRegistry
): Promise<DesignStrategy> {
  const deterministicStrategy = synthesizeDeterministicStrategy(intent, registry)

  if (!openRouterClient.isConfigured()) {
    return deterministicStrategy
  }

  try {
    const prompt = `You are the Principal Design Systems Strategist.
Generate high-level design principles and brand expression guidelines for this validated intent.

Product: ${intent.product.name.value} (${intent.product.category.value})
Brand Personality: ${intent.brand.personality.value.join(', ')}
Visual Density: ${intent.visualDirection.density.value}
Shape Language: ${intent.visualDirection.shapeLanguage.value}

Return 4 distinct design principles and 3 brand attributes in JSON.`

    const res = await openRouterClient.generate<{
      designPrinciples?: string[]
      brandExpression?: { primaryAttributes?: string[] }
    }>({
      role: 'design',
      messages: [
        { role: 'system', content: 'You are an elite Design System Strategist defining foundational design principles.' },
        { role: 'user', content: prompt },
      ],
    })

    if (res.data?.designPrinciples && Array.isArray(res.data.designPrinciples) && res.data.designPrinciples.length > 0) {
      deterministicStrategy.designPrinciples = res.data.designPrinciples
    }
  } catch (err) {
    console.warn('[Design Strategy] LLM enrichment failed, using deterministic strategy:', err)
  }

  return deterministicStrategy
}

