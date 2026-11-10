import { NextRequest, NextResponse } from 'next/server'
import { getFigmaReleaseHistory, recordFigmaRelease } from '@/lib/figma/release-history-store'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  const history = getFigmaReleaseHistory(projectId)

  return NextResponse.json(
    {
      projectId,
      totalReleases: history.length,
      releases: history,
    },
    { headers: CORS_HEADERS }
  )
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const body = await req.json()

    const release = {
      id: `rel-${Date.now()}`,
      projectId,
      version: body.version || '1.0.0',
      semverIncrement: body.semverIncrement || 'PATCH',
      publishedAt: new Date().toISOString(),
      publisher: body.publisher || 'Figma Studio User',
      targetFileKey: body.targetFileKey,
      targetFileName: body.targetFileName,
      validationScore: body.validationScore || 100,
      validationStatus: body.validationStatus || 'PASSED',
      changesSummary: body.changesSummary || 'Published canonical foundations and Auto Layout component sets.',
      totalVariables: body.totalVariables || 99,
      totalComponents: body.totalComponents || 67,
      reportId: body.reportId,
    }

    recordFigmaRelease(release)

    return NextResponse.json({ success: true, release }, { headers: CORS_HEADERS })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to record release' },
      { status: 500, headers: CORS_HEADERS }
    )
  }
}

