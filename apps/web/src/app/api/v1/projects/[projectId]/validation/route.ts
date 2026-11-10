import { NextRequest, NextResponse } from 'next/server'
import {
  getProjectDesignSystemSpec,
  saveProjectDesignSystemSpec,
} from '@/lib/job-store'
import {
  qualityGateEngine,
  refinementController,
} from '@ds-os/ai-engine'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const spec = getProjectDesignSystemSpec(projectId)

    if (!spec) {
      return NextResponse.json(
        { error: 'Project specification not found' },
        { status: 404, headers: CORS_HEADERS }
      )
    }

    const report = qualityGateEngine.auditDesignSystem(spec)

    return NextResponse.json(
      {
        success: true,
        report,
        specName: spec.name,
      },
      { headers: CORS_HEADERS }
    )
  } catch (err: any) {
    console.error('[Validation API] Error:', err)
    return NextResponse.json(
      { error: err.message || 'Validation audit failed' },
      { status: 500, headers: CORS_HEADERS }
    )
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const spec = getProjectDesignSystemSpec(projectId)

    if (!spec) {
      return NextResponse.json(
        { error: 'Project specification not found' },
        { status: 404, headers: CORS_HEADERS }
      )
    }

    const currentReport = qualityGateEngine.auditDesignSystem(spec)
    const refinement = await refinementController.executeTargetedRefinement(
      spec,
      currentReport
    )

    if (refinement.success && refinement.repairedSpecification) {
      saveProjectDesignSystemSpec(projectId, refinement.repairedSpecification)
    }

    return NextResponse.json(
      {
        success: refinement.success,
        appliedRepairs: refinement.appliedRepairs,
        attempts: refinement.attempts,
        report: refinement.finalReport,
      },
      { headers: CORS_HEADERS }
    )
  } catch (err: any) {
    console.error('[Validation Auto-Fix API] Error:', err)
    return NextResponse.json(
      { error: err.message || 'Auto-fix repair failed' },
      { status: 500, headers: CORS_HEADERS }
    )
  }
}
