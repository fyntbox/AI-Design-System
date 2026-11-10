export default function DashboardLoading() {
  return (
    <div className="w-full space-y-8 p-6 md:p-8 animate-pulse">
      {/* Top Header Skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
            <div className="h-3.5 w-32 rounded bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
          </div>
          <div className="h-8 w-64 rounded-md bg-[var(--surface-secondary)] dark:bg-[var(--bg-hover)]" />
          <div className="h-4 w-96 max-w-full rounded bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-9 w-28 rounded-md bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
          <div className="h-9 w-36 rounded-md bg-[var(--surface-secondary)] dark:bg-[var(--bg-hover)]" />
        </div>
      </div>

      {/* Stats Cards Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] dark:bg-[var(--surface-secondary)] p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 rounded bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
              <div className="h-5 w-5 rounded bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
            </div>
            <div className="h-7 w-20 rounded bg-[var(--surface-secondary)] dark:bg-[var(--bg-hover)]" />
            <div className="h-3 w-36 rounded bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
          </div>
        ))}
      </div>

      {/* Main Content Area Skeleton */}
      <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--card-bg,var(--surface-secondary))] dark:bg-[var(--surface-secondary)] p-6 space-y-6">
        <div className="flex items-center justify-between pb-2">
          <div className="h-5 w-44 rounded bg-[var(--surface-secondary)] dark:bg-[var(--bg-hover)]" />
          <div className="h-8 w-32 rounded bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
        </div>

        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between py-2"
            >
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-md bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
                <div className="space-y-1.5">
                  <div className="h-4 w-48 rounded bg-[var(--surface-secondary)] dark:bg-[var(--bg-hover)]" />
                  <div className="h-3 w-72 max-w-full rounded bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-6 w-16 rounded-full bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
                <div className="h-8 w-20 rounded-md bg-[var(--surface-tertiary)] dark:bg-[var(--bg-tertiary)]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
