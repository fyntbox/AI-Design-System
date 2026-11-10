import { NextResponse } from 'next/server'
import { getAllProjectsFromDb, softDeleteProject } from '@/lib/project-store'
import { activeJobs, getProjectComponents } from '@/lib/job-store'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET() {
  const storeProjects = await getAllProjectsFromDb()

  // Also extract any projects from active jobs
  const jobProjectIds = new Set<string>()
  for (const job of activeJobs.values()) {
    if (job.projectId) {
      jobProjectIds.add(job.projectId)
    }
  }

  const projects = [...storeProjects].map((p) => {
    const comps = getProjectComponents(p.id)
    return {
      ...p,
      componentsCount: comps.length || p.componentsCount || 13,
    }
  })

  for (const pId of jobProjectIds) {
    if (!projects.some((p) => p.id === pId)) {
      const comps = getProjectComponents(pId)
      projects.push({
        id: pId,
        name: `Design System (${pId})`,
        description: 'Active Generated System',
        framework: 'react',
        platform: 'web',
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tokensCount: 99,
        componentsCount: comps.length || 13,
      })
    }
  }

  const latest = projects[0]

  return NextResponse.json(
    {
      projects,
      latestProjectId: latest?.id || 'project-current',
    },
    { headers: CORS_HEADERS }
  )
}

export async function DELETE(req: Request) {
  const url = new URL(req.url)
  const idFromQuery = url.searchParams.get('id') || url.searchParams.get('projectId')
  let id = idFromQuery

  if (!id) {
    try {
      const body = await req.json()
      id = body?.id || body?.projectId
    } catch {}
  }

  if (!id) {
    return NextResponse.json(
      { error: 'Project id is required' },
      { status: 400, headers: CORS_HEADERS }
    )
  }

  const success = await softDeleteProject(id)
  return NextResponse.json(
    {
      success,
      projectId: id,
      status: 'ARCHIVED',
      message: `Design system ${id} soft deleted.`,
    },
    { headers: CORS_HEADERS }
  )
}
