import { NextResponse } from 'next/server'
import { createMcpServer } from '@/lib/mcp/server'
import { getProjectDesignSystemSpec } from '@/lib/job-store'

// Global shared MCP server instance
const mcpServer = createMcpServer()

/**
 * Unified Next.js MCP HTTP endpoint
 * Implements standard JSON-RPC 2.0 protocol for MCP tools and resources
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { jsonrpc = '2.0', id = 1, method, params = {} } = body

    // 1. Initialize Handshake
    if (method === 'initialize') {
      return NextResponse.json({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: '2024-11-05',
          serverInfo: {
            name: 'design-system-os',
            version: '1.0.0',
          },
          capabilities: {
            tools: {},
            resources: {},
          },
        },
      })
    }

    // 2. Initialized notification
    if (method === 'notifications/initialized') {
      return NextResponse.json({ jsonrpc: '2.0', id, result: {} })
    }

    // 3. Ping
    if (method === 'ping') {
      return NextResponse.json({ jsonrpc: '2.0', id, result: {} })
    }

    // 4. List Tools
    if (method === 'tools/list') {
      // @ts-ignore
      const handler = mcpServer._requestHandlers?.get('tools/list')
      if (handler) {
        const result = await handler({ method: 'tools/list', params: {} }, {})
        return NextResponse.json({ jsonrpc: '2.0', id, result })
      }
    }

    // 5. Call Tool
    if (method === 'tools/call') {
      // @ts-ignore
      const handler = mcpServer._requestHandlers?.get('tools/call')
      if (handler) {
        const result = await handler(
          {
            method: 'tools/call',
            params: {
              name: params.name,
              arguments: params.arguments || {},
            },
          },
          {}
        )
        return NextResponse.json({ jsonrpc: '2.0', id, result })
      }
    }

    // 6. List Resources
    if (method === 'resources/list') {
      // @ts-ignore
      const handler = mcpServer._requestHandlers?.get('resources/list')
      if (handler) {
        const result = await handler({ method: 'resources/list', params: {} }, {})
        return NextResponse.json({ jsonrpc: '2.0', id, result })
      }
    }

    // 7. Read Resource
    if (method === 'resources/read') {
      // @ts-ignore
      const handler = mcpServer._requestHandlers?.get('resources/read')
      if (handler) {
        const result = await handler({ method: 'resources/read', params: { uri: params.uri } }, {})
        return NextResponse.json({ jsonrpc: '2.0', id, result })
      }
    }

    // Fallback: Direct tool execution if payload sent { toolName, args }
    if (body.toolName) {
      // @ts-ignore
      const handler = mcpServer._requestHandlers?.get('tools/call')
      if (handler) {
        const result = await handler(
          {
            method: 'tools/call',
            params: {
              name: body.toolName,
              arguments: body.args || {},
            },
          },
          {}
        )
        return NextResponse.json({ success: true, result })
      }
    }

    return NextResponse.json(
      {
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method "${method}" not found` },
      },
      { status: 404 }
    )
  } catch (error: any) {
    console.error('[MCP Route Handler Error]:', error)
    return NextResponse.json(
      {
        jsonrpc: '2.0',
        id: null,
        error: { code: -32603, message: error.message || 'Internal MCP Server Error' },
      },
      { status: 500 }
    )
  }
}

/**
 * Health & Capabilities Check
 */
export async function GET() {
  return NextResponse.json({
    status: 'ONLINE',
    server: 'design-system-os',
    version: '1.0.0',
    transport: 'HTTP JSON-RPC / Next.js Unified Route Handler',
    endpoints: {
      jsonrpc: '/api/mcp',
      sse: '/api/mcp/sse',
      messages: '/api/mcp/messages',
      projectTools: '/api/v1/projects/:projectId/mcp/tools',
      projectExecute: '/api/v1/projects/:projectId/mcp/execute',
    },
    capabilities: {
      toolsCount: 28,
      resourcesCount: 6,
    },
  })
}

