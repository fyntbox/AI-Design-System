import type { DesignSystemSpecification, ComponentSpecification } from '@dso/schemas'

export type DocumentationAudience = 'design' | 'developer' | 'agent' | 'all'

export type DocumentationSectionKey =
  | 'overview'
  | 'foundations'
  | 'themes'
  | 'layout'
  | 'components'
  | 'component-specifications'
  | 'interactions'
  | 'motion'
  | 'usage'
  | 'developer-reference'
  | 'figma-integration'
  | 'mcp-integration'

export interface DocumentationSectionItem {
  key: DocumentationSectionKey
  title: string
  order: number
  audience: DocumentationAudience
  content: string
  referencedTokens?: string[]
  referencedComponents?: string[]
}

export interface DocumentationManifest {
  designSystemId: string
  name: string
  version: string
  sourceHash: string
  generatedAt: string
  sections: Array<{
    key: DocumentationSectionKey
    title: string
    audience: DocumentationAudience
  }>
  componentsCount: number
  tokensCount: number
  figmaConnected: boolean
  mcpEnabled: boolean
}

export interface ComponentAnatomyDiagramOptions {
  size?: string
  variant?: string
  showPadding?: boolean
  showGaps?: boolean
  showDimensions?: boolean
  format?: 'svg' | 'ascii'
}

export interface DocumentationBundleOptions {
  includeComponents?: boolean
  includeDiagrams?: boolean
  includeAgentDocs?: boolean
  includeFigmaRefs?: boolean
  extraFiles?: Record<string, string>
}

