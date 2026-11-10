import { NextRequest, NextResponse } from 'next/server'
import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { continuousIntelligenceEngine } from '@ds-os/ai-engine'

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
  const { projectId } = await params
  const spec = getProjectDesignSystemSpec(projectId)

  const analytics = continuousIntelligenceEngine.getAnalyticsSnapshot()
  const patterns = continuousIntelligenceEngine.analyzeOverridePatterns(projectId)
  const recommendations = continuousIntelligenceEngine.generateRecommendations(spec, projectId)
  const overrides = continuousIntelligenceEngine.getOverrides(projectId)

  return NextResponse.json(
    {
      success: true,
      projectId,
      analytics,
      overridesCount: overrides.length,
      patterns,
      recommendations,
      overrides,
    },
    { headers: CORS_HEADERS }
  )
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  const body = await req.json().catch(() => ({}))

  if (!body.category || !body.tokenPath) {
    return NextResponse.json(
      { error: 'Missing required override fields: category, tokenPath' },
      { status: 400, headers: CORS_HEADERS }
    )
  }

  const record = continuousIntelligenceEngine.recordOverride({
    projectId,
    category: body.category,
    tokenPath: body.tokenPath,
    originalValue: body.originalValue,
    overriddenValue: body.overriddenValue,
    reason: body.reason,
  })

  return NextResponse.json(
    {
      success: true,
      record,
    },
    { headers: CORS_HEADERS }
  )
}

