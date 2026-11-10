import { NextRequest, NextResponse } from 'next/server'
import { figmaApiClient, encryptToken } from '@ds-os/figma-adapter'
import { saveFigmaConnection } from '@/lib/figma/connection-store'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const code = searchParams.get('code')
  const stateRaw = searchParams.get('state')
  const errorParam = searchParams.get('error')
  const errorDesc = searchParams.get('error_description')

  let projectId = 'default'
  if (stateRaw) {
    try {
      const decoded = JSON.parse(Buffer.from(stateRaw, 'base64url').toString('utf8'))
      if (decoded.projectId) projectId = decoded.projectId
    } catch {
      // Fallback
    }
  }

  const baseRedirectUrl = `/projects/${projectId}/integrations/figma`

  if (errorParam) {
    return NextResponse.redirect(
      new URL(
        `${baseRedirectUrl}?figma_error=${encodeURIComponent(errorDesc || errorParam)}`,
        req.url
      )
    )
  }

  if (!code) {
    return NextResponse.redirect(
      new URL(`${baseRedirectUrl}?figma_error=Missing+authorization+code`, req.url)
    )
  }

  try {
    const redirectUri =
      process.env.FIGMA_REDIRECT_URI ||
      'http://localhost:3000/api/v1/integrations/figma/callback'

    const tokenResponse = await figmaApiClient.exchangeOAuthCode(code, redirectUri)

    // Retrieve user details with access token
    let userInfo = undefined
    try {
      userInfo = await figmaApiClient.getCurrentUser(tokenResponse.access_token)
    } catch (userErr) {
      console.warn('Could not fetch Figma user info:', userErr)
    }

    const encryptedAccessToken = encryptToken(tokenResponse.access_token)
    const encryptedRefreshToken = tokenResponse.refresh_token
      ? encryptToken(tokenResponse.refresh_token)
      : undefined

    const expiresAt = tokenResponse.expires_in
      ? new Date(Date.now() + tokenResponse.expires_in * 1000).toISOString()
      : undefined

    saveFigmaConnection({
      id: `figma-conn-${projectId}`,
      projectId,
      status: 'CONNECTED',
      encryptedAccessToken,
      encryptedRefreshToken,
      expiresAt,
      user: userInfo
        ? {
            id: userInfo.id,
            email: userInfo.email,
            handle: userInfo.handle,
            img_url: userInfo.img_url,
          }
        : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    return NextResponse.redirect(
      new URL(`${baseRedirectUrl}?figma_status=connected`, req.url)
    )
  } catch (err: any) {
    console.error('Figma OAuth exchange failed:', err)
    return NextResponse.redirect(
      new URL(
        `${baseRedirectUrl}?figma_error=${encodeURIComponent(err.message || 'OAuth exchange failed')}`,
        req.url
      )
    )
  }
}

