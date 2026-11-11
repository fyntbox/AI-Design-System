import type { Metadata } from 'next'
import Link from 'next/link'
import {
  PlusCircle,
  Folders,
  Sparkles,
  Boxes,
  Cpu,
  ArrowRight,
  ArrowUpRight,
  Layers,
} from 'lucide-react'
import { Button, Card, Badge } from '@ds-os/ui'
import { getAllProjectsFromDb, getDashboardStats } from '@/lib/project-store'

export const metadata: Metadata = { title: 'Dashboard' }
export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const projects = await getAllProjectsFromDb()
  const stats = getDashboardStats(projects)
  const primaryProject = projects[0]

  const statsItems = [
    {
      label: 'Active Systems',
      value: String(stats.activeSystems),
      status: stats.activeSystems > 0 ? `${stats.activeSystems} Active` : '0 Active • Ready',
      isActive: stats.activeSystems > 0,
      icon: Folders,
      iconBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
      href: '/projects',
    },
    {
      label: 'Design Tokens',
      value: String(stats.canonicalTokens),
      status: stats.canonicalTokens > 0 ? 'W3C DTCG Format' : 'W3C DTCG Ready',
      isActive: stats.canonicalTokens > 0,
      dotColor: 'bg-amber-500',
      icon: Sparkles,
      iconBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
      href: primaryProject ? `/projects/${primaryProject.id}/foundations` : '/projects/new',
    },
    {
      label: 'Components Defined',
      value: String(stats.componentsDefined),
      status: stats.componentsDefined > 0 ? 'With interaction specs' : 'Interaction specs ready',
      isActive: stats.componentsDefined > 0,
      dotColor: 'bg-emerald-500',
      icon: Boxes,
      iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      href: primaryProject ? `/projects/${primaryProject.id}/components` : '/projects/new',
    },
    {
      label: 'Connected Agents',
      value: String(stats.connectedAgents),
      status: stats.connectedAgents > 0 ? 'MCP Server active' : 'MCP Server standby',
      isActive: stats.connectedAgents > 0,
      dotColor: 'bg-neutral-400 dark:bg-neutral-600',
      icon: Cpu,
      iconBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
      href: primaryProject ? `/projects/${primaryProject.id}/integrations/mcp` : '/projects',
    },
  ]

  return (
    <div className="w-full space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Workspace Dashboard
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Single source of truth for design tokens, themes, code generation, and MCP AI agents.
          </p>
        </div>

        <Button asChild size="md" className="btn-primary-action gap-2 self-start sm:self-auto shadow-xs w-auto">
          <Link href="/projects/new" className="inline-flex items-center gap-2">
            <PlusCircle size={15} className="shrink-0" />
            <span className="font-medium">New Design System</span>
          </Link>
        </Button>
      </div>

      {/* Dynamic Stats Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statsItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.label}
              href={item.href as any}
              className="group relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-lg,12px)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-5 transition-all duration-200 hover:border-[var(--border-strong)] hover:shadow-xs hover:-translate-y-0.5 select-none"
            >
              {/* Card Header: Label & Themed Icon */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
                  {item.label}
                </span>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-[var(--radius-md,8px)] ${item.iconBg} transition-transform duration-200 group-hover:scale-105`}
                >
                  <Icon size={16} />
                </div>
              </div>

              {/* Metric Value */}
              <div className="my-2 flex items-baseline justify-between">
                <span className="text-3xl font-bold font-mono tracking-tight text-[var(--text-primary)]">
                  {item.value}
                </span>
                <ArrowUpRight
                  size={14}
                  className="text-[var(--text-tertiary)] opacity-0 -translate-x-1 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:text-[var(--text-primary)]"
                />
              </div>

              {/* Status / Subtitle Indicator */}
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-tertiary)] group-hover:text-[var(--text-secondary)] transition-colors">
                {item.isActive ? (
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                ) : (
                  <span className={`h-2 w-2 rounded-full shrink-0 ${item.dotColor || 'bg-neutral-400 dark:bg-neutral-600'}`} />
                )}
                <span className="truncate text-[11px] font-medium">{item.status}</span>
              </div>
            </Link>
          )
        })}
      </div>

      {/* Recent Design Systems */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Recent Design Systems
          </h2>
          {projects.length > 0 && (
            <Link
              href="/projects"
              className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight size={12} />
            </Link>
          )}
        </div>

        {projects.length === 0 ? (
          <Card className="p-10 text-center border-dashed border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] dark:bg-[var(--surface-secondary)]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--surface-tertiary)] text-[var(--text-primary)] mb-3.5">
              <Layers size={22} />
            </div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              No Design Systems Created Yet
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
              Start by creating your first design system. Generates tokens, themes, components, and code automatically.
            </p>
            <div className="mt-5 flex justify-center">
              <Button asChild size="sm" className="btn-primary-action gap-2 shadow-xs w-auto">
                <Link href="/projects/new" className="inline-flex items-center gap-2">
                  <PlusCircle size={14} className="shrink-0" />
                  <span className="font-medium">Create Design System</span>
                </Link>
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-2.5">
            {projects.slice(0, 5).map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}` as any}
                className="group flex items-center justify-between rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] dark:bg-[var(--surface-secondary)] p-4 transition-all hover:border-[var(--border-strong)] shadow-2xs hover:shadow-xs"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--surface-secondary)] text-[var(--text-primary)] group-hover:bg-[var(--action-primary)] group-hover:text-white transition-colors">
                    <Layers size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--text-primary)] group-hover:underline">
                      {project.name}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-[var(--text-tertiary)]">
                      <span>{project.tokensCount} tokens</span>
                      <span>•</span>
                      <span>{project.componentsCount} components</span>
                      <span>•</span>
                      <span>{project.framework}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Badge
                    variant={project.status === 'ACTIVE' || project.status === 'SYNCED' ? 'default' : 'secondary'}
                    className="text-[10px]"
                  >
                    {project.status}
                  </Badge>
                  <span className="hidden sm:inline-block text-[11px] text-[var(--text-tertiary)]">
                    {new Date(project.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
