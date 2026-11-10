import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { getPublicFigmaConnectionState } from '@/lib/figma/connection-store'
import {
  mapTokensToFigmaCollections,
  generateComponentFrames,
  detectFigmaDrift,
} from '@ds-os/figma-adapter'
import { FigmaSyncStudio } from './figma-sync-studio'

export const dynamic = 'force-dynamic'

export default async function FigmaIntegrationPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  const spec = getProjectDesignSystemSpec(projectId)
  const connectionState = getPublicFigmaConnectionState(projectId)

  // Derive initial Figma structures using figma-adapter
  const collections = mapTokensToFigmaCollections(spec)
  const componentSets = generateComponentFrames(spec, spec.components)
  const driftReport = detectFigmaDrift(spec, collections)

  return (
    <div className="w-full pb-16 space-y-6">
      <FigmaSyncStudio
        projectId={projectId}
        initialCollections={collections}
        initialComponentSets={componentSets}
        initialDriftReport={driftReport}
        initialConnectionState={connectionState}
      />
    </div>
  )
}
