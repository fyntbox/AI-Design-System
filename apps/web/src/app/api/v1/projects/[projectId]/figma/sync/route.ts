import { NextResponse } from 'next/server'
import { getProjectDesignSystemSpec, saveProjectDesignSystemSpec } from '@/lib/job-store'
import { importFigmaVariables } from '@ds-os/figma-adapter'

export async function POST(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const body = await request.json()
    const collections = body.collections

    if (!Array.isArray(collections)) {
      return NextResponse.json(
        { error: 'Invalid payload: "collections" array is required' },
        { status: 400 }
      )
    }

    const currentSpec = getProjectDesignSystemSpec(projectId)
    const { updatedSpec, changes, importedCount } = importFigmaVariables(
      collections,
      currentSpec
    )

    saveProjectDesignSystemSpec(projectId, updatedSpec)

    return NextResponse.json({
      success: true,
      projectId,
      importedCount,
      changesCount: changes.length,
      changes,
      message: `Reconciled ${importedCount} variables from Figma. ${changes.length} canonical tokens updated.`,
    })
  } catch (error: any) {
    console.error('[Figma Sync API] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to sync Figma variables' },
      { status: 500 }
    )
  }
}

