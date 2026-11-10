import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Rewrite / redirect legacy numeric/timestamp project IDs to clean design system name slug
  const projectMatch = pathname.match(/^\/projects\/(proj-[^/]+|\d+)(.*)$/)
  if (projectMatch) {
    const rest = projectMatch[2] || ''
    const url = request.nextUrl.clone()
    url.pathname = `/projects/banking-sector${rest}`
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/projects/:path*'],
}

