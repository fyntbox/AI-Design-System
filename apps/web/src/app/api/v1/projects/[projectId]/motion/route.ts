import { NextResponse } from 'next/server'
import {
  getProjectMotion,
  updateProjectMotion,
  updateProjectMotionSpec,
} from '@/lib/job-store'
import { motionTokensToCssVariables } from '@ds-os/design-tokens'

export async function GET(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  const { searchParams } = new URL(req.url)
  const format = searchParams.get('format') // 'json' | 'css'

  try {
    const motion = getProjectMotion(projectId)

    if (format === 'css') {
      const css = motionTokensToCssVariables(motion)
      return new Response(css, {
        headers: { 'Content-Type': 'text/css' },
      })
    }

    return NextResponse.json({
      projectId,
      motion,
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to retrieve motion foundations', details: err.message },
      { status: 500 }
    )
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params

  try {
    const body = await req.json()

    if (body.specName && body.updates) {
      const updatedSpec = updateProjectMotionSpec(projectId, body.specName, body.updates)
      return NextResponse.json({
        success: true,
        projectId,
        updatedSpec,
        motion: getProjectMotion(projectId),
      })
    }

    const updated = updateProjectMotion(projectId, body.updates || body)
    return NextResponse.json({
      success: true,
      projectId,
      motion: updated,
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to update motion foundations', details: err.message },
      { status: 500 }
    )
  }
}

