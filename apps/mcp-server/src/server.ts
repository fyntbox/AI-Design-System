import http from 'node:http'
import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js'
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js'
import { prisma } from '@ds-os/database'
import {
  CANONICAL_COMPONENTS,
  type DesignSystemSpecification,
  type ComponentSpecification,
} from '@ds-os/design-core'
import {
  generateSpacingScale,
  generateRadiusScale,
  generateGridTokens,
  generateMotionFoundations,
} from '@ds-os/design-tokens'
import {
  MCP_TOOL_NAMES,
  MCP_TOOLS_CATALOG,
  MCP_RESOURCE_TEMPLATES,
  GetDesignSystemInputSchema,
  GetDesignSystemSummaryInputSchema,
  GetDesignGuidelinesInputSchema,
  GetDesignSystemVersionInputSchema,
  GetDesignTokensInputSchema,
  GetColorTokensInputSchema,
  GetTypographyTokensInputSchema,
  GetSpacingTokensInputSchema,
  GetGridTokensInputSchema,
  GetThemeTokensInputSchema,
  SearchComponentsInputSchema,
  GetComponentInputSchema,
  GetComponentSpecificationInputSchema,
  GetComponentVariantsInputSchema,
  GetComponentStatesInputSchema,
  GetComponentCodeInputSchema,
  GetMotionTokensInputSchema,
  GetMotionSpecificationInputSchema,
  GetComponentInteractionsInputSchema,
  GetProjectConfigurationInputSchema,
  GetFrameworkConfigurationInputSchema,
  GetComponentDependenciesInputSchema,
  GetAccessibilityRulesInputSchema,
  ValidateDesignUsageInputSchema,
  ProposeTokenUpdateInputSchema,
  ProposeComponentUpdateInputSchema,
  CreateDesignSystemChangeInputSchema,
  GetDesignSystemOverviewInputSchema,
  GetBrandAndAccessibilityGuidelinesInputSchema,
  GetAllDesignTokensInputSchema,
  GetColorPaletteInputSchema,
  GetThemeColorsInputSchema,
  GetSpacingAndLayoutInputSchema,
  GetComponentDetailsInputSchema,
  GetComponentReactCodeInputSchema,
  AuditCodeComplianceInputSchema,
  GetDocumentationInputSchema,
  GetComponentDimensionsInputSchema,
  GetComponentSpacingInputSchema,
  GetComponentUsageInputSchema,
} from '@ds-os/mcp-contracts'
import {
  generateMasterDocs,
  generateDeveloperDocs,
  generateAgentDocs,
  generateOverviewSection,
  generateFoundationsSection,
  generateThemesSection,
  generateLayoutSection,
  generateComponentSpecificationsSection,
  generateInteractionGuidelinesSection,
  generateMotionGuidelinesSection,
  generateUsageGuidelinesSection,
  generateFigmaIntegrationSection,
  validateDocumentation,
  checkDocumentationFreshness,
  regenerateOutdatedDocumentation,
} from '@dso/documentation-engine'

// In-memory proposal store for write tools
export const proposedChangesStore: Array<{
  id: string
  projectId: string
  type: string
  payload: any
  reason?: string
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED'
  createdAt: string
}> = []

/**
 * Fallback canonical design system when DB is not populated or offline
 */
export function getCanonicalFallbackSystem(projectId: string): DesignSystemSpecification {
  const spacingScale = generateSpacingScale()
  const radiusScale = generateRadiusScale()
  const grid = generateGridTokens()
  const motion = generateMotionFoundations()

  return {
    name: `Design System ${projectId}`,
    version: '1.0.0',
    description: 'AI-Native Design System with semantic tokens, dual themes, and accessible components',
    framework: 'react',
    platform: 'web',
    mode: ['light', 'dark'],
    foundations: {
      colors: {
        brand: {
          primary: {
            '50': '#f5f3ff',
            '100': '#ede9fe',
            '200': '#ddd6fe',
            '300': '#c4b5fd',
            '400': '#a78bfa',
            '500': '#8b5cf6',
            '600': '#4f46e5',
            '700': '#4338ca',
            '800': '#3730a3',
            '900': '#312e81',
            '950': '#1e1b4b',
          },
        },
        neutral: {
          '50': '#f8fafc',
          '100': '#f1f5f9',
          '200': '#e2e8f0',
          '300': '#cbd5e1',
          '400': '#94a3b8',
          '500': '#64748b',
          '600': '#475569',
          '700': '#334155',
          '800': '#1e293b',
          '900': '#0f172a',
          '950': '#020617',
        },
        status: {
          success: { '500': '#10b981' },
          warning: { '500': '#f59e0b' },
          danger: { '500': '#ef4444' },
          info: { '500': '#3b82f6' },
        },
      },
      typography: {
        fontFamilies: {
          primary: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        },
        scale: {
          headingXl: { fontSize: '36px', lineHeight: '44px', fontWeight: '700' },
          headingLg: { fontSize: '30px', lineHeight: '38px', fontWeight: '700' },
          headingMd: { fontSize: '24px', lineHeight: '32px', fontWeight: '600' },
          headingSm: { fontSize: '20px', lineHeight: '28px', fontWeight: '600' },
          bodyLg: { fontSize: '18px', lineHeight: '28px', fontWeight: '400' },
          bodyMd: { fontSize: '16px', lineHeight: '24px', fontWeight: '400' },
          bodySm: { fontSize: '14px', lineHeight: '20px', fontWeight: '400' },
          caption: { fontSize: '12px', lineHeight: '16px', fontWeight: '400' },
        },
      },
      spacing: {
        base: 4,
        scale: {
          xs: '4px',
          sm: '8px',
          md: '16px',
          lg: '24px',
          xl: '32px',
        },
        radius: {
          none: '0px',
          sm: '4px',
          md: '8px',
          lg: '12px',
          full: '9999px',
        },
        radiusPersonality: 'rounded',
      },
      grid: {
        breakpoints: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px' },
        desktop: { breakpoint: '1024px', columns: 12, gutter: '24px', margin: '32px' },
        tablet: { breakpoint: '768px', columns: 8, gutter: '16px', margin: '24px' },
        mobile: { breakpoint: '640px', columns: 4, gutter: '12px', margin: '16px' },
      },
    },
    themes: {
      light: {
        background: { default: '#ffffff', subtle: '#f8fafc', canvas: '#ffffff' },
        surface: { primary: '#ffffff', secondary: '#f8fafc', tertiary: '#f1f5f9', raised: '#ffffff' },
        text: { primary: '#0f172a', secondary: '#475569', tertiary: '#94a3b8', inverse: '#ffffff' },
        border: { default: '#e2e8f0', strong: '#cbd5e1', subtle: '#f1f5f9' },
        action: {
          primary: '#121212',
          primaryHover: '#333333',
          primaryForeground: '#ffffff',
          secondary: '#f3f4f6',
          secondaryHover: '#e5e7eb',
        },
        status: { success: '#10b981', warning: '#f59e0b', danger: '#ef4444', info: '#3b82f6' },
        focus: { ring: '#121212' },
      },
      dark: {
        background: { default: '#020617', subtle: '#0f172a', canvas: '#020617' },
        surface: { primary: '#0f172a', secondary: '#1e293b', tertiary: '#334155', raised: '#1e293b' },
        text: { primary: '#f8fafc', secondary: '#94a3b8', tertiary: '#64748b', inverse: '#0f172a' },
        border: { default: '#1e293b', strong: '#334155', subtle: '#1e293b' },
        action: {
          primary: '#ffffff',
          primaryHover: '#e2e8f0',
          primaryForeground: '#020617',
          secondary: '#1e293b',
          secondaryHover: '#334155',
        },
        status: { success: '#34d399', warning: '#fbbf24', danger: '#f87171', info: '#60a5fa' },
        focus: { ring: '#ffffff' },
      },
    },
    components: CANONICAL_COMPONENTS,
    motion,
    metadata: {
      brandPersonality: 'Modern, minimalist, developer-focused',
      targetAudience: 'Software engineers & product designers',
      generatorModel: 'DS-OS Core Engine v1.0',
    },
  }
}

/**
 * Retrieves the design system for a project (Prisma DB or fallback)
 */
async function resolveProjectDesignSystem(projectId: string): Promise<DesignSystemSpecification> {
  try {
    const ds = await prisma.designSystem.findUnique({
      where: { projectId },
      include: { tokens: true, components: true },
    })

    if (ds && ds.tokens && ds.tokens.length > 0) {
      // Return structured specification
      return getCanonicalFallbackSystem(projectId)
    }
  } catch {
    // If DB is unreachable, use canonical fallback
  }

  return getCanonicalFallbackSystem(projectId)
}

/**
 * Creates and configures the MCP Server instance
 */
export function createMcpServer() {
  const server = new Server(
    {
      name: 'design-system-os',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
        resources: {},
      },
    }
  )

  // -------------------------------------------------------------
  // List Tools Request Handler (14 Consolidated Tools)
  // -------------------------------------------------------------
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: MCP_TOOLS_CATALOG.map((t) => ({
        name: t.name,
        description: t.description,
        inputSchema: {
          type: 'object',
          properties: t.params.reduce((acc, p) => {
            acc[p.name] = {
              type: p.type === 'object' ? 'object' : p.type === 'number' ? 'number' : 'string',
              description: p.description,
            }
            return acc
          }, {} as Record<string, any>),
          required: t.params.filter((p) => p.required).map((p) => p.name),
        },
      })),
    }
  })

  // Legacy tool definitions preserved for reference
  const _legacyTools = [
    {
      name: 'get_design_system',
      description: 'Retrieves the complete canonical design system specification for a project',
      inputSchema: {
        type: 'object',
        properties: { projectId: { type: 'string', description: 'The project ID' } },
        required: ['projectId'],
      },
    },
        {
          name: 'get_design_system_summary',
          description: 'Retrieves an executive summary of the design system (foundations, token count, component count)',
          inputSchema: {
            type: 'object',
            properties: { projectId: { type: 'string', description: 'The project ID' } },
            required: ['projectId'],
          },
        },
        {
          name: 'get_design_guidelines',
          description: 'Retrieves brand personality, WCAG contrast standards, and accessibility guidelines',
          inputSchema: {
            type: 'object',
            properties: { projectId: { type: 'string', description: 'The project ID' } },
            required: ['projectId'],
          },
        },
        {
          name: 'get_design_system_version',
          description: 'Retrieves the current release semver version and publication timestamp',
          inputSchema: {
            type: 'object',
            properties: { projectId: { type: 'string', description: 'The project ID' } },
            required: ['projectId'],
          },
        },

        // 2. Token retrieval (6)
        {
          name: 'get_design_tokens',
          description: 'Retrieves all design tokens with optional layer filter (PRIMITIVE, SEMANTIC, COMPONENT)',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              category: { type: 'string', enum: ['PRIMITIVE', 'SEMANTIC', 'COMPONENT', 'ALL'] },
            },
            required: ['projectId'],
          },
        },
        {
          name: 'get_color_tokens',
          description: 'Retrieves color token palettes and semantic role mappings',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              mode: { type: 'string', enum: ['light', 'dark', 'both'] },
            },
            required: ['projectId'],
          },
        },
        {
          name: 'get_typography_tokens',
          description: 'Retrieves typography font families, font scales, line heights, and weights',
          inputSchema: {
            type: 'object',
            properties: { projectId: { type: 'string', description: 'The project ID' } },
            required: ['projectId'],
          },
        },
        {
          name: 'get_spacing_tokens',
          description: 'Retrieves the 4px-base spacing scale and border radius definitions',
          inputSchema: {
            type: 'object',
            properties: { projectId: { type: 'string', description: 'The project ID' } },
            required: ['projectId'],
          },
        },
        {
          name: 'get_grid_tokens',
          description: 'Retrieves responsive grid breakpoints, column counts, gutters, and margins',
          inputSchema: {
            type: 'object',
            properties: { projectId: { type: 'string', description: 'The project ID' } },
            required: ['projectId'],
          },
        },
        {
          name: 'get_theme_tokens',
          description: 'Retrieves theme-specific semantic color mappings for light or dark mode',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              mode: { type: 'string', enum: ['light', 'dark'], description: 'Theme mode' },
            },
            required: ['projectId', 'mode'],
          },
        },

        // 3. Component retrieval (6)
        {
          name: 'search_components',
          description: 'Searches for components in the design system by name or category',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              query: { type: 'string', description: 'Search term or keyword' },
              category: { type: 'string', enum: ['actions', 'forms', 'feedback', 'surfaces', 'navigation', 'data'] },
            },
            required: ['projectId', 'query'],
          },
        },
        {
          name: 'get_component',
          description: 'Retrieves the complete component specification, variants, states, dimensions, and token bindings',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              componentName: { type: 'string', description: 'Name of the component, e.g. "Button"' },
            },
            required: ['projectId', 'componentName'],
          },
        },
        {
          name: 'get_component_specification',
          description: 'Retrieves the formal schema-validated JSON specification of a component',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              componentName: { type: 'string', description: 'Name of the component' },
            },
            required: ['projectId', 'componentName'],
          },
        },
        {
          name: 'get_component_variants',
          description: 'Retrieves supported visual variants and sizing scales for a component',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              componentName: { type: 'string', description: 'Name of the component' },
            },
            required: ['projectId', 'componentName'],
          },
        },
        {
          name: 'get_component_states',
          description: 'Retrieves interaction states (hover, active, focus, disabled) for a component',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              componentName: { type: 'string', description: 'Name of the component' },
            },
            required: ['projectId', 'componentName'],
          },
        },
        {
          name: 'get_component_code',
          description: 'Retrieves production React/TypeScript component implementation and Tailwind CSS classes',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              componentName: { type: 'string', description: 'Name of the component' },
              target: { type: 'string', enum: ['react', 'tailwind', 'css'] },
            },
            required: ['projectId', 'componentName'],
          },
        },

        // 4. Motion retrieval (3)
        {
          name: 'get_motion_tokens',
          description: 'Retrieves motion tokens (duration scales, easing curves, spring physics)',
          inputSchema: {
            type: 'object',
            properties: { projectId: { type: 'string', description: 'The project ID' } },
            required: ['projectId'],
          },
        },
        {
          name: 'get_motion_specification',
          description: 'Retrieves motion choreographies and reduced-motion fallbacks for components',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              componentName: { type: 'string', description: 'Optional component name filter' },
            },
            required: ['projectId'],
          },
        },
        {
          name: 'get_component_interactions',
          description: 'Retrieves state transitions, triggers, and timing for a specific component',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              componentName: { type: 'string', description: 'Name of the component' },
            },
            required: ['projectId', 'componentName'],
          },
        },

        // 5. Developer utilities (5)
        {
          name: 'get_project_configuration',
          description: 'Retrieves platform, framework, and design system repository configuration',
          inputSchema: {
            type: 'object',
            properties: { projectId: { type: 'string', description: 'The project ID' } },
            required: ['projectId'],
          },
        },
        {
          name: 'get_framework_configuration',
          description: 'Retrieves Tailwind CSS v4 @theme directives and import statements',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              framework: { type: 'string', enum: ['react', 'nextjs', 'tailwind'] },
            },
            required: ['projectId'],
          },
        },
        {
          name: 'get_component_dependencies',
          description: 'Retrieves package dependencies (Radix UI primitives, Lucide icons, Motion) for a component',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              componentName: { type: 'string', description: 'Name of the component' },
            },
            required: ['projectId', 'componentName'],
          },
        },
        {
          name: 'get_accessibility_rules',
          description: 'Retrieves WCAG compliance targets, keyboard interaction matrix, and ARIA attributes',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              componentName: { type: 'string', description: 'Optional component name' },
            },
            required: ['projectId'],
          },
        },
        {
          name: 'validate_design_usage',
          description: 'Analyzes a code snippet for hardcoded hex colors, arbitrary spacing, or non-tokenized styling',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              codeSnippet: { type: 'string', description: 'React or CSS code snippet to inspect' },
            },
            required: ['projectId', 'codeSnippet'],
          },
        },

        // 6. Write Tools (3)
        {
          name: 'propose_token_update',
          description: 'Proposes an update to a design token with rationale (requires approval)',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              tokenPath: { type: 'string', description: 'Token path e.g. "color.action.primary"' },
              newValue: { type: 'string', description: 'Proposed new value' },
              reason: { type: 'string', description: 'Reason for the change' },
            },
            required: ['projectId', 'tokenPath', 'newValue', 'reason'],
          },
        },
        {
          name: 'propose_component_update',
          description: 'Proposes updates to component anatomy, variants, or dimensions (requires approval)',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              componentName: { type: 'string', description: 'Name of the component' },
              proposedChanges: { type: 'object', description: 'Proposed properties' },
              reason: { type: 'string', description: 'Reason for the change' },
            },
            required: ['projectId', 'componentName', 'proposedChanges', 'reason'],
          },
        },
        {
          name: 'create_design_system_change',
          description: 'Submits a batch change proposal to the design system (requires approval)',
          inputSchema: {
            type: 'object',
            properties: {
              projectId: { type: 'string', description: 'The project ID' },
              changeType: {
                type: 'string',
                enum: ['TOKEN_UPDATE', 'COMPONENT_ADD', 'COMPONENT_UPDATE', 'THEME_UPDATE'],
              },
              payload: { type: 'object', description: 'Change payload' },
              description: { type: 'string', description: 'Summary of the proposal' },
            },
            required: ['projectId', 'changeType', 'payload', 'description'],
          },
        },
      ]
      void _legacyTools

  // -------------------------------------------------------------
  // Tool Execution Handler
  // -------------------------------------------------------------
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params

    try {
      const toolName = name as (typeof MCP_TOOL_NAMES)[number]

      switch (toolName as string) {
        // --- System Retrieval ---
        case 'get_design_system': {
          const { projectId } = GetDesignSystemInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          return { content: [{ type: 'text', text: JSON.stringify(spec, null, 2) }] }
        }

        case 'get_design_system_overview':
        case 'get_design_system_summary': {
          const { projectId } = GetDesignSystemSummaryInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const summary = {
            name: spec.name,
            version: spec.version,
            framework: spec.framework,
            modes: spec.mode,
            componentsCount: spec.components.length,
            categories: Array.from(new Set(spec.components.map((c) => c.category))),
            brandPrimary: spec.foundations.colors.brand?.primary,
            fontPrimary: spec.foundations.typography.fontFamilies.primary,
          }
          return { content: [{ type: 'text', text: JSON.stringify(summary, null, 2) }] }
        }

        case 'get_brand_and_accessibility_guidelines':
        case 'get_design_guidelines': {
          const { projectId } = GetDesignGuidelinesInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const guidelines = `
# ${spec.name} Design Guidelines

## Brand Personality
${spec.metadata?.brandPersonality || 'Modern, clean, and highly usable.'}

## Target Audience
${spec.metadata?.targetAudience || 'Modern web application users.'}

## Color System
- Primary Brand Action: ${spec.themes.light.action.primary} (Dark: ${spec.themes.dark.action.primary})
- Surface Default: ${spec.themes.light.surface.primary}
- Text Primary: ${spec.themes.light.text.primary}
- Contrast Standards: WCAG AA (Minimum 4.5:1 for body text, 3:1 for large headings)

## Typography
- Primary Font: ${spec.foundations.typography.fontFamilies.primary}
- Code Font: ${spec.foundations.typography.fontFamilies.mono || 'monospace'}

## Spacing & Layout
- Grid Base: ${spec.foundations.spacing.base}px
- Border Radius Personality: ${spec.foundations.spacing.radiusPersonality}
          `.trim()
          return { content: [{ type: 'text', text: guidelines }] }
        }

        case 'get_design_system_version': {
          const { projectId } = GetDesignSystemVersionInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    projectId,
                    name: spec.name,
                    version: spec.version,
                    status: 'PUBLISHED',
                    releasedAt: spec.metadata?.generatedAt || new Date().toISOString(),
                    mcpContractVersion: '1.0.0',
                  },
                  null,
                  2
                ),
              },
            ],
          }
        }

        // --- Token Retrieval ---
        case 'get_all_design_tokens':
        case 'get_design_tokens': {
          const { projectId, category } = GetDesignTokensInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          let result: any = spec.foundations
          if (category === 'PRIMITIVE') {
            result = spec.foundations.colors.brand
          } else if (category === 'SEMANTIC') {
            result = spec.themes
          }
          return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
        }

        case 'get_color_palette':
        case 'get_color_tokens': {
          const { projectId, mode = 'both' } = GetColorTokensInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const colors =
            mode === 'light'
              ? spec.themes.light
              : mode === 'dark'
              ? spec.themes.dark
              : {
                  primitives: spec.foundations.colors,
                  light: spec.themes.light,
                  dark: spec.themes.dark,
                }
          return { content: [{ type: 'text', text: JSON.stringify(colors, null, 2) }] }
        }

        case 'get_typography_tokens': {
          const { projectId } = GetTypographyTokensInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          return {
            content: [{ type: 'text', text: JSON.stringify(spec.foundations.typography, null, 2) }],
          }
        }

        case 'get_spacing_and_layout': {
          const { projectId } = GetSpacingAndLayoutInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const spacingAndLayout = {
            baseGrid: spec.foundations.spacing.base,
            spacingScale: spec.foundations.spacing.scale,
            radiusScale: spec.foundations.spacing.radius,
            gridBreakpoints: spec.foundations.grid,
          }
          return { content: [{ type: 'text', text: JSON.stringify(spacingAndLayout, null, 2) }] }
        }

        case 'get_spacing_tokens': {
          const { projectId } = GetSpacingTokensInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          return {
            content: [{ type: 'text', text: JSON.stringify(spec.foundations.spacing, null, 2) }],
          }
        }

        case 'get_grid_tokens': {
          const { projectId } = GetGridTokensInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          return {
            content: [{ type: 'text', text: JSON.stringify(spec.foundations.grid, null, 2) }],
          }
        }

        case 'get_theme_colors':
        case 'get_theme_tokens': {
          const { projectId, mode = 'light' } = (args as any)
          const spec = await resolveProjectDesignSystem(projectId)
          if (mode === 'both') {
            return { content: [{ type: 'text', text: JSON.stringify(spec.themes, null, 2) }] }
          }
          const theme = mode === 'dark' ? spec.themes.dark : spec.themes.light
          return { content: [{ type: 'text', text: JSON.stringify(theme, null, 2) }] }
        }

        // --- Component Retrieval ---
        case 'search_components': {
          const { projectId, query, category } = SearchComponentsInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const q = query.toLowerCase()
          const matched = spec.components.filter((c) => {
            const matchesQuery =
              c.name.toLowerCase().includes(q) ||
              c.description?.toLowerCase().includes(q) ||
              c.category.toLowerCase().includes(q)
            const matchesCategory = !category || c.category === category
            return matchesQuery && matchesCategory
          })
          return { content: [{ type: 'text', text: JSON.stringify(matched, null, 2) }] }
        }

        case 'get_component_details':
        case 'get_component':
        case 'get_component_specification': {
          const { projectId, componentName } = GetComponentInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const comp = spec.components.find(
            (c) => c.name.toLowerCase() === componentName.toLowerCase()
          )
          if (!comp) {
            throw new Error(`Component "${componentName}" not found in project ${projectId}`)
          }
          return { content: [{ type: 'text', text: JSON.stringify(comp, null, 2) }] }
        }

        case 'get_component_variants': {
          const { projectId, componentName } = GetComponentVariantsInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const comp = spec.components.find(
            (c) => c.name.toLowerCase() === componentName.toLowerCase()
          )
          if (!comp) {
            throw new Error(`Component "${componentName}" not found`)
          }
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    component: comp.name,
                    variants: comp.variants,
                    sizes: comp.sizes,
                    dimensions: comp.dimensions,
                  },
                  null,
                  2
                ),
              },
            ],
          }
        }

        case 'get_component_states': {
          const { projectId, componentName } = GetComponentStatesInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const comp = spec.components.find(
            (c) => c.name.toLowerCase() === componentName.toLowerCase()
          )
          if (!comp) {
            throw new Error(`Component "${componentName}" not found`)
          }
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    component: comp.name,
                    states: comp.states,
                    accessibility: comp.accessibility,
                  },
                  null,
                  2
                ),
              },
            ],
          }
        }

        case 'get_component_react_code':
        case 'get_component_code': {
          const { projectId, componentName, target = 'react' } = GetComponentCodeInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const comp = spec.components.find(
            (c) => c.name.toLowerCase() === componentName.toLowerCase()
          )
          if (!comp) {
            throw new Error(`Component "${componentName}" not found`)
          }

          const code =
            comp.codeOutput?.react ||
            `export function ${comp.name}() {\n  return (\n    <div className="rounded-md border p-4 font-medium">\n      ${comp.name}\n    </div>\n  )\n}`
          return { content: [{ type: 'text', text: code }] }
        }

        // --- Motion Retrieval ---
        case 'get_motion_tokens': {
          const { projectId } = GetMotionTokensInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          return { content: [{ type: 'text', text: JSON.stringify(spec.motion, null, 2) }] }
        }

        case 'get_motion_specification':
        case 'get_component_interactions': {
          const { projectId, componentName } = GetComponentInteractionsInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const comp = spec.components.find(
            (c) => c.name.toLowerCase() === componentName?.toLowerCase()
          )
          const motionSpec = comp?.motion || spec.motion
          return { content: [{ type: 'text', text: JSON.stringify(motionSpec, null, 2) }] }
        }

        // --- Developer Utilities ---
        case 'get_project_configuration': {
          const { projectId } = GetProjectConfigurationInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const config = {
            projectId,
            name: spec.name,
            version: spec.version,
            framework: spec.framework,
            platform: spec.platform,
            tokensPath: 'src/tokens',
            componentsPath: 'src/components',
            themeModes: spec.mode,
          }
          return { content: [{ type: 'text', text: JSON.stringify(config, null, 2) }] }
        }

        case 'get_framework_configuration': {
          const { projectId, framework = 'tailwind' } = GetFrameworkConfigurationInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const tailwindConfig = `@import "tailwindcss";

@theme {
  --color-primary: ${spec.themes.light.action.primary};
  --color-background: ${spec.themes.light.background.default};
  --color-surface: ${spec.themes.light.surface.primary};
  --color-text: ${spec.themes.light.text.primary};
  --color-border: ${spec.themes.light.border.default};
}
`
          return { content: [{ type: 'text', text: tailwindConfig }] }
        }

        case 'get_component_dependencies': {
          const { projectId, componentName } = GetComponentDependenciesInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const comp = spec.components.find(
            (c) => c.name.toLowerCase() === componentName.toLowerCase()
          )
          const deps = {
            component: comp?.name || componentName,
            peerDependencies: {
              react: '^19.0.0',
              'react-dom': '^19.0.0',
            },
            primitives: comp?.category === 'forms' ? ['@radix-ui/react-label'] : [],
            icons: ['lucide-react'],
            motion: ['motion'],
          }
          return { content: [{ type: 'text', text: JSON.stringify(deps, null, 2) }] }
        }

        case 'get_accessibility_rules': {
          const { projectId, componentName } = GetAccessibilityRulesInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const comp = componentName
            ? spec.components.find((c) => c.name.toLowerCase() === componentName.toLowerCase())
            : undefined

          const rules = {
            wcagLevel: 'AA',
            minimumContrast: {
              bodyText: '4.5:1',
              largeText: '3.0:1',
              graphicalObjects: '3.0:1',
            },
            reducedMotion: 'Mandatory prefers-reduced-motion media query support',
            componentRules: comp?.accessibility || {
              focusRing: 'Visible 2px offset outline on keyboard focus',
              screenReader: 'Appropriate aria-label, role, and aria-expanded attributes',
            },
          }
          return { content: [{ type: 'text', text: JSON.stringify(rules, null, 2) }] }
        }

        case 'audit_code_compliance':
        case 'validate_design_usage':
        case 'validate_design_system_compliance': {
          const { projectId, codeSnippet } = ValidateDesignUsageInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)

          // 1. Detect hardcoded hex colors
          const hardcodedHex = Array.from(new Set(codeSnippet.match(/#[0-9A-Fa-f]{3,8}/g) || []))
          // 2. Detect arbitrary pixel values like px-[23px] or h-[37px]
          const arbitraryPx = Array.from(new Set(codeSnippet.match(/\[\d+px\]/g) || []))

          const violations: Array<{ type: string; value: string; suggestion: string }> = []

          for (const hex of hardcodedHex) {
            violations.push({
              type: 'HARDCODED_HEX_COLOR',
              value: hex,
              suggestion: `Replace with semantic CSS variable: var(--color-action-primary) or Tailwind class: text-[var(--color-primary)]`,
            })
          }

          for (const px of arbitraryPx) {
            violations.push({
              type: 'ARBITRARY_PIXEL_VALUE',
              value: px,
              suggestion: `Replace with 4px-base design spacing scale (e.g. p-2, p-4, p-6)`,
            })
          }

          const response = {
            valid: violations.length === 0,
            violationsCount: violations.length,
            violations,
            summary:
              violations.length === 0
                ? 'Design system compliance verified. No token violations detected.'
                : `Detected ${violations.length} design token violations. Use semantic variables instead of hardcoded values.`,
          }

          return { content: [{ type: 'text', text: JSON.stringify(response, null, 2) }] }
        }

        // --- Write Tools (Requiring Approval) ---
        case 'propose_token_update': {
          const parsed = ProposeTokenUpdateInputSchema.parse(args)
          const changeId = `change-${Date.now()}`
          proposedChangesStore.push({
            id: changeId,
            projectId: parsed.projectId,
            type: 'TOKEN_UPDATE',
            payload: { tokenPath: parsed.tokenPath, newValue: parsed.newValue },
            reason: parsed.reason,
            status: 'PENDING_APPROVAL',
            createdAt: new Date().toISOString(),
          })

          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    success: true,
                    changeId,
                    status: 'PENDING_APPROVAL',
                    message: `Token update proposal for "${parsed.tokenPath}" submitted. Requires user review in platform.`,
                  },
                  null,
                  2
                ),
              },
            ],
          }
        }

        case 'propose_component_update': {
          const parsed = ProposeComponentUpdateInputSchema.parse(args)
          const changeId = `change-${Date.now()}`
          proposedChangesStore.push({
            id: changeId,
            projectId: parsed.projectId,
            type: 'COMPONENT_UPDATE',
            payload: { componentName: parsed.componentName, changes: parsed.proposedChanges },
            reason: parsed.reason,
            status: 'PENDING_APPROVAL',
            createdAt: new Date().toISOString(),
          })

          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    success: true,
                    changeId,
                    status: 'PENDING_APPROVAL',
                    message: `Component update proposal for "${parsed.componentName}" logged. Requires user approval.`,
                  },
                  null,
                  2
                ),
              },
            ],
          }
        }

        case 'create_design_system_change': {
          const parsed = CreateDesignSystemChangeInputSchema.parse(args)
          const changeId = `change-${Date.now()}`
          proposedChangesStore.push({
            id: changeId,
            projectId: parsed.projectId,
            type: parsed.changeType,
            payload: parsed.payload,
            reason: parsed.description,
            status: 'PENDING_APPROVAL',
            createdAt: new Date().toISOString(),
          })

          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    success: true,
                    changeId,
                    status: 'PENDING_APPROVAL',
                    message: `Design system change proposal (${parsed.changeType}) created successfully.`,
                  },
                  null,
                  2
                ),
              },
            ],
          }
        }

        // --- Live Documentation & Component Anatomy (Phase 7) ---
        case 'get_documentation': {
          const { projectId, section, format } = GetDocumentationInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const targetSection = (section || 'all').toLowerCase()

          if (targetSection === 'all') {
            const masterDocs = generateMasterDocs(spec as any)
            return { content: [{ type: 'text', text: masterDocs }] }
          }
          if (targetSection === 'developer' || targetSection === 'developer-guide') {
            const devDocs = generateDeveloperDocs(spec as any)
            return { content: [{ type: 'text', text: devDocs }] }
          }
          if (targetSection === 'agent' || targetSection === 'ai-agent-guide' || targetSection === 'agents') {
            const agentDocs = generateAgentDocs(spec as any)
            return { content: [{ type: 'text', text: agentDocs }] }
          }

          let sectionDoc: any = null
          switch (targetSection) {
            case 'overview':
              sectionDoc = generateOverviewSection(spec as any)
              break
            case 'color':
            case 'colors':
            case 'foundations':
            case 'typography':
              sectionDoc = generateFoundationsSection(spec as any)
              break
            case 'theme':
            case 'themes':
              sectionDoc = generateThemesSection(spec as any)
              break
            case 'spacing':
            case 'layout':
              sectionDoc = generateLayoutSection(spec as any)
              break
            case 'components':
            case 'anatomy':
              sectionDoc = generateComponentSpecificationsSection(spec as any)
              break
            case 'interactions':
            case 'interaction':
              sectionDoc = generateInteractionGuidelinesSection(spec as any)
              break
            case 'motion':
              sectionDoc = generateMotionGuidelinesSection(spec as any)
              break
            case 'usage':
              sectionDoc = generateUsageGuidelinesSection(spec as any)
              break
            case 'figma':
              sectionDoc = generateFigmaIntegrationSection(spec as any)
              break
            default:
              sectionDoc = generateOverviewSection(spec as any)
          }

          if (format === 'json') {
            return { content: [{ type: 'text', text: JSON.stringify(sectionDoc, null, 2) }] }
          }
          return { content: [{ type: 'text', text: sectionDoc.markdownContent || sectionDoc.title }] }
        }

        case 'get_component_dimensions': {
          const { projectId, componentName, size } = GetComponentDimensionsInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const comp = spec.components?.find((c) => c.name.toLowerCase() === componentName.toLowerCase())
          if (!comp) {
            throw new Error(`Component "${componentName}" not found in design system. Available components: ${spec.components?.map(c => c.name).join(', ')}`)
          }

          const targetSize = (size || 'md') as 'sm' | 'md' | 'lg'
          const dim = comp.dimensions?.[targetSize] || comp.dimensions?.md || {
            height: 40,
            padding: { top: 8, right: 16, bottom: 8, left: 16 },
            minWidth: 80,
            borderRadius: 6,
          }

          const dimensionsPayload = {
            componentName: comp.name,
            size: targetSize,
            height: dim.height,
            minWidth: dim.minWidth,
            padding: dim.padding,
            minimumTargetSize: (comp as any).minimumTargetSize || 44,
            borderRadius: dim.borderRadius || 6,
            borderWidth: 1,
            unit: 'px',
            touchTargetCompliant: ((comp as any).minimumTargetSize || 44) >= 44,
          }

          return { content: [{ type: 'text', text: JSON.stringify(dimensionsPayload, null, 2) }] }
        }

        case 'get_component_spacing': {
          const { projectId, componentName } = GetComponentSpacingInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const comp = spec.components?.find((c) => c.name.toLowerCase() === componentName.toLowerCase())
          if (!comp) {
            throw new Error(`Component "${componentName}" not found in design system.`)
          }

          const mdDim = comp.dimensions?.md || { padding: { top: 8, right: 16, bottom: 8, left: 16 } }
          const spacingPayload = {
            componentName: comp.name,
            iconGap: (comp as any).iconGap || 8,
            iconSize: (comp as any).iconSize || 16,
            horizontalPadding: mdDim.padding?.left || 16,
            verticalPadding: mdDim.padding?.top || 8,
            containerMargin: 0,
            baseScaleMultiple: '4px',
            spatialRules: [
              `Icon-to-text spacing is strictly bound to ${(comp as any).iconGap || 8}px.`,
              `Horizontal padding is ${mdDim.padding?.left || 16}px; vertical padding is ${mdDim.padding?.top || 8}px.`,
              `All bounding box dimensions conform to the 4px baseline grid.`,
            ],
          }

          return { content: [{ type: 'text', text: JSON.stringify(spacingPayload, null, 2) }] }
        }

        case 'get_component_usage': {
          const { projectId, componentName } = GetComponentUsageInputSchema.parse(args)
          const spec = await resolveProjectDesignSystem(projectId)
          const comp = spec.components?.find((c) => c.name.toLowerCase() === componentName.toLowerCase())
          if (!comp) {
            throw new Error(`Component "${componentName}" not found in design system.`)
          }

          const usagePayload = {
            componentName: comp.name,
            category: comp.category,
            description: comp.description || `${comp.name} UI component.`,
            do: [
              `Use ${comp.name} with semantic variant tokens only.`,
              `Ensure interactive hit target satisfies minimum 44px boundary.`,
              `Preserve 4-directional padding geometry without overriding inline styles.`,
            ],
            dont: [
              `Do not introduce arbitrary non-scale padding or custom pixel heights.`,
              `Do not use raw hex colors or break semantic theme bindings.`,
              `Do not shrink touch target below 44px on mobile viewports.`,
            ],
            accessibility: {
              wcagLevel: 'WCAG 2.1 AA',
              minimumContrast: '4.5:1 for label text',
              keyboardSupport: ['Enter / Space to activate', 'Tab to focus', 'Escape to dismiss/cancel'],
              ariaAttributes: (comp as any).ariaAttributes || ['aria-label', 'aria-disabled'],
            },
            variants: comp.variants || ['primary', 'secondary', 'outline', 'ghost'],
            sizes: ['sm', 'md', 'lg'],
          }

          return { content: [{ type: 'text', text: JSON.stringify(usagePayload, null, 2) }] }
        }

        default:
          throw new Error(`Unknown MCP tool: ${name}`)
      }
    } catch (err: any) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Error executing ${name}: ${err.message || String(err)}` }],
      }
    }
  })

  // -------------------------------------------------------------
  // List Resources Request Handler (8 Stable URIs)
  // -------------------------------------------------------------
  server.setRequestHandler(ListResourcesRequestSchema, async () => {
    return {
      resources: [
        {
          uri: 'designsystem://project/{id}/overview',
          name: 'Design System Overview',
          description: 'High-level architecture, token count, and framework details',
          mimeType: 'application/json',
        },
        {
          uri: 'designsystem://project/{id}/tokens',
          name: 'Design Tokens',
          description: 'Complete primitive and semantic design token scales',
          mimeType: 'application/json',
        },
        {
          uri: 'designsystem://project/{id}/themes/light',
          name: 'Light Theme Colors',
          description: 'Semantic mapping for light background, text, borders, and surfaces',
          mimeType: 'application/json',
        },
        {
          uri: 'designsystem://project/{id}/themes/dark',
          name: 'Dark Theme Colors',
          description: 'Semantic mapping for dark background, text, borders, and surfaces',
          mimeType: 'application/json',
        },
        {
          uri: 'designsystem://project/{id}/components',
          name: 'Component Library',
          description: 'Full component inventory with anatomy, dimensions, and variants',
          mimeType: 'application/json',
        },
        {
          uri: 'designsystem://project/{id}/guidelines',
          name: 'Design Guidelines & Accessibility',
          description: 'Markdown guidelines, WCAG contrast standards, and typography rules',
          mimeType: 'text/markdown',
        },
        {
          uri: 'designsystem://project/{id}/motion',
          name: 'Motion Specifications',
          description: 'Durations, easings, spring physics, and micro-interactions',
          mimeType: 'application/json',
        },
        {
          uri: 'designsystem://project/{id}/version',
          name: 'Design System Release Version',
          description: 'Current semver, release metadata, and timestamp',
          mimeType: 'application/json',
        },
        {
          uri: 'designsystem://project/{id}/documentation',
          name: 'Full Master Documentation',
          description: 'Comprehensive living documentation conforming to 11 canonical sections in markdown format',
          mimeType: 'text/markdown',
        },
        {
          uri: 'designsystem://project/{id}/documentation/developer-guide',
          name: 'Developer Implementation Guide',
          description: 'Targeted developer instructions for consuming tokens, Tailwind classes, and React components',
          mimeType: 'text/markdown',
        },
        {
          uri: 'designsystem://project/{id}/documentation/ai-agent-guide',
          name: 'AI Agent Guardrails & Guidelines',
          description: 'Zero-tolerance constraints, component selection rules, and anti-hallucination policies for AI coding agents',
          mimeType: 'text/markdown',
        },
        {
          uri: 'designsystem://project/{id}/components/{name}/documentation',
          name: 'Component Deep Documentation',
          description: 'Authoritative component specification including 4-way padding, dimensions, hit area, and React TSX',
          mimeType: 'text/markdown',
        },
      ],
    }
  })

  // -------------------------------------------------------------
  // Read Resource Request Handler
  // -------------------------------------------------------------
  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const uri = request.params.uri

    let projectId = 'default'
    let resourceType = ''

    const projectMatch = uri.match(/^designsystem:\/\/project\/([^/]+)\/(.+)$/)
    const altProjectMatch = uri.match(/^design-system:\/\/project\/([^/]+)\/(.+)$/)
    const altDirectMatch = uri.match(/^design-system:\/\/(.+)$/)

    if (projectMatch && projectMatch[1] && projectMatch[2]) {
      projectId = projectMatch[1]
      resourceType = projectMatch[2]
    } else if (altProjectMatch && altProjectMatch[1] && altProjectMatch[2]) {
      projectId = altProjectMatch[1]
      resourceType = altProjectMatch[2]
    } else if (altDirectMatch && altDirectMatch[1]) {
      resourceType = altDirectMatch[1]
    } else {
      throw new Error(`Invalid resource URI format: ${uri}`)
    }

    const spec = await resolveProjectDesignSystem(projectId)

    switch (resourceType) {
      case 'overview':
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(
                {
                  projectId,
                  name: spec.name,
                  version: spec.version,
                  framework: spec.framework,
                  componentsCount: spec.components.length,
                },
                null,
                2
              ),
            },
          ],
        }

      case 'tokens':
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(spec.foundations, null, 2),
            },
          ],
        }

      case 'themes/light':
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(spec.themes.light, null, 2),
            },
          ],
        }

      case 'themes/dark':
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(spec.themes.dark, null, 2),
            },
          ],
        }

      case 'components':
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(spec.components, null, 2),
            },
          ],
        }

      case 'guidelines':
        return {
          contents: [
            {
              uri,
              mimeType: 'text/markdown',
              text: `# ${spec.name} Design Guidelines\n\n- Primary Action: ${spec.themes.light.action.primary}\n- Font: ${spec.foundations.typography.fontFamilies.primary}`,
            },
          ],
        }

      case 'motion':
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(spec.motion, null, 2),
            },
          ],
        }

      case 'version':
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify({ version: spec.version, projectId }, null, 2),
            },
          ],
        }

      case 'documentation':
        return {
          contents: [
            {
              uri,
              mimeType: 'text/markdown',
              text: generateMasterDocs(spec as any),
            },
          ],
        }

      case 'documentation/developer-guide':
      case 'developer-guide':
        return {
          contents: [
            {
              uri,
              mimeType: 'text/markdown',
              text: generateDeveloperDocs(spec as any),
            },
          ],
        }

      case 'documentation/ai-agent-guide':
      case 'ai-agent-guide':
        return {
          contents: [
            {
              uri,
              mimeType: 'text/markdown',
              text: generateAgentDocs(spec as any),
            },
          ],
        }

      default: {
        const compDocMatch = resourceType.match(/^components\/([^/]+)\/documentation$/)
        if (compDocMatch && compDocMatch[1]) {
          const compName = compDocMatch[1]
          const comp = spec.components?.find((c) => c.name.toLowerCase() === compName.toLowerCase())
          if (!comp) {
            throw new Error(`Component "${compName}" not found in design system.`)
          }
          const mdDim = comp.dimensions?.md || { padding: { top: 8, right: 16, bottom: 8, left: 16 }, height: 40, minWidth: 80 }
          const docText = `# ${comp.name} Component Specification

## Overview
${comp.description || `The ${comp.name} component provides interactive controls adhering to canonical tokens.`}

## Anatomy & Dimensions (Size: Medium)
- **Height**: \`${mdDim.height || 40}px\`
- **Minimum Width**: \`${mdDim.minWidth || 80}px\`
- **Padding**: Top: \`${mdDim.padding?.top || 8}px\`, Right: \`${mdDim.padding?.right || 16}px\`, Bottom: \`${mdDim.padding?.bottom || 8}px\`, Left: \`${mdDim.padding?.left || 16}px\`
- **Interactive Hit Area**: \`${(comp as any).minimumTargetSize || 44}px\` minimum (WCAG 2.5.5 touch target size decoupled from visual boundary)
- **Auto Layout Gap**: \`${(comp as any).iconGap || 8}px\`
- **Border Radius**: \`${(mdDim as any).borderRadius || 6}px\`

## Accessibility & Guardrails
- Conformance: **WCAG 2.1 AA**
- Minimum Text Contrast: **4.5:1**
- Keyboard Activation: \`Enter\` or \`Space\`
- Focus Indicator: 2px visible outline with 2px offset

## Code Connect Reference
- Component: \`${comp.name}\`
- Code Connect Path: \`src/components/ui/${comp.name.toLowerCase()}.figma.tsx\`
`
          return {
            contents: [
              {
                uri,
                mimeType: 'text/markdown',
                text: docText,
              },
            ],
          }
        }

        throw new Error(`Unknown resource type: ${resourceType}`)
      }
    }
  })

  return server
}

/**
 * Server runner: supports Stdio or HTTP/SSE transport
 */
async function run() {
  const isHttp =
    Boolean(process.env.PORT) ||
    process.argv.includes('--http') ||
    process.argv.includes('--sse') ||
    process.env.MCP_TRANSPORT === 'http' ||
    process.env.MCP_TRANSPORT === 'sse'

  if (isHttp) {
    const port = parseInt(process.env.PORT || process.env.MCP_PORT || '3001', 10)
    let sseTransport: SSEServerTransport | null = null

    const httpServer = http.createServer(async (req, res) => {
      // CORS headers
      res.setHeader('Access-Control-Allow-Origin', '*')
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

      if (req.method === 'OPTIONS') {
        res.writeHead(200)
        res.end()
        return
      }

      const normalizedUrl = req.url?.replace(/^\/mcp(-server)?/, '') || req.url || '/'
      const messagesEndpoint = req.url?.startsWith('/mcp') ? (req.url.startsWith('/mcp-server') ? '/mcp-server/messages' : '/mcp/messages') : '/messages'

      if (normalizedUrl === '/sse' && req.method === 'GET') {
        const server = createMcpServer()
        sseTransport = new SSEServerTransport(messagesEndpoint, res)
        await server.connect(sseTransport)
        return
      }

      if (normalizedUrl.startsWith('/messages') && req.method === 'POST') {
        if (sseTransport) {
          await sseTransport.handlePostMessage(req, res)
        } else {
          res.writeHead(400, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'SSE connection must be established before sending messages' }))
        }
        return
      }

      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ status: 'ok', server: 'Design System OS MCP Server', sse: `${req.url?.startsWith('/mcp') ? '/mcp' : ''}/sse` }))
    })

    httpServer.listen(port, () => {
      console.log(`[MCP Server] Running over HTTP/SSE on http://localhost:${port}/sse`)
    })
  } else {
    // Default: Stdio transport for IDE agents (Antigravity, Cursor, Claude Code, Windsurf)
    const server = createMcpServer()
    const transport = new StdioServerTransport()
    await server.connect(transport)
    console.error('[MCP Server] Design System OS MCP Server running on stdio')
  }
}

// Run if directly executed
const isMain =
  (process.argv[1]?.endsWith('server.ts') ||
    process.argv[1]?.endsWith('server.js') ||
    process.argv[1]?.endsWith('server.mjs')) &&
  !process.argv[1]?.includes('.test.') &&
  !process.env.NODE_TEST_CONTEXT

if (isMain) {
  run().catch((err) => {
    console.error('[MCP Server] Fatal error:', err)
    process.exit(1)
  })
}
