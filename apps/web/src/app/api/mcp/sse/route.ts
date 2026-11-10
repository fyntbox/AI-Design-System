import { NextRequest } from 'next/server'
import { activeSseSessions } from '@/lib/mcp/sessions'

export async function GET(_request: NextRequest) {
  const sessionId = `session-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    start(controller) {
      activeSseSessions.set(sessionId, {
        controller,
        createdAt: Date.now(),
      })

      // Send standard MCP endpoint event telling the client where to POST messages
      const endpointMessage = `event: endpoint\ndata: /api/mcp/messages?sessionId=${sessionId}\n\n`
      controller.enqueue(encoder.encode(endpointMessage))
    },
    cancel() {
      activeSseSessions.delete(sessionId)
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
