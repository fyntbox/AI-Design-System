import { NextResponse } from 'next/server'
import { rollbackProjectVersion } from '@/lib/version-store'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string; version: string }> }
) {
  try {
    const { projectId, version } = await params
    const body = await request.json().catch(() => ({}))
    const author = body.author || 'Dev User'

    const { restoredSpec, restoredRecord } = rollbackProjectVersion(
      projectId,
      version,
      author
    )

    return NextResponse.json({
      success: true,
      restoredVersion: restoredRecord.version,
      message: `Project draft successfully rolled back to version v${restoredRecord.version}`,
      spec: restoredSpec,
    })
  } catch (error: any) {
    console.error('[Rollback Version API] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to rollback version' },
      { status: 500 }
    )
  }
}

