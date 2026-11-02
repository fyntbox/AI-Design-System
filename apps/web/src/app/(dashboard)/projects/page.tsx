import type { Metadata } from 'next'
import Link from 'next/link'
import { PlusCircle, Search, Layers, Clock, ArrowUpRight } from 'lucide-react'
import { Button, Input, Card, Badge } from '@ds-os/ui'
import { getAllProjects } from '@/lib/project-store'

export const metadata: Metadata = { title: 'All Projects' }
export const dynamic = 'force-dynamic'

export default async function ProjectsPage() {
  const projects = getAllProjects()

  return (
    <div className="mx-auto max-w-6xl pb-16 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Design Systems ({projects.length})
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Canonical systems managed and synchronized across Figma, React, and MCP servers.
          </p>
        </div>

        <Button asChild size="md" className="gap-2 self-start sm:self-auto text-white">
          <Link href="/projects/new" className="text-white">
            <PlusCircle size={15} />
            <span>New Design System</span>
          </Link>
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card className="p-12 text-center border-dashed border-[var(--border-default)] bg-[var(--surface-primary)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--surface-secondary)] text-[var(--text-primary)] mb-3.5">
            <Layers size={22} />
          </div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            No Design Systems Created Yet
          </h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
            Create your first design system with automated tokens, dual themes, and React components.
          </p>
          <Button asChild size="sm" className="mt-5 gap-2 text-white">
            <Link href="/projects/new" className="text-white">
              <PlusCircle size={14} />
              <span>Create Design System</span>
            </Link>
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((proj) => (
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

              <div className="mt-5 pt-3 flex items-center justify-between text-[11px] text-[var(--text-tertiary)] border-t border-[var(--border-default)]">
                <div className="flex items-center gap-3">
                  <span>{proj.tokensCount} tokens</span>
                  <span>•</span>
                  <span>{proj.componentsCount} components</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock size={11} />
                  <span>{new Date(proj.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
