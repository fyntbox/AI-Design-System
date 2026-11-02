import { NextResponse } from 'next/server'
import { getProjectSyncLogs } from '@/lib/version-store'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const logs = getProjectSyncLogs(projectId)

    return NextResponse.json({
      projectId,
      totalLogs: logs.length,
      logs,
    })
  } catch (error: any) {
    console.error('[Sync History API] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to retrieve sync history' },
      { status: 500 }
    )
  }
}

