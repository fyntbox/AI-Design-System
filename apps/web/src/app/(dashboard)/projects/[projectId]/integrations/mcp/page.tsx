import type { Metadata } from 'next'
import { Cpu, Copy, CheckCircle2, ShieldCheck, Terminal } from 'lucide-react'
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from '@ds-os/ui'

export const metadata: Metadata = { title: 'MCP Integration' }

const MCP_TOOLS = [
  { name: 'get_tokens', desc: 'Read canonical tokens filtered by category or semantic level' },
  { name: 'get_component', desc: 'Retrieve full component anatomy, states, variants, and code' },
  { name: 'validate_token_contrast', desc: 'WCAG 2.1 AA/AAA contrast check between background and foreground' },
  { name: 'get_motion_spec', desc: 'Retrieve component micro-interaction physics and spring curves' },
  { name: 'export_theme_css', desc: 'Generate streamable CSS variables for a specific theme mode' },
]

export default async function McpIntegrationPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  const clientConfigSnippet = `{
  "mcpServers": {
    "design-system-os": {
      "url": "http://localhost:3001/mcp",
      "headers": {
        "Authorization": "Bearer ds_live_${projectId}_token"
      }
    }
  }
}`

  return (
    <div className="mx-auto max-w-6xl pb-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--border-default)] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
            <Cpu size={14} />
            <span>Model Context Protocol</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            AI Agent MCP Server
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Connect Claude Code, Cursor, and Antigravity directly to your canonical design system.
          </p>
        </div>

        <Badge variant="default" className="text-xs py-1 px-3 gap-1.5 self-start sm:self-auto">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
          <span>HTTP SSE Active • Port 3001</span>
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Connection Snippet */}
        <Card className="overflow-hidden">
          <CardHeader className="bg-[var(--surface-secondary)] border-b border-[var(--border-default)] py-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                claude_desktop_config.json / .cursor/mcp.json
              </span>
              <Badge variant="outline" className="text-[10px]">
                Streamable HTTP
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
            <pre>
              <code>{clientConfigSnippet}</code>
            </pre>
          </CardContent>
        </Card>

        {/* Server Capabilities */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Server Specification (PRD §12)</CardTitle>
            <CardDescription className="text-xs">
              Exposed over streamable HTTP transport:
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-[var(--radius-md)] bg-[var(--surface-secondary)]">
              <span className="font-medium text-[var(--text-primary)]">Registered Tools</span>
              <Badge variant="secondary" className="text-[10px]">25 Tools Available</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-[var(--radius-md)] bg-[var(--surface-secondary)]">
              <span className="font-medium text-[var(--text-primary)]">Exposed Resources</span>
              <Badge variant="secondary" className="text-[10px]">8 Stable URIs</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-[var(--radius-md)] bg-[var(--surface-secondary)]">
              <span className="font-medium text-[var(--text-primary)]">Agent Clients Supported</span>
              <span className="text-[var(--text-secondary)] font-mono text-[11px]">Cursor, Claude, Antigravity</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Available Tools Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">MCP Read & Validation Tools Sample</CardTitle>
          <CardDescription className="text-xs">
            Tools callable by AI agents in real time during code synthesis.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-[var(--border-default)]">
            {MCP_TOOLS.map((tool) => (
              <div
                key={tool.name}
                className="flex items-center justify-between px-6 py-3 text-xs"
              >
                <div className="flex items-center gap-2">
                  <Terminal size={13} className="text-[var(--text-tertiary)]" />
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {tool.name}
                  </span>
                </div>
                <span className="text-xs text-[var(--text-secondary)]">
                  {tool.desc}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
