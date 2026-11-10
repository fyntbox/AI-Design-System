import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpenText, FileText, Download, ArrowRight, Sparkles } from 'lucide-react'
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from '@ds-os/ui'

export const metadata: Metadata = { title: 'Style Guide & Docs' }
export const dynamic = 'force-dynamic'

export default async function GuidePage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  return (
    <div className="w-full pb-16 space-y-8">
      {/* Promotion Banner to Documentation Studio */}
      <div className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-secondary)] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)] shrink-0">
            <BookOpenText size={20} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              Interactive Documentation Studio Available
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Experience the 3-column workspace with live component preview, exact 4-way padding overlays, Figma deep links, and multi-format exports.
            </p>
          </div>
        </div>

        <Button asChild size="sm" className="gap-2 bg-[var(--action-primary)] text-[var(--action-primary-foreground)] hover:bg-[var(--action-primary-hover)] active:bg-[var(--action-primary-active)] shrink-0">
          <Link href={`/projects/${projectId}/documentation` as any}>
            <span>Open Documentation Studio</span>
            <ArrowRight size={14} />
          </Link>
        </Button>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div>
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
              <CardTitle className="text-xs font-semibold  tracking-wider text-[var(--text-secondary)]">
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
