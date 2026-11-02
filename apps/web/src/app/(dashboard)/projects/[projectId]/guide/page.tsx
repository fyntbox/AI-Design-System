import type { Metadata } from 'next'
import { BookOpenText, FileText, Download } from 'lucide-react'
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from '@ds-os/ui'

export const metadata: Metadata = { title: 'Style Guide & Docs' }

export default async function GuidePage({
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
            <BookOpenText size={14} />
            <span>Living Documentation</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Design System Style Guide
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Comprehensive token documentation, usage guidelines, and AI agent context rules.
          </p>
        </div>

        <Button variant="outline" size="md" className="gap-2 text-xs">
          <Download size={14} />
          <span>Download Markdown Doc</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">1. Design Principles</CardTitle>
              <CardDescription className="text-xs">
                Guiding tenets defined during initial generation.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs text-[var(--text-secondary)] leading-relaxed">
              <p>
                <strong className="text-[var(--text-primary)]">Minimal & Purpose-Driven:</strong> Every token exists to solve a specific functional requirement. Avoid decorative flourishes, glassmorphism, or non-semantic color variation.
              </p>
              <p>
                <strong className="text-[var(--text-primary)]">Accessible by Construction:</strong> Contrast ratios between surface and foreground tokens strictly adhere to WCAG 2.1 Level AA (4.5:1 for body copy, 3:1 for large text and interactive components).
              </p>
              <p>
                <strong className="text-[var(--text-primary)]">Deterministic Token Hierarchy:</strong> Components consume semantic tokens only; semantic tokens consume primitive tokens. Direct component-to-primitive bindings are prohibited.
              </p>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="bg-[var(--surface-secondary)] border-[var(--border-default)]">
            <CardHeader>
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                AI Agent Context
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-[var(--text-secondary)]">
              <p>
                This document is formatted for LLM consumption via the MCP resource `designsystem://project/{projectId}/docs`.
              </p>
              <Badge variant="outline" className="text-[10px]">
                Context Window Optimized
              </Badge>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
