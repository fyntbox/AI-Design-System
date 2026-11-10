import type { DesignSystemSpecification } from '@ds-os/design-core'
import {
  type FigmaCollectionPayload,
  type FigmaColorValue,
  figmaColorToHex,
} from './variable-mapper'

export interface FigmaImportResult {
  updatedSpec: DesignSystemSpecification
  changes: string[]
  importedCount: number
}

/**
 * Reconciles incoming Figma variable collections back into the canonical DesignSystemSpecification.
 * Supports bidirectional synchronization per PRD §11 & §15.
 */
export function importFigmaVariables(
  figmaCollections: FigmaCollectionPayload[],
  currentSpec: DesignSystemSpecification
): FigmaImportResult {
  // Deep clone specification to prevent accidental mutations
  const updatedSpec: DesignSystemSpecification = JSON.parse(JSON.stringify(currentSpec))
  const changes: string[] = []
  let importedCount = 0

  for (const collection of figmaCollections) {
    for (const v of collection.variables) {
      importedCount++

      // 1. Spacing & Radius variables
      if (v.name.startsWith('spacing/') && typeof v.value === 'number') {
        const step = v.name.replace('spacing/', '')
        if (updatedSpec.foundations.spacing?.scale) {
          const oldVal = (updatedSpec.foundations.spacing.scale as Record<string, string>)[step]
          const newVal = `${v.value}px`
          if (oldVal !== newVal) {
            ;(updatedSpec.foundations.spacing.scale as Record<string, string>)[step] = newVal
            changes.push(`Updated spacing.${step}: ${oldVal} → ${newVal}`)
          }
        }
      } else if (v.name.startsWith('radius/') && typeof v.value === 'number') {
        const step = v.name.replace('radius/', '')
        if (updatedSpec.foundations.spacing?.radius) {
          const oldVal = (updatedSpec.foundations.spacing.radius as Record<string, string>)[step]
          const newVal = `${v.value}px`
          if (oldVal !== newVal) {
            ;(updatedSpec.foundations.spacing.radius as Record<string, string>)[step] = newVal
            changes.push(`Updated radius.${step}: ${oldVal} → ${newVal}`)
          }
        }
      }

      // 2. Semantic Colors variables
      if (collection.name === 'Semantic Colors' && v.resolvedType === 'COLOR') {
        const parts = v.name.split('/')
        if (parts.length === 2 && parts[0] && parts[1] && updatedSpec.themes) {
          const group = parts[0]
          const key = parts[1]

          const applyColor = (mode: 'light' | 'dark', colorVal: FigmaColorValue) => {
            const hex = figmaColorToHex(colorVal)
            const targetGroup = (updatedSpec.themes[mode] as any)?.[group]
            if (targetGroup && typeof targetGroup === 'object') {
              const oldHex = targetGroup[key]
              if (oldHex && oldHex.toLowerCase() !== hex) {
                targetGroup[key] = hex
                changes.push(`Updated ${mode} theme ${group}.${key}: ${oldHex} → ${hex}`)
              }
            }
          }

          if (v.valuesByMode) {
            if (v.valuesByMode['Light'] && typeof v.valuesByMode['Light'] === 'object') {
              applyColor('light', v.valuesByMode['Light'] as FigmaColorValue)
            }
            if (v.valuesByMode['Dark'] && typeof v.valuesByMode['Dark'] === 'object') {
              applyColor('dark', v.valuesByMode['Dark'] as FigmaColorValue)
            }
          } else if (typeof v.value === 'object') {
            applyColor('light', v.value as FigmaColorValue)
          }
        }
      }

      // 3. Color Primitives
      if (collection.name === 'Primitives' && v.resolvedType === 'COLOR') {
        if (v.name.startsWith('primary/') && typeof v.value === 'object') {
          const step = v.name.replace('primary/', '')
          const hex = figmaColorToHex(v.value as FigmaColorValue)
          const primaryScale = updatedSpec.foundations.colors.brand?.primary as Record<string, string>
          if (primaryScale && primaryScale[step] !== hex) {
            primaryScale[step] = hex
            changes.push(`Updated primitive primary.${step}: ${hex}`)
          }
        } else if (v.name.startsWith('neutral/') && typeof v.value === 'object') {
          const step = v.name.replace('neutral/', '')
          const hex = figmaColorToHex(v.value as FigmaColorValue)
          const neutralScale = updatedSpec.foundations.colors.neutral as Record<string, string>
          if (neutralScale && neutralScale[step] !== hex) {
            neutralScale[step] = hex
            changes.push(`Updated primitive neutral.${step}: ${hex}`)
          }
        }
      }
    }
  }

  return {
    updatedSpec,
    changes,
    importedCount,
  }
}
