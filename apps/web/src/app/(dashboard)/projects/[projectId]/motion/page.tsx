import type { Metadata } from 'next'
import { MousePointerClick, Play, SlidersHorizontal, Sparkles } from 'lucide-react'
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from '@ds-os/ui'

export const metadata: Metadata = { title: 'Motion Studio' }

const MOTION_PRESETS = [
  { name: 'motion/spring/gentle', damping: 20, stiffness: 100, mass: 1, use: 'Modals, tooltips, dialog reveals' },
  { name: 'motion/spring/snappy', damping: 25, stiffness: 200, mass: 0.8, use: 'Button active states, toggles' },
  { name: 'motion/spring/bouncy', damping: 12, stiffness: 180, mass: 1, use: 'Attention grabbers, badges' },
  { name: 'motion/duration/fast', ms: '150ms', easing: 'cubic-bezier(0.4, 0, 0.2, 1)', use: 'Micro-interactions, hovers' },
  { name: 'motion/duration/normal', ms: '250ms', easing: 'cubic-bezier(0.4, 0, 0.2, 1)', use: 'Surface transitions, sidebars' },
]

export default async function MotionPage({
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
            <MousePointerClick size={14} />
            <span>Motion Studio</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Micro-Interactions & Spring Physics
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Motion tokens, spring curves, and duration scales exportable to CSS and React Motion.
          </p>
        </div>

        <Badge variant="secondary" className="text-xs self-start sm:self-auto">
          prefers-reduced-motion Supported
        </Badge>
      </div>

      {/* Motion Presets Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MOTION_PRESETS.map((p) => (
          <Card key={p.name} className="p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                  {p.name}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{p.use}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-[var(--border-default)] flex items-center justify-between">
              <span className="font-mono text-[11px] text-[var(--text-tertiary)]">
                {p.ms ? `${p.ms} • ${p.easing}` : `stiffness: ${p.stiffness}, damping: ${p.damping}`}
              </span>
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--surface-tertiary)] hover:bg-[var(--action-primary)] hover:text-white transition-colors text-[var(--text-primary)]"
                title="Play animation preview"
              >
                <Play size={11} />
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
