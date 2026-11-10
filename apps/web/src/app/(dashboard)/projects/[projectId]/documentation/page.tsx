import type { Metadata } from 'next'
import { getProjectDesignSystemSpec, getProjectComponents } from '@/lib/job-store'
import { getProjectFromDb, getProject } from '@/lib/project-store'
import {
  generateMasterDocs,
  generateDesignDocs,
  generateDeveloperDocs,
  generateAgentDocs,
  generateDetailedComponentDoc,
  generateOverviewSection,
  generateFoundationsSection,
  generateThemesSection,
  generateLayoutSection,
  generateComponentLibrarySection,
  generateComponentSpecificationsSection,
  generateInteractionGuidelinesSection,
  generateMotionGuidelinesSection,
  generateUsageGuidelinesSection,
  generateDeveloperReferenceSection,
  generateFigmaIntegrationSection,
  generateMcpIntegrationSection,
  validateDocumentation,
} from '@dso/documentation-engine'
import { generateFigmaComponentRegistry } from '@ds-os/figma-adapter'
import { DocumentationStudio } from './documentation-studio'

export const metadata: Metadata = {
  title: 'Documentation Studio',
}
export const dynamic = 'force-dynamic'

export default async function DocumentationPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  const project = (await getProjectFromDb(projectId)) || getProject(projectId)
  const spec = getProjectDesignSystemSpec(projectId)
  const components = getProjectComponents(projectId)

  const projectName = project?.name || spec.name || 'Design System'

  // Ensure spec includes full synchronized canonical components
  const fullSpec = { ...spec, components }

  // Run Phase 6 Zero-Tolerance Numerical Validation Engine
  const validationReport = validateDocumentation(fullSpec as any)

  // Generate Multi-Audience Documents
  const masterDocs = generateMasterDocs(fullSpec as any)
  const designDocs = generateDesignDocs(fullSpec as any)
  const developerDocs = generateDeveloperDocs(fullSpec as any)
  const agentDocs = generateAgentDocs(fullSpec as any)

  // Generate Modular Sections
  const sectionDocs: Record<string, string> = {
    '00-master': masterDocs,
    '01-overview': generateOverviewSection(fullSpec as any),
    '02-foundations': generateFoundationsSection(fullSpec as any),
    '03-themes': generateThemesSection(fullSpec as any),
    '04-layout': generateLayoutSection(fullSpec as any),
    '05-component-library': generateComponentLibrarySection(fullSpec as any),
    '06-component-specifications': generateComponentSpecificationsSection(fullSpec as any),
    '07-interaction-guidelines': generateInteractionGuidelinesSection(fullSpec as any),
    '08-motion-guidelines': generateMotionGuidelinesSection(fullSpec as any),
    '09-usage-guidelines': generateUsageGuidelinesSection(fullSpec as any),
    '10-developer-reference': generateDeveloperReferenceSection(fullSpec as any),
    '11-figma-integration': generateFigmaIntegrationSection(fullSpec as any),
    '12-mcp-integration': generateMcpIntegrationSection(fullSpec as any),
  }

  // Generate Individual Component Docs
  const componentDocs: Record<string, string> = {}
  for (const comp of components) {
    componentDocs[comp.name] = generateDetailedComponentDoc(comp as any, fullSpec as any)
  }

  // Generate Phase 5 Figma Registry with Deep Links and Code Connect mappings
  const figmaRegistry = generateFigmaComponentRegistry(fullSpec as any, components as any)

  return (
    <DocumentationStudio
      projectId={projectId}
      projectName={projectName}
      spec={spec}
      components={components}
      validationReport={validationReport}
      masterDocs={masterDocs}
      designDocs={designDocs}
      developerDocs={developerDocs}
      agentDocs={agentDocs}
      sectionDocs={sectionDocs}
      componentDocs={componentDocs}
      figmaRegistry={figmaRegistry}
    />
  )
}
