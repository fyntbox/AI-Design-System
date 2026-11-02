import { z } from 'zod'

/**
 * All official MCP tool names supported by Design System OS.
 * Per PRD §12.3.
 */
export const MCP_TOOL_NAMES = [
  // System retrieval (4)
  'get_design_system',
  'get_design_system_summary',
  'get_design_guidelines',
  'get_design_system_version',

  // Token retrieval (6)
  'get_design_tokens',
  'get_color_tokens',
  'get_typography_tokens',
  'get_spacing_tokens',
  'get_grid_tokens',
  'get_theme_tokens',

  // Component retrieval (6)
  'search_components',
  'get_component',
  'get_component_specification',
  'get_component_variants',
  'get_component_states',
  'get_component_code',

  // Motion retrieval (3)
  'get_motion_tokens',
  'get_motion_specification',
  'get_component_interactions',

  // Developer utilities (5)
  'get_project_configuration',
  'get_framework_configuration',
  'get_component_dependencies',
  'get_accessibility_rules',
  'validate_design_usage',

  // Write tools (3)
  'propose_token_update',
  'propose_component_update',
  'create_design_system_change',
] as const

export type McpToolName = (typeof MCP_TOOL_NAMES)[number]

export interface McpToolCatalogItem {
  name: McpToolName
  category: 'System' | 'Tokens' | 'Components' | 'Motion' | 'Dev Utilities' | 'Write Tools'
  description: string
  params: Array<{
    name: string
    type: string
    required: boolean
    description: string
  }>
}

export const MCP_TOOLS_CATALOG: McpToolCatalogItem[] = [
  // 1. System retrieval
  {
    name: 'get_design_system',
    category: 'System',
    description: 'Retrieves the complete canonical design system specification for the project.',
    params: [{ name: 'projectId', type: 'string', required: true, description: 'Project ID' }],
  },
  {
    name: 'get_design_system_summary',
    category: 'System',
    description: 'Retrieves an executive summary with token counts, component counts, and brand direction.',
    params: [{ name: 'projectId', type: 'string', required: true, description: 'Project ID' }],
  },
  {
    name: 'get_design_guidelines',
    category: 'System',
    description: 'Retrieves brand personality, WCAG contrast standards, and accessibility guidelines.',
    params: [{ name: 'projectId', type: 'string', required: true, description: 'Project ID' }],
  },
  {
    name: 'get_design_system_version',
    category: 'System',
    description: 'Retrieves the current release semver version, publication status, and timestamp.',
    params: [{ name: 'projectId', type: 'string', required: true, description: 'Project ID' }],
  },

  // 2. Token retrieval
  {
    name: 'get_design_tokens',
    category: 'Tokens',
    description: 'Retrieves all design tokens with optional layer filter (PRIMITIVE, SEMANTIC, COMPONENT).',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'category', type: 'string', required: false, description: 'PRIMITIVE, SEMANTIC, or COMPONENT' },
    ],
  },
  {
    name: 'get_color_tokens',
    category: 'Tokens',
    description: 'Retrieves color token palettes and semantic mappings for light/dark modes.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'mode', type: 'string', required: false, description: 'light, dark, or both' },
    ],
  },
  {
    name: 'get_typography_tokens',
    category: 'Tokens',
    description: 'Retrieves font families, font scales, line heights, and weights.',
    params: [{ name: 'projectId', type: 'string', required: true, description: 'Project ID' }],
  },
  {
    name: 'get_spacing_tokens',
    category: 'Tokens',
    description: 'Retrieves the 4px-base spacing scale and corner radius tokens.',
    params: [{ name: 'projectId', type: 'string', required: true, description: 'Project ID' }],
  },
  {
    name: 'get_grid_tokens',
    category: 'Tokens',
    description: 'Retrieves responsive grid breakpoints, column counts, gutters, and margins.',
    params: [{ name: 'projectId', type: 'string', required: true, description: 'Project ID' }],
  },
  {
    name: 'get_theme_tokens',
    category: 'Tokens',
    description: 'Retrieves theme-specific semantic color mappings for light or dark mode.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'mode', type: 'string', required: true, description: 'light or dark' },
    ],
  },

  // 3. Component retrieval
  {
    name: 'search_components',
    category: 'Components',
    description: 'Searches for components in the design system by name or category.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'query', type: 'string', required: true, description: 'Search term' },
      { name: 'category', type: 'string', required: false, description: 'actions, forms, etc.' },
    ],
  },
  {
    name: 'get_component',
    category: 'Components',
    description: 'Retrieves the complete component specification, variants, states, dimensions, and token bindings.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: true, description: 'e.g. Button' },
    ],
  },
  {
    name: 'get_component_specification',
    category: 'Components',
    description: 'Retrieves the formal schema-validated JSON specification of a component.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: true, description: 'e.g. Input' },
    ],
  },
  {
    name: 'get_component_variants',
    category: 'Components',
    description: 'Retrieves supported visual variants and sizing scales for a component.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: true, description: 'e.g. Badge' },
    ],
  },
  {
    name: 'get_component_states',
    category: 'Components',
    description: 'Retrieves interaction states (hover, active, focus, disabled) for a component.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: true, description: 'e.g. Button' },
    ],
  },
  {
    name: 'get_component_code',
    category: 'Components',
    description: 'Retrieves production React/TypeScript component implementation and Tailwind CSS classes.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: true, description: 'e.g. Button' },
      { name: 'target', type: 'string', required: false, description: 'react, tailwind, or css' },
    ],
  },

  // 4. Motion retrieval
  {
    name: 'get_motion_tokens',
    category: 'Motion',
    description: 'Retrieves motion tokens (duration scales, easing curves, spring physics).',
    params: [{ name: 'projectId', type: 'string', required: true, description: 'Project ID' }],
  },
  {
    name: 'get_motion_specification',
    category: 'Motion',
    description: 'Retrieves motion choreographies and reduced-motion fallbacks.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: false, description: 'Optional component' },
    ],
  },
  {
    name: 'get_component_interactions',
    category: 'Motion',
    description: 'Retrieves state transitions, triggers, and timing for a specific component.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: true, description: 'e.g. Modal' },
    ],
  },

  // 5. Developer utilities
  {
    name: 'get_project_configuration',
    category: 'Dev Utilities',
    description: 'Retrieves platform, framework, and design system repository configuration.',
    params: [{ name: 'projectId', type: 'string', required: true, description: 'Project ID' }],
  },
  {
    name: 'get_framework_configuration',
    category: 'Dev Utilities',
    description: 'Retrieves Tailwind CSS v4 @theme directives and import statements.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'framework', type: 'string', required: false, description: 'react, nextjs, or tailwind' },
    ],
  },
  {
    name: 'get_component_dependencies',
    category: 'Dev Utilities',
    description: 'Retrieves package dependencies (Radix UI, Lucide icons, Motion) for a component.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: true, description: 'e.g. Dialog' },
    ],
  },
  {
    name: 'get_accessibility_rules',
    category: 'Dev Utilities',
    description: 'Retrieves WCAG compliance targets, keyboard interaction matrix, and ARIA attributes.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: false, description: 'Optional component' },
    ],
  },
  {
    name: 'validate_design_usage',
    category: 'Dev Utilities',
    description: 'Analyzes a code snippet for hardcoded hex colors, arbitrary spacing, or non-tokenized styling.',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'codeSnippet', type: 'string', required: true, description: 'Code to inspect' },
    ],
  },

  // 6. Write tools (requiring approval)
  {
    name: 'propose_token_update',
    category: 'Write Tools',
    description: 'Proposes an update to a design token with rationale (requires approval).',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'tokenPath', type: 'string', required: true, description: 'e.g. color.action.primary' },
      { name: 'newValue', type: 'string', required: true, description: 'Proposed value' },
      { name: 'reason', type: 'string', required: true, description: 'Rationale' },
    ],
  },
  {
    name: 'propose_component_update',
    category: 'Write Tools',
    description: 'Proposes updates to component anatomy, variants, or dimensions (requires approval).',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'componentName', type: 'string', required: true, description: 'Component name' },
      { name: 'proposedChanges', type: 'object', required: true, description: 'Key-value map' },
      { name: 'reason', type: 'string', required: true, description: 'Rationale' },
    ],
  },
  {
    name: 'create_design_system_change',
    category: 'Write Tools',
    description: 'Submits a batch change proposal to the design system (requires approval).',
    params: [
      { name: 'projectId', type: 'string', required: true, description: 'Project ID' },
      { name: 'changeType', type: 'string', required: true, description: 'TOKEN_UPDATE, etc.' },
      { name: 'payload', type: 'object', required: true, description: 'Change payload' },
      { name: 'description', type: 'string', required: true, description: 'Description' },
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
] as const

export type McpResourceTemplate = (typeof MCP_RESOURCE_TEMPLATES)[number]

// -------------------------------------------------------------
// 1. System Retrieval Schemas
// -------------------------------------------------------------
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
export const SearchComponentsInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  query: z.string().describe('Component name or keyword to search for'),
  category: z
    .enum(['actions', 'forms', 'feedback', 'surfaces', 'navigation', 'data'])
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
