import { NextResponse } from 'next/server'
import { prisma, TokenCategory } from '@ds-os/database'
import { pathToCssVar } from '@ds-os/design-core'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  const { searchParams } = new URL(req.url)
  const format = searchParams.get('format') || 'json' // 'json' | 'css' | 'tailwind'

  try {
    const designSystem = await prisma.designSystem.findUnique({
      where: { projectId },
      include: { tokens: true },
    })

    if (!designSystem) {
      // Fallback mock tokens if DB is not populated yet
      return NextResponse.json({
        projectId,
        tokens: {
          'color/neutral/50': '#fafafa',
          'color/neutral/900': '#18181b',
          'color/primary/600': '#4f46e5',
          'space/1': '4px',
          'space/2': '8px',
          'space/4': '16px',
          'radius/md': '8px',
        },
      })
    }

    if (format === 'css') {
      const cssLines = designSystem.tokens.map(
        (t) => `  ${pathToCssVar(t.path)}: ${t.resolvedValue || t.value};`
      )
      const css = `:root {\n${cssLines.join('\n')}\n}`
      return new Response(css, {
        headers: { 'Content-Type': 'text/css' },
      })
    }

    return NextResponse.json({
      projectId,
      tokens: designSystem.tokens,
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
) {
  const { projectId } = await params
  const body = await req.json()
  const { path, value, isLocked } = body

  try {
    const designSystem = await prisma.designSystem.findUnique({
      where: { projectId },
    })

    if (!designSystem) {
      return NextResponse.json({ error: 'Design system not found' }, { status: 404 })
    }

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
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to update token', details: err.message },
      { status: 500 }
    )
  }
}

