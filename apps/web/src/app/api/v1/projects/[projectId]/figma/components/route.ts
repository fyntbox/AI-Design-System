import { NextResponse } from 'next/server'
import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { generateComponentFrames } from '@ds-os/figma-adapter'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const spec = getProjectDesignSystemSpec(projectId)
    const componentSets = generateComponentFrames(spec, spec.components)

    const totalVariants = componentSets.reduce(
      (acc, s) => acc + s.variants.length,
      0
    )

    return NextResponse.json({
      projectId,
      componentSets,
      summary: {
        totalSets: componentSets.length,
        totalVariants,
        sets: componentSets.map((s) => ({
          name: s.name,
          category: s.category,
          variantCount: s.variants.length,
        })),
      },
    })
  } catch (error: any) {
    console.error('[Figma Components API] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate Figma component frames' },
      { status: 500 }
    )
  }
}

