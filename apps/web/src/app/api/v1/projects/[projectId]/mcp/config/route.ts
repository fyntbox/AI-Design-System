import { NextResponse } from 'next/server'
import { getMonorepoRoot } from '@/lib/storage-file'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const projectDir = getMonorepoRoot()
    const mcpBridgePath = `${projectDir}/scripts/mcp-stdio.js`

    const configs = {
      antigravity: {
        clientName: 'Google Antigravity',
        configFile: 'antigravity.json or settings.json',
        config: {
          mcpServers: {
            'design-system-os': {
              command: 'node',
              args: [mcpBridgePath],
              env: {
                PROJECT_ID: projectId,
                NEXT_MCP_URL: 'http://localhost:3000/api/mcp',
              },
            },
          },
        },
      },
      cursor: {
        clientName: 'Cursor',
        configFile: '.cursor/mcp.json',
        config: {
          mcpServers: {
            'design-system-os': {
              url: 'http://localhost:3000/api/mcp/sse',
            },
          },
        },
      },
      claude: {
        clientName: 'Claude Code / Claude Desktop',
        configFile: 'claude_desktop_config.json',
        config: {
          mcpServers: {
            'design-system-os': {
              command: 'node',
              args: [mcpBridgePath],
              env: {
                PROJECT_ID: projectId,
                NEXT_MCP_URL: 'http://localhost:3000/api/mcp',
              },
            },
          },
        },
      },
      windsurf: {
        clientName: 'Windsurf',
        configFile: '~/.codeium/windsurf/mcp_config.json',
        config: {
          mcpServers: {
            'design-system-os': {
              command: 'node',
              args: [mcpBridgePath],
              env: {
                PROJECT_ID: projectId,
                NEXT_MCP_URL: 'http://localhost:3000/api/mcp',
              },
            },
          },
        },
      },
      vscode: {
        clientName: 'VS Code MCP',
        configFile: '.vscode/mcp.json',
        config: {
          servers: {
            'design-system-os': {
              type: 'sse',
              url: 'http://localhost:3000/api/mcp/sse',
            },
          },
        },
      },
    }

    return NextResponse.json({
      projectId,
      serverPath: mcpBridgePath,
      sseEndpoint: 'http://localhost:3000/api/mcp/sse',
      jsonrpcEndpoint: 'http://localhost:3000/api/mcp',
      configs,
    })
  } catch (error: any) {
    console.error('[MCP Config API] Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate MCP config' },
      { status: 500 }
    )
  }
}

