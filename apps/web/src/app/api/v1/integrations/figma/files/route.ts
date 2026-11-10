import { NextRequest, NextResponse } from 'next/server'
import {
  getFigmaConnection,
  saveFigmaConnection,
  getDecryptedAccessToken,
} from '@/lib/figma/connection-store'
import { figmaApiClient, encryptToken } from '@ds-os/figma-adapter'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId') || 'default'
  const fileKey = searchParams.get('fileKey')

  const accessToken = getDecryptedAccessToken(projectId)
  if (!accessToken) {
    return NextResponse.json(
      { error: 'Project is not connected to Figma. Please authenticate first.' },
      { status: 401 }
    )
  }

  if (fileKey) {
    try {
      const fileData = await figmaApiClient.getFile(fileKey, accessToken, { depth: 1 })
      return NextResponse.json({
        file: {
          key: fileKey,
          name: fileData.name,
          lastModified: fileData.lastModified,
          thumbnailUrl: fileData.thumbnailUrl,
          version: fileData.version,
        },
      })
    } catch (err: any) {
      return NextResponse.json(
        { error: `Failed to inspect Figma file (${fileKey}): ${err.message}` },
        { status: 400 }
      )
    }
  }

  return NextResponse.json({ error: 'fileKey parameter is required' }, { status: 400 })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { projectId, fileKey, fileName, personalAccessToken } = body

    if (!projectId) {
      return NextResponse.json({ error: 'projectId is required' }, { status: 400 })
    }

    let record = getFigmaConnection(projectId)

    // Support connecting via Personal Access Token directly
    if (personalAccessToken) {
      let userInfo = undefined
      try {
        userInfo = await figmaApiClient.getCurrentUser(personalAccessToken)
      } catch (e: any) {
        return NextResponse.json(
          { error: `Invalid Personal Access Token: ${e.message}` },
          { status: 400 }
        )
      }

      record = {
        id: `figma-conn-${projectId}`,
        projectId,
        status: 'CONNECTED',
        encryptedAccessToken: encryptToken(personalAccessToken),
        user: userInfo
          ? {
              id: userInfo.id,
              email: userInfo.email,
              handle: userInfo.handle,
              img_url: userInfo.img_url,
            }
          : undefined,
        createdAt: record?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    }

    if (!record) {
      return NextResponse.json(
        { error: 'No active Figma connection found for this project.' },
        { status: 404 }
      )
    }

    if (fileKey) {
      // Clean fileKey from URL if user pasted full Figma URL:
      // e.g. "https://www.figma.com/design/AbCdEf12345/Design-System?node-id=..."
      const cleanedKey = fileKey.includes('figma.com/')
        ? fileKey.match(/figma\.com\/(?:file|design)\/([a-zA-Z0-9_-]+)/)?.[1] || fileKey
        : fileKey.trim()

      record.selectedFile = {
        key: cleanedKey,
        name: fileName || `Figma File (${cleanedKey})`,
        lastModified: new Date().toISOString(),
      }
    }

    saveFigmaConnection(record)

    return NextResponse.json({
      success: true,
      selectedFile: record.selectedFile,
      user: record.user,
      status: record.status,
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to update file binding' },
      { status: 500 }
    )
  }
}

