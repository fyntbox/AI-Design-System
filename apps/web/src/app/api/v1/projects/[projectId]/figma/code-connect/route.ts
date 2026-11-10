import { NextRequest, NextResponse } from 'next/server'
import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { generateCodeConnectPackage } from '@ds-os/code-generator'
import { getFigmaConnection } from '@/lib/figma/connection-store'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const spec = getProjectDesignSystemSpec(projectId)
    const conn = getFigmaConnection(projectId)

    const fileKey = conn?.selectedFile?.key || undefined
    const fileName = conn?.selectedFile?.name || spec.name || undefined

    const pkg = generateCodeConnectPackage(spec, { fileKey, fileName })

    return NextResponse.json(
      {
        projectId,
        designSystemName: spec.name,
        version: spec.version,
        fileKey: fileKey || null,
        config: pkg.config,
        mappingsCount: pkg.mappings.length,
        mappings: pkg.mappings,
        instructions: pkg.instructions,
      },
      { headers: CORS_HEADERS }
    )
  } catch (error: any) {
    console.error('[Code Connect API] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate Code Connect mappings' },
      { status: 500, headers: CORS_HEADERS }
    )
  }
}
