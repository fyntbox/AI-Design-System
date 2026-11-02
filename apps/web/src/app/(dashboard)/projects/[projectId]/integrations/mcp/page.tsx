import { MCP_TOOLS_CATALOG } from '@ds-os/mcp-contracts'
import { McpServerStudio } from './mcp-server-studio'

export default async function McpIntegrationPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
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

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <McpServerStudio
        projectId={projectId}
        tools={MCP_TOOLS_CATALOG}
        configs={configs}
      />
    </div>
  )
}
