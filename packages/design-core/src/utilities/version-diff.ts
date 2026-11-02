import type { DesignSystemSpecification } from '../schemas/design-system.schema'

export type DiffChangeType = 'ADDED' | 'MODIFIED' | 'REMOVED' | 'UNCHANGED'
export type DiffSeverity = 'MAJOR' | 'MINOR' | 'PATCH' | 'NONE'

export interface TokenDiffItem {
  path: string
  category: 'color' | 'typography' | 'spacing' | 'radius' | 'grid' | 'component' | 'motion'
  changeType: DiffChangeType
  oldValue?: any
  newValue?: any
  description: string
}

export interface VersionDiffReport {
  fromVersion: string
  toVersion: string
  totalChanges: number
  addedCount: number
  modifiedCount: number
  removedCount: number
  severity: DiffSeverity
  suggestedSemverBump: 'major' | 'minor' | 'patch'
  items: TokenDiffItem[]
  summary: string
}

export interface VersionSnapshotRecord {
  id: string
  projectId: string
  version: string
  snapshot: DesignSystemSpecification
  changeSummary: string
  releaseNotes?: string
  isDraft: boolean
  createdAt: string
  createdBy: string
}

export interface SyncAuditLog {
  id: string
  projectId: string
  target: 'FIGMA' | 'MCP' | 'LOCAL' | 'PLATFORM'
  action: string
  details: string
  timestamp: string
  user: string
}

/**
 * Increments a semver string by major, minor, or patch step.
 */
export function incrementSemver(
  currentVersion: string,
  bump: 'major' | 'minor' | 'patch'
): string {
  const clean = currentVersion.replace(/^v/, '').trim()
  const parts = clean.split('.').map((p) => parseInt(p, 10))

  let major = !isNaN(parts[0]!) ? parts[0]! : 0
  let minor = !isNaN(parts[1]!) ? parts[1]! : 0
  let patch = !isNaN(parts[2]!) ? parts[2]! : 0

  if (bump === 'major') {
    major += 1
    minor = 0
    patch = 0
  } else if (bump === 'minor') {
    minor += 1
    patch = 0
  } else {
    patch += 1
  }

  return `${major}.${minor}.${patch}`
}

function flattenTokenMap(
  obj: any,
  prefix = ''
): Map<string, { value: any; raw: any }> {
  const result = new Map<string, { value: any; raw: any }>()
  if (!obj || typeof obj !== 'object') return result

  for (const [key, val] of Object.entries(obj)) {
    const fullPath = prefix ? `${prefix}.${key}` : key
    if (val && typeof val === 'object') {
      if ('value' in val) {
        result.set(fullPath, { value: val.value, raw: val })
      } else {
        const nested = flattenTokenMap(val, fullPath)
        for (const [nKey, nVal] of nested.entries()) {
          result.set(nKey, nVal)
        }
      }
    } else {
      result.set(fullPath, { value: val, raw: val })
    }
  }

  return result
}

/**
 * Deeply compares two DesignSystemSpecifications and produces an itemized diff.
 * Per PRD §13 & §15: Token-level and component-level change detection.
 */
export function calculateVersionDiff(
  oldSpec: DesignSystemSpecification,
  newSpec: DesignSystemSpecification,
  fromVersion = oldSpec.version || '1.0.0',
  toVersion = newSpec.version || 'Draft'
): VersionDiffReport {
  const items: TokenDiffItem[] = []

  // 1. Compare Semantic Colors (Light & Dark)
  const compareTheme = (mode: 'light' | 'dark') => {
    const oldTheme = oldSpec.themes?.[mode]
    const newTheme = newSpec.themes?.[mode]
    if (!oldTheme && !newTheme) return

    const groups = ['background', 'surface', 'text', 'border', 'action', 'status', 'focus'] as const

    for (const group of groups) {
      const oldGroup = (oldTheme as any)?.[group] || {}
      const newGroup = (newTheme as any)?.[group] || {}

      const allKeys = Array.from(new Set([...Object.keys(oldGroup), ...Object.keys(newGroup)]))

      for (const key of allKeys) {
        const oldVal = oldGroup[key]
        const newVal = newGroup[key]
        const path = `color.${mode}.${group}.${key}`

        if (oldVal === undefined && newVal !== undefined) {
          items.push({
            path,
            category: 'color',
            changeType: 'ADDED',
            newValue: newVal,
            description: `Added ${mode} semantic token ${group}.${key}`,
          })
        } else if (oldVal !== undefined && newVal === undefined) {
          items.push({
            path,
            category: 'color',
            changeType: 'REMOVED',
            oldValue: oldVal,
            description: `Removed ${mode} semantic token ${group}.${key}`,
          })
        } else if (oldVal !== newVal) {
          items.push({
            path,
            category: 'color',
            changeType: 'MODIFIED',
            oldValue: oldVal,
            newValue: newVal,
            description: `Modified ${mode} token ${group}.${key} (${oldVal} → ${newVal})`,
          })
        }
      }
    }
  }

  compareTheme('light')
  compareTheme('dark')

  // 2. Compare Tokens (if generic tokens object is present on specs)
  const oldTokens = (oldSpec as any).tokens
  const newTokens = (newSpec as any).tokens
  if (oldTokens || newTokens) {
    const oldFlat = flattenTokenMap(oldTokens)
    const newFlat = flattenTokenMap(newTokens)

    const allKeys = Array.from(new Set([...oldFlat.keys(), ...newFlat.keys()]))
    for (const key of allKeys) {
      const oldEntry = oldFlat.get(key)
      const newEntry = newFlat.get(key)
      const category: TokenDiffItem['category'] = key.startsWith('color')
        ? 'color'
        : key.startsWith('typography')
        ? 'typography'
        : key.startsWith('spacing')
        ? 'spacing'
        : 'color'

      if (!oldEntry && newEntry) {
        items.push({
          path: key,
          category,
          changeType: 'ADDED',
          newValue: newEntry.value,
          description: `Added token ${key} (${newEntry.value})`,
        })
      } else if (oldEntry && !newEntry) {
        items.push({
          path: key,
          category,
          changeType: 'REMOVED',
          oldValue: oldEntry.value,
          description: `Removed token ${key}`,
        })
      } else if (oldEntry && newEntry && oldEntry.value !== newEntry.value) {
        items.push({
          path: key,
          category,
          changeType: 'MODIFIED',
          oldValue: oldEntry.value,
          newValue: newEntry.value,
          description: `Modified token ${key} (${oldEntry.value} → ${newEntry.value})`,
        })
      }
    }
  }

  // 3. Compare Spacing & Radius
  const oldSpacing = oldSpec.foundations?.spacing?.scale || {}
  const newSpacing = newSpec.foundations?.spacing?.scale || {}
  const allSpacingKeys = Array.from(new Set([...Object.keys(oldSpacing), ...Object.keys(newSpacing)]))

  for (const step of allSpacingKeys) {
    const oldVal = (oldSpacing as any)[step]
    const newVal = (newSpacing as any)[step]
    const path = `spacing.${step}`

    if (oldVal === undefined && newVal !== undefined) {
      items.push({
        path,
        category: 'spacing',
        changeType: 'ADDED',
        newValue: newVal,
        description: `Added spacing step ${step} (${newVal})`,
      })
    } else if (oldVal !== undefined && newVal === undefined) {
      items.push({
        path,
        category: 'spacing',
        changeType: 'REMOVED',
        oldValue: oldVal,
        description: `Removed spacing step ${step}`,
      })
    } else if (oldVal !== newVal) {
      items.push({
        path,
        category: 'spacing',
        changeType: 'MODIFIED',
        oldValue: oldVal,
        newValue: newVal,
        description: `Modified spacing step ${step} (${oldVal} → ${newVal})`,
      })
    }
  }

  // Radius
  const oldRadius = oldSpec.foundations?.spacing?.radius || {}
  const newRadius = newSpec.foundations?.spacing?.radius || {}
  const allRadiusKeys = Array.from(new Set([...Object.keys(oldRadius), ...Object.keys(newRadius)]))

  for (const step of allRadiusKeys) {
    const oldVal = (oldRadius as any)[step]
    const newVal = (newRadius as any)[step]
    const path = `radius.${step}`

    if (oldVal === undefined && newVal !== undefined) {
      items.push({
        path,
        category: 'radius',
        changeType: 'ADDED',
        newValue: newVal,
        description: `Added border radius ${step} (${newVal})`,
      })
    } else if (oldVal !== undefined && newVal === undefined) {
      items.push({
        path,
        category: 'radius',
        changeType: 'REMOVED',
        oldValue: oldVal,
        description: `Removed border radius ${step}`,
      })
    } else if (oldVal !== newVal) {
      items.push({
        path,
        category: 'radius',
        changeType: 'MODIFIED',
        oldValue: oldVal,
        newValue: newVal,
        description: `Modified border radius ${step} (${oldVal} → ${newVal})`,
      })
    }
  }

  // 4. Compare Components
  const oldComps = oldSpec.components || []
  const newComps = newSpec.components || []

  const oldCompMap = new Map(oldComps.map((c) => [c.name.toLowerCase(), c]))
  const newCompMap = new Map(newComps.map((c) => [c.name.toLowerCase(), c]))

  for (const [name, oldComp] of oldCompMap.entries()) {
    const newComp = newCompMap.get(name)
    if (!newComp) {
      items.push({
        path: `component.${oldComp.name}`,
        category: 'component',
        changeType: 'REMOVED',
        oldValue: oldComp.name,
        description: `Removed component "${oldComp.name}"`,
      })
    } else {
      // Check variants
      const oldVarStr = JSON.stringify(oldComp.variants || [])
      const newVarStr = JSON.stringify(newComp.variants || [])
      if (oldVarStr !== newVarStr) {
        items.push({
          path: `component.${newComp.name}.variants`,
          category: 'component',
          changeType: 'MODIFIED',
          oldValue: oldComp.variants,
          newValue: newComp.variants,
          description: `Updated variants for ${newComp.name}`,
        })
      }

      // Check props
      const oldPropsStr = JSON.stringify((oldComp as any).props || [])
      const newPropsStr = JSON.stringify((newComp as any).props || [])
      if (oldPropsStr !== newPropsStr) {
        items.push({
          path: `component.${newComp.name}.props`,
          category: 'component',
          changeType: 'MODIFIED',
          oldValue: (oldComp as any).props,
          newValue: (newComp as any).props,
          description: `Updated props for ${newComp.name}`,
        })
      }

      // Check accessibility
      const oldA11yStr = JSON.stringify(oldComp.accessibility || {})
      const newA11yStr = JSON.stringify(newComp.accessibility || {})
      if (oldA11yStr !== newA11yStr) {
        items.push({
          path: `component.${newComp.name}.accessibility`,
          category: 'component',
          changeType: 'MODIFIED',
          oldValue: oldComp.accessibility,
          newValue: newComp.accessibility,
          description: `Updated accessibility for ${newComp.name}`,
        })
      }
    }
  }

  for (const [name, newComp] of newCompMap.entries()) {
    if (!oldCompMap.has(name)) {
      items.push({
        path: `component.${newComp.name}`,
        category: 'component',
        changeType: 'ADDED',
        newValue: newComp.name,
        description: `Added new component "${newComp.name}" (${newComp.category})`,
      })
    }
  }

  // 5. Counts & Severity
  const addedCount = items.filter((i) => i.changeType === 'ADDED').length
  const modifiedCount = items.filter((i) => i.changeType === 'MODIFIED').length
  const removedCount = items.filter((i) => i.changeType === 'REMOVED').length
  const totalChanges = addedCount + modifiedCount + removedCount

  let severity: DiffSeverity = 'NONE'
  let suggestedSemverBump: 'major' | 'minor' | 'patch' = 'patch'

  if (removedCount > 0) {
    severity = 'MAJOR'
    suggestedSemverBump = 'major'
  } else if (addedCount > 0) {
    severity = 'MINOR'
    suggestedSemverBump = 'minor'
  } else if (modifiedCount > 0) {
    severity = 'PATCH'
    suggestedSemverBump = 'patch'
  }

  const reportBase: Omit<VersionDiffReport, 'summary'> = {
    fromVersion,
    toVersion,
    totalChanges,
    addedCount,
    modifiedCount,
    removedCount,
    severity,
    suggestedSemverBump,
    items,
  }

  const summary = generateChangeSummary(reportBase)

  return {
    ...reportBase,
    summary,
  }
}

/**
 * Generates human-readable change summary paragraph.
 */
export function generateChangeSummary(diff: Omit<VersionDiffReport, 'summary'>): string {
  if (diff.totalChanges === 0) {
    return 'No design token or component differences detected between versions.'
  }

  const parts: string[] = []
  if (diff.removedCount > 0) {
    parts.push(`${diff.removedCount} breaking removal${diff.removedCount > 1 ? 's' : ''}`)
  }
  if (diff.addedCount > 0) {
    parts.push(`${diff.addedCount} addition${diff.addedCount > 1 ? 's' : ''}`)
  }
  if (diff.modifiedCount > 0) {
    parts.push(`${diff.modifiedCount} modification${diff.modifiedCount > 1 ? 's' : ''}`)
  }

  const impact =
    diff.severity === 'MAJOR'
      ? 'Breaking release requiring a major version bump'
      : diff.severity === 'MINOR'
      ? 'Feature release introducing new tokens or components'
      : 'Patch release containing refinements and token adjustments'

  return `${parts.join(', ')} (${diff.totalChanges} total changes). ${impact}.`
}
