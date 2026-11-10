import type { Metadata } from 'next'
import { getProjectAiUsage, appCache, getAllLatencyStats } from '@ds-os/shared'
import { SettingsStudio } from './settings-studio'
import { getProject, getProjectFromDb } from '@/lib/project-store'
import { getProjectDesignSystemSpec } from '@/lib/job-store'

export const metadata: Metadata = {
  title: 'Project Settings & Production Health | Design System OS',
  description: 'Manage system settings, AI model routing, token cost tracking, and production health.',
}
export const dynamic = 'force-dynamic'

export default async function ProjectSettingsPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  const project = (await getProjectFromDb(projectId)) || getProject(projectId)
  const spec = getProjectDesignSystemSpec(projectId)
  const projectName = project?.name || spec?.name || projectId
  const projectSlug = (project?.name || spec?.name || projectId).toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const projectDescription = project?.description || spec?.description || ''

  const initialAiUsage = getProjectAiUsage(projectId)
  const initialCacheStats = appCache.getStats()
  const initialLatency = getAllLatencyStats()

  return (
    <SettingsStudio
      projectId={projectId}
      projectName={projectName}
      projectSlug={projectSlug}
      projectDescription={projectDescription}
      initialAiUsage={initialAiUsage}
      initialCacheStats={initialCacheStats}
      initialLatency={initialLatency}
    />
  )
}
