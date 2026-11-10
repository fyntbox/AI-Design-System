import { extractPromptColorIntent } from '@ds-os/design-core'

export interface DesignInputReference {
  id: string
  type: 'image' | 'document' | 'website' | 'figma'
  source: string
  extractedColors?: string[]
  extractedData?: Record<string, any>
}

export interface DesignInputConflict {
  field: string
  sourceA: string
  valueA: any
  sourceB: string
  valueB: any
  severity: 'warning' | 'contradiction'
  description: string
}

export interface DesignInputManifest {
  requestId: string
  rawPrompt: string
  structuredInputs: {
    projectName: string
    platform: 'web' | 'mobile' | 'both'
    framework: string
    styling: string
    themePreference: 'light' | 'dark' | 'both'
  }
  extractedDirectives: {
    explicitPrimaryColor?: string
    explicitSecondaryColor?: string
    detectedKeywords: string[]
    detectedDomain?: string
    isDarkFirst: boolean
    isCompactDensity: boolean
    hasMonochromeRequirement: boolean
  }
  conflicts: DesignInputConflict[]
  references: DesignInputReference[]
  existingDesignSystemId?: string
  createdAt: string
}

export interface RawInputPayload {
  rawPrompt: string
  projectName?: string
  platform?: 'web' | 'mobile' | 'both'
  framework?: string
  styling?: string
  themePreference?: 'light' | 'dark' | 'both'
  references?: DesignInputReference[]
  existingDesignSystemId?: string
}

/**
 * Normalizes multi-channel design requirements into a canonical DesignInputManifest
 * before passing to the Intent Understanding Agent.
 */
export function normalizeDesignInput(payload: RawInputPayload): DesignInputManifest {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
  const rawPrompt = (payload.rawPrompt || '').trim()

  // 1. Extract explicit color directives
  const colorIntent = extractPromptColorIntent(rawPrompt)
  const explicitPrimaryColor = colorIntent.primaryColor || undefined
  const explicitSecondaryColor = colorIntent.secondaryColor || undefined

  // 2. Keyword detection
  const lower = rawPrompt.toLowerCase()
  const detectedKeywords: string[] = []

  const domainKeywords: Record<string, string[]> = {
    Fintech: ['fintech', 'finance', 'trading', 'banking', 'wealth', 'crypto', 'payment'],
    SaaS: ['saas', 'b2b', 'dashboard', 'cloud', 'crm', 'enterprise', 'management'],
    Healthcare: ['health', 'medical', 'clinical', 'patient', 'doctor', 'hospital'],
    ECommerce: ['ecommerce', 'store', 'shop', 'retail', 'cart', 'checkout'],
    DeveloperTools: ['devtool', 'developer', 'console', 'infrastructure', 'cli', 'code'],
    Editorial: ['editorial', 'publishing', 'magazine', 'news', 'journal'],
  }

  let detectedDomain = 'SaaS'
  for (const [domain, words] of Object.entries(domainKeywords)) {
    if (words.some((w) => lower.includes(w))) {
      detectedDomain = domain
      detectedKeywords.push(domain)
      break
    }
  }

  const isDarkFirst =
    lower.includes('dark-first') ||
    lower.includes('dark mode primary') ||
    (lower.includes('dark') && !lower.includes('light'))
  const isCompactDensity =
    lower.includes('dense') ||
    lower.includes('compact') ||
    lower.includes('high data density') ||
    lower.includes('high density')
  const hasMonochromeRequirement =
    lower.includes('monochrome') ||
    lower.includes('grayscale') ||
    lower.includes('black and white only')

  // 3. Normalized structured inputs
  const structuredInputs = {
    projectName: payload.projectName?.trim() || `${detectedDomain} Design System`,
    platform: payload.platform || (lower.includes('mobile') && !lower.includes('web') ? 'mobile' : lower.includes('mobile') && lower.includes('web') ? 'both' : 'web'),
    framework: payload.framework || (lower.includes('next.js') || lower.includes('nextjs') ? 'next.js' : 'react'),
    styling: payload.styling || (lower.includes('tailwind') ? 'tailwind-v4' : 'tailwind-v4'),
    themePreference: payload.themePreference || (isDarkFirst ? 'dark' : lower.includes('light only') ? 'light' : 'both'),
  }

  // 4. Identify conflicting instructions
  const conflicts: DesignInputConflict[] = []

  // Check monochrome vs distinct status colors (Category D benchmark)
  if (hasMonochromeRequirement && (lower.includes('status') || lower.includes('distinguishable') || lower.includes('color'))) {
    conflicts.push({
      field: 'visualDirection.color',
      sourceA: 'Monochrome Directive',
      valueA: 'monochrome',
      sourceB: 'Status Differentiation Directive',
      valueB: 'distinct-color-indicators',
      severity: 'contradiction',
      description: 'Request demands monochrome palette but also distinguishable status indicators via color.',
    })
  }

  // Check structured theme preference vs prompt theme
  if (payload.themePreference === 'light' && isDarkFirst) {
    conflicts.push({
      field: 'themes',
      sourceA: 'Structured Form Input',
      valueA: 'light',
      sourceB: 'Natural Language Prompt',
      valueB: 'dark-first',
      severity: 'warning',
      description: 'Structured form selected light theme only, but prompt specified dark-first.',
    })
  }

  return {
    requestId,
    rawPrompt,
    structuredInputs,
    extractedDirectives: {
      explicitPrimaryColor,
      explicitSecondaryColor,
      detectedKeywords,
      detectedDomain,
      isDarkFirst,
      isCompactDensity,
      hasMonochromeRequirement,
    },
    conflicts,
    references: payload.references || [],
    existingDesignSystemId: payload.existingDesignSystemId,
    createdAt: new Date().toISOString(),
  }
}

