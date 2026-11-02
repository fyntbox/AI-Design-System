import {
  calculateVersionDiff,
  incrementSemver,
  type DesignSystemSpecification,
  type VersionSnapshotRecord,
  type VersionDiffReport,
  type SyncAuditLog,
} from '@ds-os/design-core'
import { getProjectDesignSystemSpec, saveProjectDesignSystemSpec } from './job-store'

// Global in-memory version registry
const globalForVersions = globalThis as unknown as {
  projectVersions: Map<string, VersionSnapshotRecord[]> | undefined
  projectSyncLogs: Map<string, SyncAuditLog[]> | undefined
}

export const projectVersionsStore =
  globalForVersions.projectVersions ?? new Map<string, VersionSnapshotRecord[]>()
export const projectSyncLogsStore =
  globalForVersions.projectSyncLogs ?? new Map<string, SyncAuditLog[]>()

if (process.env.NODE_ENV !== 'production') {
  globalForVersions.projectVersions = projectVersionsStore
  globalForVersions.projectSyncLogs = projectSyncLogsStore
}

/**
 * Get all published version snapshots for a project
 */
export function getProjectVersions(projectId: string): VersionSnapshotRecord[] {
  let list = projectVersionsStore.get(projectId)

  if (!list || list.length === 0) {
    const currentSpec = getProjectDesignSystemSpec(projectId)
    const initialVersion = currentSpec.version || '1.0.0'

    // Create initial baseline release
    const initialRecord: VersionSnapshotRecord = {
      id: `ver-${projectId}-initial`,
      projectId,
      version: initialVersion,
      snapshot: JSON.parse(JSON.stringify(currentSpec)),
      changeSummary: 'Initial baseline release with foundational design tokens and canonical components.',
      releaseNotes: 'Baseline system generated and published to production.',
      isDraft: false,
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
      createdBy: 'System Architect',
    }

    list = [initialRecord]
    projectVersionsStore.set(projectId, list)

    // Seed initial sync log
    addSyncLog(
      projectId,
      'PLATFORM',
      'RELEASE_PUBLISHED',
      `Published initial version ${initialVersion}`,
      'System'
    )
  }

  return list
}

/**
 * Get a specific version snapshot
 */
export function getProjectVersion(
  projectId: string,
  version: string
): VersionSnapshotRecord | undefined {
  const versions = getProjectVersions(projectId)
  const norm = version.replace(/^v/, '').trim()
  return versions.find((v) => v.version.replace(/^v/, '').trim() === norm)
}

/**
 * Publish a new immutable version of the design system
 */
export function publishProjectVersion(
  projectId: string,
  bump: 'major' | 'minor' | 'patch',
  releaseNotes?: string,
  author = 'Design System Lead'
): { publishedRecord: VersionSnapshotRecord; diff: VersionDiffReport } {
  const versions = getProjectVersions(projectId)
  const latestPublished = versions[versions.length - 1]!
  const currentDraftSpec = getProjectDesignSystemSpec(projectId)

  // Compute diff between latest published release and current draft
  const diff = calculateVersionDiff(
    latestPublished.snapshot,
    currentDraftSpec,
    latestPublished.version,
    'Draft'
  )

  const newVersion = incrementSemver(latestPublished.version, bump)

  // Update version in spec
  const updatedSpec: DesignSystemSpecification = JSON.parse(JSON.stringify(currentDraftSpec))
  updatedSpec.version = newVersion
  saveProjectDesignSystemSpec(projectId, updatedSpec)

  const publishedRecord: VersionSnapshotRecord = {
    id: `ver-${projectId}-${Date.now()}`,
    projectId,
    version: newVersion,
    snapshot: JSON.parse(JSON.stringify(updatedSpec)),
    changeSummary: diff.summary,
    releaseNotes: releaseNotes || `Release v${newVersion} containing ${diff.totalChanges} token and component updates.`,
    isDraft: false,
    createdAt: new Date().toISOString(),
    createdBy: author,
  }

  versions.push(publishedRecord)
  projectVersionsStore.set(projectId, versions)

  addSyncLog(
    projectId,
    'PLATFORM',
    'RELEASE_PUBLISHED',
    `Published release v${newVersion} (${bump.toUpperCase()}): ${diff.summary}`,
    author
  )

  return { publishedRecord, diff }
}

/**
 * Rollback draft design system to a previous historical version
 */
export function rollbackProjectVersion(
  projectId: string,
  targetVersion: string,
  author = 'Dev User'
): { restoredSpec: DesignSystemSpecification; restoredRecord: VersionSnapshotRecord } {
  const targetRecord = getProjectVersion(projectId, targetVersion)
  if (!targetRecord) {
    throw new Error(`Version "${targetVersion}" not found for project ${projectId}`)
  }

  // Restore draft spec in store to target snapshot
  const restoredSpec: DesignSystemSpecification = JSON.parse(JSON.stringify(targetRecord.snapshot))
  saveProjectDesignSystemSpec(projectId, restoredSpec)

  addSyncLog(
    projectId,
    'PLATFORM',
    'ROLLBACK_EXECUTED',
    `Rolled back current working draft to version v${targetRecord.version}`,
    author
  )

  return { restoredSpec, restoredRecord: targetRecord }
}

/**
 * Add a synchronization or release audit log
 */
export function addSyncLog(
  projectId: string,
  target: 'FIGMA' | 'MCP' | 'LOCAL' | 'PLATFORM',
  action: string,
  details: string,
  user = 'Dev User'
): SyncAuditLog {
  const logs = projectSyncLogsStore.get(projectId) || []

  const newLog: SyncAuditLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    projectId,
    target,
    action,
    details,
    timestamp: new Date().toISOString(),
    user,
  }

  logs.unshift(newLog)
  // Keep last 100 logs
  if (logs.length > 100) logs.pop()
  projectSyncLogsStore.set(projectId, logs)

  return newLog
}

/**
 * Get synchronization and audit history logs
 */
export function getProjectSyncLogs(projectId: string): SyncAuditLog[] {
  let logs = projectSyncLogsStore.get(projectId)
  if (!logs || logs.length === 0) {
    // Seed sample audit logs for demonstration
    logs = [
      {
        id: 'log-seed-1',
        projectId,
        target: 'MCP',
        action: 'AGENT_RESOURCE_READ',
        details: 'Cursor agent queried designsystem://project/overview',
        timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
        user: 'Cursor AI',
      },
      {
        id: 'log-seed-2',
        projectId,
        target: 'FIGMA',
        action: 'VARIABLES_PUSHED',
        details: 'Synced 80 tokens to Figma collection (Light & Dark modes)',
        timestamp: new Date(Date.now() - 3600000 * 8).toISOString(),
        user: 'Figma Plugin',
      },
      {
        id: 'log-seed-3',
        projectId,
        target: 'PLATFORM',
        action: 'RELEASE_PUBLISHED',
        details: 'Initial system baseline v1.0.0 published',
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
        user: 'System Architect',
      },
    ]
    projectSyncLogsStore.set(projectId, logs)
  }
  return logs
}

