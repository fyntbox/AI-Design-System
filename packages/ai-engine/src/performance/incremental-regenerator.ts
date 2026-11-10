import {
  type DesignSystemSpecification,
  generateHarmonious11StepScale,
} from '@ds-os/design-core'
import { qualityGateEngine, type QualityGateReport } from '../quality/quality-gates'

export interface IncrementalUpdateResult {
  updatedSpecification: DesignSystemSpecification
  affectedTokens: string[]
  affectedComponents: string[]
  preservedSections: string[]
  validation: QualityGateReport
  latencyMs: number
}

export class IncrementalRegenerator {
  /**
   * Incrementally recalculates dependent semantic tokens and components
   * when a single foundation token is modified, preserving all unaffected artifacts.
   */
  public updatePrimaryColor(
    spec: DesignSystemSpecification,
    newPrimaryHex: string
  ): IncrementalUpdateResult {
    const start = Date.now()
    const updated: DesignSystemSpecification = JSON.parse(JSON.stringify(spec))

    // 1. Re-anchor primary scale
    const newPrimaryScale = generateHarmonious11StepScale(newPrimaryHex, '600')
    if (!updated.foundations.colors) updated.foundations.colors = {} as any
    if (!updated.foundations.colors.brand) updated.foundations.colors.brand = { primary: {}, secondary: {} } as any
    updated.foundations.colors.brand.primary = newPrimaryScale

    const p600 = newPrimaryScale['600'] || newPrimaryHex
    const p700 = newPrimaryScale['700'] || p600
    const p500 = newPrimaryScale['500'] || p600
    const p400 = newPrimaryScale['400'] || p500

    // 2. Update dependent semantic themes
    if (updated.themes?.light) {
      updated.themes.light.action = {
        ...updated.themes.light.action,
        primary: p600,
        primaryHover: p700,
      }
      if (updated.themes.light.focus) {
        updated.themes.light.focus.ring = p600
      }
    }

    if (updated.themes?.dark) {
      updated.themes.dark.action = {
        ...updated.themes.dark.action,
        primary: p500,
        primaryHover: p400,
      }
      if (updated.themes.dark.focus) {
        updated.themes.dark.focus.ring = p500
      }
    }

    const affectedTokens = [
      'foundations.colors.brand.primary.*',
      'themes.light.action.primary',
      'themes.light.action.primaryHover',
      'themes.light.focus.ring',
      'themes.dark.action.primary',
      'themes.dark.action.primaryHover',
      'themes.dark.focus.ring',
    ]

    // Determine affected components (those using primary action tokens)
    const affectedComponents = updated.components
      .filter((c) => c.category === 'actions' || c.name === 'Button' || c.name === 'Badge' || c.name === 'Input')
      .map((c) => c.name)

    const preservedSections = [
      'foundations.typography',
      'foundations.spacing',
      'foundations.radius',
      'foundations.motion',
      'foundations.grids',
      'components.surfaces',
      'components.data-display',
    ]

    // Re-validate strictly the modified system
    const validation = qualityGateEngine.auditDesignSystem(updated)

    return {
      updatedSpecification: updated,
      affectedTokens,
      affectedComponents,
      preservedSections,
      validation,
      latencyMs: Date.now() - start,
    }
  }
}

export const incrementalRegenerator = new IncrementalRegenerator()
