import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Version History' }

export default async function VersionsPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">Version History</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">Compare, restore and manage design system versions.</p>
      </div>
      <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-default)] py-20 text-center">
        <p className="text-sm text-[var(--text-tertiary)]">Coming in Phase 10</p>
      </div>
    </div>
  )
}
