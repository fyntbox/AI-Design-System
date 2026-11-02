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
  ArrowRight,
  Sparkles,
  Layers,
} from 'lucide-react'
import { Button, Card, Badge } from '@ds-os/ui'
import { getProject, calculateTokenCount } from '@/lib/project-store'
import {
  getProjectDesignSystemSpec,
  getProjectComponents,
  getProjectMotion,
} from '@/lib/job-store'

export const metadata: Metadata = { title: 'Project Overview' }

export default async function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  const project = getProject(projectId)
  const spec = getProjectDesignSystemSpec(projectId)
  const components = getProjectComponents(projectId)
  const motion = getProjectMotion(projectId)
  const tokensCount = calculateTokenCount(spec)

  const name = project?.name || spec.name || 'Design System'
  const description =
    project?.description ||
    spec.description ||
    'Canonical design system specification synchronized across code, Figma, and MCP agents.'

  const modules = [
    {
      title: 'Foundations & Tokens',
      desc: '3-level token hierarchy: primitive scales, semantic roles, and component tokens.',
      href: 'foundations',
      icon: Palette,
      metric: `${tokensCount} tokens`,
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
      metric: `${components.length} components`,
    },
    {
      title: 'Motion Studio',
      desc: 'Micro-interaction physics, spring parameters, duration and easing tokens.',
      href: 'motion',
      icon: MousePointerClick,
      metric: `${motion.specifications?.length || 8} presets`,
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

  return (
    <div className="mx-auto max-w-6xl pb-16 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div>
          <div className="flex items-center gap-2 mb-1.5 text-xs font-semibold tracking-wider text-[var(--text-tertiary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
            <span>Design System • ID: {projectId}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {name}
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)] max-w-2xl">
            {description}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button asChild variant="outline" size="md" className="gap-2 text-xs">
            <Link href={`/projects/${projectId}/integrations/figma` as any}>
              <Figma size={14} />
              <span>Figma Sync</span>
            </Link>
          </Button>
          <Button asChild variant="primary" size="md" className="gap-2 text-xs text-white">
            <Link href={`/projects/${projectId}/components` as any} className="text-white">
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
          {modules.map((mod) => {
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
                    <ArrowRight size={13} className="text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] transition-colors" />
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
    </div>
  )
}
