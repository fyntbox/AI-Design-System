'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Folders,
  PlusCircle,
  Palette,
  SunMoon,
  Component,
  Code2,
  BookOpenText,
  Figma,
  Cpu,
  Layers,
  Sparkles,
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
      { label: 'All Projects', href: '/projects', icon: Folders },
      { label: 'SaaS Studio', href: '/studio', icon: Sparkles, badge: 'v2.0' },
    ],
  },
]

function ProjectNav({ projectId }: { projectId: string }) {
  const base = `/projects/${projectId}`
  const items: NavItem[] = [
    { label: 'Overview', href: base, icon: LayoutDashboard },
    { label: 'Foundations', href: `${base}/foundations`, icon: Palette },
    { label: 'Components', href: `${base}/components`, icon: Component },
    { label: 'Code Studio', href: `${base}/code`, icon: Code2 },
    { label: 'Documentation', href: `${base}/documentation`, icon: BookOpenText },
  ]

  const integrations: NavItem[] = [
    { label: 'Figma Sync', href: `${base}/integrations/figma`, icon: Figma },
    { label: 'MCP Server', href: `${base}/integrations/mcp`, icon: Cpu },
  ]

  return (
    <>
      <NavSection title="Design System" items={items} />
      <NavSection title="Integrations" items={integrations} />
    </>
  )
}

function NavSection({ title, items }: { title: string; items: NavItem[] }) {
  const pathname = usePathname()
  return (
    <div className="mb-6">
      <p className="mb-2 px-3 text-[11px] font-semibold  tracking-wider text-[var(--text-tertiary)]">
        {title}
      </p>
      <ul className="space-y-1">
        {items.map(({ label, href, icon: Icon, badge }) => {
          const active = pathname === href
          return (
            <li key={href}>
              <Link
                href={href as any}
                className={`group flex items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-xs font-medium transition-all ${active
                    ? 'bg-[var(--action-primary)] text-[var(--text-inverse)] shadow-xs [&_*]:text-[var(--text-inverse)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]'
                  }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    size={16}
                    className={
                      active
                        ? 'text-[var(--text-inverse)]'
                        : 'text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)] transition-colors'
                    }
                  />
                  <span>{label}</span>
                </div>
                {badge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${active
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
      <div className="flex h-16 items-center justify-between px-4">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--action-primary)] text-[var(--text-inverse)] shadow-xs">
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
          style={{ color: '#ffffff' }}
          className={`sidebar-new-project-btn flex items-center justify-center gap-2 rounded-[var(--radius-md)] px-3 py-2 text-xs font-semibold !text-white shadow-xs transition-colors duration-150 ${
            pathname === '/projects/new'
              ? 'bg-[#821515] ring-2 ring-[#9c1b1b]/40 !text-white'
              : 'bg-[#9c1b1b] hover:bg-[#851717] active:bg-[#721313] !text-white'
          }`}
        >
          <PlusCircle size={14} className="!text-white shrink-0" stroke="#ffffff" style={{ color: '#ffffff', stroke: '#ffffff' }} />
          <span className="!text-white font-semibold" style={{ color: '#ffffff' }}>New Design System</span>
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-3">
        {STATIC_NAV.map((section) => (
          <NavSection key={section.title} title={section.title} items={section.items} />
        ))}
        {projectId && !isNewProject && <ProjectNav projectId={projectId} />}
      </nav>
    </aside>
  )
}
