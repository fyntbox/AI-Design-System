export default function McpLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div className="space-y-2">
          <div className="h-7 w-64 rounded bg-[var(--surface-secondary)] dark:bg-[var(--bg-hover)]" />
          <div className="h-3.5 w-96 max-w-full rounded bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
        </div>
        <div className="h-7 w-44 rounded-full bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] dark:bg-[var(--surface-secondary)] p-3 space-y-2"
          >
            <div className="h-3 w-24 rounded bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
            <div className="h-6 w-12 rounded bg-[var(--surface-secondary)] dark:bg-[var(--bg-hover)]" />
          </div>
        ))}
      </div>

      {/* Tabs bar */}
      <div className="flex gap-4 pb-1">
        {['IDE Agent Setup', 'Tools Playground (14)', 'Resource URIs (8)', 'Security & SSRF'].map((tab) => (
          <div key={tab} className="h-8 w-32 rounded bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
        ))}
      </div>

      {/* Studio Card */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] dark:bg-[var(--surface-secondary)] p-6 space-y-4">
        <div className="h-5 w-48 rounded bg-[var(--surface-secondary)] dark:bg-[var(--bg-hover)]" />
        <div className="h-32 rounded bg-[var(--surface-tertiary)]/40 dark:bg-[var(--bg-tertiary)]/40" />
      </div>
    </div>
  )
}
