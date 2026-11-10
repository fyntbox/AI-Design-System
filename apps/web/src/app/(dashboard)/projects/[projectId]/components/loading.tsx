export default function ComponentsLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Studio Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div className="space-y-2">
          <div className="h-7 w-64 rounded bg-[var(--surface-secondary)]" />
          <div className="h-3.5 w-96 max-w-full rounded bg-[var(--surface-tertiary)]" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-28 rounded-lg border border-[var(--border-default)] bg-[var(--surface-primary)]" />
        </div>
      </div>

      {/* Category Pills & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {['All Components 6', 'Actions 2', 'Forms 3', 'Feedback 1'].map((cat) => (
            <div key={cat} className="h-7 w-28 rounded-full border border-[var(--border-default)] bg-[var(--surface-primary)]" />
          ))}
        </div>
        <div className="h-8 w-full md:w-64 rounded-md border border-[var(--border-default)] bg-[var(--surface-primary)]" />
      </div>

      {/* Main Two-Column Component Studio Layout */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Component Inventory Sidebar */}
        <div className="w-full lg:w-80 xl:w-84 shrink-0 space-y-3">
          <div className="h-4 w-44 rounded bg-[var(--surface-secondary)]" />

          <div className="space-y-2 rounded-xl border border-[var(--border-default)] p-2 bg-[var(--surface-primary)]">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)] space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="h-4 w-24 rounded bg-[var(--surface-secondary)]" />
                  <div className="h-4 w-14 rounded-full bg-[var(--surface-tertiary)]" />
                </div>
                <div className="h-3 w-3/4 rounded bg-[var(--surface-tertiary)]" />
                <div className="flex items-center justify-between pt-1">
                  <div className="h-3 w-16 rounded bg-[var(--surface-tertiary)]" />
                  <div className="h-3 w-16 rounded bg-[var(--surface-tertiary)]" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Main Inspection & Testing Canvas */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Component Header */}
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="h-8 w-40 rounded bg-[var(--surface-secondary)]" />
              <div className="h-5 w-16 rounded-full bg-[var(--surface-tertiary)]" />
            </div>
            <div className="h-4 w-72 rounded bg-[var(--surface-tertiary)]" />
          </div>

          {/* Variants Bar */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="h-5 w-20 rounded bg-[var(--surface-secondary)]" />
                <div className="h-4 w-16 rounded-full bg-[var(--surface-tertiary)]" />
              </div>
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border-default)]">
                {[1, 2, 3, 4].map((v) => (
                  <div key={v} className="h-7 w-20 rounded-lg bg-[var(--surface-tertiary)]" />
                ))}
              </div>
            </div>

            {/* Single Dynamic Preview Box */}
            <div className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)] overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-default)] bg-[var(--surface-secondary)]/60">
                <div className="h-4 w-28 rounded bg-[var(--surface-secondary)]" />
                <div className="h-4 w-20 rounded bg-[var(--surface-tertiary)]" />
              </div>
              <div className="flex items-center justify-center p-12 min-h-[190px] bg-[var(--surface-secondary)]/30">
                <div className="h-9 w-36 rounded-md bg-[var(--surface-secondary)]" />
              </div>
            </div>
          </div>

          {/* Component Engineering & Specifications Card */}
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-default)] bg-[var(--surface-secondary)]/60">
              <div className="space-y-1">
                <div className="h-4 w-52 rounded bg-[var(--surface-secondary)]" />
                <div className="h-3 w-72 rounded bg-[var(--surface-tertiary)]" />
              </div>
              <div className="h-7 w-32 rounded-lg bg-[var(--surface-tertiary)]" />
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-7 w-48 rounded-lg bg-[var(--surface-tertiary)]" />
                <div className="h-7 w-24 rounded bg-[var(--surface-tertiary)]" />
              </div>
              <div className="h-48 rounded-lg border border-[var(--border-default)] bg-[var(--surface-secondary)]/50" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
