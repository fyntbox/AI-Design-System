import { NextResponse } from 'next/server'
import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { mapTokensToFigmaCollections } from '@ds-os/figma-adapter'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const spec = getProjectDesignSystemSpec(projectId)
    const collections = mapTokensToFigmaCollections(spec)

    const totalVariables = collections.reduce(
      (acc, c) => acc + c.variables.length,
      0
    )

    return NextResponse.json({
      projectId,
      name: spec.name,
      collections,
      summary: {
        totalCollections: collections.length,
        totalVariables,
        collections: collections.map((c) => ({
          name: c.name,
          modes: c.modes,
          variablesCount: c.variables.length,
        })),
      },
    })
  } catch (error: any) {
    console.error('[Figma Collections API] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to map Figma collections' },
      { status: 500 }
    )
  }
}

