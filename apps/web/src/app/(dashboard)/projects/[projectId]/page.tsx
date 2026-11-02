import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Palette,
  SunMoon,
  Component,
  MousePointerClick,
  Code2,
  BookOpenText,
  Figma,
  Cpu,
  ArrowRight,
  Sparkles,
  Layers,
  CheckCircle2,
} from 'lucide-react'
import { Button, Card, CardHeader, CardTitle, CardDescription, CardContent, Badge } from '@ds-os/ui'

export const metadata: Metadata = { title: 'Project Overview' }

const QUICK_NAV = [
  {
    title: 'Foundations & Tokens',
    desc: '3-level token hierarchy: primitive scales, semantic roles, and component tokens.',
    href: 'foundations',
    icon: Palette,
    metric: '142 tokens',
  },
  {
    title: 'Dual Themes',
    desc: 'Light and Dark modes with automatic WCAG contrast validation and semantic remapping.',
    href: 'themes',
    icon: SunMoon,
    metric: 'AA / AAA Pass',
  },
  {
    title: 'Component Studio',
    desc: 'Live interactive playground with variants, states, and editable parameters.',
    href: 'components',
    icon: Component,
    metric: '24 components',
  },
  {
    title: 'Motion Studio',
    desc: 'Micro-interaction physics, spring parameters, duration and easing tokens.',
    href: 'motion',
    icon: MousePointerClick,
    metric: '8 presets',
  },
  {
    title: 'Code Studio',
    desc: 'Exportable React components, TypeScript interfaces, Tailwind theme, and DTCG JSON.',
    href: 'code',
    icon: Code2,
    metric: 'TypeScript Ready',
  },
  {
    title: 'Style Guide & Docs',
    desc: 'Living documentation, token tables, and usage guidelines for design and engineering.',
    href: 'guide',
    icon: BookOpenText,
    metric: 'Markdown / LLM Doc',
  },
]

export default async function ProjectOverviewPage({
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
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
            <span>Design System • ID: {projectId}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Apex Design System
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Canonical design system specification synchronized across code, Figma, and MCP agents.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button asChild variant="outline" size="md" className="gap-2 text-xs">
            <Link href={`/projects/${projectId}/integrations/figma` as any}>
              <Figma size={14} />
              <span>Figma Sync</span>
            </Link>
          </Button>
          <Button asChild variant="primary" size="md" className="gap-2 text-xs">
            <Link href={`/projects/${projectId}/components` as any}>
              <Component size={14} />
              <span>Open Studio</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Quick Nav Cards */}
      <div>
        <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
          Design System Modules
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_NAV.map((mod) => {
            const Icon = mod.icon
            return (
              <Link
                key={mod.href}
                href={`/projects/${projectId}/${mod.href}` as any}
                className="group flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-5 transition-all hover:border-[var(--border-strong)] hover:shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--surface-secondary)] text-[var(--text-primary)] group-hover:bg-[var(--action-primary)] group-hover:text-white transition-colors">
                      <Icon size={16} />
                    </div>
                    <Badge variant="secondary" className="text-[10px]">
                      {mod.metric}
                    </Badge>
                  </div>
                  <h3 className="text-xs font-semibold text-[var(--text-primary)] group-hover:underline flex items-center justify-between">
                    <span>{mod.title}</span>
                    <ArrowRight size={13} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h3>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {mod.desc}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Sync & Agent Connect Status */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu size={16} className="text-blue-500" />
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  MCP AI Agent Server
                </CardTitle>
              </div>
              <Badge variant="default" className="text-[10px]">Active</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <p className="text-[var(--text-secondary)]">
              This system is broadcast via streamable HTTP to Cursor, Claude Code, and Antigravity.
            </p>
            <div className="rounded-[var(--radius-md)] bg-[var(--surface-secondary)] p-2.5 font-mono text-[11px] text-[var(--text-primary)]">
              GET /api/v1/mcp/projects/{projectId}/tokens
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Figma size={16} className="text-purple-500" />
                <CardTitle className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Figma Plugin Status
                </CardTitle>
              </div>
              <Badge variant="secondary" className="text-[10px]">Ready to sync</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <p className="text-[var(--text-secondary)]">
              Companion plugin connects to your Figma document to push tokens and sync component sets.
            </p>
            <div className="rounded-[var(--radius-md)] bg-[var(--surface-secondary)] p-2.5 font-mono text-[11px] text-[var(--text-primary)]">
              Plugin ID: ds-os-companion-v1
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
