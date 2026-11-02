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

