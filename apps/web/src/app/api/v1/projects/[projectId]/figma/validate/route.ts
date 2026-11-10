import { NextRequest, NextResponse } from 'next/server'
import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { generateFullFigmaPublishManifest, validateFigmaPublication } from '@ds-os/figma-adapter'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  const spec = getProjectDesignSystemSpec(projectId)
  const manifest = generateFullFigmaPublishManifest(spec)

  const report = validateFigmaPublication(spec, manifest, {
    paddingTolerancePx: 0,
    dimensionTolerancePx: 1,
    gapTolerancePx: 0,
  })

  return NextResponse.json(report, { headers: CORS_HEADERS })
}

