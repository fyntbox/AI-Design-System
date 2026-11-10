/**
 * Deterministic color utilities & WCAG contrast calculation.
 * Per PRD §3.1: "Never use AI for deterministic operations like contrast checking."
 */

export interface RgbColor {
  r: number
  g: number
  b: number
}

export interface HslColor {
  h: number
  s: number
  l: number
}

/**
 * Converts a 3, 6, or 8-digit hex code to RGB numbers (0-255).
 */
export function hexToRgb(hex: string): RgbColor {
  let cleanHex = hex.replace('#', '').trim()
  if (cleanHex.length === 3) {
    cleanHex = cleanHex
      .split('')
      .map((c) => c + c)
      .join('')
  }
  const num = parseInt(cleanHex.substring(0, 6), 16)
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  }
}

/**
 * Converts RGB to HSL.
 */
export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rNorm = r / 255
  const gNorm = g / 255
  const bNorm = b / 255
  const max = Math.max(rNorm, gNorm, bNorm)
  const min = Math.min(rNorm, gNorm, bNorm)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case rNorm:
        h = (gNorm - bNorm) / d + (gNorm < bNorm ? 6 : 0)
        break
      case gNorm:
        h = (bNorm - rNorm) / d + 2
        break
      case bNorm:
        h = (rNorm - gNorm) / d + 4
        break
    }
    h /= 6
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

/**
 * Calculates the relative luminance of a color per WCAG 2.1 specs.
 * https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 */
export function getRelativeLuminance({ r, g, b }: RgbColor): number {
  const transform = (val: number) => {
    const c = val / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  }
  const sR = transform(r)
  const sG = transform(g)
  const sB = transform(b)
  return 0.2126 * sR + 0.7152 * sG + 0.0722 * sB
}

/**
 * Calculates the contrast ratio between two colors per WCAG 2.1.
 * Ratio is between 1:1 and 21:1.
 */
export function getContrastRatio(color1Hex: string, color2Hex: string): number {
  const lum1 = getRelativeLuminance(hexToRgb(color1Hex))
  const lum2 = getRelativeLuminance(hexToRgb(color2Hex))
  const lighter = Math.max(lum1, lum2)
  const darker = Math.min(lum1, lum2)
  const ratio = (lighter + 0.05) / (darker + 0.05)
  return Math.round(ratio * 100) / 100
}

export type WcagCompliance = 'AAA' | 'AA' | 'FAIL'

/**
 * Evaluates WCAG compliance for text.
 * normal text: AA >= 4.5, AAA >= 7.0
 * large text: AA >= 3.0, AAA >= 4.5
 */
export function checkWcagCompliance(
  foregroundHex: string,
  backgroundHex: string,
  isLargeText: boolean = false
): {
  ratio: number
  level: WcagCompliance
  isAccessible: boolean
} {
  const ratio = getContrastRatio(foregroundHex, backgroundHex)
  const aaThreshold = isLargeText ? 3.0 : 4.5
  const aaaThreshold = isLargeText ? 4.5 : 7.0

  let level: WcagCompliance = 'FAIL'
  if (ratio >= aaaThreshold) {
    level = 'AAA'
  } else if (ratio >= aaThreshold) {
    level = 'AA'
  }

  return {
    ratio,
    level,
    isAccessible: ratio >= aaThreshold,
  }
}

/**
 * Converts HSL to RGB.
 */
export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  const hNorm = ((h % 360 + 360) % 360) / 360
  const sNorm = Math.max(0, Math.min(100, s)) / 100
  const lNorm = Math.max(0, Math.min(100, l)) / 100

  if (sNorm === 0) {
    const val = Math.round(lNorm * 255)
    return { r: val, g: val, b: val }
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tNorm = t
    if (tNorm < 0) tNorm += 1
    if (tNorm > 1) tNorm -= 1
    if (tNorm < 1 / 6) return p + (q - p) * 6 * tNorm
    if (tNorm < 1 / 2) return q
    if (tNorm < 2 / 3) return p + (q - p) * (2 / 3 - tNorm) * 6
    return p
  }

  const q = lNorm < 0.5 ? lNorm * (1 + sNorm) : lNorm + sNorm - lNorm * sNorm
  const p = 2 * lNorm - q

  return {
    r: Math.round(hue2rgb(p, q, hNorm + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hNorm) * 255),
    b: Math.round(hue2rgb(p, q, hNorm - 1 / 3) * 255),
  }
}

/**
 * Converts HSL to Hex.
 */
export function hslToHex(hsl: HslColor): string {
  const { r, g, b } = hslToRgb(hsl)
  const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toLowerCase()
}

/**
 * Generates an 11-step harmonic palette scale anchored around the given hex.
 * Guarantees monotonic lightness progression and exact preservation of the anchor hex.
 */
export function generateHarmonious11StepScale(
  baseHex: string,
  anchorStep: '500' | '600' = '600'
): Record<string, string> {
  const rgb = hexToRgb(baseHex)
  const { h, s, l: baseL } = rgbToHsl(rgb)
  const cleanHex = baseHex.trim().toLowerCase()
  const normalizedHex = cleanHex.startsWith('#') ? cleanHex : `#${cleanHex}`

  const steps = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']
  const anchorIdx = steps.indexOf(anchorStep) >= 0 ? steps.indexOf(anchorStep) : 6

  const scale: Record<string, string> = {}

  steps.forEach((step, idx) => {
    if (step === anchorStep) {
      scale[step] = normalizedHex
      return
    }

    let l: number
    let stepS = s

    if (idx < anchorIdx) {
      // Highlights: interpolate from 97% down to baseL
      const t = idx / anchorIdx
      l = Math.round(97 - t * (97 - baseL))
      if (idx === 0) stepS = Math.max(25, Math.round(s * 0.7))
      else if (idx === 1) stepS = Math.max(35, Math.round(s * 0.8))
    } else {
      // Shadows: interpolate from baseL down to 10%
      const t = (idx - anchorIdx) / (steps.length - 1 - anchorIdx)
      l = Math.round(baseL - t * (baseL - 10))
      if (step === '950') stepS = Math.max(25, Math.round(s * 0.85))
    }

    scale[step] = hslToHex({ h, s: stepS, l: Math.max(5, Math.min(99, l)) })
  })

  scale[anchorStep] = normalizedHex
  return scale
}

export interface ExtractedPromptIntent {
  primaryColor?: string
  primaryColorName?: string
  secondaryColor?: string
  secondaryColorName?: string
  neutralTemperature?: 'slate' | 'zinc' | 'neutral' | 'stone'
  fontPreference?: string
  fontMood?: string
  hasAiComponents?: boolean
}

/**
 * Deterministically extracts brand colors, fonts, and UI requirements directly from user text.
 * Ensures the AI generation pipeline never ignores explicit user-provided specifications.
 */
export function extractPromptColorIntent(text: string): ExtractedPromptIntent {
  const result: ExtractedPromptIntent = {}
  if (!text) return result

  // Clean helper to sanitize extracted color names
  const cleanColorName = (raw?: string): string | undefined => {
    if (!raw) return undefined
    return raw
      .trim()
      .replace(/^(?:use|with|and|the|as|color)\s+/i, '')
      .trim()
  }

  // Normalize markdown decorators (bold, code, quotes) so regex patterns match cleanly
  const normalizedText = text.replace(/[*_`"']/g, ' ')

  const hexMatches = Array.from(normalizedText.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)).map((m) =>
    m[0].toLowerCase()
  )

  // Explicit primary patterns
  const primaryRegex = /(?:primary(?:\s+brand)?(?:\s+color)?|brand\s+color|main\s+color)\s*[:=\-]?\s*[^#\n\r]*?(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})/i
  const primaryBeforeRegex = /\b([a-zA-Z]+(?:\s+[a-zA-Z]+){0,2})\s*\((#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})\)[^#\n\r]*?(?:as\s+(?:the\s+)?primary|for\s+primary|primary)/i
  const hexAsPrimaryRegex = /(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})\s*(?:as\s+(?:the\s+)?primary|for\s+primary|primary\s+brand)/i

  const primaryMatch = normalizedText.match(primaryRegex)
  const primaryBeforeMatch = normalizedText.match(primaryBeforeRegex)
  const hexAsPrimaryMatch = normalizedText.match(hexAsPrimaryRegex)

  if (primaryBeforeMatch?.[2]) {
    result.primaryColor = primaryBeforeMatch[2].toLowerCase()
    result.primaryColorName = cleanColorName(primaryBeforeMatch[1])
  } else if (hexAsPrimaryMatch?.[1]) {
    result.primaryColor = hexAsPrimaryMatch[1].toLowerCase()
  } else if (primaryMatch?.[1]) {
    result.primaryColor = primaryMatch[1].toLowerCase()
  }

  // Explicit secondary / accent patterns
  const secondaryRegex = /(?:secondary(?:\s+brand)?(?:\s+color)?|accent\s+color|secondary\s+color)\s*[:=\-]?\s*[^#\n\r]*?(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})/i
  const secondaryBeforeRegex = /\b([a-zA-Z]+(?:\s+[a-zA-Z]+){0,2})\s*\((#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})\)[^#\n\r]*?(?:as\s+(?:the\s+)?secondary|for\s+secondary|secondary|accent)/i
  const hexAsSecondaryRegex = /(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})\s*(?:as\s+(?:the\s+)?secondary|for\s+secondary|secondary\s+brand|as\s+accent)/i

  const secondaryMatch = normalizedText.match(secondaryRegex)
  const secondaryBeforeMatch = normalizedText.match(secondaryBeforeRegex)
  const hexAsSecondaryMatch = normalizedText.match(hexAsSecondaryRegex)

  if (secondaryBeforeMatch?.[2]) {
    result.secondaryColor = secondaryBeforeMatch[2].toLowerCase()
    result.secondaryColorName = cleanColorName(secondaryBeforeMatch[1])
  } else if (hexAsSecondaryMatch?.[1]) {
    result.secondaryColor = hexAsSecondaryMatch[1].toLowerCase()
  } else if (secondaryMatch?.[1]) {
    result.secondaryColor = secondaryMatch[1].toLowerCase()
  }

  // Fallback to distinct hex matches in prompt
  if (!result.primaryColor && hexMatches.length > 0 && hexMatches[0]) {
    result.primaryColor = hexMatches[0]
  }
  if (!result.secondaryColor && hexMatches.length > 1) {
    const secondHex = hexMatches.find((h) => h !== result.primaryColor)
    if (secondHex) result.secondaryColor = secondHex
  }

  // Named color fallbacks
  if (!result.primaryColor) {
    if (/electric\s+indigo|indigo/i.test(normalizedText)) result.primaryColor = '#635bff'
    else if (/vibrant\s+cyan|cyan/i.test(normalizedText)) result.primaryColor = '#06b6d4'
    else if (/violet|purple/i.test(normalizedText)) result.primaryColor = '#8b5cf6'
    else if (/blue/i.test(normalizedText)) result.primaryColor = '#2563eb'
    else if (/emerald|green/i.test(normalizedText)) result.primaryColor = '#10b981'
    else if (/rose|crimson|red/i.test(normalizedText)) result.primaryColor = '#f43f5e'
    else if (/orange|amber/i.test(normalizedText)) result.primaryColor = '#f59e0b'
    else if (/teal/i.test(normalizedText)) result.primaryColor = '#0d9488'
  }

  if (!result.secondaryColor) {
    if ((/vibrant\s+cyan|cyan/i.test(normalizedText) || /teal/i.test(normalizedText)) && result.primaryColor !== '#06b6d4') result.secondaryColor = '#06b6d4'
    else if (/electric\s+indigo|indigo/i.test(normalizedText) && result.primaryColor !== '#635bff') result.secondaryColor = '#635bff'
    else if (/violet|purple/i.test(normalizedText) && result.primaryColor !== '#8b5cf6') result.secondaryColor = '#8b5cf6'
    else if (/emerald|green/i.test(normalizedText) && result.primaryColor !== '#10b981') result.secondaryColor = '#10b981'
    else if (/amber|orange/i.test(normalizedText) && result.primaryColor !== '#f59e0b') result.secondaryColor = '#f59e0b'
  }

  // Neutral temperature
  if (/slate|cool/i.test(normalizedText)) result.neutralTemperature = 'slate'
  else if (/stone|warm/i.test(normalizedText)) result.neutralTemperature = 'stone'
  else if (/zinc/i.test(normalizedText)) result.neutralTemperature = 'zinc'
  else if (/neutral|gray|grey/i.test(normalizedText)) result.neutralTemperature = 'neutral'

  // Typography
  if (/inter/i.test(normalizedText) && /geist/i.test(normalizedText)) {
    result.fontPreference = 'Inter, Geist, ui-sans-serif, system-ui, sans-serif'
    result.fontMood = 'clean-sans'
  } else if (/geist/i.test(normalizedText)) {
    result.fontPreference = 'Geist, ui-sans-serif, system-ui, sans-serif'
    result.fontMood = 'clean-sans'
  } else if (/inter/i.test(normalizedText)) {
    result.fontPreference = 'Inter, ui-sans-serif, system-ui, sans-serif'
    result.fontMood = 'clean-sans'
  }

  // AI-first components flag
  if (/ai[- ]first|chat|prompt editor|agent activity|streaming|generation progress|recommendation/i.test(normalizedText)) {
    result.hasAiComponents = true
  }

  return result
}

