import { NextResponse } from 'next/server'
import { getProjectMotion, updateProjectMotionSpec } from '@/lib/job-store'
import { regenerateMotionSpecification } from '@ds-os/ai-engine'

export async function POST(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params

  try {
    const body = await req.json()
    const componentName = body.componentName || 'Button'
    const trigger = body.trigger || 'hover'
    const instructions = body.instructions || 'Create an elegant, responsive micro-interaction'

    const motion = getProjectMotion(projectId)
    const existing = motion.specifications?.find(
      (s) => s.componentName?.toLowerCase() === componentName.toLowerCase() && s.trigger === trigger
    )

    const aiRes = await regenerateMotionSpecification(
      componentName,
      trigger,
      instructions,
      existing
    )

    const updated = updateProjectMotionSpec(projectId, aiRes.data.name, aiRes.data)

    return NextResponse.json({
      success: true,
      projectId,
      spec: updated,
      model: aiRes.model,
      usage: aiRes.usage,
      latencyMs: aiRes.latencyMs,
    })
  } catch (err: any) {
    console.error(`[API] Motion regeneration failed:`, err)
    return NextResponse.json(
      { error: 'Motion regeneration failed', details: err.message },
      { status: 500 }
    )
  }
}

