/**
 * Authoritative MCP Resource Catalog conforming to PRD §12.4
 * and Phase 7 Integrations Architecture.
 */

export interface McpResourceDefinition {
  uriTemplate: string
  name: string
  description: string
  mimeType: string
  parameters: Array<{
    name: string
    description: string
    required: boolean
  }>
}

export const CANONICAL_MCP_RESOURCES: McpResourceDefinition[] = [
  {
    uriTemplate: 'designsystem://project/{id}/overview',
    name: 'Design System Overview',
    description: 'Executive overview of the design system including semver, framework, platforms, and summary statistics.',
    mimeType: 'application/json',
    parameters: [{ name: 'id', description: 'Design system project ID', required: true }],
  },
  {
    uriTemplate: 'designsystem://project/{id}/tokens',
    name: 'W3C DTCG Design Tokens',
    description: 'Complete canonical token tree structured strictly according to W3C Design Tokens Community Group (DTCG) specification.',
    mimeType: 'application/json',
    parameters: [{ name: 'id', description: 'Design system project ID', required: true }],
  },
  {
    uriTemplate: 'designsystem://project/{id}/foundations',
    name: 'Design Foundations',
    description: 'Foundational scales: color palette, 4px-baseline spatial units, corner radius presets, typography scales, and responsive grid layouts.',
    mimeType: 'application/json',
    parameters: [{ name: 'id', description: 'Design system project ID', required: true }],
  },
  {
    uriTemplate: 'designsystem://project/{id}/themes/light',
    name: 'Light Theme Semantics',
    description: 'Light theme semantic token bindings with high-contrast readable text, accessible surfaces, and action states.',
    mimeType: 'application/json',
    parameters: [{ name: 'id', description: 'Design system project ID', required: true }],
  },
  {
    uriTemplate: 'designsystem://project/{id}/themes/dark',
    name: 'Dark Theme Semantics',
    description: 'Dark theme neutral-palette token bindings adhering to platform visual guidelines.',
    mimeType: 'application/json',
    parameters: [{ name: 'id', description: 'Design system project ID', required: true }],
  },
  {
    uriTemplate: 'designsystem://project/{id}/components',
    name: 'Component Specifications',
    description: 'Complete inventory of canonical components with anatomy, layout modes, variant configurations, sizes, and states.',
    mimeType: 'application/json',
    parameters: [{ name: 'id', description: 'Design system project ID', required: true }],
  },
  {
    uriTemplate: 'designsystem://project/{id}/guidelines',
    name: 'Brand & Accessibility Guidelines',
    description: 'WCAG 2.2 AA contrast rules, keyboard interaction sequences, focus ring requirements, and brand personality directives.',
    mimeType: 'text/markdown',
    parameters: [{ name: 'id', description: 'Design system project ID', required: true }],
  },
  {
    uriTemplate: 'designsystem://project/{id}/motion',
    name: 'Motion Foundations',
    description: 'Physics springs, bezier easings, duration tokens, and prefers-reduced-motion fallback rules.',
    mimeType: 'application/json',
    parameters: [{ name: 'id', description: 'Design system project ID', required: true }],
  },
  {
    uriTemplate: 'designsystem://project/{id}/code',
    name: 'Exported Code & Tailwind Config',
    description: 'Generated production React 19 TSX components, CSS custom properties, and Tailwind v4 theme definitions.',
    mimeType: 'application/json',
    parameters: [{ name: 'id', description: 'Design system project ID', required: true }],
  },
  {
    uriTemplate: 'designsystem://project/{id}/version',
    name: 'Release Version & Audit Log',
    description: 'Authoritative SemVer version snapshot, specification checksum, and historical audit log.',
    mimeType: 'application/json',
    parameters: [{ name: 'id', description: 'Design system project ID', required: true }],
  },
  {
    uriTemplate: 'designsystem://project/{id}/documentation',
    name: 'Full Master Documentation',
    description: 'Comprehensive living design system documentation conforming to 11 canonical sections.',
    mimeType: 'text/markdown',
    parameters: [{ name: 'id', description: 'Design system project ID', required: true }],
  },
  {
    uriTemplate: 'designsystem://project/{id}/documentation/developer-guide',
    name: 'Developer Implementation Guide',
    description: 'Targeted developer instructions for consuming tokens, Tailwind classes, and React components.',
    mimeType: 'text/markdown',
    parameters: [{ name: 'id', description: 'Design system project ID', required: true }],
  },
  {
    uriTemplate: 'designsystem://project/{id}/documentation/ai-agent-guide',
    name: 'AI Agent Guardrails & Guidelines',
    description: 'Zero-tolerance constraints, component selection rules, and anti-hallucination policies for AI coding agents.',
    mimeType: 'text/markdown',
    parameters: [{ name: 'id', description: 'Design system project ID', required: true }],
  },
  {
    uriTemplate: 'designsystem://project/{id}/components/{name}/documentation',
    name: 'Component Deep Documentation',
    description: 'Authoritative component-specific specification including 4-way padding, dimensions, hit area, accessibility, and React TSX.',
    mimeType: 'text/markdown',
    parameters: [
      { name: 'id', description: 'Design system project ID', required: true },
      { name: 'name', description: 'Canonical component name', required: true },
    ],
  },
]

