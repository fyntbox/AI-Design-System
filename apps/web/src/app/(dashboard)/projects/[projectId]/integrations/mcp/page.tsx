import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'MCP Integration' }

const SUPPORTED_CLIENTS = [
  'Cursor',
  'Claude Code',
  'Codex',
  'VS Code',
  'Windsurf',
  'Antigravity',
]

export default async function McpIntegrationPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">MCP Integration</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">Connect your design system to AI coding agents.</p>
      </div>

      <div className="mb-8">
        <p className="mb-4 text-sm font-medium text-[var(--text-primary)]">Supported clients</p>
        <div className="flex flex-wrap gap-2">
          {SUPPORTED_CLIENTS.map((client) => (
            <span
              key={client}
              className="inline-flex items-center rounded-full border border-[var(--border-default)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]"
            >
              {client}
            </span>
          ))}
        </div>
      </div>

      <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-default)] py-20 text-center">
        <p className="text-sm text-[var(--text-tertiary)]">Coming in Phase 9</p>
      </div>
    </div>
  )
}
