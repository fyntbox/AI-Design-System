import type { DesignSystemSpecification } from '@ds-os/design-core'
import type { DriftReport, VariableDriftItem } from './drift-detector'

export type ConflictResolutionPolicy = 'KEEP_WEB' | 'KEEP_FIGMA' | 'REVIEW_DIFF'

export interface ResolvedConflictItem {
  name: string
  collection: string
  action: 'OVERWRITE_FIGMA' | 'IMPORT_TO_WEB' | 'MANUAL_REVIEW'
  appliedValue: any
  message: string
}

export interface ConflictResolutionResult {
  policy: ConflictResolutionPolicy
  totalConflicts: number
  resolvedCount: number
  unresolvedCount: number
  actions: ResolvedConflictItem[]
  updatedSpec?: DesignSystemSpecification
  summary: string
}

/**
 * Resolves drift conflicts between Design System OS canonical spec and remote Figma document
 * according to the chosen conflict policy.
 */
export function resolvePublicationConflicts(
  policy: ConflictResolutionPolicy,
  canonicalSpec: DesignSystemSpecification,
  driftReport: DriftReport,
  manualSelections?: Record<string, 'WEB' | 'FIGMA'>
): ConflictResolutionResult {
  const conflictingItems = driftReport.items.filter((i) => i.status === 'MODIFIED' || i.status === 'ADDED')
  const actions: ResolvedConflictItem[] = []

  let updatedSpec: DesignSystemSpecification | undefined = undefined

  if (policy === 'KEEP_WEB') {
    // 1. KEEP_WEB: Canonical spec remains unchanged; Figma is instructed to update to canonical values
    for (const item of conflictingItems) {
      actions.push({
        name: item.name,
        collection: item.collection,
        action: 'OVERWRITE_FIGMA',
        appliedValue: item.canonicalValue,
        message: `Overwriting Figma override for ${item.name} with canonical value.`,
      })
    }
  } else if (policy === 'KEEP_FIGMA') {
    // 2. KEEP_FIGMA: Remote Figma values are accepted and merged into the canonical spec
    updatedSpec = JSON.parse(JSON.stringify(canonicalSpec))

    for (const item of conflictingItems) {
      if (item.figmaValue !== undefined && updatedSpec) {
        // Apply figma override to spec themes if semantic
        if (item.collection.toLowerCase().includes('semantic') && item.name.includes('/')) {
          const [role, element] = item.name.split('/')
          if (role && element && updatedSpec.themes?.light) {
            const roleObj = (updatedSpec.themes.light as any)[role]
            if (roleObj && typeof roleObj === 'object') {
              roleObj[element] = item.figmaValue
            }
          }
        }
      }

      actions.push({
        name: item.name,
        collection: item.collection,
        action: 'IMPORT_TO_WEB',
        appliedValue: item.figmaValue,
        message: `Imported Figma override for ${item.name} into canonical specification.`,
      })
    }
  } else {
    // 3. REVIEW_DIFF: Use manual selections map
    updatedSpec = JSON.parse(JSON.stringify(canonicalSpec))

    for (const item of conflictingItems) {
      const choice = manualSelections?.[item.name] || 'WEB'
      const isFigma = choice === 'FIGMA'

      if (isFigma && item.figmaValue !== undefined && updatedSpec) {
        if (item.collection.toLowerCase().includes('semantic') && item.name.includes('/')) {
          const [role, element] = item.name.split('/')
          if (role && element && updatedSpec.themes?.light) {
            const roleObj = (updatedSpec.themes.light as any)[role]
            if (roleObj && typeof roleObj === 'object') {
              roleObj[element] = item.figmaValue
            }
          }
        }
      }

      actions.push({
        name: item.name,
        collection: item.collection,
        action: isFigma ? 'IMPORT_TO_WEB' : 'OVERWRITE_FIGMA',
        appliedValue: isFigma ? item.figmaValue : item.canonicalValue,
        message: isFigma
          ? `User selected Figma value for ${item.name}.`
          : `User selected Web canonical value for ${item.name}.`,
      })
    }
  }

  return {
    policy,
    totalConflicts: conflictingItems.length,
    resolvedCount: actions.length,
    unresolvedCount: 0,
    actions,
    updatedSpec,
    summary: `Resolved ${actions.length} conflict(s) using ${policy} policy.`,
  }
}

