import { NextRequest, NextResponse } from 'next/server'
import { getProjectDesignSystemSpec } from '@/lib/job-store'
import { generateFullFigmaPublishManifest } from '@ds-os/figma-adapter'
import { getFigmaConnection, saveFigmaConnection } from '@/lib/figma/connection-store'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  const spec = getProjectDesignSystemSpec(projectId)

  const manifest = generateFullFigmaPublishManifest(spec)

  return NextResponse.json(manifest, { headers: CORS_HEADERS })
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params
  const spec = getProjectDesignSystemSpec(projectId)
  const manifest = generateFullFigmaPublishManifest(spec)

  // Update lastSyncedAt on connection store if connected
  const conn = getFigmaConnection(projectId)
  if (conn) {
    conn.lastSyncedAt = new Date().toISOString()
    conn.status = 'CONNECTED'
    saveFigmaConnection(conn)
  }

  return NextResponse.json(
    {
      success: true,
      message: `Figma publication manifest generated for project ${projectId}`,
      manifest: {
        designSystemName: manifest.designSystemName,
        version: manifest.version,
        totalPages: manifest.pages.length,
        totalComponents: manifest.totalComponents,
        totalVariants: manifest.totalVariants,
        collectionsCount: manifest.collections.length,
      },
      publishedAt: new Date().toISOString(),
    },
    { headers: CORS_HEADERS }
  )
}

