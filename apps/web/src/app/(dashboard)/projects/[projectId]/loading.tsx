export default function ProjectDetailLoading() {
  return (
    <div className="w-full pb-16 space-y-8 animate-pulse">
      {/* Header Skeleton */}
      <div className="space-y-3 pb-2">
        <div className="h-8 w-72 max-w-full rounded-md bg-[var(--surface-secondary)]" />
        <div className="space-y-1.5 pt-1">
          <div className="h-4 w-[520px] max-w-full rounded bg-[var(--surface-tertiary)]" />
          <div className="h-4 w-[380px] max-w-full rounded bg-[var(--surface-tertiary)]" />
        </div>
      </div>

      {/* Design System Modules Grid (4 modules: Foundations, Components, Code, Documentation) */}
      <div>
        <div className="h-4 w-40 rounded bg-[var(--surface-secondary)] mb-4" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-secondary)] p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="h-8 w-8 rounded-[var(--radius-sm,6px)] bg-[var(--surface-tertiary)]" />
                <div className="h-5 w-20 rounded-full bg-[var(--surface-tertiary)]" />
              </div>
              <div className="space-y-2">
                <div className="h-4 w-32 rounded bg-[var(--surface-primary)]" />
                <div className="h-3 w-full rounded bg-[var(--surface-tertiary)]" />
                <div className="h-3 w-4/5 rounded bg-[var(--surface-tertiary)]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
