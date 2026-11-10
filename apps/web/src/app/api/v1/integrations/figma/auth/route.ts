import { NextRequest, NextResponse } from 'next/server'
import { randomBytes } from 'node:crypto'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId') || 'default'

  const clientId = process.env.FIGMA_CLIENT_ID
  const redirectUri =
    process.env.FIGMA_REDIRECT_URI ||
    'http://localhost:3000/api/v1/integrations/figma/callback'

  if (!clientId) {
    return NextResponse.json(
      {
        error:
          'FIGMA_CLIENT_ID is not configured in environment variables. Please check .env file.',
      },
      { status: 500 }
    )
  }

  // State encodes projectId and a random nonce for CSRF protection
  const nonce = randomBytes(16).toString('hex')
  const state = Buffer.from(JSON.stringify({ projectId, nonce })).toString('base64url')

  const figmaAuthUrl = new URL('https://www.figma.com/oauth')
  figmaAuthUrl.searchParams.set('client_id', clientId)
  figmaAuthUrl.searchParams.set('redirect_uri', redirectUri)
  figmaAuthUrl.searchParams.set('scope', 'file_read,file_write')
  figmaAuthUrl.searchParams.set('state', state)
  figmaAuthUrl.searchParams.set('response_type', 'code')

  // If requested via fetch / JSON, return the URL; otherwise redirect directly
  const acceptHeader = req.headers.get('accept') || ''
  if (acceptHeader.includes('application/json')) {
    return NextResponse.json({ url: figmaAuthUrl.toString(), state })
  }

  return NextResponse.redirect(figmaAuthUrl.toString())
}

