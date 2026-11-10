export default function CodeStudioLoading() {
  return (
    <div className="w-full pb-16 space-y-6 animate-pulse">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-7 w-52 rounded bg-[var(--surface-secondary)]" />
            <div className="h-5 w-16 rounded-full bg-[var(--surface-tertiary)]" />
          </div>
          <div className="h-3.5 w-80 max-w-full rounded bg-[var(--surface-tertiary)]" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-36 rounded-md bg-[var(--surface-secondary)]" />
        </div>
      </div>

      {/* Main Two-Column Code Layout */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left File Explorer Sidebar */}
        <div className="w-full lg:w-72 xl:w-80 shrink-0 space-y-3">
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)] p-3 space-y-3">
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--surface-secondary)]">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-6 w-full rounded bg-[var(--surface-tertiary)]" />
              ))}
            </div>
            <div className="space-y-1.5 pt-1">
              {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                <div key={i} className="flex items-center gap-2.5 p-2 rounded-lg bg-[var(--surface-secondary)]/50">
                  <div className="h-4 w-4 rounded bg-[var(--surface-tertiary)]" />
                  <div className="h-3.5 w-36 rounded bg-[var(--surface-secondary)]" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Code Viewer Area */}
        <div className="flex-1 min-w-0">
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-primary)] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-default)] bg-[var(--surface-secondary)]/60">
              <div className="h-4 w-44 rounded bg-[var(--surface-secondary)]" />
              <div className="h-7 w-20 rounded bg-[var(--surface-tertiary)]" />
            </div>
            <div className="p-4">
              <div className="h-96 rounded-lg bg-neutral-950/80 border border-neutral-800" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

