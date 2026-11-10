import { NextRequest, NextResponse } from 'next/server'
import { activeSseSessions } from '@/lib/mcp/sessions'
import { createMcpServer } from '@/lib/mcp/server'

const mcpServer = createMcpServer()
const encoder = new TextEncoder()

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('sessionId')
    const body = await request.json()
    const { jsonrpc = '2.0', id = 1, method, params = {} } = body

    let responsePayload: any

    if (method === 'initialize') {
      responsePayload = {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2024-11-05',
          serverInfo: { name: 'design-system-os', version: '1.0.0' },
          capabilities: { tools: {}, resources: {} },
        },
      }
    } else if (method === 'notifications/initialized' || method === 'ping') {
      responsePayload = { jsonrpc: '2.0', id, result: {} }
    } else if (method === 'tools/list') {
      // @ts-ignore
      const handler = mcpServer._requestHandlers?.get('tools/list')
      const result = handler ? await handler({ method: 'tools/list', params: {} }, {}) : { tools: [] }
      responsePayload = { jsonrpc: '2.0', id, result }
    } else if (method === 'tools/call') {
      // @ts-ignore
      const handler = mcpServer._requestHandlers?.get('tools/call')
      const result = handler
        ? await handler({ method: 'tools/call', params: { name: params.name, arguments: params.arguments || {} } }, {})
        : { content: [{ type: 'text', text: 'Handler unavailable' }] }
      responsePayload = { jsonrpc: '2.0', id, result }
    } else if (method === 'resources/list') {
      // @ts-ignore
      const handler = mcpServer._requestHandlers?.get('resources/list')
      const result = handler ? await handler({ method: 'resources/list', params: {} }, {}) : { resources: [] }
      responsePayload = { jsonrpc: '2.0', id, result }
    } else if (method === 'resources/read') {
      // @ts-ignore
      const handler = mcpServer._requestHandlers?.get('resources/read')
      const result = handler ? await handler({ method: 'resources/read', params: { uri: params.uri } }, {}) : { contents: [] }
      responsePayload = { jsonrpc: '2.0', id, result }
    } else {
      responsePayload = {
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method "${method}" not found` },
      }
    }

    // If an active SSE session exists, also push message to the stream
    if (sessionId && activeSseSessions.has(sessionId)) {
      const session = activeSseSessions.get(sessionId)
      try {
        const sseEvent = `event: message\ndata: ${JSON.stringify(responsePayload)}\n\n`
        session?.controller.enqueue(encoder.encode(sseEvent))
      } catch (err) {
        console.error('Error streaming to SSE session:', err)
      }
    }

    return NextResponse.json(responsePayload)
  } catch (error: any) {
    return NextResponse.json(
      { jsonrpc: '2.0', id: null, error: { code: -32603, message: error.message || 'Error processing MCP message' } },
      { status: 500 }
    )
  }
}
