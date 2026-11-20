'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Layers,
  Clock,
  ArrowUpRight,
  Trash2,
  Check,
  AlertCircle,
  PlusCircle,
} from 'lucide-react'
import { Button, Card, Badge, ConfirmationDialog } from '@ds-os/ui'
import type { ProjectRecord } from '@/lib/project-store'

export function ProjectsGrid({ initialProjects }: { initialProjects: ProjectRecord[] }) {
  const router = useRouter()
  const [projects, setProjects] = React.useState<ProjectRecord[]>(initialProjects)
  const [projectToDelete, setProjectToDelete] = React.useState<ProjectRecord | null>(null)
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [toastMessage, setToastMessage] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Seed project names into local storage so breadcrumbs immediately show the user-given name
  React.useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        for (const proj of initialProjects) {
          if (proj.id && proj.name) {
            localStorage.setItem(`ds_name_${proj.id}`, proj.name)
          }
        }
      }
    } catch {}
  }, [initialProjects])

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type })
    setTimeout(() => setToastMessage(null), 3000)
  }

  const handleDeleteClick = (e: React.MouseEvent, project: ProjectRecord) => {
    e.preventDefault()
    e.stopPropagation()
    setProjectToDelete(project)
  }

  const handleConfirmDelete = async () => {
    if (!projectToDelete) return

    const target = projectToDelete
    setIsDeleting(true)

    // Optimistic removal from UI
    setProjects((prev) => prev.filter((p) => p.id !== target.id))

    try {
      const res = await fetch(`/api/v1/projects/${target.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      })

      if (!res.ok) {
        throw new Error(`Failed to delete (${res.status})`)
      }

      showToast(`Design system "${target.name}" has been deleted.`, 'success')
      router.refresh()
    } catch (err: any) {
      console.error('[ProjectsGrid] Delete error:', err)
      // Rollback optimistic removal
      setProjects((prev) => [target, ...prev])
      showToast(err.message || 'Failed to delete design system.', 'error')
    } finally {
      setIsDeleting(false)
      setProjectToDelete(null)
    }
  }

  return (
    <>
      {/* Toast Notice */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold shadow-lg border border-[var(--border-default)] animate-in fade-in slide-in-from-bottom-2 ${
            toastMessage.type === 'error' ? 'bg-red-600 text-white' : 'bg-[var(--action-primary)] text-white dark:text-neutral-950'
          }`}
        >
          {toastMessage.type === 'error' ? (
            <AlertCircle size={14} className="text-white" />
          ) : (
            <Check size={14} className="text-emerald-400" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        open={projectToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setProjectToDelete(null)
        }}
        title="Delete Design System"
        description={
          projectToDelete ? (
            <span>
              Are you sure you want to delete <strong className="text-[var(--text-primary)]">{projectToDelete.name}</strong>?
              {' '}This design system will be archived and safely soft-deleted from the database.
            </span>
          ) : (
            ''
          )
        }
        confirmLabel="Delete Design System"
        cancelLabel="Cancel"
        variant="destructive"
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
      />

      {/* Empty State */}
      {projects.length === 0 ? (
        <Card className="p-12 text-center border-dashed border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] dark:bg-[var(--surface-secondary)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] bg-[var(--surface-tertiary)] text-[var(--text-primary)] mb-3.5">
            <Layers size={22} />
          </div>
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            No Design Systems Created Yet
          </h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)] max-w-sm mx-auto">
            Create your first design system with automated tokens, dual themes, and React components.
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {projects.map((proj) => (
            <Link
              key={proj.id}
              href={`/projects/${proj.id}` as any}
              className="group relative flex flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] dark:bg-[var(--surface-secondary)] p-5 transition-all hover:border-[var(--border-strong)] shadow-2xs hover:shadow-xs"
            >
              <div>
                {/* Header row: Icon on left, Badge + Delete icon on right */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--surface-secondary)] text-[var(--text-primary)] group-hover:bg-[var(--action-primary)] group-hover:text-white transition-colors">
                    <Layers size={16} />
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge
                      variant={proj.status === 'ACTIVE' || proj.status === 'SYNCED' ? 'default' : 'secondary'}
                      className="text-[10px]"
                    >
                      {proj.status}
                    </Badge>

                    {/* Delete Icon Button (Soft Delete) */}
                    <button
                      type="button"
                      onClick={(e) => handleDeleteClick(e, proj)}
                      className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-tertiary)] hover:text-red-600 hover:bg-red-500/10 transition-colors border border-transparent hover:border-red-500/20 cursor-pointer focus:outline-none focus-visible:outline-none focus-visible:border-[var(--action-primary)]"
                      title={`Delete "${proj.name}"`}
                      aria-label={`Delete "${proj.name}"`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <h2 className="text-sm font-semibold text-[var(--text-primary)] group-hover:underline flex items-center justify-between">
                  <span className="truncate pr-2">{proj.name}</span>
                  <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </h2>
                <p className="mt-1.5 text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                  {proj.description}
                </p>
              </div>

              <div className="mt-5 pt-3 flex items-center justify-between text-[11px] text-[var(--text-tertiary)]">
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
    </>
  )
}
