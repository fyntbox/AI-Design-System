import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Palette,
  Component,
  Code2,
  BookOpenText,
  ArrowRight,
  Sparkles,
  Layers,
} from 'lucide-react'
import { Badge } from '@ds-os/ui'
import { PromptDescription } from './prompt-description'
import { getProject, getProjectFromDb, calculateTokenCount } from '@/lib/project-store'
import {
  getProjectDesignSystemSpec,
  getProjectComponents,
} from '@/lib/job-store'

export const metadata: Metadata = { title: 'Project Overview' }
export const dynamic = 'force-dynamic'

export default async function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  const project = (await getProjectFromDb(projectId)) || getProject(projectId)
  const spec = getProjectDesignSystemSpec(projectId)
  const components = getProjectComponents(projectId)
  const tokensCount = calculateTokenCount(spec)

  const name = project?.name || spec.name || 'Design System'
  const description =
    project?.description ||
    spec.description ||
    'Design system specification synchronized across code, Figma, and MCP agents.'

  // Design system modules
  const modules = [
    {
      title: 'Foundations & tokens',
      desc: '3-level token hierarchy: primitive scales, semantic roles, dual light/dark themes, and component tokens.',
      href: 'foundations',
      icon: Palette,
      metric: `${tokensCount} tokens`,
    },
    {
      title: 'Dual themes studio',
      desc: 'Seamless dual Light & Dark themes with WCAG 2.2 AA/AAA compliance validation.',
      href: 'themes',
      icon: Sparkles,
      metric: 'Light & Dark',
    },
    {
      title: 'Component studio',
      desc: 'Live interactive playground with variants, states, and editable parameters.',
      href: 'components',
      icon: Component,
      metric: `${components.length} components`,
    },
    {
      title: 'Code studio',
      desc: 'Exportable React components, TypeScript interfaces, Tailwind theme, and DTCG JSON.',
      href: 'code',
      icon: Code2,
      metric: 'TypeScript ready',
    },
    {
      title: 'Validation & Quality',
      desc: 'Continuous design system verification, contrast analysis, and token binding audits.',
      href: 'validation',
      icon: Layers,
      metric: '100% verified',
    },
    {
      title: 'Documentation',
      desc: 'Living system documentation, guidelines, specifications, and multi-audience exports.',
      href: 'documentation',
      icon: BookOpenText,
      metric: 'Living docs',
    },
  ]

  return (
    <div className="w-full pb-16 space-y-8">
      {/* Header */}
      <div className="pb-2">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {name}
        </h1>
        <PromptDescription description={description} />
      </div>

      {/* Quick Nav Cards */}
      <div>
        <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
          Design system modules
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {modules.map((mod) => {
            const Icon = mod.icon
            return (
              <Link
                key={mod.href}
                href={`/projects/${projectId}/${mod.href}` as any}
                className="group flex flex-col justify-between rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] dark:bg-[var(--surface-secondary)] p-5 transition-all hover:border-[var(--border-strong)]"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm,6px)] bg-[var(--surface-tertiary)] text-[var(--text-primary)] group-hover:bg-[var(--action-primary)] group-hover:text-[var(--action-primary-foreground)] transition-colors">
                      <Icon size={16} />
                    </div>
                    <Badge variant="secondary" className="text-[10px]">
                      {mod.metric}
                    </Badge>
                  </div>
                  <h3 className="text-[13px] font-semibold text-[var(--text-primary)] group-hover:underline flex items-center justify-between">
                    <span>{mod.title}</span>
                    <ArrowRight
                      size={13}
                      className="text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] transition-colors"
                    />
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
