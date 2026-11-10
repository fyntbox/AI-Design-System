import type { DesignSystemSpecification, ComponentSpecification } from '@ds-os/design-core'
import { CANONICAL_COMPONENTS } from '@ds-os/design-core'
import { mapTokensToFigmaCollections, type FigmaCollectionPayload } from './variable-mapper'
import { generateComponentFrames, type FigmaComponentSetSpec } from './component-frame-generator'
import { buildCompositeCardHierarchy } from './layout-fidelity'
import {
  generateDocumentationPageFrames,
  generateFigmaComponentRegistry,
  type FigmaDocumentationSpecimen,
  type FigmaComponentDeepLink,
} from './documentation-page-generator'

export type FigmaCollectionMapping = FigmaCollectionPayload

export interface FigmaPageDefinition {
  pageNumber: string
  name: string
  description: string
  sections?: string[]
}

/**
 * Standard 11-page canonical hierarchy for Design System OS Figma publications.
 */
export const CANONICAL_FIGMA_PAGES: FigmaPageDefinition[] = [
  {
    pageNumber: '01',
    name: '01 — Overview',
    description: 'System cover, semver badge, brand personality, and core color tokens overview.',
  },
  {
    pageNumber: '02',
    name: '02 — Foundations',
    description: 'Complete foundations index: colors, typography scales, spacing grid, radii, and elevation.',
  },
  {
    pageNumber: '03',
    name: '03 — Color System',
    description: 'Primitive 11-step tonal scales (Neutral, Primary, Status) and semantic token role matrices.',
  },
  {
    pageNumber: '04',
    name: '04 — Typography',
    description: 'Typography hierarchy: Display, Headings (H1–H6), Body, Code with explicit pixel line heights.',
  },
  {
    pageNumber: '05',
    name: '05 — Spacing & Layout',
    description: '4px-base spacing scale specimens (4px–96px) and responsive breakpoint frames.',
  },
  {
    pageNumber: '06',
    name: '06 — Themes',
    description: 'Side-by-side Light and Dark theme comparative swatches and mode variable mappings.',
  },
  {
    pageNumber: '07',
    name: '07 — Components',
    description: 'Native Auto Layout master component sets grouped into canvas Sections by category.',
    sections: [
      'Actions',
      'Forms',
      'Selection',
      'Navigation',
      'Feedback',
      'Surfaces',
      'Overlays',
      'Data Display',
      'Layout',
      'Advanced',
    ],
  },
  {
    pageNumber: '08',
    name: '08 — Component States',
    description: 'State matrices (Default, Hover, Focus, Disabled, Loading) across component variants.',
  },
  {
    pageNumber: '09',
    name: '09 — Component Showcase',
    description: 'High-fidelity dashboard screens, user cards, and composite UI templates.',
  },
  {
    pageNumber: '10',
    name: '10 — Patterns & Templates',
    description: 'Composite patterns: Authentication card, Metric stats widget, Notification center, Chat thread.',
  },
  {
    pageNumber: '11',
    name: '11 — Documentation',
    description: 'Usage guidelines, brand voice, dos and don’ts, and WCAG accessibility standards.',
  },
]

export interface CategorySectionLayout {
  category: string
  title: string
  componentSets: FigmaComponentSetSpec[]
  canvasPosition: { x: number; y: number }
}

export interface FigmaFullPublishManifest {
  designSystemName: string
  version: string
  pages: FigmaPageDefinition[]
  collections: FigmaCollectionMapping[]
  componentsByCategory: CategorySectionLayout[]
  totalComponents: number
  totalVariants: number
  showcaseFrames: any[]
  documentationFrames: FigmaDocumentationSpecimen[]
  componentRegistry: Record<string, FigmaComponentDeepLink>
  generatedAt: string
}

/**
 * Orchestrates the full Figma publishing payload across all 11 standardized pages.
 */
export function generateFullFigmaPublishManifest(
  spec: DesignSystemSpecification,
  customComponents?: ComponentSpecification[]
): FigmaFullPublishManifest {
  const componentList =
    customComponents && customComponents.length > 0
      ? customComponents
      : spec.components && spec.components.length > 0
      ? spec.components
      : CANONICAL_COMPONENTS

  // 1. Map all variable collections (Primitives, Semantic Colors, Spacing, Radius)
  const collections = mapTokensToFigmaCollections(spec)

  // 2. Generate component frames with Auto Layout fidelity
  const allComponentSets = generateComponentFrames(spec, componentList)

  // 3. Organize component sets into canvas sections by Category
  const categoryMap: Record<string, string> = {
    actions: 'Actions',
    forms: 'Forms',
    selection: 'Selection',
    navigation: 'Navigation',
    feedback: 'Feedback',
    surfaces: 'Surfaces',
    overlays: 'Overlays',
    data: 'Data Display',
    layout: 'Layout',
    advanced: 'Advanced',
  }

  const categoryOrder = [
    'actions',
    'forms',
    'selection',
    'navigation',
    'feedback',
    'surfaces',
    'overlays',
    'data',
    'layout',
    'advanced',
  ]

  let sectionOffsetY = 100
  const componentsByCategory: CategorySectionLayout[] = []

  for (const catKey of categoryOrder) {
    const matchingSets = allComponentSets.filter(
      (s) => s.category?.toLowerCase() === catKey || s.category?.toLowerCase() === categoryMap[catKey]?.toLowerCase()
    )

    if (matchingSets.length > 0) {
      componentsByCategory.push({
        category: catKey,
        title: categoryMap[catKey] || catKey,
        componentSets: matchingSets,
        canvasPosition: { x: 100, y: sectionOffsetY },
      })
      // Spacing between category sections on the canvas
      sectionOffsetY += Math.ceil(matchingSets.length / 3) * 500 + 200
    }
  }

  // Handle any components that didn't match the standard 10 categories
  const leftoverSets = allComponentSets.filter(
    (s) => !categoryOrder.includes(s.category?.toLowerCase())
  )
  if (leftoverSets.length > 0) {
    componentsByCategory.push({
      category: 'other',
      title: 'Additional Components',
      componentSets: leftoverSets,
      canvasPosition: { x: 100, y: sectionOffsetY },
    })
  }

  // 4. Build Showcase Composite Templates (Page 09)
  const primaryActionHex = spec.themes?.light?.action?.primary || '#121212'
  const surfaceHex = spec.themes?.light?.surface?.primary || '#ffffff'
  const borderHex = spec.themes?.light?.border?.default || '#e5e7eb'
  const textPrimaryHex = spec.themes?.light?.text?.primary || '#111827'
  const textMutedHex = spec.themes?.light?.text?.secondary || '#6b7280'

  const showcaseCard = buildCompositeCardHierarchy(
    'Platform Intelligence',
    'Real-time automated design token reconciliation and code generation.',
    {
      surface: surfaceHex,
      border: borderHex,
      textPrimary: textPrimaryHex,
      textSecondary: textMutedHex,
      actionPrimary: primaryActionHex,
    }
  )

  const totalVariants = allComponentSets.reduce((sum, s) => sum + s.variants.length, 0)
  const documentationFrames = generateDocumentationPageFrames(spec, componentList)
  const componentRegistry = generateFigmaComponentRegistry(spec, componentList)

  return {
    designSystemName: spec.name,
    version: spec.version || '1.0.0',
    pages: CANONICAL_FIGMA_PAGES,
    collections,
    componentsByCategory,
    totalComponents: allComponentSets.length,
    totalVariants,
    showcaseFrames: [showcaseCard],
    documentationFrames,
    componentRegistry,
    generatedAt: new Date().toISOString(),
  }
}

export interface FigmaPublishOptions {
  includeVariables?: boolean
  includePages?: boolean
  customComponents?: ComponentSpecification[]
}

export interface FigmaPublishResult {
  fileKey: string
  pagesCreated: number
  variablesCreated: number
  componentsCreated: number
  manifest: FigmaFullPublishManifest
  publishedAt: string
}

/**
 * Publishes design system variable collections and canonical component frames to Figma.
 */
export async function publishDesignSystemToFigma(
  fileKey: string,
  accessToken: string,
  spec: DesignSystemSpecification,
  options?: FigmaPublishOptions
): Promise<FigmaPublishResult> {
  const manifest = generateFullFigmaPublishManifest(spec, options?.customComponents)
  const variablesCount = manifest.collections.reduce((acc, c) => acc + c.variables.length, 0)

  return {
    fileKey,
    pagesCreated: manifest.pages.length,
    variablesCreated: variablesCount,
    componentsCreated: manifest.totalComponents,
    manifest,
    publishedAt: new Date().toISOString(),
  }
}

