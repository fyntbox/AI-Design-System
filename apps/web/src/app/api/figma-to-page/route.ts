import { NextResponse } from 'next/server'
import { compileFigmaTreeToReactPage } from '@ds-os/code-generator'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { nodeTree } = body

    if (!nodeTree || typeof nodeTree !== 'object') {
      return NextResponse.json(
        { error: 'Valid nodeTree object must be provided in request body' },
        { status: 400, headers: CORS_HEADERS }
      )
    }

    const result = compileFigmaTreeToReactPage(nodeTree)

    return NextResponse.json(
      {
        success: true,
        code: result.code,
        componentsUsed: result.componentsUsed,
        stats: result.stats,
      },
      { headers: CORS_HEADERS }
    )
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Reverse Figma-to-Page compilation failed' },
      { status: 500, headers: CORS_HEADERS }
    )
  }
}
