export default function FigmaLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded bg-[var(--surface-secondary)] dark:bg-[var(--bg-hover)]" />
          <div className="h-3.5 w-80 rounded bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-28 rounded bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
          <div className="h-9 w-32 rounded bg-[var(--surface-secondary)] dark:bg-[var(--bg-hover)]" />
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] dark:bg-[var(--surface-secondary)] p-4 space-y-2"
          >
            <div className="h-3 w-20 rounded bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
            <div className="h-6 w-16 rounded bg-[var(--surface-secondary)] dark:bg-[var(--bg-hover)]" />
          </div>
        ))}
      </div>

      {/* Collections Table Skeleton */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] dark:bg-[var(--surface-secondary)] p-6 space-y-4">
        <div className="h-5 w-40 rounded bg-[var(--surface-secondary)] dark:bg-[var(--bg-hover)]" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-12 rounded bg-[var(--surface-tertiary)]/40 dark:bg-[var(--bg-tertiary)]/40" />
          ))}
        </div>
      </div>
    </div>
  )
}
