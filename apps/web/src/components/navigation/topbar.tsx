'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Search, Sparkles, ChevronRight, Bell, Terminal } from 'lucide-react'

function getBreadcrumbs(pathname: string) {
  const parts = pathname.split('/').filter(Boolean)
  if (parts.length === 0) return [{ label: 'Dashboard', href: '/dashboard' }]

  const crumbs: { label: string; href: string }[] = []
  let acc = ''

  for (const part of parts) {
    acc += `/${part}`
    const label =
      part === 'new'
        ? 'New System'
        : part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' ')
    crumbs.push({ label, href: acc })
  }
  return crumbs
}

export function Topbar() {
  const pathname = usePathname()
  const breadcrumbs = getBreadcrumbs(pathname)

  return (
    <header className="flex h-16 flex-shrink-0 shrink-0 min-w-0 items-center justify-between bg-[var(--surface-primary)] px-6 select-none">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-[var(--text-tertiary)]">
        <Link
          href="/dashboard"
          className="hover:text-[var(--text-primary)] transition-colors font-medium"
        >
          Workspace
        </Link>
        {breadcrumbs.map((crumb, idx) => {
          const isLast = idx === breadcrumbs.length - 1
          return (
            <div key={crumb.href} className="flex items-center gap-1.5">
              <ChevronRight size={12} className="text-[var(--text-tertiary)]" />
              {isLast ? (
                <span className="font-semibold text-[var(--text-primary)]">
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href as any}
                  className="hover:text-[var(--text-primary)] transition-colors"
                >
                  {crumb.label}
                </Link>
              )}
            </div>
          )
        })}
      </nav>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* AI Engine Status Badge */}
        <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-[var(--border-default)] bg-[var(--surface-secondary)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <Sparkles size={12} className="text-amber-500" />
          <span>OpenRouter AI v1.0</span>
        </div>

        {/* Global Search Button */}
        <button
          type="button"
          className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] px-3 py-1.5 text-xs text-[var(--text-tertiary)] transition-all hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:border-[var(--action-primary)] focus-visible:ring-1 focus-visible:ring-[var(--action-primary)] cursor-pointer"
        >
          <Search size={13} />
          <span>Search tokens, components...</span>
          <kbd className="ml-1 rounded border border-[var(--border-default)] bg-[var(--surface-primary)] px-1 py-0.5 text-[10px] font-mono text-[var(--text-secondary)]">
            ⌘K
          </kbd>
        </button>

        {/* MCP Terminal Quick Action */}
        <button
          type="button"
          title="MCP Server Status"
          className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:border-[var(--action-primary)] focus-visible:ring-1 focus-visible:ring-[var(--action-primary)] cursor-pointer"
        >
          <Terminal size={14} />
        </button>

        {/* Notifications */}
        <button
          type="button"
          title="Notifications"
          className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:border-[var(--action-primary)] focus-visible:ring-1 focus-visible:ring-[var(--action-primary)] cursor-pointer"
        >
          <Bell size={14} />
        </button>
      </div>
    </header>
  )
}
