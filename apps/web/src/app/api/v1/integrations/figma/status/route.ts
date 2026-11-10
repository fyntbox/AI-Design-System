import { NextRequest, NextResponse } from 'next/server'
import { getPublicFigmaConnectionState } from '@/lib/figma/connection-store'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const projectId = searchParams.get('projectId') || 'default'

  const state = getPublicFigmaConnectionState(projectId)
  return NextResponse.json(state)
}

