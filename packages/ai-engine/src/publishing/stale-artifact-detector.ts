import {
  type DesignSystemSpecification,
  computeSpecificationHash,
} from '@ds-os/design-core'
import {
  type PublishTarget,
  unifiedPublisher,
  type PublishResult,
} from './unified-publisher'

export type ArtifactSyncStatus = 'synced' | 'stale' | 'missing'

export interface RegisteredArtifactRecord {
  target: PublishTarget
  sourceHash: string // The canonical spec hash when this artifact was generated
  version: string
  lastPublishedAt: string
}

export interface TargetStalenessDetail {
  target: PublishTarget
  status: ArtifactSyncStatus
  sourceHash?: string
  canonicalHash: string
  reason?: string
}

export interface StaleArtifactReport {
  canonicalHash: string
  isCompletelySynchronized: boolean
  totalTargets: number
  syncedCount: number
  staleCount: number
  missingCount: number
  details: TargetStalenessDetail[]
}

export interface ReconciliationResult {
  reconciled: boolean
  regeneratedTargets: PublishTarget[]
  publishResult?: PublishResult
  durationMs: number
}

export class StaleArtifactDetector {
  private static ALL_TARGETS: PublishTarget[] = [
    'web_preview',
    'code_generator',
    'figma_library',
    'mcp_resources',
    'documentation',
  ]

  /**
   * Evaluates staleness across all publishing targets against the canonical specification
   */
  public detectStaleArtifacts(
    spec: DesignSystemSpecification,
    registeredArtifacts: Map<PublishTarget, RegisteredArtifactRecord>
  ): StaleArtifactReport {
    const canonicalHash = computeSpecificationHash(spec)
    const details: TargetStalenessDetail[] = []

    let syncedCount = 0
    let staleCount = 0
    let missingCount = 0

    for (const target of StaleArtifactDetector.ALL_TARGETS) {
      const record = registeredArtifacts.get(target)

      if (!record) {
        missingCount++
        details.push({
          target,
          status: 'missing',
          canonicalHash,
          reason: `Artifact for target "${target}" has not been published yet.`,
        })
      } else if (record.sourceHash !== canonicalHash) {
        staleCount++
        details.push({
          target,
          status: 'stale',
          sourceHash: record.sourceHash,
          canonicalHash,
          reason: `Artifact source hash (${record.sourceHash.substring(0, 8)}) does not match canonical hash (${canonicalHash.substring(0, 8)}).`,
        })
      } else {
        syncedCount++
        details.push({
          target,
          status: 'synced',
          sourceHash: record.sourceHash,
          canonicalHash,
        })
      }
    }

    const isCompletelySynchronized = staleCount === 0 && missingCount === 0

    return {
      canonicalHash,
      isCompletelySynchronized,
      totalTargets: StaleArtifactDetector.ALL_TARGETS.length,
      syncedCount,
      staleCount,
      missingCount,
      details,
    }
  }

  /**
   * Reconciles stale artifacts by selectively publishing only the out-of-sync targets
   */
  public async reconcileStaleArtifacts(
    spec: DesignSystemSpecification,
    registeredArtifacts: Map<PublishTarget, RegisteredArtifactRecord>
  ): Promise<ReconciliationResult> {
    const start = Date.now()
    const report = this.detectStaleArtifacts(spec, registeredArtifacts)

    if (report.isCompletelySynchronized) {
      return {
        reconciled: true,
        regeneratedTargets: [],
        durationMs: Date.now() - start,
      }
    }

    // Targets that need regeneration
    const targetsToRegenerate = report.details
      .filter((d) => d.status === 'stale' || d.status === 'missing')
      .map((d) => d.target)

    const publishResult = await unifiedPublisher.publishDesignSystem(spec, {
      targets: targetsToRegenerate,
      publishNotes: `Reconciled ${targetsToRegenerate.length} stale/missing artifact(s).`,
    })

    // Update records map
    for (const target of targetsToRegenerate) {
      registeredArtifacts.set(target, {
        target,
        sourceHash: publishResult.canonicalHash,
        version: publishResult.version,
        lastPublishedAt: publishResult.publishedAt,
      })
    }

    return {
      reconciled: true,
      regeneratedTargets: targetsToRegenerate,
      publishResult,
      durationMs: Date.now() - start,
    }
  }
}

export const staleArtifactDetector = new StaleArtifactDetector()

