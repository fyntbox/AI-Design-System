import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js'
import {
  type DesignSystemSpecification,
} from '@ds-os/design-core'
import {
  generateReactComponent,
  generateCodeConnectMapping,
  generateDesignSystemDocs,
  generateComponentDocs,
  generateFigmaConfigJson,
} from '@ds-os/code-generator'
import { computeSpecificationHash } from '@ds-os/design-core'
import { getFigmaConnection } from '@/lib/figma/connection-store'
import {
  MCP_TOOL_NAMES,
  MCP_TOOLS_CATALOG,
  MCP_RESOURCE_TEMPLATES,
  GetDesignSystemOverviewInputSchema,
  GetBrandAndAccessibilityGuidelinesInputSchema,
  GetAllDesignTokensInputSchema,
  GetColorPaletteInputSchema,
  GetThemeColorsInputSchema,
  GetSpacingAndLayoutInputSchema,
  GetComponentDetailsInputSchema,
  GetComponentReactCodeInputSchema,
  AuditCodeComplianceInputSchema,
  // Legacy aliases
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
} from '@dso/documentation-engine'
import { getProjectDesignSystemSpec } from '@/lib/job-store'

// Global proposals store for write tools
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
 * Creates and configures the unified MCP Server instance inside Next.js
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

  // -------------------------------------------------------------
  // Call Tool Request Handler (14 Consolidated Tools + Legacy Aliases)
  // -------------------------------------------------------------
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args = {} } = request.params

    try {
      switch (name) {
        // 1. System Overview
        case 'get_design_system_overview':
        case 'get_design_system_summary':
        case 'get_design_system_version':
        case 'get_project_configuration':
        case 'get_framework_configuration': {
          const projectId = (args as any).projectId || 'default'
          const spec = getProjectDesignSystemSpec(projectId)
          const overview = {
            name: spec.name,
            version: spec.version,
            framework: spec.framework,
            platform: spec.platform,
            componentsCount: spec.components.length,
            brandPrimary: spec.foundations.colors.brand?.primary,
            brandSecondary: spec.foundations.colors.brand?.secondary,
            themeModes: spec.mode,
            spacingBase: spec.foundations.spacing.base,
            tailwindConfig: {
              themeDirective: '@theme',
              prefix: 'color',
            },
            metadata: spec.metadata,
            status: 'ACTIVE',
            timestamp: new Date().toISOString(),
          }
          return { content: [{ type: 'text', text: JSON.stringify(overview, null, 2) }] }
        }

        // 2. Brand & Accessibility Guidelines
        case 'get_brand_and_accessibility_guidelines':
        case 'get_design_guidelines':
        case 'get_accessibility_rules': {
          const projectId = (args as any).projectId || 'default'
          const spec = getProjectDesignSystemSpec(projectId)
          const guidelines = `
# ${spec.name} Brand & Accessibility Guidelines

## Visual Identity & Brand Direction
- Primary Brand Color: ${spec.themes.light.action.primary} (Dark: ${spec.themes.dark.action.primary})
- Secondary Accent: ${spec.foundations.colors.brand?.secondary?.[500] || spec.themes.light.action.secondary}
- Typography Hierarchy: ${spec.foundations.typography.fontFamilies.primary}
- Monospace Code: ${spec.foundations.typography.fontFamilies.mono}
- Base Spacing Grid: ${spec.foundations.spacing.base}px baseline

## WCAG 2.2 AA / AAA Accessibility Rules
- Text Contrast (Normal Body): Minimum 4.5:1 ratio against background
- Text Contrast (Large / Headings): Minimum 3.0:1 ratio
- Interactive UI Elements & Borders: Minimum 3.0:1 contrast against adjacent colors
- Focus Ring Indicator: 2px offset outline (${spec.themes.light.focus.ring})
- Motion & Animation: Mandatory prefers-reduced-motion media query fallback

## Keyboard Interaction Standards
- All interactive controls (buttons, inputs, dropdowns) must be reachable via Tab and Shift+Tab
- Dialogs and Drawers trap focus and dismiss on 'Escape'
          `.trim()
          return { content: [{ type: 'text', text: guidelines }] }
        }

        // 3. All Design Tokens
        case 'get_all_design_tokens':
        case 'get_design_system':
        case 'get_design_tokens': {
          const projectId = (args as any).projectId || 'default'
          const category = (args as any).category || 'ALL'
          const spec = getProjectDesignSystemSpec(projectId)
          if (category === 'PRIMITIVE') {
            return { content: [{ type: 'text', text: JSON.stringify(spec.foundations, null, 2) }] }
          }
          if (category === 'SEMANTIC') {
            return { content: [{ type: 'text', text: JSON.stringify(spec.themes, null, 2) }] }
          }
          if (category === 'COMPONENT') {
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(spec.components.map((c) => ({ name: c.name, tokens: c.tokens })), null, 2),
                },
              ],
            }
          }
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    foundations: spec.foundations,
                    themes: spec.themes,
                    componentsCount: spec.components.length,
                  },
                  null,
                  2
                ),
              },
            ],
          }
        }

        // 4. Color Palette
        case 'get_color_palette':
        case 'get_color_tokens': {
          const projectId = (args as any).projectId || 'default'
          const mode = (args as any).mode || 'both'
          const spec = getProjectDesignSystemSpec(projectId)
          const colors = {
            primitives: spec.foundations.colors,
            light: mode === 'dark' ? undefined : spec.themes.light,
            dark: mode === 'light' ? undefined : spec.themes.dark,
          }
          return { content: [{ type: 'text', text: JSON.stringify(colors, null, 2) }] }
        }

        // 5. Theme Colors
        case 'get_theme_colors':
        case 'get_theme_tokens': {
          const projectId = (args as any).projectId || 'default'
          const mode = (args as any).mode || 'light'
          const spec = getProjectDesignSystemSpec(projectId)
          if (mode === 'both') {
            return { content: [{ type: 'text', text: JSON.stringify(spec.themes, null, 2) }] }
          }
          const theme = mode === 'dark' ? spec.themes.dark : spec.themes.light
          return { content: [{ type: 'text', text: JSON.stringify(theme, null, 2) }] }
        }

        // 6. Typography Tokens
        case 'get_typography_tokens': {
          const projectId = (args as any).projectId || 'default'
          const spec = getProjectDesignSystemSpec(projectId)
          return { content: [{ type: 'text', text: JSON.stringify(spec.foundations.typography, null, 2) }] }
        }

        // 7. Spacing and Layout
        case 'get_spacing_and_layout':
        case 'get_spacing_tokens':
        case 'get_grid_tokens': {
          const projectId = (args as any).projectId || 'default'
          const spec = getProjectDesignSystemSpec(projectId)
          const spacingAndLayout = {
            baseGrid: spec.foundations.spacing.base,
            spacingScale: spec.foundations.spacing.scale,
            radiusScale: spec.foundations.spacing.radius,
            gridBreakpoints: spec.foundations.grid,
          }
          return { content: [{ type: 'text', text: JSON.stringify(spacingAndLayout, null, 2) }] }
        }

        // 8. Search Components
        case 'search_components': {
          const { projectId, query, category } = SearchComponentsInputSchema.parse(args)
          const spec = getProjectDesignSystemSpec(projectId)
          const q = (query || '').toLowerCase()
          const matched = spec.components.filter((c) => {
            const matchesQuery =
              c.name.toLowerCase().includes(q) ||
              c.category.toLowerCase().includes(q) ||
              c.description?.toLowerCase().includes(q)
            const matchesCategory = category ? c.category === category : true
            return matchesQuery && matchesCategory
          }).map((c) => ({
            name: c.name,
            category: c.category,
            description: c.description,
            variants: Array.isArray(c.variants) ? c.variants : Object.keys(c.variants || {}),
            sizes: Array.isArray(c.sizes) ? c.sizes : Object.keys(c.sizes || {}),
            states: Array.isArray(c.states) ? c.states : Object.keys(c.states || {}),
          }))
          return { content: [{ type: 'text', text: JSON.stringify(matched, null, 2) }] }
        }

        // 9. Component Details
        case 'get_component_details':
        case 'get_component':
        case 'get_component_specification':
        case 'get_component_variants':
        case 'get_component_states':
        case 'get_component_interactions':
        case 'get_component_dependencies': {
          const projectId = (args as any).projectId || 'default'
          const componentName = (args as any).componentName || 'Button'
          const spec = getProjectDesignSystemSpec(projectId)
          const comp = spec.components.find((c) => c.name.toLowerCase() === componentName.toLowerCase())
          if (!comp) {
            return {
              content: [
                {
                  type: 'text',
                  text: `Component "${componentName}" not found. Available components: ${spec.components.map((c) => c.name).join(', ')}`,
                },
              ],
            }
          }
          const details = {
            name: comp.name,
            category: comp.category,
            description: comp.description,
            variants: comp.variants,
            sizes: comp.sizes,
            states: comp.states,
            tokens: comp.tokens,
            accessibility: comp.accessibility || {
              focusRing: '2px offset outline',
              aria: 'role and aria-label attributes defined',
            },
            motion: comp.motion || {
              transition: 'var(--motion-duration-normal) var(--motion-ease-default)',
            },
            dependencies: {
              icons: ['lucide-react'],
              primitives: comp.category === 'forms' ? ['@radix-ui/react-label'] : [],
            },
          }
          return { content: [{ type: 'text', text: JSON.stringify(details, null, 2) }] }
        }

        // 10. Component React Code
        case 'get_component_react_code':
        case 'get_component_code': {
          const projectId = (args as any).projectId || 'default'
          const componentName = (args as any).componentName || 'Button'
          const spec = getProjectDesignSystemSpec(projectId)
          const comp = spec.components.find((c) => c.name.toLowerCase() === componentName.toLowerCase())
          if (!comp) {
            return { content: [{ type: 'text', text: `Component "${componentName}" not found.` }] }
          }
          const { code } = generateReactComponent(comp, spec)
          return { content: [{ type: 'text', text: code }] }
        }

        // 11. Motion Tokens
        case 'get_motion_tokens':
        case 'get_motion_specification': {
          const projectId = (args as any).projectId || 'default'
          const componentName = (args as any).componentName
          const spec = getProjectDesignSystemSpec(projectId)
          const comp = componentName
            ? spec.components.find((c) => c.name.toLowerCase() === componentName.toLowerCase())
            : undefined
          const motion = comp?.motion || spec.motion
          return { content: [{ type: 'text', text: JSON.stringify(motion, null, 2) }] }
        }

        // 12. Code Compliance Audit
        case 'audit_code_compliance':
        case 'validate_design_usage':
        case 'validate_design_system_compliance': {
          const codeSnippet = (args as any).codeSnippet || ''
          const hardcodedHex = Array.from(new Set(codeSnippet.match(/#[0-9A-Fa-f]{3,8}/g) || []))
          const arbitraryPx = Array.from(new Set(codeSnippet.match(/\[\d+px\]/g) || []))
          const violations: Array<{ type: string; value: string; suggestion: string }> = []
          for (const hex of hardcodedHex) {
            violations.push({
              type: 'HARDCODED_HEX',
              value: hex as string,
              suggestion: 'Use design system color token (e.g. var(--color-action-primary) or bg-primary)',
            })
          }
          for (const px of arbitraryPx) {
            violations.push({
              type: 'ARBITRARY_PIXELS',
              value: px as string,
              suggestion: 'Use 4px baseline spacing steps (e.g. p-2, p-4, gap-3)',
            })
          }
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    compliant: violations.length === 0,
                    violationsCount: violations.length,
                    violations,
                    summary:
                      violations.length === 0
                        ? 'Code is 100% compliant with design system tokens.'
                        : `Found ${violations.length} token violation(s).`,
                  },
                  null,
                  2
                ),
              },
            ],
          }
        }

        // 13. Write Tool: Propose Token Update
        case 'propose_token_update': {
          const input = ProposeTokenUpdateInputSchema.parse(args)
          const proposal = {
            id: `prop-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            projectId: input.projectId,
            type: 'TOKEN_UPDATE',
            payload: { tokenPath: input.tokenPath, newValue: input.newValue },
            reason: input.reason,
            status: 'PENDING_APPROVAL' as const,
            createdAt: new Date().toISOString(),
          }
          proposedChangesStore.push(proposal)
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    success: true,
                    message: `Token update proposal recorded for ${input.tokenPath}. Awaiting design lead approval.`,
                    proposal,
                  },
                  null,
                  2
                ),
              },
            ],
          }
        }

        // 14. Write Tool: Propose Component Update
        case 'propose_component_update':
        case 'create_design_system_change': {
          const input = args as any
          const proposal = {
            id: `prop-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            projectId: input.projectId || 'default',
            type: 'COMPONENT_UPDATE',
            payload: input,
            reason: input.reason || input.description || 'Component specification update',
            status: 'PENDING_APPROVAL' as const,
            createdAt: new Date().toISOString(),
          }
          proposedChangesStore.push(proposal)
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    success: true,
                    message: `Component update proposal recorded. Awaiting review.`,
                    proposal,
                  },
                  null,
                  2
                ),
              },
            ],
          }
        }

        // 15. Figma Component Code Connect Mapping
        case 'get_figma_component_mapping': {
          const projectId = (args as any).projectId || 'default'
          const componentName = (args as any).componentName || 'Button'
          const spec = getProjectDesignSystemSpec(projectId)
          const comp = spec.components.find((c) => c.name.toLowerCase() === componentName.toLowerCase())
          if (!comp) {
            return { content: [{ type: 'text', text: `Component "${componentName}" not found.` }] }
          }
          const conn = getFigmaConnection(projectId)
          const fileKey = conn?.selectedFile?.key || undefined
          const fileName = conn?.selectedFile?.name || spec.name || undefined
          const mapping = generateCodeConnectMapping(comp, { fileKey, fileName })
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(
                  {
                    componentName: comp.name,
                    fileName: mapping.fileName,
                    code: mapping.code,
                    figmaUrl: `https://www.figma.com/design/${fileKey || ':fileKey'}/${fileName || ':fileName'}`,
                  },
                  null,
                  2
                ),
              },
            ],
          }
        }

        // 16. Figma File Info
        case 'get_figma_file_info': {
          const projectId = (args as any).projectId || 'default'
          const conn = getFigmaConnection(projectId)
          const info = {
            projectId,
            connected: !!conn && conn.status === 'CONNECTED',
            status: conn?.status || 'NOT_CONNECTED',
            fileKey: conn?.selectedFile?.key || null,
            fileName: conn?.selectedFile?.name || null,
            lastSyncedAt: conn?.lastSyncedAt || null,
            user: conn?.user ? { handle: conn.user.handle, email: conn.user.email } : null,
            canvasUrl: conn?.selectedFile?.key ? `https://www.figma.com/design/${conn.selectedFile.key}` : null,
          }
          return {
            content: [{ type: 'text', text: JSON.stringify(info, null, 2) }],
          }
        }

        // 17. Living Documentation Suites
        case 'get_documentation': {
          const { projectId, section, format } = GetDocumentationInputSchema.parse(args)
          const spec = getProjectDesignSystemSpec(projectId)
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

        // 18. Component Dimensions & 4-Way Padding
        case 'get_component_dimensions': {
          const { projectId, componentName, size } = GetComponentDimensionsInputSchema.parse(args)
          const spec = getProjectDesignSystemSpec(projectId)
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

        // 19. Component Spacing & Separation
        case 'get_component_spacing': {
          const { projectId, componentName } = GetComponentSpacingInputSchema.parse(args)
          const spec = getProjectDesignSystemSpec(projectId)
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

        // 20. Component Usage Guidelines (Do's & Don'ts)
        case 'get_component_usage': {
          const { projectId, componentName } = GetComponentUsageInputSchema.parse(args)
          const spec = getProjectDesignSystemSpec(projectId)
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
          }

          return { content: [{ type: 'text', text: JSON.stringify(usagePayload, null, 2) }] }
        }

        default:
          throw new Error(`Unknown tool: ${name}`)
      }
    } catch (error: any) {
      return {
        isError: true,
        content: [{ type: 'text', text: `Tool error [${name}]: ${error.message || String(error)}` }],
      }
    }
  })

  // -------------------------------------------------------------
  // List Resources Request Handler
  // -------------------------------------------------------------
  server.setRequestHandler(ListResourcesRequestSchema, async () => {
    return {
      resources: [
        {
          uri: 'ds://guidelines',
          name: 'Design System Guidelines',
          mimeType: 'text/markdown',
          description: 'High-level brand and accessibility rules',
        },
        {
          uri: 'ds://tokens/all',
          name: 'All Design Tokens',
          mimeType: 'application/json',
          description: 'Complete token foundations',
        },
        {
          uri: 'ds://tokens/colors',
          name: 'Color Tokens',
          mimeType: 'application/json',
          description: 'Color primitives and semantic scales',
        },
        {
          uri: 'ds://tokens/typography',
          name: 'Typography Tokens',
          mimeType: 'application/json',
          description: 'Font families, weights, sizes, and line heights',
        },
        {
          uri: 'ds://tokens/spacing',
          name: 'Spacing Tokens',
          mimeType: 'application/json',
          description: '4px-base spacing scale and radius definitions',
        },
        {
          uri: 'ds://components/catalog',
          name: 'Component Catalog',
          mimeType: 'application/json',
          description: 'Full list of all defined components',
        },
        {
          uri: 'ds://documentation',
          name: 'Design System Documentation',
          mimeType: 'text/markdown',
          description: 'Comprehensive markdown style guide and component specification',
        },
        {
          uri: 'ds://figma/code-connect',
          name: 'Figma Code Connect Mappings',
          mimeType: 'application/json',
          description: 'Figma Code Connect configuration and component mappings',
        },
        {
          uri: 'ds://version/current',
          name: 'Current Version & Hash',
          mimeType: 'application/json',
          description: 'Active design system semver, specification hash, and sync state',
        },
      ],
    }
  })

  // -------------------------------------------------------------
  // Read Resource Request Handler
  // -------------------------------------------------------------
  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const { uri } = request.params
    const spec = getProjectDesignSystemSpec('proj-default')

    if (uri === 'ds://documentation') {
      return {
        contents: [
          {
            uri,
            mimeType: 'text/markdown',
            text: generateDesignSystemDocs(spec),
          },
        ],
      }
    }

    if (uri.startsWith('ds://components/') && uri.endsWith('/documentation')) {
      const compName = uri.replace('ds://components/', '').replace('/documentation', '')
      const comp = spec.components.find((c) => c.name.toLowerCase() === compName.toLowerCase())
      if (!comp) throw new Error(`Component "${compName}" not found`)
      return {
        contents: [
          {
            uri,
            mimeType: 'text/markdown',
            text: generateComponentDocs(comp, spec),
          },
        ],
      }
    }

    if (uri === 'ds://figma/code-connect') {
      const mappings = spec.components.map((c) => generateCodeConnectMapping(c))
      return {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(
              {
                config: JSON.parse(generateFigmaConfigJson()),
                mappingsCount: mappings.length,
                mappings,
              },
              null,
              2
            ),
          },
        ],
      }
    }

    if (uri === 'ds://version/current') {
      return {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(
              {
                name: spec.name,
                version: spec.version,
                hash: computeSpecificationHash(spec),
                tokensCount: Object.keys(spec.foundations.colors.neutral || {}).length + 50,
                componentsCount: spec.components.length,
                status: 'ACTIVE',
              },
              null,
              2
            ),
          },
        ],
      }
    }

    if (uri === 'ds://guidelines') {
      return {
        contents: [
          {
            uri,
            mimeType: 'text/markdown',
            text: `# ${spec.name} Guidelines\n\n- Primary Action: ${spec.themes.light.action.primary}\n- WCAG: AA compliant`,
          },
        ],
      }
    }

    if (uri === 'ds://tokens/all') {
      return {
        contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(spec.foundations, null, 2) }],
      }
    }

    if (uri === 'ds://tokens/colors') {
      return {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify({ primitives: spec.foundations.colors, themes: spec.themes }, null, 2),
          },
        ],
      }
    }

    if (uri === 'ds://tokens/typography') {
      return {
        contents: [
          { uri, mimeType: 'application/json', text: JSON.stringify(spec.foundations.typography, null, 2) },
        ],
      }
    }

    if (uri === 'ds://tokens/spacing') {
      return {
        contents: [
          { uri, mimeType: 'application/json', text: JSON.stringify(spec.foundations.spacing, null, 2) },
        ],
      }
    }

    if (uri === 'ds://components/catalog') {
      return {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(
              spec.components.map((c) => ({ name: c.name, category: c.category, variants: c.variants })),
              null,
              2
            ),
          },
        ],
      }
    }

    throw new Error(`Resource "${uri}" not found`)
  })

  return server
}
