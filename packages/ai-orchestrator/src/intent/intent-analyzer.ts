import type { DesignInputManifest } from './input-normalizer'
import { openRouterClient } from '../openrouter-client'

export type RequirementClassification =
  | 'explicit'
  | 'inferred'
  | 'recommended'
  | 'unknown'
  | 'conflicting'
  | 'prohibited'

export interface ClassifiedField<T> {
  value: T
  classification: RequirementClassification
  confidence: number // 0.0 - 1.0
  reasoning?: string
}

export interface DesignIntent {
  requestId: string
  product: {
    name: ClassifiedField<string>
    category: ClassifiedField<string>
    purpose: ClassifiedField<string>
    platform: ClassifiedField<string[]>
    maturity: ClassifiedField<string>
  }
  audience: {
    primary: ClassifiedField<string[]>
    secondary: ClassifiedField<string[]>
    experienceLevel: ClassifiedField<'beginner' | 'intermediate' | 'expert'>
    expectations: ClassifiedField<string[]>
  }
  brand: {
    personality: ClassifiedField<string[]>
    emotionalAttributes: ClassifiedField<string[]>
    positioning: ClassifiedField<string>
  }
  visualDirection: {
    aesthetic: ClassifiedField<string[]>
    minimalism: ClassifiedField<'high' | 'moderate' | 'low'>
    density: ClassifiedField<'compact' | 'comfortable' | 'spacious'>
    primaryColor: ClassifiedField<string | undefined>
    secondaryColor: ClassifiedField<string | undefined>
    typographyMood: ClassifiedField<string>
    shapeLanguage: ClassifiedField<'sharp' | 'rounded' | 'pill'>
  }
  functionalRequirements: {
    mandatoryCategories: ClassifiedField<string[]>
    mandatoryComponents: ClassifiedField<string[]>
    recommendedComponents: ClassifiedField<string[]>
    patterns: ClassifiedField<string[]>
    responsive: ClassifiedField<boolean>
    themes: ClassifiedField<Array<'light' | 'dark'>>
  }
  technicalRequirements: {
    framework: ClassifiedField<string>
    styling: ClassifiedField<string>
    animationRuntime: ClassifiedField<string>
    accessibility: ClassifiedField<'WCAG_AA' | 'WCAG_AAA'>
  }
  constraints: {
    mandatory: string[]
    preferred: string[]
    prohibited: string[]
  }
  unknowns: Array<{
    field: string
    importance: 'low' | 'medium' | 'high'
    reason: string
  }>
  conflicts: Array<{
    field: string
    reason: string
  }>
  rawPrompt: string
  analyzedAt: string
}

/**
 * Synthesizes a deterministic DesignIntent from the manifest when LLM is unavailable or for rapid baseline
 */
export function synthesizeDeterministicIntent(manifest: DesignInputManifest): DesignIntent {
  const lower = manifest.rawPrompt.toLowerCase()
  const directives = manifest.extractedDirectives

  // Determine explicit vs inferred traits
  const hasExplicitPrimary = Boolean(directives.explicitPrimaryColor)
  const hasExplicitSecondary = Boolean(directives.explicitSecondaryColor)

  const isFintech = directives.detectedDomain === 'Fintech'
  const isDevTool = directives.detectedDomain === 'DeveloperTools'
  const isHealth = directives.detectedDomain === 'Healthcare'
  const isEditorial = directives.detectedDomain === 'Editorial'

  // Personality traits
  const personalityTraits: string[] = []
  if (lower.includes('minimal')) personalityTraits.push('minimal')
  if (lower.includes('premium')) personalityTraits.push('premium')
  if (lower.includes('modern')) personalityTraits.push('modern')
  if (lower.includes('trustworthy') || isFintech) personalityTraits.push('trustworthy')
  if (lower.includes('technical') || isDevTool) personalityTraits.push('technical')
  if (lower.includes('clean')) personalityTraits.push('clean')
  if (personalityTraits.length === 0) personalityTraits.push('clean', 'modern', 'professional')

  // Aesthetic
  const aesthetic: string[] = []
  if (lower.includes('editorial') || isEditorial) aesthetic.push('editorial')
  if (lower.includes('dark-first') || directives.isDarkFirst) aesthetic.push('dark-first')
  if (lower.includes('minimal')) aesthetic.push('minimalist')
  if (aesthetic.length === 0) aesthetic.push('modern-saas')

  // Component categories
  const mandatoryCategories = ['actions', 'inputs', 'surfaces', 'feedback']
  if (isFintech || isDevTool) mandatoryCategories.push('data-display')
  if (lower.includes('navigation') || lower.includes('menu')) mandatoryCategories.push('navigation')

  // Accessibility standard
  const isAAA = lower.includes('aaa') || lower.includes('wcag aaa')
  const accessibilityStandard = isAAA ? 'WCAG_AAA' : 'WCAG_AA'

  // Constraints
  const mandatoryConstraints: string[] = []
  const prohibitedConstraints: string[] = []

  if (hasExplicitPrimary) {
    mandatoryConstraints.push(`Preserve explicit primary brand anchor: ${directives.explicitPrimaryColor}`)
  }
  if (hasExplicitSecondary) {
    mandatoryConstraints.push(`Preserve explicit secondary brand anchor: ${directives.explicitSecondaryColor}`)
  }
  if (directives.hasMonochromeRequirement) {
    mandatoryConstraints.push('Strict monochrome surface and text scales')
  }

  // Unknowns
  const unknowns: Array<{ field: string; importance: 'low' | 'medium' | 'high'; reason: string }> = []

  // If prompt is extremely short (e.g. Category C "Create something modern and premium")
  if (manifest.rawPrompt.split(' ').length < 8 && !hasExplicitPrimary && directives.detectedDomain === 'SaaS') {
    unknowns.push({
      field: 'product.domain',
      importance: 'high',
      reason: 'Prompt provides visual adjectives ("modern and premium") but lacks specific product domain or user workflows.',
    })
  }

  // Check for conflicts
  const conflicts: Array<{ field: string; reason: string }> = manifest.conflicts.map((c) => ({
    field: c.field,
    reason: c.description,
  }))

  const themes: Array<'light' | 'dark'> =
    manifest.structuredInputs.themePreference === 'light'
      ? ['light']
      : manifest.structuredInputs.themePreference === 'dark'
      ? ['dark']
      : ['light', 'dark']

  return {
    requestId: manifest.requestId,
    product: {
      name: {
        value: manifest.structuredInputs.projectName,
        classification: 'inferred',
        confidence: 0.85,
        reasoning: 'Derived from detected domain and prompt focus',
      },
      category: {
        value: directives.detectedDomain || 'SaaS Application',
        classification: 'inferred',
        confidence: 0.9,
      },
      purpose: {
        value: `Production design system for ${directives.detectedDomain || 'modern cloud web software'}`,
        classification: 'inferred',
        confidence: 0.88,
      },
      platform: {
        value: manifest.structuredInputs.platform === 'both' ? ['web', 'mobile'] : [manifest.structuredInputs.platform],
        classification: 'explicit',
        confidence: 0.95,
      },
      maturity: {
        value: 'enterprise-ready',
        classification: 'recommended',
        confidence: 0.8,
      },
    },
    audience: {
      primary: {
        value: isFintech ? ['Finance professionals', 'Traders'] : isDevTool ? ['Software Engineers', 'DevOps'] : ['Business Users', 'Product Teams'],
        classification: 'inferred',
        confidence: 0.85,
      },
      secondary: {
        value: ['System Administrators', 'Executive Stakeholders'],
        classification: 'recommended',
        confidence: 0.75,
      },
      experienceLevel: {
        value: isDevTool ? 'expert' : isFintech ? 'intermediate' : 'intermediate',
        classification: 'inferred',
        confidence: 0.82,
      },
      expectations: {
        value: ['High readability', 'Sub-second interaction states', 'Intuitive keyboard navigation'],
        classification: 'recommended',
        confidence: 0.9,
      },
    },
    brand: {
      personality: {
        value: personalityTraits,
        classification: 'explicit',
        confidence: 0.95,
      },
      emotionalAttributes: {
        value: ['Competence', 'Reliability', 'Precision'],
        classification: 'inferred',
        confidence: 0.86,
      },
      positioning: {
        value: `${personalityTraits.join(', ')} design foundation for high-trust products`,
        classification: 'inferred',
        confidence: 0.88,
      },
    },
    visualDirection: {
      aesthetic: {
        value: aesthetic,
        classification: 'inferred',
        confidence: 0.88,
      },
      minimalism: {
        value: lower.includes('minimal') ? 'high' : 'moderate',
        classification: lower.includes('minimal') ? 'explicit' : 'recommended',
        confidence: lower.includes('minimal') ? 0.95 : 0.75,
      },
      density: {
        value: directives.isCompactDensity ? 'compact' : 'comfortable',
        classification: directives.isCompactDensity ? 'explicit' : 'recommended',
        confidence: directives.isCompactDensity ? 0.95 : 0.8,
      },
      primaryColor: {
        value: directives.explicitPrimaryColor,
        classification: hasExplicitPrimary ? 'explicit' : 'unknown',
        confidence: hasExplicitPrimary ? 1.0 : 0.0,
        reasoning: hasExplicitPrimary ? 'Direct hex code extracted from user input' : 'To be generated by Color Architect',
      },
      secondaryColor: {
        value: directives.explicitSecondaryColor,
        classification: hasExplicitSecondary ? 'explicit' : 'unknown',
        confidence: hasExplicitSecondary ? 1.0 : 0.0,
      },
      typographyMood: {
        value: isEditorial ? 'editorial-serif' : isDevTool ? 'monospace-technical' : 'clean-sans',
        classification: 'inferred',
        confidence: 0.85,
      },
      shapeLanguage: {
        value: isDevTool || isFintech ? 'sharp' : lower.includes('soft') || lower.includes('rounded') ? 'pill' : 'rounded',
        classification: 'inferred',
        confidence: 0.82,
      },
    },
    functionalRequirements: {
      mandatoryCategories: {
        value: mandatoryCategories,
        classification: 'inferred',
        confidence: 0.92,
      },
      mandatoryComponents: {
        value: ['Button', 'Input', 'Card', 'Badge', 'Select', 'Modal', 'Table', 'Toast'],
        classification: 'recommended',
        confidence: 0.9,
      },
      recommendedComponents: {
        value: ['Tabs', 'DropdownMenu', 'Tooltip', 'Checkbox', 'RadioGroup', 'Switch', 'Avatar'],
        classification: 'recommended',
        confidence: 0.85,
      },
      patterns: {
        value: ['Form validation', 'Table sorting/filtering', 'Modal dialog flow', 'Toast notifications'],
        classification: 'inferred',
        confidence: 0.88,
      },
      responsive: {
        value: true,
        classification: 'explicit',
        confidence: 1.0,
      },
      themes: {
        value: themes,
        classification: 'explicit',
        confidence: 0.95,
      },
    },
    technicalRequirements: {
      framework: {
        value: manifest.structuredInputs.framework,
        classification: 'explicit',
        confidence: 0.95,
      },
      styling: {
        value: manifest.structuredInputs.styling,
        classification: 'explicit',
        confidence: 0.95,
      },
      animationRuntime: {
        value: 'tailwind-css-keyframes',
        classification: 'recommended',
        confidence: 0.9,
      },
      accessibility: {
        value: accessibilityStandard,
        classification: isAAA ? 'explicit' : 'recommended',
        confidence: isAAA ? 1.0 : 0.9,
      },
    },
    constraints: {
      mandatory: mandatoryConstraints,
      preferred: ['WCAG AA compliance', 'Zero hardcoded pixel line-heights without responsive pairing'],
      prohibited: prohibitedConstraints,
    },
    unknowns,
    conflicts,
    rawPrompt: manifest.rawPrompt,
    analyzedAt: new Date().toISOString(),
  }
}

/**
 * Analyzes intent using OpenRouter if configured, otherwise falls back gracefully to deterministic intelligence.
 */
export async function analyzeDesignIntent(manifest: DesignInputManifest): Promise<DesignIntent> {
  const deterministicResult = synthesizeDeterministicIntent(manifest)

  if (!openRouterClient.isConfigured()) {
    return deterministicResult
  }

  // LLM path: can enrich or return deterministic with LLM insights
  try {
    const prompt = `You are the Lead Product Design Systems Analyst.
Analyze this user design request and return structured intent.

User Request: "${manifest.rawPrompt}"
Detected Domain: ${manifest.extractedDirectives.detectedDomain}
Explicit Primary Color: ${manifest.extractedDirectives.explicitPrimaryColor || 'None'}
Theme Preference: ${manifest.structuredInputs.themePreference}
Platform: ${manifest.structuredInputs.platform}

Return structured JSON conforming to DesignIntent schema.`

    const res = await openRouterClient.generate<any>({
      role: 'fast',
      messages: [
        { role: 'system', content: 'You analyze design system user requirements deeply into structured intent.' },
        { role: 'user', content: prompt },
      ],
    })

    if (res.data?.product?.category) {
      // Merge verified fields from LLM while preserving deterministic anchor guarantees
      deterministicResult.product.category.value = res.data.product.category || deterministicResult.product.category.value
      if (res.data.audience?.primary) {
        deterministicResult.audience.primary.value = res.data.audience.primary
      }
      if (res.data.brand?.personality) {
        deterministicResult.brand.personality.value = res.data.brand.personality
      }
    }
  } catch (err) {
    console.warn('[Intent Analyzer] LLM intent enrichment failed, using deterministic intent:', err)
  }

  return deterministicResult
}

