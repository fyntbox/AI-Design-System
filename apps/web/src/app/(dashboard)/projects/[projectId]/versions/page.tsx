import type { Metadata } from 'next'
import { getProjectVersions, getProjectSyncLogs } from '@/lib/version-store'
import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { calculateVersionDiff } from '@ds-os/design-core'
import { VersionStudio } from './version-studio'

export const metadata: Metadata = {
  title: 'Version History & Releases | Design System OS',
  description: 'Track semantic version releases, visual diffs, and synchronization audit logs.',
}
export const dynamic = 'force-dynamic'

export default async function VersionsPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  const initialVersions = getProjectVersions(projectId)
  const latestPublished = initialVersions[initialVersions.length - 1]
  const currentDraft = getProjectDesignSystemSpec(projectId)

  const initialDraftDiff = latestPublished
    ? calculateVersionDiff(
        latestPublished.snapshot,
        currentDraft,
        latestPublished.version,
        'Draft'
      )
    : calculateVersionDiff(currentDraft, currentDraft, '1.0.0', 'Draft')

  const initialSyncLogs = getProjectSyncLogs(projectId)

  return (
    <VersionStudio
      projectId={projectId}
      initialVersions={initialVersions}
      initialDraftDiff={initialDraftDiff}
      initialSyncLogs={initialSyncLogs}
    />
  )
}
