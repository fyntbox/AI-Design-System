import { NextRequest, NextResponse } from 'next/server'
import { removeFigmaConnection } from '@/lib/figma/connection-store'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const projectId = body.projectId || 'default'

    removeFigmaConnection(projectId)
    return NextResponse.json({ success: true, status: 'NOT_CONNECTED' })
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to disconnect' },
      { status: 500 }
    )
  }
}

