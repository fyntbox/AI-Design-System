import {
  type DesignSystemSpecification,
  computeSpecificationHash,
  type ComponentSpecification,
} from '@ds-os/design-core'
import {
  generateCssVariables,
  generateTailwindV4Theme,
  generateDtcgTokens,
  generateReactComponentSuite,
  generateMotionCss,
  generateDesignSystemDocs,
  generateDesignSystemBundle,
} from '@ds-os/code-generator'
import {
  generateFullFigmaPublishManifest,
  type FigmaFullPublishManifest,
} from '@ds-os/figma-adapter'

export type PublishTarget =
  | 'web_preview'
  | 'code_generator'
  | 'figma_library'
  | 'mcp_resources'
  | 'documentation'

export interface PublishOptions {
  targets?: PublishTarget[]
  versionOverride?: string
  publishNotes?: string
  includeZipArchive?: boolean
}

export interface McpResourceSnapshot {
  uri: string
  name: string
  mimeType: string
  content: string
}

export interface UnifiedPublishOutputs {
  webPreview: {
    specification: DesignSystemSpecification
    tokensCount: number
    componentsCount: number
    themeModes: string[]
  }
  code: {
    cssVariables: string
    tailwindTheme: string
    dtcgTokensJson: string
    reactComponents: Array<{ fileName: string; code: string }>
    barrelIndex: string
    motionCss: string
    zipArchiveBase64?: string
  }
  figma: FigmaFullPublishManifest
  mcp: {
    serverName: string
    resources: McpResourceSnapshot[]
  }
  documentation: {
    markdown: string
    tokensMarkdown?: string
  }
}

export interface PublishResult {
  publicationId: string
  designSystemId: string
  designSystemName: string
  version: string
  canonicalHash: string
  publishedAt: string
  syncedTargets: PublishTarget[]
  outputs: UnifiedPublishOutputs
  summary: string
}

/**
 * Unified Publisher: Single Canonical Spec -> Synchronized Multi-Channel Outputs.
 * Strictly enforces that Web Preview, Figma, Code, and MCP originate from the
 * single canonical DesignSystemSpecification without independent regeneration.
 */
export class UnifiedPublisher {
  /**
   * Publishes all synchronized downstream outputs from the canonical design system specification
   */
  public async publishDesignSystem(
    spec: DesignSystemSpecification,
    options: PublishOptions = {}
  ): Promise<PublishResult> {
    const publicationId = `pub_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`
    const canonicalHash = computeSpecificationHash(spec)
    const version = options.versionOverride || spec.version || '1.0.0'
    const targets = options.targets || [
      'web_preview',
      'code_generator',
      'figma_library',
      'mcp_resources',
      'documentation',
    ]

    // 1. Code Generation Output
    const cssVariables = generateCssVariables(spec)
    const tailwindTheme = generateTailwindV4Theme(spec)
    const dtcgTokensObj = generateDtcgTokens(spec)
    const dtcgTokensJson = typeof dtcgTokensObj === 'string' ? dtcgTokensObj : JSON.stringify(dtcgTokensObj, null, 2)
    const reactSuite = generateReactComponentSuite(spec)
    const reactComponentFiles = Object.entries(reactSuite)
      .filter(([fileName]) => fileName !== 'index.ts')
      .map(([fileName, code]) => ({ fileName, code }))
    const barrelIndex = reactSuite['index.ts'] || ''
    const motionCss = generateMotionCss(spec)
    const documentationMarkdown = generateDesignSystemDocs(spec)

    let zipArchiveBase64: string | undefined
    if (options.includeZipArchive !== false) {
      try {
        const bundle = await generateDesignSystemBundle(spec)
        zipArchiveBase64 = Buffer.from(bundle.zipBuffer).toString('base64')
      } catch (e) {
        console.warn('[UnifiedPublisher] Zip bundling omitted:', e)
      }
    }

    // 2. Figma Native Output Payload (11-page structure, Variables, Auto Layout frames)
    const figmaManifest = generateFullFigmaPublishManifest(spec)

    // 3. MCP Resources Output (formatted for external coding agents)
    const mcpResources: McpResourceSnapshot[] = [
      {
        uri: 'design-system-os://overview',
        name: 'Design System Overview',
        mimeType: 'application/json',
        content: JSON.stringify(
          {
            name: spec.name,
            version,
            hash: canonicalHash,
            modes: spec.mode,
            componentsCount: spec.components.length,
          },
          null,
          2
        ),
      },
      {
        uri: 'design-system-os://tokens/all',
        name: 'W3C DTCG Design Tokens',
        mimeType: 'application/json',
        content: dtcgTokensJson,
      },
      {
        uri: 'design-system-os://tokens/colors',
        name: 'Color Tokens & Scales',
        mimeType: 'application/json',
        content: JSON.stringify(spec.foundations.colors, null, 2),
      },
      {
        uri: 'design-system-os://tokens/typography',
        name: 'Typography Hierarchy & Font Tokens',
        mimeType: 'application/json',
        content: JSON.stringify(spec.foundations.typography, null, 2),
      },
      {
        uri: 'design-system-os://tokens/spacing',
        name: 'Spacing & Layout Grids',
        mimeType: 'application/json',
        content: JSON.stringify(
          {
            spacing: spec.foundations.spacing,
            radius: (spec.foundations as any).radius || (spec.foundations.spacing as any).radius || {},
            grids: (spec.foundations as any).grids || (spec.foundations as any).grid || {},
          },
          null,
          2
        ),
      },
      {
        uri: 'design-system-os://themes/light',
        name: 'Light Theme Semantic Colors',
        mimeType: 'application/json',
        content: JSON.stringify(spec.themes.light, null, 2),
      },
      {
        uri: 'design-system-os://themes/dark',
        name: 'Dark Theme Semantic Colors',
        mimeType: 'application/json',
        content: JSON.stringify(spec.themes.dark, null, 2),
      },
      {
        uri: 'design-system-os://components/all',
        name: 'Component Specifications',
        mimeType: 'application/json',
        content: JSON.stringify(spec.components, null, 2),
      },
      {
        uri: 'design-system-os://motion',
        name: 'Motion Specifications & Durations',
        mimeType: 'application/json',
        content: JSON.stringify(spec.motion || (spec.foundations as any).motion || {}, null, 2),
      },
      {
        uri: 'design-system-os://guidelines',
        name: 'Usage Guidelines & Brand Voice',
        mimeType: 'text/markdown',
        content: documentationMarkdown,
      },
    ]

    // 4. Web Preview Output
    const webPreviewOutput = {
      specification: spec,
      tokensCount:
        Object.keys(spec.foundations.colors?.brand?.primary || {}).length * 4 +
        Object.keys(spec.foundations.spacing || {}).length +
        Object.keys((spec.foundations as any).radius || (spec.foundations.spacing as any).radius || {}).length,
      componentsCount: spec.components.length,
      themeModes: spec.mode || ['light', 'dark'],
    }

    const summary = `Successfully synchronized canonical specification (hash: ${canonicalHash.substring(
      0,
      8
    )}) to ${targets.length} targets: ${targets.join(', ')}.`

    return {
      publicationId,
      designSystemId: (spec as any).id || (spec as any).name || 'canonical-ds',
      designSystemName: spec.name,
      version,
      canonicalHash,
      publishedAt: new Date().toISOString(),
      syncedTargets: targets,
      outputs: {
        webPreview: webPreviewOutput,
        code: {
          cssVariables,
          tailwindTheme,
          dtcgTokensJson,
          reactComponents: reactComponentFiles,
          barrelIndex,
          motionCss,
          zipArchiveBase64,
        },
        figma: figmaManifest,
        mcp: {
          serverName: 'design-system-os',
          resources: mcpResources,
        },
        documentation: {
          markdown: documentationMarkdown,
        },
      },
      summary,
    }
  }
}

export const unifiedPublisher = new UnifiedPublisher()
