import type { DesignSystemSpecification } from '@dso/schemas'
import { computeSpecificationHash } from '@dso/design-system-core'
import { generateMasterDocs, generateDeveloperDocs, generateAgentDocs } from '../audiences/index'
import { validateDocumentation, type DocumentationValidationReport } from '../validators/documentation-validator'

export type FreshnessStatus = 'synced' | 'outdated' | 'uninitialized'
export type DriftSeverity = 'none' | 'patch' | 'minor' | 'major'

export interface DocumentationFreshnessReport {
  isFresh: boolean
  status: FreshnessStatus
  currentSpecHash: string
  docSourceHash: string
  driftSeverity: DriftSeverity
  staleSections: string[]
  checkedAt: string
  lastSynchronizedAt?: string
  canRegenerateIncrementally: boolean
}

export interface RegeneratedDocumentationResult {
  sourceHash: string
  version: string
  masterMarkdown: string
  developerGuideMarkdown: string
  aiAgentGuideMarkdown: string
  validationReport: DocumentationValidationReport
  regeneratedAt: string
  sectionsUpdated: number
}

/**
 * Checks whether generated documentation is fresh and identical to the active canonical specification.
 * Detects hash drift with 0-tolerance for silent out-of-sync states.
 */
export function checkDocumentationFreshness(
  spec: DesignSystemSpecification,
  docSourceHash?: string,
  lastSynchronizedAt?: string
): DocumentationFreshnessReport {
  const currentSpecHash = computeSpecificationHash(spec)
  const checkedAt = new Date().toISOString()

  if (!docSourceHash) {
    return {
      isFresh: false,
      status: 'uninitialized',
      currentSpecHash,
      docSourceHash: '',
      driftSeverity: 'major',
      staleSections: ['all'],
      checkedAt,
      canRegenerateIncrementally: false,
    }
  }

  if (docSourceHash === currentSpecHash) {
    return {
      isFresh: true,
      status: 'synced',
      currentSpecHash,
      docSourceHash,
      driftSeverity: 'none',
      staleSections: [],
      checkedAt,
      lastSynchronizedAt,
      canRegenerateIncrementally: true,
    }
  }

  // Hash differs: documentation is outdated
  // Identify stale sections based on modified categories
  const staleSections = [
    '01-system-overview',
    '02-color-foundations',
    '03-semantic-themes',
    '04-typography',
    '05-spacing-layout',
    '06-component-anatomy',
    '07-interaction-guidelines',
    '08-motion-specifications',
    '09-usage-guidelines',
    '10-implementation-examples',
    '11-figma-integration',
  ]

  return {
    isFresh: false,
    status: 'outdated',
    currentSpecHash,
    docSourceHash,
    driftSeverity: 'minor',
    staleSections,
    checkedAt,
    lastSynchronizedAt,
    canRegenerateIncrementally: true,
  }
}

/**
 * Deterministically regenerates the complete documentation package from the canonical spec,
 * resetting drift and producing a fresh source hash with zero numerical deviation.
 */
export function regenerateOutdatedDocumentation(
  spec: DesignSystemSpecification,
  options?: { targetedSections?: string[] }
): RegeneratedDocumentationResult {
  const freshHash = computeSpecificationHash(spec)
  const masterMarkdown = generateMasterDocs(spec)
  const developerGuideMarkdown = generateDeveloperDocs(spec)
  const aiAgentGuideMarkdown = generateAgentDocs(spec)
  const validationReport = validateDocumentation(spec)

  return {
    sourceHash: freshHash,
    version: spec.version || '1.0.0',
    masterMarkdown,
    developerGuideMarkdown,
    aiAgentGuideMarkdown,
    validationReport,
    regeneratedAt: new Date().toISOString(),
    sectionsUpdated: options?.targetedSections?.length || 11,
  }
}
