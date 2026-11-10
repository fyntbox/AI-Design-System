import { MCP_TOOLS_CATALOG } from '@ds-os/mcp-contracts'
import { McpServerStudio } from './mcp-server-studio'
import { getMonorepoRoot } from '@/lib/storage-file'

export const dynamic = 'force-dynamic'

export default async function McpIntegrationPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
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
            type: 'stdio',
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
  }

  return (
    <div className="w-full pb-16 space-y-6">
      <McpServerStudio
        projectId={projectId}
        tools={MCP_TOOLS_CATALOG}
        configs={configs}
      />
    </div>
  )
}
