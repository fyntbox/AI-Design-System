import { NextResponse } from 'next/server'
import {
  getProjectVersions,
  publishProjectVersion,
} from '@/lib/version-store'
import { getProjectDesignSystemSpec } from '@/lib/job-store'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const versions = getProjectVersions(projectId)
    const currentDraft = getProjectDesignSystemSpec(projectId)

    return NextResponse.json({
      projectId,
      totalVersions: versions.length,
      currentVersion: versions[versions.length - 1]?.version || '1.0.0',
      currentDraftVersion: currentDraft.version,
      versions,
    })
  } catch (error: any) {
    console.error('[Versions API] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to retrieve versions' },
      { status: 500 }
    )
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const body = await request.json().catch(() => ({}))
    const bump: 'major' | 'minor' | 'patch' = body.bump || 'patch'
    const releaseNotes = body.releaseNotes
    const author = body.author || 'Dev User'

    const { publishedRecord, diff } = publishProjectVersion(
      projectId,
      bump,
      releaseNotes,
      author
    )

    return NextResponse.json({
      success: true,
      publishedRecord,
      diff,
      message: `Successfully published version v${publishedRecord.version}`,
    })
  } catch (error: any) {
    console.error('[Publish Version API] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to publish version' },
      { status: 500 }
    )
  }
}

