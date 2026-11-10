import { NextResponse } from 'next/server'
import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { detectFigmaDrift, mapTokensToFigmaCollections } from '@ds-os/figma-adapter'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const body = await request.json().catch(() => ({}))
    const spec = getProjectDesignSystemSpec(projectId)

    // If collections provided in body, use them; otherwise, compare baseline collections to check zero-drift state
    let collections = body.collections
    if (!collections || !Array.isArray(collections)) {
      collections = mapTokensToFigmaCollections(spec)
    }

    const driftReport = detectFigmaDrift(spec, collections)

    return NextResponse.json(
      {
        projectId,
        driftReport,
      },
      { headers: CORS_HEADERS }
    )
  } catch (error: any) {
    console.error('[Figma Drift API] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to detect Figma drift' },
      { status: 500, headers: CORS_HEADERS }
    )
  }
}
