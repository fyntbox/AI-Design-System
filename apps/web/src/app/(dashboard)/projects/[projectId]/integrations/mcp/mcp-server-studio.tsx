'use client'

import { useState } from 'react'
import {
  Cpu,
  Terminal,
  Copy,
  Check,
  Play,
  Layers,
  BookOpen,
  FileCode,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Sliders,
  Sparkles,
  Bot,
  Key,
  Globe,
} from 'lucide-react'

interface McpToolParam {
  name: string
  type: string
  required: boolean
  description: string
}

interface McpTool {
  name: string
  category: string
  description: string
  params: McpToolParam[]
}

interface McpServerStudioProps {
  projectId: string
  tools: McpTool[]
  configs: Record<string, { clientName: string; configFile: string; config: any }>
}

export function McpServerStudio({ projectId, tools, configs }: McpServerStudioProps) {
  const [activeTab, setActiveTab] = useState<'setup' | 'tools' | 'resources' | 'security'>('setup')
  const [selectedClient, setSelectedClient] = useState<'antigravity' | 'cursor' | 'claude' | 'windsurf' | 'vscode'>('antigravity')
  const [selectedToolName, setSelectedToolName] = useState<string>(tools[0]?.name || 'get_design_system')
  const [toolArgs, setToolArgs] = useState<string>('{}')
  const [toolResult, setToolResult] = useState<string | null>(null)
  const [isExecuting, setIsExecuting] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [selectedResource, setSelectedResource] = useState<string>('overview')
  const [resourceContent, setResourceContent] = useState<string | null>(null)
  const [isLoadingResource, setIsLoadingResource] = useState(false)

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const selectedTool = tools.find((t) => t.name === selectedToolName)

  const handleExecuteTool = async () => {
    setIsExecuting(true)
    setToolResult(null)
    try {
      let parsedArgs: any = {}
      try {
        parsedArgs = JSON.parse(toolArgs)
      } catch {
        parsedArgs = {}
      }

      const res = await fetch(`/api/v1/projects/${projectId}/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toolName: selectedToolName, args: parsedArgs }),
      })

      const data = await res.json()
      setToolResult(JSON.stringify(data.result || data, null, 2))
    } catch (err: any) {
      setToolResult(JSON.stringify({ error: err.message }, null, 2))
    } finally {
      setIsExecuting(false)
    }
  }

  const handleSelectResource = async (type: string) => {
    setSelectedResource(type)
    setIsLoadingResource(true)
    try {
      let toolName = 'get_design_system'
      if (type === 'tokens') toolName = 'get_design_tokens'
      if (type === 'themes/light') toolName = 'get_theme_tokens'
      if (type === 'themes/dark') toolName = 'get_theme_tokens'
      if (type === 'guidelines') toolName = 'get_design_guidelines'
      if (type === 'motion') toolName = 'get_motion_tokens'
      if (type === 'version') toolName = 'get_design_system_version'

      const args = type.includes('dark') ? { mode: 'dark' } : type.includes('light') ? { mode: 'light' } : {}

      const res = await fetch(`/api/v1/projects/${projectId}/mcp/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toolName, args }),
      })
      const data = await res.json()
      setResourceContent(typeof data.result === 'string' ? data.result : JSON.stringify(data.result, null, 2))
    } catch (err: any) {
      setResourceContent(JSON.stringify({ error: err.message }, null, 2))
    } finally {
      setIsLoadingResource(false)
    }
  }

  const activeConfig = configs[selectedClient] || configs.antigravity

  const resourceList = [
    { type: 'overview', name: 'Design System Overview', uri: `designsystem://project/${projectId}/overview` },
    { type: 'tokens', name: 'Design Tokens', uri: `designsystem://project/${projectId}/tokens` },
    { type: 'themes/light', name: 'Light Theme Colors', uri: `designsystem://project/${projectId}/themes/light` },
    { type: 'themes/dark', name: 'Dark Theme Colors', uri: `designsystem://project/${projectId}/themes/dark` },
    { type: 'components', name: 'Component Library', uri: `designsystem://project/${projectId}/components` },
    { type: 'guidelines', name: 'Brand & Accessibility Guidelines', uri: `designsystem://project/${projectId}/guidelines` },
    { type: 'motion', name: 'Motion choreographies', uri: `designsystem://project/${projectId}/motion` },
    { type: 'version', name: 'Release Version', uri: `designsystem://project/${projectId}/version` },
  ]

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--border-default)] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-[#121212] text-white">
              <Cpu size={14} />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Model Context Protocol (MCP) Server
            </h1>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Empower AI coding agents in Antigravity, Cursor, Claude Code, and Windsurf with real-time design tokens and components.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>MCP Server Active (v1.0.0)</span>
          </span>
        </div>
      </div>

      {/* Top Stats Overview */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">Registered MCP Tools</div>
          <div className="mt-1 text-lg font-bold text-[var(--text-primary)]">{tools.length}</div>
          <div className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">24 Read Tools • 3 Write Tools</div>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">Resource URIs</div>
          <div className="mt-1 text-lg font-bold text-[var(--text-primary)]">8</div>
          <div className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">designsystem://project/{'{id}'}/...</div>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">Supported Transports</div>
          <div className="mt-1 text-lg font-bold text-[var(--text-primary)]">Stdio + SSE</div>
          <div className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">Streamable HTTP / SSE enabled</div>
        </div>
        <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3">
          <div className="text-[11px] font-medium text-[var(--text-secondary)]">Supported IDE Agents</div>
          <div className="mt-1 text-lg font-bold text-[var(--text-primary)]">5 Agents</div>
          <div className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">Antigravity, Cursor, Claude, etc.</div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex border-b border-[var(--border-default)]">
        <button
          onClick={() => setActiveTab('setup')}
          className={`flex items-center gap-2 border-b-2 px-4 py-2 text-xs font-semibold transition-all ${
            activeTab === 'setup'
              ? 'border-[#121212] text-[#121212]'
              : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Bot size={14} />
          <span>IDE Agent Setup</span>
        </button>
        <button
          onClick={() => setActiveTab('tools')}
          className={`flex items-center gap-2 border-b-2 px-4 py-2 text-xs font-semibold transition-all ${
            activeTab === 'tools'
              ? 'border-[#121212] text-[#121212]'
              : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Sliders size={14} />
          <span>Tools Playground ({tools.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('resources')}
          className={`flex items-center gap-2 border-b-2 px-4 py-2 text-xs font-semibold transition-all ${
            activeTab === 'resources'
              ? 'border-[#121212] text-[#121212]'
              : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Globe size={14} />
          <span>Resource URIs (8)</span>
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 border-b-2 px-4 py-2 text-xs font-semibold transition-all ${
            activeTab === 'security'
              ? 'border-[#121212] text-[#121212]'
              : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <ShieldCheck size={14} />
          <span>Security & Tokens</span>
        </button>
      </div>

      {/* TAB 1: IDE AGENT SETUP */}
      {activeTab === 'setup' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Client Selector */}
          <div className="space-y-2 lg:col-span-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)] px-1">
              Select IDE or Agent
            </div>
            {[
              { id: 'antigravity', name: 'Google Antigravity', badge: 'Official Partner', desc: 'Antigravity IDE & agy CLI' },
              { id: 'cursor', name: 'Cursor', badge: 'Popular', desc: '.cursor/mcp.json' },
              { id: 'claude', name: 'Claude Code / Desktop', badge: 'Anthropic', desc: 'claude_desktop_config.json' },
              { id: 'windsurf', name: 'Windsurf', badge: 'Codeium', desc: '~/.codeium/windsurf/mcp_config.json' },
              { id: 'vscode', name: 'VS Code MCP', badge: 'Microsoft', desc: '.vscode/mcp.json' },
            ].map((client) => {
              const active = selectedClient === client.id
              return (
                <button
                  key={client.id}
                  onClick={() => setSelectedClient(client.id as any)}
                  className={`w-full text-left rounded-[var(--radius-md)] p-3 transition-all ${
                    active
                      ? 'border border-[var(--border-strong)] bg-[var(--surface-secondary)] font-semibold shadow-2xs'
                      : 'border border-[var(--border-default)] hover:bg-[var(--surface-secondary)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[var(--text-primary)]">{client.name}</span>
                    <span className="rounded bg-[var(--surface-tertiary)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                      {client.badge}
                    </span>
                  </div>
                  <div className="mt-1 text-[10px] text-[var(--text-tertiary)] truncate">{client.desc}</div>
                </button>
              )
            })}
          </div>

          {/* Config Display */}
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                    {activeConfig?.clientName} Configuration
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    Add this configuration to your local <span className="font-mono">{activeConfig?.configFile}</span>
                  </p>
                </div>
                <button
                  onClick={() =>
                    handleCopy('config-json', JSON.stringify(activeConfig?.config, null, 2))
                  }
                  className="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[#121212] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#262626]"
                >
                  {copiedKey === 'config-json' ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  <span>Copy Config</span>
                </button>
              </div>

              <div className="mt-4">
                <pre className="rounded-[var(--radius-md)] bg-[#18181b] p-4 font-mono text-[11px] text-[#e4e4e7] overflow-x-auto">
                  {JSON.stringify(activeConfig?.config, null, 2)}
                </pre>
              </div>

              {/* Instructions */}
              <div className="mt-4 pt-4 border-t border-[var(--border-default)] text-xs text-[var(--text-secondary)] space-y-2">
                <div className="font-semibold text-[var(--text-primary)]">Quick Setup:</div>
                <p>
                  1. Run <code className="bg-[var(--surface-secondary)] px-1 py-0.5 rounded text-[11px]">pnpm --filter @ds-os/mcp-server build</code> to produce production binaries.
                </p>
                <p>
                  2. Paste the snippet above into your IDE settings file.
                </p>
                <p>
                  3. Restart or reload your AI assistant. You will now have 27 design system tools available inside chat!
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TOOLS PLAYGROUND */}
      {activeTab === 'tools' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Tool Selector */}
          <div className="space-y-3 lg:col-span-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)] px-1">
              Select Tool ({tools.length})
            </div>
            <div className="max-h-[560px] overflow-y-auto space-y-1.5 pr-1">
              {tools.map((t) => {
                const active = t.name === selectedToolName
                return (
                  <button
                    key={t.name}
                    onClick={() => {
                      setSelectedToolName(t.name)
                      setToolResult(null)
                      if (t.name === 'search_components') setToolArgs(JSON.stringify({ query: 'Button' }, null, 2))
                      else if (t.name === 'get_component') setToolArgs(JSON.stringify({ componentName: 'Button' }, null, 2))
                      else if (t.name === 'get_theme_tokens') setToolArgs(JSON.stringify({ mode: 'light' }, null, 2))
                      else if (t.name === 'validate_design_usage') setToolArgs(JSON.stringify({ codeSnippet: '<div className="bg-[#121212] p-[13px]">' }, null, 2))
                      else setToolArgs('{}')
                    }}
                    className={`w-full text-left rounded-[var(--radius-md)] p-2.5 transition-all ${
                      active
                        ? 'border border-[var(--border-strong)] bg-[var(--surface-secondary)] font-semibold shadow-2xs'
                        : 'border border-[var(--border-default)] hover:bg-[var(--surface-secondary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11.5px] text-[var(--text-primary)]">{t.name}</span>
                      <span className="rounded bg-[var(--surface-tertiary)] px-1.5 py-0.2 text-[9.5px] font-medium text-[var(--text-secondary)]">
                        {t.category}
                      </span>
                    </div>
                    <div className="mt-1 text-[10px] text-[var(--text-tertiary)] line-clamp-1">{t.description}</div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Execution Studio */}
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-mono text-xs font-bold text-[var(--text-primary)]">{selectedTool?.name}</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">{selectedTool?.description}</p>
                </div>
                <button
                  onClick={handleExecuteTool}
                  disabled={isExecuting}
                  className="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[#121212] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#262626] disabled:opacity-50"
                >
                  <Play size={12} className={isExecuting ? 'animate-spin' : ''} />
                  <span>Execute Tool</span>
                </button>
              </div>

              {/* Arguments Input */}
              <div>
                <label className="text-[11px] font-semibold text-[var(--text-secondary)] block mb-1">
                  Tool Arguments (JSON)
                </label>
                <textarea
                  value={toolArgs}
                  onChange={(e) => setToolArgs(e.target.value)}
                  rows={3}
                  className="w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] p-2.5 font-mono text-xs text-[var(--text-primary)] outline-none focus:border-[var(--action-primary)]"
                />
              </div>

              {/* Output Viewer */}
              {toolResult && (
                <div className="pt-2 border-t border-[var(--border-default)]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)]">Response Output:</span>
                    <button
                      onClick={() => handleCopy('tool-res', toolResult)}
                      className="flex items-center gap-1 text-[10px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      {copiedKey === 'tool-res' ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                      <span>Copy Result</span>
                    </button>
                  </div>
                  <pre className="max-h-[300px] overflow-y-auto rounded-[var(--radius-md)] bg-[#18181b] p-3 font-mono text-[11px] text-[#e4e4e7]">
                    {toolResult}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RESOURCE URIS */}
      {activeTab === 'resources' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-2 lg:col-span-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)] px-1">
              Standard Resource URIs
            </div>
            {resourceList.map((res) => {
              const active = res.type === selectedResource
              return (
                <button
                  key={res.type}
                  onClick={() => handleSelectResource(res.type)}
                  className={`w-full text-left rounded-[var(--radius-md)] p-3 transition-all ${
                    active
                      ? 'border border-[var(--border-strong)] bg-[var(--surface-secondary)] font-semibold shadow-2xs'
                      : 'border border-[var(--border-default)] hover:bg-[var(--surface-secondary)]'
                  }`}
                >
                  <div className="text-xs text-[var(--text-primary)]">{res.name}</div>
                  <div className="mt-1 font-mono text-[10px] text-[var(--text-tertiary)] truncate">{res.uri}</div>
                </button>
              )
            })}
          </div>

          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-mono text-xs font-bold text-[var(--text-primary)]">
                    designsystem://project/{projectId}/{selectedResource}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Live resource stream consumed by IDE agents over MCP
                  </p>
                </div>
                {resourceContent && (
                  <button
                    onClick={() => handleCopy('resource-json', resourceContent)}
                    className="flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
                  >
                    {copiedKey === 'resource-json' ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                    <span>Copy Resource</span>
                  </button>
                )}
              </div>

              <div className="mt-4">
                {isLoadingResource ? (
                  <div className="h-48 flex items-center justify-center text-xs text-[var(--text-tertiary)]">
                    Loading resource stream...
                  </div>
                ) : (
                  <pre className="max-h-[460px] overflow-y-auto rounded-[var(--radius-md)] bg-[#18181b] p-4 font-mono text-[11px] text-[#e4e4e7]">
                    {resourceContent || '// Select a resource on the left to inspect its real-time payload'}
                  </pre>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SECURITY & TOKENS */}
      {activeTab === 'security' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Access Tokens */}
          <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <Key size={16} />
              <span>Project Access Tokens</span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Per-project access tokens allow IDE assistants to read design tokens and submit proposals securely.
            </p>

            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] p-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-[var(--text-primary)]">Default IDE Agent Token</div>
                  <div className="font-mono text-[11px] text-[var(--text-secondary)] mt-0.5">
                    ds_live_{projectId.slice(0, 8)}_••••••••••••
                  </div>
                </div>
                <button
                  onClick={() => handleCopy('token', `ds_live_${projectId}_${Date.now()}`)}
                  className="rounded border border-[var(--border-default)] bg-[var(--surface-primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
                >
                  {copiedKey === 'token' ? 'Copied!' : 'Copy Key'}
                </button>
              </div>
            </div>

            <div className="pt-2 text-xs text-[var(--text-secondary)] space-y-1">
              <div>• Read Scope: All 24 system, token, and component retrieval tools</div>
              <div>• Write Scope: Propose updates only (all modifications require platform review)</div>
            </div>
          </div>

          {/* Security Architecture */}
          <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <ShieldCheck size={16} />
              <span>Security & Protocol Guarantees (PRD §12.5)</span>
            </h3>
            <ul className="text-xs text-[var(--text-secondary)] space-y-2.5">
              <li className="flex items-start gap-2">
                <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[var(--text-primary)]">No Database Credentials Exposed:</strong> Agents interact solely through sanitized MCP tool interfaces.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[var(--text-primary)]">Explicit User Approval:</strong> Write operations (token and component updates) enter a pending proposal queue and never mutate production specifications silently.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[var(--text-primary)]">Strict Schema Validation:</strong> All tool inputs are strictly validated with Zod schemas before resolution.
                </span>
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}

