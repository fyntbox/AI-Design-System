import { z } from 'zod'

/**
 * Clean, consolidated MCP tool names (Option 3 - 14 tools).
 * Replaces cryptic / fragmented names with intuitive, human-understandable names.
 */
export const MCP_TOOL_NAMES = [
  // 1. System & Brand (2)
  'get_design_system_overview',
  'get_brand_and_accessibility_guidelines',

  // 2. Design Tokens (5)
  'get_all_design_tokens',
  'get_color_palette',
  'get_theme_colors',
  'get_typography_tokens',
  'get_spacing_and_layout',

  // 3. Components (3)
  'search_components',
  'get_component_details',
  'get_component_react_code',

  // 4. Motion (1)
  'get_motion_tokens',

  // 5. Quality & Audit (1)
  'audit_code_compliance',

  // 6. Write Tools (2)
  'propose_token_update',
  'propose_component_update',

  // 7. Live Documentation & Component Anatomy (Phase 7)
  'get_documentation',
  'get_component_dimensions',
  'get_component_spacing',
  'get_component_usage',
] as const

export const LEGACY_MCP_TOOL_NAMES = [
  'get_design_system',
  'get_design_system_summary',
  'get_design_guidelines',
  'get_design_system_version',
  'get_design_tokens',
  'get_color_tokens',
  'get_spacing_tokens',
  'get_grid_tokens',
  'get_theme_tokens',
  'get_component',
  'get_component_specification',
  'get_component_variants',
  'get_component_states',
  'get_component_code',
  'get_motion_specification',
  'get_component_interactions',
  'get_project_configuration',
  'get_framework_configuration',
  'get_component_dependencies',
  'get_accessibility_rules',
  'validate_design_usage',
  'create_design_system_change',
] as const

export const ALL_MCP_TOOL_NAMES = [...MCP_TOOL_NAMES, ...LEGACY_MCP_TOOL_NAMES] as const

export type McpToolName = (typeof ALL_MCP_TOOL_NAMES)[number]
export type ConsolidatedMcpToolName = (typeof MCP_TOOL_NAMES)[number]

export interface McpToolCatalogItem {
  name: McpToolName
  category: 'System' | 'Tokens' | 'Components' | 'Motion' | 'Dev Utilities' | 'Write Tools' | 'Documentation'
  description: string
  params: Array<{
    name: string
    type: string
    required: boolean
    description: string
  }>
}

/**
 * Consolidated 14-tool catalog exposed to MCP clients (Antigravity, Cursor, Claude Code, Windsurf).
 */
export const MCP_TOOLS_CATALOG: McpToolCatalogItem[] = [
  // 1. System & Brand (2)
  {
    name: 'get_design_system_overview',
    category: 'System',
    description: 'Retrieves an executive overview of the design system including release semver, framework config, token counts, and component metrics.',
    params: [{ name: 'projectId', type: 'string', required: true, description: 'Project ID' }],
  },
  {
    name: 'get_brand_and_accessibility_guidelines',
    category: 'System',
    description: 'Retrieves brand personality, WCAG contrast standards, keyboard interaction rules, and accessibility guidelines.',
    params: [{ name: 'projectId', type: 'string', required: true, description: 'Project ID' }],
  },

  // 2. Design Tokens (5)
  {
    name: 'get_all_design_tokens',
    category: 'Tokens',
    description: 'Retrieves the complete W3C DTCG design tokens dictionary with optional layer filter (PRIMITIVE, SEMANTIC, COMPONENT).',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'category', type: 'string', required: false, description: 'PRIMITIVE, SEMANTIC, COMPONENT, or ALL' },
    ],
  },
  {
    name: 'get_color_palette',
    category: 'Tokens',
    description: 'Retrieves 11-step primitive color scales (primary brand, secondary brand, neutral surfaces, and semantic status colors).',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'mode', type: 'string', required: false, description: 'light, dark, or both' },
    ],
  },
  {
    name: 'get_theme_colors',
    category: 'Tokens',
    description: 'Retrieves semantic color mappings for light and dark modes (background, surface, text, border, action, status).',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'mode', type: 'string', required: false, description: 'light or dark' },
    ],
  },
  {
    name: 'get_typography_tokens',
    category: 'Tokens',
    description: 'Retrieves typography font families, font scales, line heights, font weights, and letter spacings.',
    params: [{ name: 'projectId', type: 'string', required: true, description: 'Project ID' }],
  },
  {
    name: 'get_spacing_and_layout',
    category: 'Tokens',
    description: 'Retrieves the 4px-base spacing scale, corner radius presets, and responsive grid breakpoints (columns, gutters, margins).',
    params: [{ name: 'projectId', type: 'string', required: true, description: 'Project ID' }],
  },

  // 3. Components (3)
  {
    name: 'search_components',
    category: 'Components',
    description: 'Searches for components in the design system by name, category, or keyword.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'query', type: 'string', required: true, description: 'Search term or keyword' },
      { name: 'category', type: 'string', required: false, description: 'Optional category filter: actions, forms, selection, navigation, feedback, surfaces, overlays, data, layout, advanced' },
    ],
  },
  {
    name: 'get_component_details',
    category: 'Components',
    description: 'Retrieves complete component specification: anatomy, visual variants, sizes, interactive states (hover/active/focus/disabled), motion, dependencies, and token bindings.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: true, description: 'e.g. Button, Input, Modal, Drawer' },
    ],
  },
  {
    name: 'get_component_react_code',
    category: 'Components',
    description: 'Retrieves production React / TypeScript component code implementation and Tailwind CSS classes.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: true, description: 'e.g. Button, Badge, Card' },
      { name: 'target', type: 'string', required: false, description: 'react, tailwind, or css' },
    ],
  },

  // 4. Motion (1)
  {
    name: 'get_motion_tokens',
    category: 'Motion',
    description: 'Retrieves motion tokens (duration scales, easing curves, spring physics) and reduced-motion choreography fallbacks.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: false, description: 'Optional component filter' },
    ],
  },

  // 5. Quality & Audit (1)
  {
    name: 'audit_code_compliance',
    category: 'Dev Utilities',
    description: 'Analyzes code snippets for hardcoded hex colors, arbitrary spacing, non-tokenized styling, and accessibility compliance.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'codeSnippet', type: 'string', required: true, description: 'JSX or CSS code to inspect' },
    ],
  },

  // 6. Write Tools (2)
  {
    name: 'propose_token_update',
    category: 'Write Tools',
    description: 'Proposes an update to a design token or introduces a new token with audit rationale (requires approval).',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'tokenPath', type: 'string', required: true, description: 'e.g. color.action.primary' },
      { name: 'newValue', type: 'string', required: true, description: 'Proposed value, e.g. #635bff' },
      { name: 'reason', type: 'string', required: true, description: 'Rationale for the proposal' },
    ],
  },
  {
    name: 'propose_component_update',
    category: 'Write Tools',
    description: 'Proposes modifications to component variants, sizes, styles, or dependencies with audit justification (requires approval).',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: true, description: 'Component name' },
      { name: 'proposedChanges', type: 'object', required: true, description: 'Key-value map of changes' },
      { name: 'reason', type: 'string', required: true, description: 'Rationale for update' },
    ],
  },

  // 7. Live Documentation & Component Anatomy (Phase 7)
  {
    name: 'get_documentation',
    category: 'Documentation',
    description: 'Retrieves authoritative living documentation for the design system or a specific canonical section (overview, foundations, components, themes, motion, figma).',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'section', type: 'string', required: false, description: 'Section name (all, overview, foundations, components, themes, motion, figma)' },
      { name: 'format', type: 'string', required: false, description: 'Output format: markdown, json, or html (default: markdown)' },
    ],
  },
  {
    name: 'get_component_dimensions',
    category: 'Components',
    description: 'Returns exact mathematical dimensions (height, min-width, 4-way padding, hit area 44px min, border radius) for a canonical component.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: true, description: 'Component name, e.g. Button, Input, Modal' },
      { name: 'size', type: 'string', required: false, description: 'Size variant: sm, md, or lg' },
    ],
  },
  {
    name: 'get_component_spacing',
    category: 'Components',
    description: 'Returns internal Auto Layout gaps, icon spacing, icon sizes, and boundary margins for a canonical component.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: true, description: 'Component name, e.g. Button, Input, Modal' },
    ],
  },
  {
    name: 'get_component_usage',
    category: 'Documentation',
    description: 'Returns component do\'s and don\'ts, accessibility guidelines, keyboard interactions, ARIA attributes, and composition patterns.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: true, description: 'Component name, e.g. Button, Input, Modal' },
    ],
  },
]

/**
 * Standard MCP Resource URIs.
 * Per PRD §12.4.
 */
export const MCP_RESOURCE_TEMPLATES = [
  'designsystem://project/{id}/overview',
  'designsystem://project/{id}/tokens',
  'designsystem://project/{id}/themes/light',
  'designsystem://project/{id}/themes/dark',
  'designsystem://project/{id}/components',
  'designsystem://project/{id}/guidelines',
  'designsystem://project/{id}/motion',
  'designsystem://project/{id}/version',
  'designsystem://project/{id}/documentation',
  'designsystem://project/{id}/documentation/developer-guide',
  'designsystem://project/{id}/documentation/ai-agent-guide',
  'designsystem://project/{id}/components/{name}/documentation',
] as const

export type McpResourceTemplate = (typeof MCP_RESOURCE_TEMPLATES)[number]

// -------------------------------------------------------------
// 1. System Retrieval Schemas
// -------------------------------------------------------------
export const GetDesignSystemOverviewInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
})
export type GetDesignSystemOverviewInput = z.infer<typeof GetDesignSystemOverviewInputSchema>

export const GetBrandAndAccessibilityGuidelinesInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
})
export type GetBrandAndAccessibilityGuidelinesInput = z.infer<typeof GetBrandAndAccessibilityGuidelinesInputSchema>

export const GetDesignSystemInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
})
export type GetDesignSystemInput = z.infer<typeof GetDesignSystemInputSchema>

export const GetDesignSystemSummaryInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
})
export type GetDesignSystemSummaryInput = z.infer<typeof GetDesignSystemSummaryInputSchema>

export const GetDesignGuidelinesInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
})
export type GetDesignGuidelinesInput = z.infer<typeof GetDesignGuidelinesInputSchema>

export const GetDesignSystemVersionInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
})
export type GetDesignSystemVersionInput = z.infer<typeof GetDesignSystemVersionInputSchema>

// -------------------------------------------------------------
// 2. Token Retrieval Schemas
// -------------------------------------------------------------
export const GetAllDesignTokensInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  category: z
    .enum(['PRIMITIVE', 'SEMANTIC', 'COMPONENT', 'ALL'])
    .optional()
    .describe('Filter by token layer category'),
})
export type GetAllDesignTokensInput = z.infer<typeof GetAllDesignTokensInputSchema>

export const GetColorPaletteInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  mode: z.enum(['light', 'dark', 'both']).optional().describe('Color mode to retrieve (light, dark, or both)'),
})
export type GetColorPaletteInput = z.infer<typeof GetColorPaletteInputSchema>

export const GetThemeColorsInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  mode: z.enum(['light', 'dark', 'both']).optional().describe('Theme mode: light, dark, or both'),
})
export type GetThemeColorsInput = z.infer<typeof GetThemeColorsInputSchema>

export const GetSpacingAndLayoutInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
})
export type GetSpacingAndLayoutInput = z.infer<typeof GetSpacingAndLayoutInputSchema>
export const GetDesignTokensInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  category: z
    .enum(['PRIMITIVE', 'SEMANTIC', 'COMPONENT', 'ALL'])
    .optional()
    .describe('Filter by token layer category'),
})
export type GetDesignTokensInput = z.infer<typeof GetDesignTokensInputSchema>

export const GetColorTokensInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  mode: z.enum(['light', 'dark', 'both']).optional().describe('Color mode to retrieve (light, dark, or both)'),
})
export type GetColorTokensInput = z.infer<typeof GetColorTokensInputSchema>

export const GetTypographyTokensInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
})
export type GetTypographyTokensInput = z.infer<typeof GetTypographyTokensInputSchema>

export const GetSpacingTokensInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
})
export type GetSpacingTokensInput = z.infer<typeof GetSpacingTokensInputSchema>

export const GetGridTokensInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
})
export type GetGridTokensInput = z.infer<typeof GetGridTokensInputSchema>

export const GetThemeTokensInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  mode: z.enum(['light', 'dark']).describe('Theme mode: light or dark'),
})
export type GetThemeTokensInput = z.infer<typeof GetThemeTokensInputSchema>

// -------------------------------------------------------------
// 3. Component Retrieval Schemas
// -------------------------------------------------------------
export const GetComponentDetailsInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().describe('Name of the component, e.g. "Button", "Modal", "Drawer"'),
})
export type GetComponentDetailsInput = z.infer<typeof GetComponentDetailsInputSchema>

export const GetComponentReactCodeInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().describe('Name of the component, e.g. "Button"'),
  target: z.enum(['react', 'tailwind', 'css']).optional().describe('Target code format'),
})
export type GetComponentReactCodeInput = z.infer<typeof GetComponentReactCodeInputSchema>

export const SearchComponentsInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  query: z.string().describe('Component name or keyword to search for'),
  category: z
    .enum([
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
    ])
    .optional()
    .describe('Optional component category filter'),
})
export type SearchComponentsInput = z.infer<typeof SearchComponentsInputSchema>

export const GetComponentInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().describe('Name of the component, e.g. "Button"'),
})
export type GetComponentInput = z.infer<typeof GetComponentInputSchema>

export const GetComponentSpecificationInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().describe('Name of the component, e.g. "Input"'),
})
export type GetComponentSpecificationInput = z.infer<typeof GetComponentSpecificationInputSchema>

export const GetComponentVariantsInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().describe('Name of the component, e.g. "Badge"'),
})
export type GetComponentVariantsInput = z.infer<typeof GetComponentVariantsInputSchema>

export const GetComponentStatesInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().describe('Name of the component, e.g. "Button"'),
})
export type GetComponentStatesInput = z.infer<typeof GetComponentStatesInputSchema>

export const GetComponentCodeInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().describe('Name of the component, e.g. "Card"'),
  target: z.enum(['react', 'tailwind', 'css']).optional().describe('Target code format'),
})
export type GetComponentCodeInput = z.infer<typeof GetComponentCodeInputSchema>

// -------------------------------------------------------------
// 4. Motion Retrieval Schemas
// -------------------------------------------------------------
export const GetMotionTokensInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
})
export type GetMotionTokensInput = z.infer<typeof GetMotionTokensInputSchema>

export const GetMotionSpecificationInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().optional().describe('Optional component name to filter motion spec'),
})
export type GetMotionSpecificationInput = z.infer<typeof GetMotionSpecificationInputSchema>

export const GetComponentInteractionsInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().describe('Name of the component, e.g. "Modal"'),
})
export type GetComponentInteractionsInput = z.infer<typeof GetComponentInteractionsInputSchema>

// -------------------------------------------------------------
// 5. Developer Utilities Schemas
// -------------------------------------------------------------
export const GetProjectConfigurationInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
})
export type GetProjectConfigurationInput = z.infer<typeof GetProjectConfigurationInputSchema>

export const GetFrameworkConfigurationInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  framework: z.enum(['react', 'nextjs', 'tailwind']).optional(),
})
export type GetFrameworkConfigurationInput = z.infer<typeof GetFrameworkConfigurationInputSchema>

export const GetComponentDependenciesInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().describe('Name of the component'),
})
export type GetComponentDependenciesInput = z.infer<typeof GetComponentDependenciesInputSchema>

export const GetAccessibilityRulesInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().optional().describe('Optional component name for specific rules'),
})
export type GetAccessibilityRulesInput = z.infer<typeof GetAccessibilityRulesInputSchema>

export const AuditCodeComplianceInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  codeSnippet: z.string().describe('Code snippet to inspect for design system token compliance'),
})
export type AuditCodeComplianceInput = z.infer<typeof AuditCodeComplianceInputSchema>

export const ValidateDesignUsageInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  codeSnippet: z.string().describe('Code snippet to validate against connected design tokens'),
})
export type ValidateDesignUsageInput = z.infer<typeof ValidateDesignUsageInputSchema>

// -------------------------------------------------------------
// 6. Write Tools Schemas (Requiring Approval)
// -------------------------------------------------------------
export const ProposeTokenUpdateInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  tokenPath: z.string().describe('Token path e.g. "color.action.primary"'),
  newValue: z.string().describe('Proposed new value e.g. "#2563eb"'),
  reason: z.string().describe('Explanation for the proposed change'),
})
export type ProposeTokenUpdateInput = z.infer<typeof ProposeTokenUpdateInputSchema>

export const ProposeComponentUpdateInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().describe('Name of the component to update'),
  proposedChanges: z.record(z.string(), z.any()).describe('Key-value pairs of proposed changes'),
  reason: z.string().describe('Explanation for the change'),
})
export type ProposeComponentUpdateInput = z.infer<typeof ProposeComponentUpdateInputSchema>

export const CreateDesignSystemChangeInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  changeType: z.enum(['TOKEN_UPDATE', 'COMPONENT_ADD', 'COMPONENT_UPDATE', 'THEME_UPDATE']),
  payload: z.record(z.string(), z.any()).describe('The change payload data'),
  description: z.string().describe('Summary of the change'),
})
export type CreateDesignSystemChangeInput = z.infer<typeof CreateDesignSystemChangeInputSchema>

// -------------------------------------------------------------
// 7. Live Documentation & Component Anatomy Schemas (Phase 7)
// -------------------------------------------------------------
export const GetDocumentationInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  section: z.string().optional().describe('Section to retrieve (overview, foundations, components, themes, motion, figma, all)'),
  format: z.enum(['markdown', 'json', 'html']).optional().default('markdown').describe('Output format'),
})
export type GetDocumentationInput = z.infer<typeof GetDocumentationInputSchema>

export const GetComponentDimensionsInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().describe('Canonical component name (e.g. Button, Input, Modal)'),
  size: z.enum(['sm', 'md', 'lg']).optional().describe('Size variant'),
})
export type GetComponentDimensionsInput = z.infer<typeof GetComponentDimensionsInputSchema>

export const GetComponentSpacingInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().describe('Canonical component name (e.g. Button, Input, Modal)'),
})
export type GetComponentSpacingInput = z.infer<typeof GetComponentSpacingInputSchema>

export const GetComponentUsageInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().describe('Canonical component name (e.g. Button, Input, Modal)'),
})
export type GetComponentUsageInput = z.infer<typeof GetComponentUsageInputSchema>

