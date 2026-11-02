import { NextResponse } from 'next/server'
import { getProjectComponent, updateProjectComponent } from '@/lib/job-store'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ projectId: string; name: string }> }
) {
  const { projectId, name } = await params

  try {
    const component = getProjectComponent(projectId, decodeURIComponent(name))

    if (!component) {
      return NextResponse.json(
        { error: `Component "${name}" not found in project` },
        { status: 404 }
      )
    }

    return NextResponse.json({
      projectId,
      component,
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to retrieve component', details: err.message },
      { status: 500 }
    )
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ projectId: string; name: string }> }
) {
  const { projectId, name } = await params
  const decodedName = decodeURIComponent(name)

  try {
    const body = await req.json()
    const updates = body.updates || body

    const updated = updateProjectComponent(projectId, decodedName, updates)

    return NextResponse.json({
      success: true,
      projectId,
      component: updated,
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to update component specification', details: err.message },
      { status: 500 }
    )
  }
}

