import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Project Settings' }

export default async function ProjectSettingsPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">Project Settings</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">Configure your project and integrations.</p>
      </div>
      <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-default)] py-20 text-center">
        <p className="text-sm text-[var(--text-tertiary)]">Coming in Phase 1</p>
      </div>
    </div>
  )
}
