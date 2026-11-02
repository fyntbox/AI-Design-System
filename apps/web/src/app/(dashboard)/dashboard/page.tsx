import type { Metadata } from 'next'
import { LayoutDashboard, Plus, Folder, Zap, Settings } from 'lucide-react'

export const metadata: Metadata = { title: 'Dashboard' }

// Mock data — replaced by real DB queries in Phase 4+
const RECENT_PROJECTS = [
  { id: 'proj-1', name: 'Acme SaaS', status: 'ACTIVE', updatedAt: '2 hours ago' },
  { id: 'proj-2', name: 'Brand Refresh', status: 'DRAFT', updatedAt: '1 day ago' },
  { id: 'proj-3', name: 'Mobile App DS', status: 'DRAFT', updatedAt: '3 days ago' },
]

const STATS = [
  { label: 'Projects', value: '3', icon: Folder },
  { label: 'Components', value: '0', icon: LayoutDashboard },
  { label: 'Tokens', value: '0', icon: Zap },
  { label: 'Integrations', value: '0', icon: Settings },
]

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Manage your design systems from one place.
          </p>
        </div>
        <a
          href="/projects/new"
          className="inline-flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--action-primary)] px-4 py-2.5 text-sm font-medium text-[var(--action-primary-foreground)] transition-colors hover:bg-[var(--action-primary-hover)]"
        >
          <Plus size={16} />
          New Design System
        </a>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {STATS.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-secondary)]">{label}</span>
              <Icon size={14} className="text-[var(--text-tertiary)]" />
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent projects */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Recent projects</h2>
          <a href="/projects" className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            View all →
          </a>
        </div>
        <div className="space-y-2">
          {RECENT_PROJECTS.map((project) => (
            <a
              key={project.id}
              href={`/projects/${project.id}`}
              className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-4 py-3.5 transition-colors hover:bg-[var(--surface-secondary)]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--surface-tertiary)]">
                  <LayoutDashboard size={14} className="text-[var(--text-secondary)]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{project.name}</p>
                  <p className="text-xs text-[var(--text-tertiary)]">Updated {project.updatedAt}</p>
                </div>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  project.status === 'ACTIVE'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-[var(--surface-tertiary)] text-[var(--text-tertiary)]'
                }`}
              >
                {project.status}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Empty state hint when no projects */}
      {RECENT_PROJECTS.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-[var(--border-default)] py-16 text-center">
          <LayoutDashboard size={32} className="mb-4 text-[var(--text-tertiary)]" />
          <p className="text-sm font-medium text-[var(--text-primary)]">No design systems yet</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Create your first design system to get started.
          </p>
          <a
            href="/projects/new"
            className="mt-4 inline-flex items-center gap-2 rounded-[var(--radius-md)] bg-[var(--action-primary)] px-4 py-2 text-sm font-medium text-[var(--action-primary-foreground)]"
          >
            <Plus size={14} />
            Create Design System
          </a>
        </div>
      )}
    </div>
  )
}

