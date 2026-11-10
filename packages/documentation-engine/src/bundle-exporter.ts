import JSZip from 'jszip'
import type { DesignSystemSpecification } from '@dso/schemas'
import { toKebabCase, computeSpecificationHash } from '@dso/design-system-core'
import { generateMasterDocs } from './audiences/master-docs'
import { generateDesignDocs } from './audiences/design-docs'
import { generateDeveloperDocs } from './audiences/developer-docs'
import { generateAgentDocs } from './audiences/agent-docs'
import { generateDetailedComponentDoc } from './components/component-deep-doc'
import { generateComponentAnatomySvg } from './anatomy/svg-anatomy-diagram'
import { generateOverviewSection } from './sections/01-overview'
import { generateFoundationsSection } from './sections/02-foundations'
import { generateThemesSection } from './sections/03-themes'
import { generateLayoutSection } from './sections/04-layout'
import { generateDesignSystemDocs, generateAllComponentDocs } from './docs-generator'
import { validateDocumentation } from './validators/documentation-validator'

export interface DocumentationBundle {
  files: Record<string, string>
  zipBuffer: Uint8Array
}

export interface DocumentationExportOptions {
  includeComponents?: boolean
  includeDiagrams?: boolean
  includeAudiences?: boolean
  includeSections?: boolean
  extraFiles?: Record<string, string>
}

/**
 * Exports complete multi-audience documentation, detailed component specs,
 * SVG anatomy diagrams, and agent instructions as a portable ZIP package.
 */
export async function exportDocumentationBundle(
  spec: DesignSystemSpecification,
  options: DocumentationExportOptions = {}
): Promise<DocumentationBundle> {
  const zip = new JSZip()
  const files: Record<string, string> = { ...(options.extraFiles || {}) }

  // 1. Backwards compatible style guide
  const legacyStyleGuide = generateDesignSystemDocs(spec)
  files['docs/STYLE_GUIDE.md'] = legacyStyleGuide
  zip.file('docs/STYLE_GUIDE.md', legacyStyleGuide)

  // 2. Master 12-Section Specification
  const masterDocs = generateMasterDocs(spec)
  files['docs/DESIGN-SYSTEM.md'] = masterDocs
  zip.file('docs/DESIGN-SYSTEM.md', masterDocs)

  // 3. Three Audience-Specific Guides
  const designDocs = generateDesignDocs(spec)
  files['docs/DESIGN-DOCS.md'] = designDocs
  zip.file('docs/DESIGN-DOCS.md', designDocs)

  const developerDocs = generateDeveloperDocs(spec)
  files['docs/DEVELOPER-GUIDE.md'] = developerDocs
  zip.file('docs/DEVELOPER-GUIDE.md', developerDocs)

  const agentDocs = generateAgentDocs(spec)
  files['docs/AGENTS.md'] = agentDocs
  zip.file('docs/AGENTS.md', agentDocs)

  // 4. Individual Modular Section Documents
  files['docs/sections/01-overview.md'] = generateOverviewSection(spec)
  zip.file('docs/sections/01-overview.md', files['docs/sections/01-overview.md'])

  files['docs/sections/02-foundations.md'] = generateFoundationsSection(spec)
  zip.file('docs/sections/02-foundations.md', files['docs/sections/02-foundations.md'])

  files['docs/sections/03-themes.md'] = generateThemesSection(spec)
  zip.file('docs/sections/03-themes.md', files['docs/sections/03-themes.md'])

  files['docs/sections/04-layout.md'] = generateLayoutSection(spec)
  zip.file('docs/sections/04-layout.md', files['docs/sections/04-layout.md'])

  // 5. Individual Deep Component Markdown Files
  for (const comp of spec.components || []) {
    const kebab = toKebabCase(comp.name)
    const categoryKebab = toKebabCase(comp.category || 'general')
    
    // Detailed component markdown
    const compDoc = generateDetailedComponentDoc(comp, spec)
    const compPath = `docs/components/${categoryKebab}/${kebab}.md`
    files[compPath] = compDoc
    zip.file(compPath, compDoc)

    // Flat path for backwards compatibility
    files[`docs/components/${kebab}.md`] = compDoc
    zip.file(`docs/components/${kebab}.md`, compDoc)

    // Scalable SVG Anatomy Diagram
    const svgDiagram = generateComponentAnatomySvg(comp, 'md')
    const diagramPath = `docs/diagrams/${kebab}-anatomy.svg`
    files[diagramPath] = svgDiagram
    zip.file(diagramPath, svgDiagram)
  }

  // 6. Manifest & Version Metadata
  const manifest = {
    designSystemId: spec.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
    name: spec.name,
    version: spec.version || '1.0.0',
    specificationHash: computeSpecificationHash(spec),
    generatedAt: new Date().toISOString(),
    componentsCount: (spec.components || []).length,
    tokensSummary: {
      framework: spec.framework,
      platform: spec.platform,
    },
  }
  const manifestJson = JSON.stringify(manifest, null, 2)
  files['metadata/manifest.json'] = manifestJson
  zip.file('metadata/manifest.json', manifestJson)

  // 7. Deterministic Numerical & Structural Validation Report
  const validationReport = validateDocumentation(spec)
  const validationReportJson = JSON.stringify(validationReport, null, 2)
  files['metadata/validation-report.json'] = validationReportJson
  zip.file('metadata/validation-report.json', validationReportJson)

  // Add extra files if passed
  for (const [path, content] of Object.entries(options.extraFiles || {})) {
    files[path] = content
    zip.file(path, content)
  }

  const zipBuffer = await zip.generateAsync({
    type: 'uint8array',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  })

  return { files, zipBuffer }
}
