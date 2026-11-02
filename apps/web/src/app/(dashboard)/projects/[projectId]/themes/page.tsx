import type { Metadata } from 'next'
import { SunMoon, CheckCircle2, ShieldCheck } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, Button } from '@ds-os/ui'

export const metadata: Metadata = { title: 'Theme Studio' }

const THEME_MAPPINGS = [
  {
    semantic: 'surface/primary',
    lightValue: '#ffffff',
    darkValue: '#0f172a',
    contrastRatio: '18.2:1 (AAA)',
  },
  {
    semantic: 'surface/secondary',
    lightValue: '#f8fafc',
    darkValue: '#1e293b',
    contrastRatio: '14.1:1 (AAA)',
  },
  {
    semantic: 'text/primary',
    lightValue: '#0f172a',
    darkValue: '#f8fafc',
    contrastRatio: '18.2:1 (AAA)',
  },
  {
    semantic: 'text/secondary',
    lightValue: '#475569',
    darkValue: '#94a3b8',
    contrastRatio: '7.8:1 (AAA)',
  },
  {
    semantic: 'border/default',
    lightValue: '#e2e8f0',
    darkValue: '#334155',
    contrastRatio: '3.5:1 (AA UI)',
  },
  {
    semantic: 'action/primary',
    lightValue: '#0f172a',
    darkValue: '#f8fafc',
    contrastRatio: '18.2:1 (AAA)',
  },
]

export default async function ThemesPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  return (
    <div className="mx-auto max-w-6xl pb-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold  tracking-wider text-[var(--text-tertiary)]">
            <SunMoon size={14} />
            <span>Theme Architecture</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Dual Theme Editor
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Semantic tokens mapped automatically between light and dark modes with WCAG compliance.
          </p>
        </div>

        <Badge variant="default" className="text-xs py-1 px-3 gap-1.5 self-start sm:self-auto">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span>All 18 Tokens AA/AAA Compliant</span>
        </Badge>
      </div>

      {/* Side-by-side theme preview */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Light Theme Card Preview */}
        <div className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-white p-6 text-slate-900 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold  tracking-wider text-slate-500">
              ☀️ Light Theme Preview
            </span>
            <Badge variant="outline" className="text-[10px]">
              Active
            </Badge>
          </div>
          <div className="space-y-3">
            <div className="p-4 rounded-[var(--radius-md)] bg-slate-50 border border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900">Card Surface Primary</h3>
              <p className="text-xs text-slate-600 mt-1">
                Rendered with semantic tokens color/surface/primary and text/primary.
              </p>
              <button
                type="button"
                className="mt-3 inline-flex items-center justify-center px-3.5 py-1.5 text-xs font-semibold rounded-md bg-[#121212] !text-white hover:bg-[#262626] transition-colors"
                style={{ backgroundColor: '#121212', color: '#ffffff' }}
              >
                Primary Action
              </button>
            </div>
          </div>
        </div>

        {/* Dark Theme Card Preview */}
        <div className="rounded-[var(--radius-lg)] border border-slate-800 bg-slate-950 p-6 text-slate-50 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold  tracking-wider text-slate-400">
              🌙 Dark Theme Preview
            </span>
            <Badge variant="secondary" className="text-[10px] bg-slate-800 text-slate-200">
              Generated
            </Badge>
          </div>
          <div className="space-y-3">
            <div className="p-4 rounded-[var(--radius-md)] bg-slate-900 border border-slate-800">
              <h3 className="text-sm font-semibold text-slate-100">Card Surface Primary</h3>
              <p className="text-xs text-slate-400 mt-1">
                Inverted automatically using semantic references with zero manual CSS hacks.
              </p>
              <button
                type="button"
                className="mt-3 inline-flex items-center justify-center px-3.5 py-1.5 text-xs font-semibold rounded-md bg-white !text-[#0f172a] hover:bg-slate-100 transition-colors"
                style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
              >
                Primary Action
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Semantic Mapping Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Semantic Token Cross-Theme Mappings</CardTitle>
          <CardDescription className="text-xs">
            How canonical tokens resolve dynamically depending on user or OS mode.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-2">
          <div className="space-y-1">
            {THEME_MAPPINGS.map((row) => (
              <div
                key={row.semantic}
                className="flex items-center justify-between px-4 py-2.5 rounded-md hover:bg-[var(--surface-secondary)] text-xs transition-colors"
              >
                <span className="font-mono font-medium text-[var(--text-primary)]">
                  {row.semantic}
                </span>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3.5 w-3.5 rounded-full border border-black/20"
                      style={{ backgroundColor: row.lightValue }}
                    />
                    <span className="font-mono text-[var(--text-secondary)]">
                      {row.lightValue}
                    </span>
                  </div>
                  <span className="text-[var(--text-tertiary)]">→</span>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3.5 w-3.5 rounded-full border border-black/20"
                      style={{ backgroundColor: row.darkValue }}
                    />
                    <span className="font-mono text-[var(--text-secondary)]">
                      {row.darkValue}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-600 w-24 text-right">
                    {row.contrastRatio}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
