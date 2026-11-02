import type { Metadata } from 'next'
import { Palette, CheckCircle2, RefreshCw } from 'lucide-react'
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from '@ds-os/ui'

export const metadata: Metadata = { title: 'Foundations & Tokens' }

const COLOR_TOKENS = [
  { name: 'color/primitive/slate/900', hex: '#0f172a', role: 'Primitive Dark' },
  { name: 'color/primitive/slate/500', hex: '#64748b', role: 'Primitive Neutral' },
  { name: 'color/primitive/slate/50', hex: '#f8fafc', role: 'Primitive Light' },
  { name: 'color/primitive/indigo/600', hex: '#4f46e5', role: 'Primitive Accent' },
  { name: 'color/semantic/action/primary', hex: '#0f172a', role: 'Action Primary' },
  { name: 'color/semantic/surface/canvas', hex: '#ffffff', role: 'Surface Background' },
  { name: 'color/semantic/border/default', hex: '#e2e8f0', role: 'Border Subtle' },
  { name: 'color/semantic/status/success', hex: '#10b981', role: 'Status Success' },
]

const SPACING_TOKENS = [
  { name: 'space/1', px: '4px', rem: '0.25rem' },
  { name: 'space/2', px: '8px', rem: '0.5rem' },
  { name: 'space/3', px: '12px', rem: '0.75rem' },
  { name: 'space/4', px: '16px', rem: '1.0rem' },
  { name: 'space/6', px: '24px', rem: '1.5rem' },
  { name: 'space/8', px: '32px', rem: '2.0rem' },
]

export default async function FoundationsPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  return (
    <div className="mx-auto max-w-6xl pb-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--border-default)] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
            <Palette size={14} />
            <span>Design Foundations</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Tokens & Foundations
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Canonical design tokens organized into primitive scales and semantic roles.
          </p>
        </div>

        <Button variant="outline" size="md" className="gap-2 text-xs">
          <RefreshCw size={14} />
          <span>Regenerate Tokens</span>
        </Button>
      </div>

      {/* Colors Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Color Palette & Semantic Aliases
          </h2>
          <Badge variant="secondary" className="text-[10px]">
            WCAG AA Contrast Validated
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {COLOR_TOKENS.map((token) => (
            <Card key={token.name} className="overflow-hidden p-3 space-y-2">
              <div
                className="h-14 w-full rounded-[var(--radius-sm)] border border-black/10 shadow-inner"
                style={{ backgroundColor: token.hex }}
              />
              <div>
                <p className="font-mono text-[11px] font-semibold text-[var(--text-primary)] truncate">
                  {token.name}
                </p>
                <div className="flex items-center justify-between text-[10px] text-[var(--text-secondary)] mt-1">
                  <span>{token.role}</span>
                  <span className="font-mono">{token.hex}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Spacing & Baseline Grid */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Spacing & Dimension Scale (4px Base Grid)
        </h2>
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-[var(--border-default)]">
              {SPACING_TOKENS.map((space) => (
                <div
                  key={space.name}
                  className="flex items-center justify-between px-4 py-3 text-xs"
                >
                  <span className="font-mono font-medium text-[var(--text-primary)]">
                    {space.name}
                  </span>
                  <div className="flex items-center gap-4">
                    <div
                      className="h-4 bg-[var(--action-primary)] rounded-xs"
                      style={{ width: space.px }}
                    />
                    <span className="font-mono text-[var(--text-secondary)] w-12 text-right">
                      {space.px}
                    </span>
                    <span className="font-mono text-[var(--text-tertiary)] w-14 text-right">
                      {space.rem}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
