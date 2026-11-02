import { NextResponse } from 'next/server'
import { getProjectComponents } from '@/lib/job-store'
import type { ComponentCategory } from '@ds-os/design-core'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category') as ComponentCategory | null
  const query = searchParams.get('query')?.toLowerCase().trim()

  try {
    let components = getProjectComponents(projectId)

    if (category) {
      components = components.filter((c) => c.category === category)
    }

    if (query) {
      components = components.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.category.toLowerCase().includes(query) ||
          c.description?.toLowerCase().includes(query)
      )
    }

    return NextResponse.json({
      projectId,
      count: components.length,
      categoryFilter: category || 'all',
      components,
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to fetch components', details: err.message },
      { status: 500 }
    )
  }
}

