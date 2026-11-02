import type { Metadata } from 'next'
import Link from 'next/link'
import { PlusCircle, Search, Layers, Clock, ArrowUpRight, Sparkles } from 'lucide-react'
import { Button, Input, Card, Badge } from '@ds-os/ui'

export const metadata: Metadata = { title: 'All Projects' }

const MOCK_PROJECTS = [
  {
    id: 'proj-1',
    name: 'Apex Design System',
    description: 'Clean minimalist enterprise SaaS system with dual light/dark theme.',
    tokensCount: 142,
    componentsCount: 24,
    status: 'ACTIVE',
    updatedAt: '12 mins ago',
    models: 'Kimi k2.6 + DeepSeek v4.1',
  },
  {
    id: 'proj-2',
    name: 'Horizon Console UI',
    description: 'High-density developer cloud platform with monospace token foundations.',
    tokensCount: 98,
    componentsCount: 18,
    status: 'SYNCED',
    updatedAt: '2 hours ago',
    models: 'Kimi k2.6',
  },
  {
    id: 'proj-3',
    name: 'Venture Pay Mobile',
    description: 'Consumer fintech mobile-first component library with WCAG AAA compliance.',
    tokensCount: 116,
    componentsCount: 15,
    status: 'DRAFT',
    updatedAt: '2 days ago',
    models: 'Kimi k2.6',
  },
]

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-6xl pb-16 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Design Systems
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Canonical systems managed and synchronized across Figma, React, and MCP servers.
          </p>
        </div>

        <Button asChild size="md" className="gap-2 self-start sm:self-auto">
          <Link href="/projects/new">
            <PlusCircle size={15} />
            <span>New Design System</span>
          </Link>
        </Button>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]"
          />
          <Input
            placeholder="Filter systems by name or tag..."
            className="pl-9 h-9 text-xs"
          />
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MOCK_PROJECTS.map((proj) => (
          <Link
            key={proj.id}
            href={`/projects/${proj.id}` as any}
            className="group flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-5 transition-all hover:border-[var(--border-strong)] hover:shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--surface-secondary)] text-[var(--text-primary)] group-hover:bg-[var(--action-primary)] group-hover:text-white transition-colors">
                  <Layers size={16} />
                </div>
                <Badge
                  variant={proj.status === 'ACTIVE' || proj.status === 'SYNCED' ? 'default' : 'secondary'}
                  className="text-[10px]"
                >
                  {proj.status}
                </Badge>
              </div>

              <h2 className="text-sm font-semibold text-[var(--text-primary)] group-hover:underline flex items-center justify-between">
                <span>{proj.name}</span>
                <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </h2>
              <p className="mt-1.5 text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                {proj.description}
              </p>
            </div>

            <div className="mt-5 pt-4 border-t border-[var(--border-default)] flex items-center justify-between text-[11px] text-[var(--text-tertiary)]">
              <div className="flex items-center gap-3">
                <span>{proj.tokensCount} tokens</span>
                <span>•</span>
                <span>{proj.componentsCount} components</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock size={11} />
                <span>{proj.updatedAt}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
