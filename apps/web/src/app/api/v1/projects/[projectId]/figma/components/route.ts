import { NextResponse } from 'next/server'
import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { generateComponentFrames } from '@ds-os/figma-adapter'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const spec = getProjectDesignSystemSpec(projectId)

    // Synchronize with Component Studio: Exclusively sync production-ready components
    // Exclude Navbar and Sidebar (layout shells not listed in product component inventory)
    // to eliminate discrepancies between Figma canvas and the front-end product inventory
    const prodComponents = (spec.components || []).filter(
      (c: any) =>
        (c.lifecycle?.reactStatus === 'production-ready' ||
          c.lifecycle?.reactStatus === 'implemented' ||
          !c.lifecycle?.reactStatus) &&
        c.name !== 'Navbar' &&
        c.name !== 'Sidebar'
    )
    const componentsToSync = prodComponents.length > 0 ? prodComponents : spec.components
    const componentSets = generateComponentFrames(spec, componentsToSync)

    const totalVariants = componentSets.reduce(
      (acc, s) => acc + s.variants.length,
      0
    )

    return NextResponse.json(
      {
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
      },
      { headers: CORS_HEADERS }
    )
  } catch (error: any) {
    console.error('[Figma Components API] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate Figma component frames' },
      { status: 500, headers: CORS_HEADERS }
    )
  }
}
