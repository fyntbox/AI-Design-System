import type { Metadata } from 'next'
import Link from 'next/link'
import {
  LayoutDashboard,
  PlusCircle,
  FolderKanban,
  Zap,
  ArrowRight,
  Layers,
  Cpu,
  Sparkles,
  Figma,
} from 'lucide-react'
import { Button, Card, CardHeader, CardTitle, CardContent, Badge } from '@ds-os/ui'
import { getAllProjects, getDashboardStats } from '@/lib/project-store'

export const metadata: Metadata = { title: 'Dashboard' }
export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const projects = getAllProjects()
  const stats = getDashboardStats()

  const statsItems = [
    {
      label: 'Active Systems',
      value: String(stats.activeSystems),
      change: stats.activeSystems > 0 ? `${stats.activeSystems} Canonical Spec` : '0 Created',
      icon: FolderKanban,
    },
    {
      label: 'Canonical Tokens',
      value: String(stats.canonicalTokens),
      change: 'W3C DTCG Format',
      icon: Zap,
    },
    {
      label: 'Components Defined',
      value: String(stats.componentsDefined),
      change: 'With interaction specs',
      icon: LayoutDashboard,
    },
    {
      label: 'Connected Agents',
      value: String(stats.connectedAgents),
      change: 'MCP Server active',
      icon: Cpu,
    },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 text-xs font-semibold tracking-wider text-[var(--text-tertiary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
            <span>Workspace Active</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Workspace Dashboard
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Canonical single source of truth for design tokens, themes, code generation, and MCP AI agents.
          </p>
        </div>

        <Button asChild size="md" className="gap-2 self-start sm:self-auto shadow-xs text-white">
          <Link href="/projects/new" className="text-white">
            <PlusCircle size={15} />
            <span>New Design System</span>
          </Link>
        </Button>
      </div>

      {/* Dynamic Stats Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {statsItems.map(({ label, value, change, icon: Icon }) => (
          <Card key={label} className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-secondary)]">{label}</span>
              <div className="flex h-6 w-6 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--surface-tertiary)] text-[var(--text-primary)]">
                <Icon size={13} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              {value}
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-tertiary)]">{change}</p>
          </Card>
        ))}
      </div>

      {/* Main Grid: Projects & Pipeline */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Recent Design Systems (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Recent Design Systems ({projects.length})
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
            <Card className="p-10 text-center border-dashed border-[var(--border-default)] bg-[var(--surface-primary)]">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--surface-secondary)] text-[var(--text-primary)] mb-3.5">
                <Layers size={22} />
              </div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                No Design Systems Created Yet
              </h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
                Start by creating your first AI-native design system. OpenRouter generates tokens, themes, components, and code automatically.
              </p>
              <Button asChild size="sm" className="mt-5 gap-2 text-white">
                <Link href="/projects/new" className="text-white">
                  <PlusCircle size={14} />
                  <span>Create Design System</span>
                </Link>
              </Button>
            </Card>
          ) : (
            <div className="space-y-2.5">
              {projects.slice(0, 5).map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}` as any}
                  className="group flex items-center justify-between rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-4 transition-all hover:border-[var(--border-strong)] hover:shadow-xs"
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

        {/* Integration Pipeline (1 col) */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Integration Pipeline</h2>
          <Card className="bg-[var(--surface-secondary)] border-[var(--border-default)]">
            <CardHeader className="pb-3">
              <CardTitle className="text-xs font-semibold tracking-wider text-[var(--text-secondary)]">
                Active Providers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-[var(--radius-md)] bg-[var(--surface-primary)] border border-[var(--border-default)]">
                <div className="flex items-center gap-2">
                  <Sparkles size={14} className="text-amber-500" />
                  <span className="font-medium text-[var(--text-primary)]">OpenRouter AI</span>
                </div>
                <span className="text-[10px] text-emerald-600 font-medium">Connected</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-[var(--radius-md)] bg-[var(--surface-primary)] border border-[var(--border-default)]">
                <div className="flex items-center gap-2">
                  <Cpu size={14} className="text-blue-500" />
                  <span className="font-medium text-[var(--text-primary)]">MCP HTTP Server</span>
                </div>
                <span className="text-[10px] text-emerald-600 font-medium">Port 3001 Ready</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-[var(--radius-md)] bg-[var(--surface-primary)] border border-[var(--border-default)]">
                <div className="flex items-center gap-2">
                  <Figma size={14} className="text-purple-500" />
                  <span className="font-medium text-[var(--text-primary)]">Figma Variable Sync</span>
                </div>
                <span className="text-[10px] text-[var(--text-tertiary)]">Configured</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
