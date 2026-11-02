import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Motion Studio' }

export default async function MotionPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">Motion Studio</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">Micro-interaction specifications and previews.</p>
      </div>
      <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-default)] py-20 text-center">
        <p className="text-sm text-[var(--text-tertiary)]">Coming in Phase 6</p>
      </div>
    </div>
  )
}
