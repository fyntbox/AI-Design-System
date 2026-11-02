import type { Metadata } from 'next'
import { getProjectAiUsage, appCache, getAllLatencyStats } from '@ds-os/shared'
import { SettingsStudio } from './settings-studio'

export const metadata: Metadata = {
  title: 'Project Settings & Production Health | Design System OS',
  description: 'Manage system settings, AI model routing, token cost tracking, and production health.',
}

export default async function ProjectSettingsPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  const initialAiUsage = getProjectAiUsage(projectId)
  const initialCacheStats = appCache.getStats()
  const initialLatency = getAllLatencyStats()

  return (
    <SettingsStudio
      projectId={projectId}
      initialAiUsage={initialAiUsage}
      initialCacheStats={initialCacheStats}
      initialLatency={initialLatency}
    />
  )
}
