import { NextRequest, NextResponse } from 'next/server'
import { getProjectDesignSystemSpec, saveProjectDesignSystemSpec } from '@/lib/job-store'
import {
  mapTokensToFigmaCollections,
  detectFigmaDrift,
  resolvePublicationConflicts,
  type ConflictResolutionPolicy,
} from '@ds-os/figma-adapter'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const body = await req.json()
    const policy: ConflictResolutionPolicy = body.policy || 'KEEP_WEB'
    const manualSelections = body.manualSelections

    const spec = getProjectDesignSystemSpec(projectId)
    const collections = mapTokensToFigmaCollections(spec)
    const driftReport = body.driftReport || detectFigmaDrift(spec, collections)

    const resolution = resolvePublicationConflicts(policy, spec, driftReport, manualSelections)

    if (resolution.updatedSpec) {
      saveProjectDesignSystemSpec(projectId, resolution.updatedSpec)
    }

    return NextResponse.json(
      {
        success: true,
        resolution,
      },
      { headers: CORS_HEADERS }
    )
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to resolve conflict' },
      { status: 500, headers: CORS_HEADERS }
    )
  }
}

