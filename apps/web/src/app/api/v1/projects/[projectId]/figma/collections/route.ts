import { NextResponse } from 'next/server'
import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { mapTokensToFigmaCollections } from '@ds-os/figma-adapter'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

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

    return NextResponse.json(
      {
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
      },
      { headers: CORS_HEADERS }
    )
  } catch (error: any) {
    console.error('[Figma Collections API] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to map Figma collections' },
      { status: 500, headers: CORS_HEADERS }
    )
  }
}
