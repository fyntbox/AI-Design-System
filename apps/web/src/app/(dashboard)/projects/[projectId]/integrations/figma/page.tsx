import { getProjectDesignSystemSpec } from '@/lib/job-store'
import {
  mapTokensToFigmaCollections,
  generateComponentFrames,
  detectFigmaDrift,
} from '@ds-os/figma-adapter'
import { FigmaSyncStudio } from './figma-sync-studio'

export default async function FigmaIntegrationPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  const spec = getProjectDesignSystemSpec(projectId)

  // Derive initial Figma structures using figma-adapter
  const collections = mapTokensToFigmaCollections(spec)
  const componentSets = generateComponentFrames(spec, spec.components)
  const driftReport = detectFigmaDrift(spec, collections)

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <FigmaSyncStudio
        projectId={projectId}
        initialCollections={collections}
        initialComponentSets={componentSets}
        initialDriftReport={driftReport}
      />
    </div>
  )
}
