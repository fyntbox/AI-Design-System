import { NextResponse } from 'next/server'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    const { projectId } = await params
    const projectDir = process.cwd().replace(/\\/g, '/')
    const mcpServerPath = `${projectDir}/apps/mcp-server/dist/server.js`

    const configs = {
      antigravity: {
        clientName: 'Google Antigravity',
        configFile: 'antigravity.json or settings.json',
        config: {
          mcpServers: {
            'design-system-os': {
              command: 'node',
              args: [mcpServerPath],
              env: {
                PROJECT_ID: projectId,
                NODE_ENV: 'production',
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
              command: 'node',
              args: [mcpServerPath],
              env: {
                PROJECT_ID: projectId,
              },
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
              args: [mcpServerPath],
              env: {
                PROJECT_ID: projectId,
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
              args: [mcpServerPath],
              env: {
                PROJECT_ID: projectId,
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
              type: 'stdio',
              command: 'node',
              args: [mcpServerPath],
              env: {
                PROJECT_ID: projectId,
              },
            },
          },
        },
      },
    }

    return NextResponse.json({
      projectId,
      serverPath: mcpServerPath,
      sseEndpoint: `/api/v1/mcp?projectId=${projectId}`,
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

