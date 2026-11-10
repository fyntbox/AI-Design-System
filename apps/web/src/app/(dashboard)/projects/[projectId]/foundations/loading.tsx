export default function FoundationsLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div className="space-y-2">
          <div className="h-7 w-56 rounded bg-[var(--surface-secondary)]" />
          <div className="h-3.5 w-96 max-w-full rounded bg-[var(--surface-tertiary)]" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-28 rounded-md bg-[var(--surface-tertiary)]" />
        </div>
      </div>

      {/* Category Tabs (8 canonical tabs) */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-[var(--radius-md)] bg-[var(--surface-secondary)] border border-[var(--border-default)]">
        {[
          'All Tokens',
          'Primitive Colors',
          'Semantic Roles',
          'Status Colors',
          'Spacing Scale',
          'Radii',
          'Type Scale',
          'Dual Themes',
        ].map((tab) => (
          <div
            key={tab}
            className="h-7 w-24 sm:w-28 rounded-[var(--radius-sm)] bg-[var(--surface-tertiary)]"
          />
        ))}
      </div>

      {/* Search Input Skeleton */}
      <div className="h-9 w-72 rounded-md border border-[var(--border-default)] bg-[var(--surface-primary)]" />

      {/* Tokens Cards Grid (Structured 3-column Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <div
            key={i}
            className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)] space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-[var(--radius-md)] bg-[var(--surface-secondary)] shrink-0" />
                <div className="space-y-1">
                  <div className="h-3.5 w-28 rounded bg-[var(--surface-secondary)]" />
                  <div className="h-3 w-36 rounded bg-[var(--surface-tertiary)]" />
                </div>
              </div>
              <div className="h-4 w-14 rounded-full bg-[var(--surface-tertiary)]" />
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-default)]">
              <div className="h-8 w-full rounded-[var(--radius-sm)] bg-[var(--surface-secondary)]" />
              <div className="h-8 w-8 rounded-[var(--radius-sm)] bg-[var(--surface-tertiary)] shrink-0" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
