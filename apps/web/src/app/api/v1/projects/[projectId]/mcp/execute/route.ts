import { NextResponse } from 'next/server'
import { getProjectDesignSystemSpec } from '@/lib/job-store'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const body = await request.json()
    const { toolName, args = {} } = body

    if (!toolName) {
      return NextResponse.json({ error: 'toolName is required' }, { status: 400 })
    }

    const spec = getProjectDesignSystemSpec(projectId)

    switch (toolName) {
      case 'get_design_system_overview':
      case 'get_design_system_summary':
      case 'get_design_system':
        return NextResponse.json({
          result: {
            name: spec.name,
            version: spec.version,
            framework: spec.framework,
            componentsCount: spec.components.length,
            brandPrimary: spec.foundations.colors.brand?.primary,
            themeModes: spec.mode,
            foundations: spec.foundations,
            themes: spec.themes,
          },
        })

      case 'get_brand_and_accessibility_guidelines':
      case 'get_design_guidelines':
        return NextResponse.json({
          result: `
# ${spec.name} Design Guidelines
- Primary Brand Action: ${spec.themes.light.action.primary} (Dark: ${spec.themes.dark.action.primary})
- Contrast: WCAG AA Minimum 4.5:1
- Typography: ${spec.foundations.typography.fontFamilies.primary}
- Grid Base: ${spec.foundations.spacing.base}px
          `.trim(),
        })

      case 'get_design_system_version':
        return NextResponse.json({
          result: {
            projectId,
            version: spec.version,
            status: 'PUBLISHED',
            timestamp: new Date().toISOString(),
          },
        })

      case 'get_all_design_tokens':
      case 'get_design_tokens':
        return NextResponse.json({ result: spec.foundations })

      case 'get_color_palette':
      case 'get_color_tokens':
        return NextResponse.json({
          result: {
            primitives: spec.foundations.colors,
            light: spec.themes.light,
            dark: spec.themes.dark,
          },
        })

      case 'get_typography_tokens':
        return NextResponse.json({ result: spec.foundations.typography })

      case 'get_spacing_and_layout':
        return NextResponse.json({
          result: {
            baseGrid: spec.foundations.spacing.base,
            spacingScale: spec.foundations.spacing.scale,
            radiusScale: spec.foundations.spacing.radius,
            gridBreakpoints: spec.foundations.grid,
          },
        })

      case 'get_spacing_tokens':
        return NextResponse.json({ result: spec.foundations.spacing })

      case 'get_grid_tokens':
        return NextResponse.json({ result: spec.foundations.grid })

      case 'get_theme_colors':
      case 'get_theme_tokens': {
        const mode = args.mode === 'dark' ? 'dark' : args.mode === 'both' ? 'both' : 'light'
        return NextResponse.json({
          result: mode === 'both' ? spec.themes : spec.themes[mode],
        })
      }

      case 'search_components': {
        const q = String(args.query || '').toLowerCase()
        const matched = spec.components.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q) ||
            c.description?.toLowerCase().includes(q)
        )
        return NextResponse.json({ result: matched })
      }

      case 'get_component_details':
      case 'get_component':
      case 'get_component_specification': {
        const name = String(args.componentName || 'Button').toLowerCase()
        const comp = spec.components.find((c) => c.name.toLowerCase() === name)
        if (!comp) throw new Error(`Component "${args.componentName}" not found`)
        return NextResponse.json({ result: comp })
      }

      case 'get_component_variants': {
        const name = String(args.componentName || 'Button').toLowerCase()
        const comp = spec.components.find((c) => c.name.toLowerCase() === name)
        if (!comp) throw new Error(`Component "${args.componentName}" not found`)
        return NextResponse.json({
          result: {
            name: comp.name,
            variants: comp.variants,
            sizes: comp.sizes,
            dimensions: comp.dimensions,
          },
        })
      }

      case 'get_component_react_code':
      case 'get_component_code': {
        const name = String(args.componentName || 'Button').toLowerCase()
        const comp = spec.components.find((c) => c.name.toLowerCase() === name)
        if (!comp) throw new Error(`Component "${args.componentName}" not found`)
        return NextResponse.json({
          result: comp.codeOutput?.react || `// React component implementation for ${comp.name}`,
        })
      }

      case 'get_motion_tokens':
      case 'get_motion_specification':
        return NextResponse.json({ result: spec.motion })

      case 'audit_code_compliance':
      case 'validate_design_usage': {
        const code = String(args.codeSnippet || '')
        const hardcodedHex = Array.from(new Set(code.match(/#[0-9A-Fa-f]{3,8}/g) || []))
        const arbitraryPx = Array.from(new Set(code.match(/\[\d+px\]/g) || []))
        const violations = [
          ...hardcodedHex.map((hex) => ({
            type: 'HARDCODED_HEX_COLOR',
            value: hex,
            suggestion: 'Use semantic var(--color-action-primary)',
          })),
          ...arbitraryPx.map((px) => ({
            type: 'ARBITRARY_PIXEL_VALUE',
            value: px,
            suggestion: 'Use 4px spacing scale (e.g. p-4)',
          })),
        ]
        return NextResponse.json({
          result: {
            valid: violations.length === 0,
            violationsCount: violations.length,
            violations,
          },
        })
      }

      case 'propose_token_update':
        return NextResponse.json({
          result: {
            success: true,
            status: 'PENDING_APPROVAL',
            message: `Proposal to update ${args.tokenPath} to ${args.newValue} queued for approval.`,
          },
        })

      case 'propose_component_update':
      case 'create_design_system_change':
        return NextResponse.json({
          result: {
            success: true,
            status: 'PENDING_APPROVAL',
            message: `Proposal for component ${args.componentName || 'change'} queued for approval.`,
          },
        })

      default:
        return NextResponse.json({
          result: {
            status: 'SUCCESS',
            message: `Executed tool "${toolName}" successfully.`,
            args,
          },
        })
    }
  } catch (error: any) {
    console.error('[MCP Execute API] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Tool execution failed' },
      { status: 500 }
    )
  }
}

