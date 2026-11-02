import type { DesignSystemSpecification } from '@ds-os/design-core'
import {
  mapTokensToFigmaCollections,
  type FigmaCollectionPayload,
  type FigmaVariablePayload,
  type FigmaColorValue,
  figmaColorToHex,
} from './variable-mapper'

export type DriftStatus = 'ADDED' | 'MODIFIED' | 'DELETED' | 'SYNCHRONIZED'

export interface VariableDriftItem {
  name: string
  collection: string
  status: DriftStatus
  mode?: string
  canonicalValue?: string | number | FigmaColorValue
  figmaValue?: string | number | FigmaColorValue
  message: string
}

export interface DriftReport {
  driftScore: number // 0 to 100 percentage
  synchronizedCount: number
  addedCount: number
  modifiedCount: number
  deletedCount: number
  totalCount: number
  timestamp: string
  items: VariableDriftItem[]
  summary: string
}

function areColorsEqual(c1: FigmaColorValue, c2: FigmaColorValue, tolerance = 0.02): boolean {
  return (
    Math.abs(c1.r - c2.r) <= tolerance &&
    Math.abs(c1.g - c2.g) <= tolerance &&
    Math.abs(c1.b - c2.b) <= tolerance
  )
}

function areValuesEqual(
  val1: string | number | FigmaColorValue | undefined,
  val2: string | number | FigmaColorValue | undefined
): boolean {
  if (val1 === undefined || val2 === undefined) return false
  if (typeof val1 === 'number' && typeof val2 === 'number') {
    return Math.abs(val1 - val2) < 0.001
  }
  if (typeof val1 === 'string' && typeof val2 === 'string') {
    return val1.trim() === val2.trim()
  }
  if (typeof val1 === 'object' && typeof val2 === 'object') {
    return areColorsEqual(val1 as FigmaColorValue, val2 as FigmaColorValue)
  }
  return false
}

function formatValue(val: string | number | FigmaColorValue | undefined): string {
  if (val === undefined) return 'none'
  if (typeof val === 'object') {
    return figmaColorToHex(val as FigmaColorValue)
  }
  return String(val)
}

/**
 * Compares current canonical design tokens against incoming Figma variable collections
 * to detect added, modified, deleted, and synchronized variables.
 * Per PRD §11 & §15: Deterministic drift comparison.
 */
export function detectFigmaDrift(
  spec: DesignSystemSpecification,
  figmaCollections: FigmaCollectionPayload[]
): DriftReport {
  const canonicalCollections = mapTokensToFigmaCollections(spec)

  // Build index of canonical variables: key -> { variable, collectionName, modes }
  const canonicalIndex = new Map<string, { variable: FigmaVariablePayload; collection: string }>()

  for (const col of canonicalCollections) {
    for (const v of col.variables) {
      if (v.valuesByMode) {
        for (const [mode, modeVal] of Object.entries(v.valuesByMode)) {
          const key = `${col.name}::${v.name}::${mode}`
          canonicalIndex.set(key, {
            variable: { ...v, value: modeVal },
            collection: col.name,
          })
        }
      } else {
        const key = `${col.name}::${v.name}::default`
        canonicalIndex.set(key, { variable: v, collection: col.name })
      }
    }
  }

  // Build index of Figma variables
  const figmaIndex = new Map<string, { variable: FigmaVariablePayload; collection: string; mode: string }>()

  for (const col of figmaCollections) {
    for (const v of col.variables) {
      if (v.valuesByMode) {
        for (const [mode, modeVal] of Object.entries(v.valuesByMode)) {
          const key = `${col.name}::${v.name}::${mode}`
          figmaIndex.set(key, {
            variable: { ...v, value: modeVal },
            collection: col.name,
            mode,
          })
        }
      } else {
        const key = `${col.name}::${v.name}::default`
        figmaIndex.set(key, { variable: v, collection: col.name, mode: 'default' })
      }
    }
  }

  const items: VariableDriftItem[] = []
  const processedFigmaKeys = new Set<string>()

  let synchronizedCount = 0
  let modifiedCount = 0
  let deletedCount = 0
  let addedCount = 0

  // 1. Check all canonical variables against Figma
  for (const [key, { variable: canonVar, collection }] of canonicalIndex.entries()) {
    const figmaEntry = figmaIndex.get(key)
    const mode = key.split('::')[2]

    if (figmaEntry) {
      processedFigmaKeys.add(key)
      const isEq = areValuesEqual(canonVar.value, figmaEntry.variable.value)

      if (isEq) {
        synchronizedCount++
        items.push({
          name: canonVar.name,
          collection,
          mode: mode !== 'default' ? mode : undefined,
          status: 'SYNCHRONIZED',
          canonicalValue: canonVar.value,
          figmaValue: figmaEntry.variable.value,
          message: `In sync: ${formatValue(canonVar.value)}`,
        })
      } else {
        modifiedCount++
        items.push({
          name: canonVar.name,
          collection,
          mode: mode !== 'default' ? mode : undefined,
          status: 'MODIFIED',
          canonicalValue: canonVar.value,
          figmaValue: figmaEntry.variable.value,
          message: `Value divergence: canonical (${formatValue(canonVar.value)}) vs Figma (${formatValue(figmaEntry.variable.value)})`,
        })
      }
    } else {
      deletedCount++
      items.push({
        name: canonVar.name,
        collection,
        mode: mode !== 'default' ? mode : undefined,
        status: 'DELETED',
        canonicalValue: canonVar.value,
        message: `Missing in Figma: canonical value is ${formatValue(canonVar.value)}`,
      })
    }
  }

  // 2. Check for added variables in Figma that don't exist in canonical
  for (const [key, { variable: figmaVar, collection, mode }] of figmaIndex.entries()) {
    if (!processedFigmaKeys.has(key)) {
      addedCount++
      items.push({
        name: figmaVar.name,
        collection,
        mode: mode !== 'default' ? mode : undefined,
        status: 'ADDED',
        figmaValue: figmaVar.value,
        message: `New variable in Figma: ${formatValue(figmaVar.value)}`,
      })
    }
  }

  const totalCount = synchronizedCount + modifiedCount + deletedCount + addedCount
  const driftScore = totalCount > 0 ? Math.round((synchronizedCount / totalCount) * 100) : 100

  let summary = ''
  if (driftScore === 100) {
    summary = `Design System is 100% synchronized with Figma (${totalCount} variables inspected).`
  } else if (driftScore > 75) {
    summary = `Minor drift detected (${driftScore}% synchronized). ${modifiedCount} modified, ${addedCount} added, ${deletedCount} missing in Figma.`
  } else {
    summary = `Significant design drift detected (${driftScore}% synchronized). ${modifiedCount} modified, ${addedCount} added, ${deletedCount} missing in Figma.`
  }

  return {
    driftScore,
    synchronizedCount,
    addedCount,
    modifiedCount,
    deletedCount,
    totalCount,
    timestamp: new Date().toISOString(),
    items,
    summary,
  }
}

