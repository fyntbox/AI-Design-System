import {
  generateHarmonious11StepScale,
  getContrastRatio,
  checkWcagCompliance,
  hexToRgb,
  type ColorScale,
  type ColorDefinition,
} from '@dso/design-system-core'
import type { ColorFoundations } from '@dso/schemas'

export interface ColorScaleResult {
  scale: ColorScale
  anchorHex: string
  anchorStep: '500' | '600'
  contrastOnWhite: number
  contrastOnBlack: number
}

/**
 * Deterministic color engine producing harmonic 11-step scales
 * and checking accessibility compliance.
 */
export function generateColorScale(
  anchorHex: string,
  anchorStep: '500' | '600' = '600'
): ColorScaleResult {
  const scale = generateHarmonious11StepScale(anchorHex, anchorStep)
  const hex = scale[anchorStep] || anchorHex
  const contrastOnWhite = getContrastRatio(hex, '#FFFFFF')
  const contrastOnBlack = getContrastRatio(hex, '#000000')

  return {
    scale,
    anchorHex,
    anchorStep,
    contrastOnWhite,
    contrastOnBlack,
  }
}

export function generateColorPalette(
  brandHex: string = '#635BFF',
  neutralHex: string = '#64748B'
): ColorFoundations {
  const brandScale = generateHarmonious11StepScale(brandHex)
  const neutralScale = generateHarmonious11StepScale(neutralHex)
  const successScale = generateHarmonious11StepScale('#10B981')
  const warningScale = generateHarmonious11StepScale('#F59E0B')
  const dangerScale = generateHarmonious11StepScale('#EF4444')
  const infoScale = generateHarmonious11StepScale('#3B82F6')

  return {
    brand: {
      primary: brandScale,
    },
    neutral: neutralScale,
    status: {
      success: successScale,
      warning: warningScale,
      danger: dangerScale,
      info: infoScale,
    },
  }
}

export function buildColorDefinition(
  name: string,
  value: string,
  backgroundHex: string = '#FFFFFF'
): ColorDefinition {
  const ratio = getContrastRatio(value, backgroundHex)
  const compliance = checkWcagCompliance(value, backgroundHex, false)

  return {
    name,
    value,
    contrastRatio: Math.round(ratio * 100) / 100,
    wcagLevel: compliance.level,
    isLocked: false,
  }
}

export { generateHarmonious11StepScale, getContrastRatio, checkWcagCompliance, hexToRgb }
