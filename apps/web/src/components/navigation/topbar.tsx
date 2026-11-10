'use client'

import { useState, useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, Bell, Sliders, History, LogOut, User } from 'lucide-react'
import { ThemeSwitcher } from '@/components/theme/theme-switcher'

function getBreadcrumbs(pathname: string, projectNames: Record<string, string>) {
  const parts = pathname.split('/').filter(Boolean)
  if (parts.length === 0) return [{ label: 'Dashboard', href: '/dashboard' }]

  const crumbs: { label: string; href: string }[] = []
  let acc = ''

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]
    if (!part) continue

    acc += `/${part}`

    let label = ''
    if (part === 'new') {
      label = 'New System'
    } else if (i === 1 && parts[0] === 'projects') {
      label =
        projectNames[part] ||
        (part.startsWith('proj')
          ? 'Design System'
          : part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' '))
    } else {
      label = part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, ' ')
    }

    crumbs.push({ label, href: acc })
  }
  return crumbs
}

export function Topbar() {
  const pathname = usePathname()
  const [projectNames, setProjectNames] = useState<Record<string, string>>({})
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const profileMenuRef = useRef<HTMLDivElement>(null)

  // Extract projectId if currently within /projects/[projectId]
  const projectMatch = pathname.match(/^\/projects\/([^/]+)/)
  const currentProjectId = projectMatch?.[1] && projectMatch[1] !== 'new' ? projectMatch[1] : null

  useEffect(() => {
    try {
      const cached: Record<string, string> = {}
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.startsWith('ds_name_')) {
          const pId = key.replace('ds_name_', '')
          const val = localStorage.getItem(key)
          if (val) cached[pId] = val
        }
      }
      if (Object.keys(cached).length > 0) {
        setProjectNames((prev) => ({ ...cached, ...prev }))
      }
    } catch {}
  }, [])

  useEffect(() => {
    if (!currentProjectId) return
    if (projectNames[currentProjectId]) return

    let isMounted = true

    try {
      const cached = localStorage.getItem(`ds_name_${currentProjectId}`)
      if (cached) {
        setProjectNames((prev) => ({ ...prev, [currentProjectId]: cached }))
        return
      }
    } catch {}

    fetch(`/api/v1/projects/${currentProjectId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!isMounted) return
        const name = data?.project?.name
        if (name) {
          setProjectNames((prev) => ({ ...prev, [currentProjectId]: name }))
          try {
            localStorage.setItem(`ds_name_${currentProjectId}`, name)
          } catch {}
        }
      })
      .catch(() => {})

    return () => {
      isMounted = false
    }
  }, [currentProjectId, projectNames])

  // Handle outside click to close profile dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsProfileOpen(false)
      }
    }

    if (isProfileOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isProfileOpen])

  // Close profile on route change
  useEffect(() => {
    setIsProfileOpen(false)
  }, [pathname])

  const breadcrumbs = getBreadcrumbs(pathname, projectNames)

  const settingsHref = currentProjectId ? `/projects/${currentProjectId}/settings` : '/settings'
  const versionsHref = currentProjectId ? `/projects/${currentProjectId}/versions` : '/projects'

  return (
    <div className="flex flex-col flex-shrink-0 shrink-0 min-w-0 border-b border-[var(--border-default)] bg-[var(--surface-primary)] select-none relative z-30">
      <header className="flex h-14 min-w-0 items-center justify-between px-6">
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
          {/* Notifications */}
          <button
            type="button"
            title="Notifications"
            aria-label="Notifications"
            className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] focus:outline-none focus-visible:border-[var(--action-primary)] cursor-pointer"
          >
            <Bell size={14} />
          </button>

          {/* User Profile Trigger & Modal */}
          <div className="relative" ref={profileMenuRef}>
            <button
              type="button"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              aria-expanded={isProfileOpen}
              aria-haspopup="true"
              aria-label="User Profile and Account Menu"
              title="User Account & Settings"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--action-primary)] text-[var(--action-primary-foreground)] text-xs font-bold shadow-xs hover:opacity-90 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--action-primary)] focus-visible:ring-offset-2 cursor-pointer"
            >
              AM
            </button>

            {/* Profile Dropdown Modal */}
            {isProfileOpen && (
              <div
                role="dialog"
                aria-label="User Menu"
                className="absolute right-0 top-10 mt-1 w-64 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-2 shadow-lg z-50 text-left"
              >
                {/* User Info Header */}
                <div className="flex items-center gap-2.5 px-2.5 py-2">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--action-primary)] text-xs font-bold text-[var(--action-primary-foreground)] shadow-xs">
                    AM
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                      Alex Morgan
                    </span>
                    <span className="truncate text-[11px] text-[var(--text-tertiary)]">
                      alex.morgan@designsystem.io
                    </span>
                  </div>
                </div>

                <div className="my-1.5 border-t border-[var(--border-default)]" />

                {/* Settings Link */}
                <Link
                  href={settingsHref as any}
                  className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  onClick={() => setIsProfileOpen(false)}
                >
                  <Sliders size={14} className="text-[var(--text-tertiary)]" />
                  <span>Settings</span>
                </Link>

                {/* Versions Link */}
                <Link
                  href={versionsHref as any}
                  className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  onClick={() => setIsProfileOpen(false)}
                >
                  <History size={14} className="text-[var(--text-tertiary)]" />
                  <span>Versions</span>
                </Link>

                <div className="my-1.5 border-t border-[var(--border-default)]" />

                {/* Theme Switcher Row */}
                <div className="flex items-center justify-between px-2.5 py-1.5">
                  <span className="text-xs font-medium text-[var(--text-secondary)]">Theme</span>
                  <ThemeSwitcher />
                </div>

                <div className="my-1.5 border-t border-[var(--border-default)]" />

                {/* Log Out */}
                <Link
                  href="/login"
                  className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  onClick={() => setIsProfileOpen(false)}
                >
                  <LogOut size={14} />
                  <span>Log out</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>
    </div>
  )
}
