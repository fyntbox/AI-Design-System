import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  url.pathname = '/api/v1/integrations/figma/callback'
  return NextResponse.redirect(url)
}

