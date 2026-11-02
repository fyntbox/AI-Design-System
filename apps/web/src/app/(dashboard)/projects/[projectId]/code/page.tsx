import type { Metadata } from 'next'
import { Code2, Copy, Check, Download, Terminal } from 'lucide-react'
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from '@ds-os/ui'

export const metadata: Metadata = { title: 'Code Studio' }

const CODE_CSS = `:root {
  /* Design System OS — Generated Canonical Tokens */
  --color-primitive-slate-900: #0f172a;
  --color-primitive-indigo-600: #4f46e5;

  /* Semantic Tokens */
  --color-surface-canvas: #ffffff;
  --color-surface-primary: #ffffff;
  --color-surface-secondary: #f8fafc;
  --color-action-primary: #0f172a;
  --color-action-primary-hover: #1e293b;
  --color-action-primary-foreground: #ffffff;

  /* Spacing Grid (4px base) */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;

  /* Border Radii */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
}`

const CODE_TAILWIND = `@theme inline {
  --color-canvas: var(--color-surface-canvas);
  --color-surface: var(--color-surface-primary);
  --color-action: var(--color-action-primary);
  --color-action-hover: var(--color-action-primary-hover);
  --radius-sm: var(--radius-sm);
  --radius-md: var(--radius-md);
  --radius-lg: var(--radius-lg);
}`

export default async function CodePage({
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
            <Code2 size={14} />
            <span>Developer Code Studio</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Exported Code & Theme Artifacts
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Ready-to-use production code generated deterministically from the canonical system.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="md" className="gap-2 text-xs">
            <Download size={14} />
            <span>Export Zip Bundle</span>
          </Button>
        </div>
      </div>

      {/* Code Display Cards */}
      <div className="space-y-6">
        {/* CSS Custom Properties */}
        <Card className="overflow-hidden">
          <CardHeader className="bg-[var(--surface-secondary)] border-b border-[var(--border-default)] py-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                tokens.css
              </span>
              <Badge variant="outline" className="text-[10px]">
                CSS Variables
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
            <pre>
              <code>{CODE_CSS}</code>
            </pre>
          </CardContent>
        </Card>

        {/* Tailwind v4 Config */}
        <Card className="overflow-hidden">
          <CardHeader className="bg-[var(--surface-secondary)] border-b border-[var(--border-default)] py-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                tailwind.theme.css
              </span>
              <Badge variant="outline" className="text-[10px]">
                Tailwind CSS v4
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
            <pre>
              <code>{CODE_TAILWIND}</code>
            </pre>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
