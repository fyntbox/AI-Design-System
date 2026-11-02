'use client'

import { usePathname } from 'next/navigation'
import { Search, Bell } from 'lucide-react'

function getBreadcrumb(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length === 0) return 'Dashboard'
  const last = segments[segments.length - 1]
  if (!last) return 'Dashboard'
  return last.charAt(0).toUpperCase() + last.slice(1).replace(/-/g, ' ')
}

export function Topbar() {
  const pathname = usePathname()
  const title = getBreadcrumb(pathname)

  return (
    <header className="flex h-14 flex-shrink-0 items-center justify-between border-b border-[var(--border-default)] bg-[var(--surface-primary)] px-6">
      <h1 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h1>

      <div className="flex items-center gap-2">
        {/* Search — placeholder */}
        <button className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] px-3 py-1.5 text-xs text-[var(--text-tertiary)] transition-colors hover:bg-[var(--surface-tertiary)]">
          <Search size={13} />
          <span>Search...</span>
          <kbd className="ml-1 rounded bg-[var(--surface-tertiary)] px-1 py-0.5 text-[10px] font-mono">
            ⌘K
          </kbd>
        </button>

        {/* Notifications — placeholder */}
        <button className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] text-[var(--text-tertiary)] transition-colors hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]">
          <Bell size={14} />
        </button>
      </div>
    </header>
  )
}

