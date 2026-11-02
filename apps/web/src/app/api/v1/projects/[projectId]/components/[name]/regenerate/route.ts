import { NextResponse } from 'next/server'
import { getProjectComponent, updateProjectComponent } from '@/lib/job-store'
import { regenerateComponentSpecification } from '@ds-os/ai-engine'

export async function POST(
  req: Request,
  { params }: { params: Promise<{ projectId: string; name: string }> }
) {
  const { projectId, name } = await params
  const decodedName = decodeURIComponent(name)

  try {
    const body = await req.json().catch(() => ({}))
    const instructions = body.instructions || body.prompt || 'Refine component tokens and anatomy for optimal visual balance'

    const current = getProjectComponent(projectId, decodedName)

    const aiResponse = await regenerateComponentSpecification(
      decodedName,
      instructions,
      {
        category: current?.category,
        currentSpec: current,
      }
    )

    const updated = updateProjectComponent(projectId, decodedName, aiResponse.data)

    return NextResponse.json({
      success: true,
      projectId,
      component: updated,
      model: aiResponse.model,
      usage: aiResponse.usage,
      latencyMs: aiResponse.latencyMs,
    })
  } catch (err: any) {
    console.error(`[API] Failed to regenerate component "${name}":`, err)
    return NextResponse.json(
      { error: 'Component regeneration failed', details: err.message },
      { status: 500 }
    )
  }
}

