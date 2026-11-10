import { NextResponse } from 'next/server'
import { prisma, TokenCategory } from '@ds-os/database'
import { pathToCssVar } from '@ds-os/design-core'
import { getProjectDesignSystemSpec, saveProjectDesignSystemSpec } from '@/lib/job-store'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
): Promise<Response> {
  const { projectId } = await params
  const { searchParams } = new URL(req.url)
  const format = searchParams.get('format') || 'json' // 'json' | 'css' | 'tailwind'

  try {
    let tokens: Array<{ path: string; value: string; resolvedValue?: string; category?: string }> = []

    try {
      const designSystem = await prisma.designSystem.findUnique({
        where: { projectId },
        include: { tokens: true },
      })
      if (designSystem && designSystem.tokens.length > 0) {
        tokens = designSystem.tokens.map((t) => ({
          path: t.path,
          value: String(t.value ?? ''),
          resolvedValue: t.resolvedValue ? String(t.resolvedValue) : String(t.value ?? ''),
          category: String(t.category ?? ''),
        }))
      }
    } catch {
      // Remote DB offline; fall back to spec tokens
    }

    // If DB is offline or has no tokens, extract directly from authoritative project spec
    if (tokens.length === 0) {
      const spec = getProjectDesignSystemSpec(projectId)
      const tokenMap: Record<string, string> = {}

      if (spec.foundations?.colors?.brand?.primary) {
        for (const [step, hex] of Object.entries(spec.foundations.colors.brand.primary)) {
          tokenMap[`color/primary/${step}`] = hex as string
        }
      }
      if (spec.foundations?.colors?.brand?.secondary) {
        for (const [step, hex] of Object.entries(spec.foundations.colors.brand.secondary)) {
          tokenMap[`color/secondary/${step}`] = hex as string
        }
      }
      if (spec.foundations?.colors?.neutral) {
        for (const [step, hex] of Object.entries(spec.foundations.colors.neutral)) {
          tokenMap[`color/neutral/${step}`] = hex as string
        }
      }
      if (spec.foundations?.spacing?.scale) {
        for (const [step, val] of Object.entries(spec.foundations.spacing.scale)) {
          tokenMap[`space/${step}`] = val as string
        }
      }
      if (spec.foundations?.spacing?.radius) {
        for (const [step, val] of Object.entries(spec.foundations.spacing.radius)) {
          tokenMap[`radius/${step}`] = val as string
        }
      }

      tokens = Object.entries(tokenMap).map(([path, value]) => ({
        path,
        value,
        resolvedValue: value,
      }))
    }

    if (format === 'css') {
      const cssLines = tokens.map(
        (t) => `  ${pathToCssVar(t.path)}: ${t.resolvedValue || t.value};`
      )
      const css = `:root {\n${cssLines.join('\n')}\n}`
      return new Response(css, {
        headers: { 'Content-Type': 'text/css' },
      })
    }

    return NextResponse.json({
      projectId,
      tokens,
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to fetch tokens', details: err.message },
      { status: 500 }
    )
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
): Promise<Response> {
  const { projectId } = await params
  const body = await req.json()
  const { path, value, isLocked } = body

  try {
    try {
      const designSystem = await prisma.designSystem.findUnique({
        where: { projectId },
      })

      if (designSystem) {
        const updated = await prisma.designToken.update({
          where: {
            designSystemId_path_theme: {
              designSystemId: designSystem.id,
              path,
              theme: body.theme || '',
            },
          },
          data: {
            value: value !== undefined ? value : undefined,
            resolvedValue: value !== undefined ? String(value) : undefined,
            isLocked: isLocked !== undefined ? isLocked : undefined,
          },
        })
        return NextResponse.json({ success: true, token: updated })
      }
    } catch {
      // Remote DB unreachable; fall back to spec update
    }

    // Update in-memory and disk specification
    const spec = getProjectDesignSystemSpec(projectId)
    // Parse path e.g. color/primary/600 or space/4
    const parts = path.split('/')
    if (parts[0] === 'color' && parts[1] === 'primary' && parts[2] && spec.foundations?.colors?.brand?.primary) {
      ;(spec.foundations.colors.brand.primary as any)[parts[2]] = String(value)
    } else if (parts[0] === 'color' && parts[1] === 'secondary' && parts[2] && spec.foundations?.colors?.brand?.secondary) {
      ;(spec.foundations.colors.brand.secondary as any)[parts[2]] = String(value)
    } else if (parts[0] === 'space' && parts[1] && spec.foundations?.spacing?.scale) {
      ;(spec.foundations.spacing.scale as any)[parts[1]] = String(value)
    } else if (parts[0] === 'radius' && parts[1] && spec.foundations?.spacing?.radius) {
      ;(spec.foundations.spacing.radius as any)[parts[1]] = String(value)
    }
    saveProjectDesignSystemSpec(projectId, spec)

    return NextResponse.json({ success: true, token: { path, value, resolvedValue: value } })
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to update token', details: err.message },
      { status: 500 }
    )
  }
}

