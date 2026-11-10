export default function DocumentationLoading() {
  return (
    <div className="w-full pb-16 space-y-6 animate-pulse">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-7 w-64 rounded bg-[var(--surface-secondary)]" />
            <div className="h-5 w-16 rounded-full bg-[var(--surface-tertiary)]" />
          </div>
          <div className="h-3.5 w-96 max-w-full rounded bg-[var(--surface-tertiary)]" />
        </div>

        <div className="flex items-center gap-2">
          <div className="h-8 w-20 rounded-full bg-[var(--surface-tertiary)]" />
          <div className="h-8 w-28 rounded-md bg-[var(--surface-secondary)]" />
          <div className="h-8 w-28 rounded-md bg-[var(--surface-tertiary)]" />
        </div>
      </div>

      {/* Main Documentation Studio Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigation Sidebar */}
        <div className="lg:col-span-3 space-y-4">
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)] p-4 space-y-4">
            <div className="h-4 w-32 rounded bg-[var(--surface-secondary)]" />
            <div className="space-y-2">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-7 w-full rounded-md bg-[var(--surface-tertiary)]/60" />
              ))}
            </div>

            <div className="pt-2 border-t border-[var(--border-default)]">
              <div className="h-4 w-28 rounded bg-[var(--surface-secondary)] mb-2" />
              <div className="space-y-1.5">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-7 w-full rounded-md bg-[var(--surface-tertiary)]/40" />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Documentation Viewer Content */}
        <div className="lg:col-span-9">
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)] p-8 space-y-6">
            <div className="space-y-3 pb-4 border-b border-[var(--border-default)]">
              <div className="h-8 w-80 max-w-full rounded bg-[var(--surface-secondary)]" />
              <div className="h-4 w-full rounded bg-[var(--surface-tertiary)]" />
              <div className="h-4 w-3/4 rounded bg-[var(--surface-tertiary)]" />
            </div>

            <div className="space-y-4">
              <div className="h-5 w-44 rounded bg-[var(--surface-secondary)]" />
              <div className="h-4 w-full rounded bg-[var(--surface-tertiary)]" />
              <div className="h-4 w-5/6 rounded bg-[var(--surface-tertiary)]" />
              <div className="h-48 rounded-lg border border-[var(--border-default)] bg-[var(--surface-secondary)]/40" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

