import { z } from 'zod'

/**
 * All official MCP tool names supported by Design System OS.
 * Per PRD §12.3.
 */
export const MCP_TOOL_NAMES = [
  // System retrieval
  'get_design_system',
  'get_design_system_summary',
  'get_design_guidelines',
  'get_design_system_version',
  // Token retrieval
  'get_design_tokens',
  'get_color_tokens',
  'get_typography_tokens',
  'get_spacing_tokens',
  'get_grid_tokens',
  'get_theme_tokens',
  // Component retrieval
  'search_components',
  'get_component',
  'get_component_specification',
  'get_component_variants',
  'get_component_states',
  'get_component_code',
  // Motion retrieval
  'get_motion_tokens',
  'get_motion_specification',
  'get_component_interactions',
  // Developer utilities
  'get_project_configuration',
  'get_framework_configuration',
  'get_component_dependencies',
  'get_accessibility_rules',
  'validate_design_usage',
  // Write tools
  'propose_token_update',
  'propose_component_update',
  'create_design_system_change',
] as const

export type McpToolName = (typeof MCP_TOOL_NAMES)[number]

/**
 * Standard MCP Resource URIs.
 * Per PRD §12.4.
 */
export type McpResourceUri =
  | `designsystem://project/${string}/overview`
  | `designsystem://project/${string}/tokens`
  | `designsystem://project/${string}/themes/light`
  | `designsystem://project/${string}/themes/dark`
  | `designsystem://project/${string}/components`
  | `designsystem://project/${string}/guidelines`
  | `designsystem://project/${string}/motion`
  | `designsystem://project/${string}/version`

export const GetDesignSystemInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
})

export const SearchComponentsInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  query: z.string().describe('Component name or keyword to search for'),
  category: z
    .enum(['actions', 'forms', 'feedback', 'surfaces', 'navigation', 'data'])
    .optional(),
})

export const GetComponentInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  componentName: z.string().describe('Name of the component, e.g. "Button"'),
})

export const ValidateDesignUsageInputSchema = z.object({
  projectId: z.string().describe('The project ID of the design system'),
  codeSnippet: z.string().describe('Code snippet to validate against connected design tokens'),
})
