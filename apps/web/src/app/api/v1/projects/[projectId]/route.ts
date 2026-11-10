import { NextResponse } from 'next/server'
import { getProjectFromDb, softDeleteProject } from '@/lib/project-store'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  const project = await getProjectFromDb(projectId)

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404, headers: CORS_HEADERS })
  }

  return NextResponse.json({ project }, { headers: CORS_HEADERS })
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  const success = await softDeleteProject(projectId)

  if (!success) {
    return NextResponse.json(
      { error: 'Failed to delete project or project not found' },
      { status: 404, headers: CORS_HEADERS }
    )
  }

  return NextResponse.json(
    {
      success: true,
      message: `Design system ${projectId} archived and soft deleted.`,
      projectId,
      status: 'ARCHIVED',
    },
    { headers: CORS_HEADERS }
  )
}

