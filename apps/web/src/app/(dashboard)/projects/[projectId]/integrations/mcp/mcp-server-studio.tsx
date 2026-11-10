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
  Palette,
  Moon,
  Layout,
  Code2,
  ArrowRight,
  Info,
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

interface SetupGuide {
  title: string
  fileLocations: { label: string; path: string }[]
  steps: string[]
  tips: string
}

const CLIENT_SETUP_GUIDES: Record<string, SetupGuide> = {
  antigravity: {
    title: 'Google Antigravity Setup',
    fileLocations: [
      { label: 'Workspace Config', path: '.gemini/antigravity/mcp_config.json' },
      { label: 'Global Config', path: '~/.gemini/antigravity/mcp_config.json' },
    ],
    steps: [
      'Compile the MCP bundle: run "npm run build --workspace=@ds-os/mcp-server".',
      'Paste the JSON configuration snippet into your project workspace at .gemini/antigravity/mcp_config.json under the "mcpServers" key.',
      'Antigravity automatically discovers workspace MCP servers on startup. You can also reload via Command Palette (Ctrl+Shift+P / Cmd+Shift+P) -> "Developer: Reload Window".',
      'Open the Antigravity chat panel: all 14 consolidated design system tools (e.g. get_color_palette, search_components, audit_code_compliance) will be active.',
    ],
    tips: 'In Antigravity chat, your assistant proactively executes MCP tools to retrieve tokens, verify color contrast, or construct pixel-perfect components.',
  },
  cursor: {
    title: 'Cursor Setup',
    fileLocations: [
      { label: 'Project Config', path: '.cursor/mcp.json' },
      { label: 'Cursor Settings UI', path: 'Settings > Features > MCP > Add New MCP Server' },
    ],
    steps: [
      'Build the MCP server: run "npm run build --workspace=@ds-os/mcp-server".',
      'Create or open .cursor/mcp.json in your workspace root and paste the JSON configuration snippet above.',
      'Alternatively, navigate to Cursor Settings > Features > MCP, click "+ Add New MCP Server", select "stdio", and fill in the command and args.',
      'Confirm the green status indicator next to "design-system-os" under Cursor MCP settings.',
    ],
    tips: 'In Cursor Composer (Cmd+I / Ctrl+I) or Chat (Cmd+L / Ctrl+L), ask questions about your design system and Cursor will automatically call the tools.',
  },
  claude: {
    title: 'Claude Code & Claude Desktop Setup',
    fileLocations: [
      { label: 'Windows (Claude Desktop)', path: '%APPDATA%\\Claude\\claude_desktop_config.json' },
      { label: 'macOS (Claude Desktop)', path: '~/Library/Application Support/Claude/claude_desktop_config.json' },
      { label: 'Claude Code CLI', path: 'claude mcp add design-system-os node <path-to-server.js>' },
    ],
    steps: [
      'Compile the server package: run "npm run build --workspace=@ds-os/mcp-server".',
      'Open claude_desktop_config.json and paste the configuration into the "mcpServers" object.',
      'For Claude Code in your terminal, run: claude mcp add design-system-os node ./apps/mcp-server/dist/server.js',
      'Fully quit Claude Desktop and restart the app, or launch a new Claude Code terminal session.',
      'Check the hammer icon in the prompt composer to verify all 14 design system tools are loaded.',
    ],
    tips: 'Test the integration by asking Claude: "What tools are provided by the design-system-os MCP server?"',
  },
  windsurf: {
    title: 'Windsurf Setup',
    fileLocations: [
      { label: 'Global Config', path: '~/.codeium/windsurf/mcp_config.json' },
      { label: 'Windsurf GUI', path: 'Settings > Cascade > MCP Servers' },
    ],
    steps: [
      'Build the MCP server: run "npm run build --workspace=@ds-os/mcp-server".',
      'Save the snippet into ~/.codeium/windsurf/mcp_config.json under the "mcpServers" section.',
      'Restart Windsurf or reload Cascade chat.',
      'Cascade will automatically recognize the design system server and invoke tools during coding sessions.',
    ],
    tips: 'In Cascade, prompt with "Generate an interface using our design system" and it will query tokens and components.',
  },
  vscode: {
    title: 'VS Code MCP Setup',
    fileLocations: [
      { label: 'Workspace Root', path: '.vscode/mcp.json' },
    ],
    steps: [
      'Compile the server bundle: run "npm run build --workspace=@ds-os/mcp-server".',
      'Save the JSON configuration above into .vscode/mcp.json.',
      'Reload VS Code using Command Palette -> "Developer: Reload Window".',
      'Your MCP agent or extension will now connect via stdio.',
    ],
    tips: 'You can also connect to the HTTP/SSE transport endpoint directly at http://localhost:3000/api/mcp/sse.',
  },
}

const CHAT_PROMPT_EXAMPLES = [
  {
    category: 'Tokens & Colors',
    badge: 'Palette & Theme',
    title: 'Brand Colors & Semantic Borders',
    prompt: 'What is the primary brand color scale and semantic border tokens in this design system?',
    description: 'Retrieves foundations.colors and semantic border tokens (subtle, default, strong, focus) for both light and dark themes.',
    tools: ['get_color_palette', 'get_theme_colors'],
  },
  {
    category: 'Tokens & Colors',
    badge: 'Dark Mode',
    title: 'Dark Theme Surface & Inversion',
    prompt: 'What are the dark mode semantic colors for background, surface, text, and border tokens?',
    description: 'Queries themes.dark to ensure correct contrast ratios, surface layering, and border outlines.',
    tools: ['get_theme_colors'],
  },
  {
    category: 'Components',
    badge: 'Code Generation',
    title: 'Generate Production React Button',
    prompt: 'Generate an accessible React Button component with primary, secondary, and outline variants adhering to our design system tokens.',
    description: 'Fetches component specifications, props, variant definitions, and matching CSS token variables.',
    tools: ['get_component_details', 'get_component_react_code'],
  },
  {
    category: 'Components',
    badge: 'AI UI Patterns',
    title: 'Build AI Prompt Input & Message Card',
    prompt: 'Create an AI prompt input and response card with avatar, streaming indicator, and border tokens matching our design system.',
    description: 'Uses design system card specifications, elevation tokens, and AI-specific interaction states.',
    tools: ['get_component_details', 'get_theme_colors'],
  },
  {
    category: 'Layout & Spacing',
    badge: 'Spacing & Radius',
    title: '4px Baseline Spacing & Border Radius',
    prompt: 'What are the 4px baseline spacing steps and border-radius tokens for card surfaces and modal dialogs?',
    description: 'Retrieves foundations.spacing (0-64px) and foundations.radius (none, sm, md, lg, full).',
    tools: ['get_spacing_and_layout'],
  },
  {
    category: 'Audit & Linting',
    badge: 'Drift & Compliance',
    title: 'Audit Code & Flag Hardcoded Values',
    prompt: 'Audit this Tailwind component code for hardcoded colors or arbitrary sizes, and replace them with our design system tokens.',
    description: 'Invokes audit_code_compliance to detect design drift, invalid tokens, and accessibility contrast issues.',
    tools: ['audit_code_compliance', 'get_brand_and_accessibility_guidelines'],
  },
]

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
    navigator.clipboard?.writeText(text).catch(() => { })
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
      let toolName = 'get_design_system_overview'
      if (type === 'tokens') toolName = 'get_all_design_tokens'
      if (type === 'themes/light') toolName = 'get_theme_colors'
      if (type === 'themes/dark') toolName = 'get_theme_colors'
      if (type === 'guidelines') toolName = 'get_brand_and_accessibility_guidelines'
      if (type === 'motion') toolName = 'get_motion_tokens'
      if (type === 'version') toolName = 'get_design_system_overview'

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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Model Context Protocol (MCP) Server
            </h1>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Empower AI coding agents in Antigravity, Cursor, Claude Code, and Windsurf with real-time design tokens and components.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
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
          <div className="mt-0.5 text-[10px] text-[var(--text-tertiary)]">12 Read Tools • 2 Write Tools</div>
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

      {/* Tabs Bar (Pill Tabs) */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('setup')}
          className={`shrink-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${activeTab === 'setup'
            ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
            : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
        >
          <Bot size={14} />
          <span>IDE Agent Setup</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tools')}
          className={`shrink-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${activeTab === 'tools'
            ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
            : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
        >
          <Sliders size={14} />
          <span>Tools Playground ({tools.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('resources')}
          className={`shrink-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${activeTab === 'resources'
            ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
            : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
        >
          <Globe size={14} />
          <span>Resource URIs (8)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`shrink-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer select-none ${activeTab === 'security'
            ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)]'
            : 'border-[var(--border-default)] bg-[var(--surface-primary)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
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
            <div className="text-[11px] font-semibold  tracking-wider text-[var(--text-tertiary)] px-1">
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
                  className={`w-full text-left rounded-[var(--radius-md)] p-3 transition-all ${active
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
                  className="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--action-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--action-primary-foreground)] hover:bg-[var(--action-primary-hover)] active:bg-[var(--action-primary-active)] transition-colors cursor-pointer"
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

              {/* Detailed Quick Setup Instructions */}
              <div className="mt-5  pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-[var(--surface-secondary)] text-[var(--text-primary)]">
                      <Terminal size={12} />
                    </span>
                    <span className="text-xs font-bold text-[var(--text-primary)]">
                      {CLIENT_SETUP_GUIDES[selectedClient]?.title || 'Quick Setup Guide'}
                    </span>
                  </div>
                  <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    28 Tools Ready
                  </span>
                </div>

                {/* Configuration File Paths */}
                {CLIENT_SETUP_GUIDES[selectedClient]?.fileLocations && (
                  <div className="space-y-1.5 rounded-[var(--radius-sm)] bg-[var(--surface-secondary)] p-3">
                    <div className="text-[10.5px] font-semibold text-[var(--text-secondary)]">Configuration Target:</div>
                    <div className="space-y-1">
                      {CLIENT_SETUP_GUIDES[selectedClient].fileLocations.map((loc, idx) => (
                        <div key={idx} className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-[var(--text-secondary)]">{loc.label}: <span className="text-[var(--text-primary)] font-medium">{loc.path}</span></span>
                          <button
                            onClick={() => handleCopy(`path-${idx}`, loc.path)}
                            className="ml-2 flex items-center gap-1 rounded bg-[var(--surface-primary)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)] border border-[var(--border-default)] hover:text-[var(--text-primary)]"
                          >
                            {copiedKey === `path-${idx}` ? <Check size={10} className="text-emerald-500" /> : <Copy size={10} />}
                            <span>{copiedKey === `path-${idx}` ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Step by step */}
                <div className="space-y-2 text-xs text-[var(--text-secondary)]">
                  <div className="font-semibold text-[var(--text-primary)]">Step-by-step Setup:</div>
                  <ol className="space-y-1.5 list-decimal list-inside pl-1 text-[11.5px] leading-relaxed">
                    {(CLIENT_SETUP_GUIDES[selectedClient]?.steps || []).map((step, sIdx) => (
                      <li key={sIdx} className="text-[var(--text-secondary)]">
                        <span className="text-[var(--text-primary)]">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Transport Options Callout */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-secondary)] p-2.5">
                    <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Terminal size={12} className="text-emerald-600" />
                      <span>Stdio Transport (Default)</span>
                    </div>
                    <p className="mt-1 text-[10.5px] text-[var(--text-secondary)] leading-normal">
                      Runs the MCP server locally with <code className="bg-[var(--surface-primary)] px-1 py-0.2 rounded font-mono text-[10px]">PROJECT_ID={projectId}</code>. Ideal for local IDE coding workflows.
                    </p>
                  </div>
                  <div className="rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--surface-secondary)] p-2.5">
                    <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Globe size={12} className="text-blue-600" />
                      <span>SSE / HTTP Remote Endpoint</span>
                    </div>
                    <p className="mt-1 text-[10.5px] text-[var(--text-secondary)] leading-normal">
                      Connect remote or web-based agents directly to <code className="bg-[var(--surface-primary)] px-1 py-0.2 rounded font-mono text-[10px]">http://localhost:3000/api/mcp/sse</code>.
                    </p>
                  </div>
                </div>

                {/* Tip */}
                {CLIENT_SETUP_GUIDES[selectedClient]?.tips && (
                  <div className="flex items-start gap-2 rounded-[var(--radius-sm)] bg-amber-500/10 border border-amber-500/20 p-2.5 text-[11px] text-amber-800 dark:text-amber-200">
                    <Sparkles size={13} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                    <span>{CLIENT_SETUP_GUIDES[selectedClient].tips}</span>
                  </div>
                )}
              </div>
            </div>

            {/* HOW TO USE THE DESIGN SYSTEM IN CHAT */}
            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2  pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded bg-[var(--action-primary)] text-[var(--action-primary-foreground)]">
                    <Bot size={13} />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      How to Use the Design System in Chat
                    </h3>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Your AI assistant automatically queries MCP tools in the background. Copy any prompt below directly into your AI chat:
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-[var(--text-tertiary)] shrink-0">
                  {CHAT_PROMPT_EXAMPLES.length} Prompt Templates
                </span>
              </div>

              {/* Grid of Prompt Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CHAT_PROMPT_EXAMPLES.map((item, idx) => {
                  const promptKey = `prompt-${idx}`
                  const isCopied = copiedKey === promptKey
                  return (
                    <div
                      key={idx}
                      className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)]/50 p-3.5 hover:border-[var(--border-strong)] transition-all space-y-2.5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-semibold tracking-wider text-[var(--text-tertiary)] uppercase">
                            {item.category}
                          </span>
                          <span className="rounded bg-[var(--surface-tertiary)] px-1.5 py-0.5 text-[9.5px] font-medium text-[var(--text-secondary)]">
                            {item.badge}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-[var(--text-primary)]">{item.title}</h4>
                        <div className="rounded bg-[#18181b] p-2.5 font-mono text-[11px] text-[#e4e4e7] leading-relaxed relative group">
                          &quot;{item.prompt}&quot;
                        </div>
                        <p className="text-[10.5px] text-[var(--text-secondary)] leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-1 ">
                        <div className="flex flex-wrap gap-1">
                          {item.tools.map((tool) => (
                            <span
                              key={tool}
                              className="rounded bg-[var(--surface-primary)] px-1.5 py-0.2 font-mono text-[9px] text-[var(--text-secondary)] border border-[var(--border-default)]"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                        <button
                          onClick={() => handleCopy(promptKey, item.prompt)}
                          className="flex items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--action-primary)] px-2.5 py-1 text-[10.5px] font-semibold text-[var(--action-primary-foreground)] hover:bg-[var(--action-primary-hover)] active:bg-[var(--action-primary-active)] transition-colors shrink-0 cursor-pointer"
                        >
                          {isCopied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                          <span>{isCopied ? 'Copied!' : 'Copy Prompt'}</span>
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Best Practices Callout */}
              <div className="mt-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] p-3 text-xs space-y-2">
                <div className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Sparkles size={13} className="text-indigo-600" />
                  <span>AI Prompting Best Practices for Design Systems</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-[var(--text-secondary)]">
                  <div>
                    <strong className="text-[var(--text-primary)]">1. Name Components:</strong> Ask for specific components like <code className="bg-[var(--surface-primary)] px-1 rounded font-mono text-[10px]">Button</code>, <code className="bg-[var(--surface-primary)] px-1 rounded font-mono text-[10px]">Dialog</code>, <code className="bg-[var(--surface-primary)] px-1 rounded font-mono text-[10px]">Toast</code>, or <code className="bg-[var(--surface-primary)] px-1 rounded font-mono text-[10px]">Drawer</code>.
                  </div>
                  <div>
                    <strong className="text-[var(--text-primary)]">2. Request Modes:</strong> Mention light or dark themes to verify contrast and border visibility automatically.
                  </div>
                  <div>
                    <strong className="text-[var(--text-primary)]">3. Audit Code:</strong> Paste JSX or Tailwind markup into chat and ask: <em className="text-[var(--text-primary)]">&quot;Audit this code for design system drift.&quot;</em>
                  </div>
                </div>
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
            <div className="text-[11px] font-semibold  tracking-wider text-[var(--text-tertiary)] px-1">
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
                    className={`w-full text-left rounded-[var(--radius-md)] p-2.5 transition-all ${active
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
                  className="flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--action-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--action-primary-foreground)] hover:bg-[var(--action-primary-hover)] active:bg-[var(--action-primary-active)] disabled:opacity-50 transition-colors cursor-pointer"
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
                <div className="pt-2">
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
            <div className="text-[11px] font-semibold  tracking-wider text-[var(--text-tertiary)] px-1">
              Standard Resource URIs
            </div>
            {resourceList.map((res) => {
              const active = res.type === selectedResource
              return (
                <button
                  key={res.type}
                  onClick={() => handleSelectResource(res.type)}
                  className={`w-full text-left rounded-[var(--radius-md)] p-3 transition-all ${active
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

