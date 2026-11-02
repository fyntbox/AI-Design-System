'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  FolderKanban,
  PlusCircle,
  Palette,
  SunMoon,
  Component,
  MousePointerClick,
  Code2,
  BookOpenText,
  Figma,
  Cpu,
  History,
  Sliders,
  ChevronRight,
  Layers,
} from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  badge?: string
}

interface NavSection {
  title: string
  items: NavItem[]
}

const STATIC_NAV: NavSection[] = [
  {
    title: 'Workspace',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { label: 'All Projects', href: '/projects', icon: FolderKanban },
    ],
  },
]

function ProjectNav({ projectId }: { projectId: string }) {
  const base = `/projects/${projectId}`
  const items: NavItem[] = [
    { label: 'Overview', href: base, icon: LayoutDashboard },
    { label: 'Foundations', href: `${base}/foundations`, icon: Palette },
    { label: 'Themes', href: `${base}/themes`, icon: SunMoon },
    { label: 'Components', href: `${base}/components`, icon: Component },
    { label: 'Motion Studio', href: `${base}/motion`, icon: MousePointerClick },
    { label: 'Code Studio', href: `${base}/code`, icon: Code2 },
    { label: 'Style Guide', href: `${base}/guide`, icon: BookOpenText },
  ]

  const integrations: NavItem[] = [
    { label: 'Figma Sync', href: `${base}/integrations/figma`, icon: Figma },
    { label: 'MCP Server', href: `${base}/integrations/mcp`, icon: Cpu },
  ]

  const manage: NavItem[] = [
    { label: 'Version History', href: `${base}/versions`, icon: History },
    { label: 'Project Settings', href: `${base}/settings`, icon: Sliders },
  ]

  return (
    <>
      <NavSection title="Design System" items={items} />
      <NavSection title="Integrations" items={integrations} />
      <NavSection title="Manage" items={manage} />
    </>
  )
}

function NavSection({ title, items }: { title: string; items: NavItem[] }) {
  const pathname = usePathname()
  return (
    <div className="mb-6">
      <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
        {title}
      </p>
      <ul className="space-y-1">
        {items.map(({ label, href, icon: Icon, badge }) => {
          const active = pathname === href
          return (
            <li key={href}>
              <Link
                href={href as any}
                className={`group flex items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-xs font-medium transition-all ${
                  active
                    ? 'bg-[#121212] text-white shadow-xs [&_*]:text-white'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    size={16}
                    className={
                      active
                        ? 'text-white'
                        : 'text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] transition-colors'
                    }
                  />
                  <span>{label}</span>
                </div>
                {badge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-[var(--surface-tertiary)] text-[var(--text-tertiary)]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  const projectMatch = pathname.match(/^\/projects\/([^/]+)/)
  const projectId = projectMatch?.[1]
  const isNewProject = projectId === 'new'

  return (
    <aside className="flex h-full w-64 min-w-[256px] max-w-[256px] flex-shrink-0 shrink-0 flex-col border-r border-[var(--border-default)] bg-[var(--surface-primary)] select-none">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-[var(--border-default)] px-4">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[#121212] text-white shadow-xs">
            <Layers size={16} />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              Design System OS
            </span>
            <span className="text-[10px] text-[var(--text-tertiary)]">
              AI-Native Platform
            </span>
          </div>
        </Link>
      </div>

      {/* Quick Create Action */}
      <div className="px-3 pt-4 pb-2">
        <Link
          href="/projects/new"
          className={`flex items-center justify-center gap-2 rounded-[var(--radius-md)] px-3 py-2 text-xs font-semibold transition-all ${
            pathname === '/projects/new'
              ? 'bg-[#121212] text-white [&_*]:text-white'
              : 'border border-[var(--border-default)] bg-[var(--surface-secondary)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-tertiary)]'
          }`}
        >
          <PlusCircle size={14} />
          <span>New Design System</span>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-3">
        {STATIC_NAV.map((section) => (
          <NavSection key={section.title} title={section.title} items={section.items} />
        ))}
        {projectId && !isNewProject && <ProjectNav projectId={projectId} />}
      </nav>

      {/* User Footer with ample bottom padding to clear dev badges */}
      <div className="border-t border-[var(--border-default)] p-3 pb-12">
        <div className="flex items-center gap-3 rounded-[var(--radius-md)] p-2 hover:bg-[var(--surface-secondary)] transition-colors cursor-pointer">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#121212] text-xs font-bold text-white shadow-xs">
            D
          </div>
          <div className="flex flex-1 flex-col min-w-0">
            <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
              Dev Workspace
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-[var(--text-tertiary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
              Admin • OpenRouter Ready
            </span>
          </div>
        </div>
      </div>
    </aside>
  )
}
