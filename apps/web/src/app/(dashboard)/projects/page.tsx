import type { Metadata } from 'next'
import Link from 'next/link'
import { PlusCircle } from 'lucide-react'
import { Button } from '@ds-os/ui'
import { getAllProjectsFromDb } from '@/lib/project-store'
import { ProjectsGrid } from './projects-grid'

export const metadata: Metadata = { title: 'All Projects' }
export const dynamic = 'force-dynamic'

export default async function ProjectsPage() {
  const projects = await getAllProjectsFromDb()

  return (
    <div className="w-full pb-16 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Design Systems
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Design systems managed and synchronized across Figma, React, and MCP servers.
          </p>
        </div>

        <Button asChild size="md" className="gap-2 self-start sm:self-auto !text-white bg-[var(--action-primary)]">
          <Link href="/projects/new" className="!text-white flex items-center gap-2" style={{ color: '#ffffff' }}>
            <PlusCircle size={15} className="!text-white shrink-0" stroke="#ffffff" style={{ color: '#ffffff', stroke: '#ffffff' }} />
            <span className="!text-white font-medium" style={{ color: '#ffffff' }}>New Design System</span>
          </Link>
        </Button>
      </div>

      {/* Projects Grid with Interactive Soft Delete */}
      <ProjectsGrid initialProjects={projects} />
    </div>
  )
}
