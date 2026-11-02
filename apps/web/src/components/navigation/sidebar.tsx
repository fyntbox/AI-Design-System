'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Folder,
  Plus,
  Palette,
  Type,
  Grid3X3,
  Component,
  MousePointer2,
  Code2,
  FileText,
  Plug,
  Settings,
  GitBranch,
  ChevronDown,
} from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
}

interface NavSection {
  title: string
  items: NavItem[]
}

const STATIC_NAV: NavSection[] = [
  {
    title: 'Workspace',
    items: [{ label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'Projects',
    items: [
      { label: 'All Projects', href: '/projects', icon: Folder },
      { label: 'New Project', href: '/projects/new', icon: Plus },
    ],
  },
]

// Project-level nav — shown when a project is active
function ProjectNav({ projectId }: { projectId: string }) {
  const base = `/projects/${projectId}`
  const items: NavItem[] = [
    { label: 'Overview', href: base, icon: LayoutDashboard },
    { label: 'Foundations', href: `${base}/foundations`, icon: Palette },
    { label: 'Themes', href: `${base}/themes`, icon: Type },
    { label: 'Components', href: `${base}/components`, icon: Component },
    { label: 'Motion Studio', href: `${base}/motion`, icon: MousePointer2 },
    { label: 'Style Guide', href: `${base}/guide`, icon: FileText },
    { label: 'Code Studio', href: `${base}/code`, icon: Code2 },
  ]
  const integrations: NavItem[] = [
    { label: 'Figma', href: `${base}/integrations/figma`, icon: Grid3X3 },
    { label: 'MCP', href: `${base}/integrations/mcp`, icon: Plug },
  ]
  const manage: NavItem[] = [
    { label: 'Versions', href: `${base}/versions`, icon: GitBranch },
    { label: 'Settings', href: `${base}/settings`, icon: Settings },
  ]

  return (
    <>
      <NavSection title="Current Project" items={items} />
      <NavSection title="Integrations" items={integrations} />
      <NavSection title="Manage" items={manage} />
    </>
  )
}

function NavSection({ title, items }: { title: string; items: NavItem[] }) {
  const pathname = usePathname()
  return (
    <div className="mb-5">
      <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
        {title}
      </p>
      <ul className="space-y-0.5">
        {items.map(({ label, href, icon: Icon }) => {
          const active = pathname === href
          return (
            <li key={href}>
              <Link
                href={href as any}
                className={`flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-sm transition-colors ${
                  active
                    ? 'bg-[var(--surface-tertiary)] font-medium text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon size={15} />
                {label}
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
  // Extract projectId from /projects/[id]/... routes
  const projectMatch = pathname.match(/^\/projects\/([^/]+)/)
  const projectId = projectMatch?.[1]
  const isNewProject = projectId === 'new'

  return (
    <aside className="flex h-full w-56 flex-shrink-0 flex-col border-r border-[var(--border-default)] bg-[var(--surface-primary)]">
      {/* Wordmark */}
      <div className="flex h-14 items-center border-b border-[var(--border-default)] px-4">
        <span className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
          Design System OS
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-4">
        {STATIC_NAV.map((section) => (
          <NavSection key={section.title} title={section.title} items={section.items} />
        ))}
        {projectId && !isNewProject && <ProjectNav projectId={projectId} />}
      </nav>

      {/* Footer */}
      <div className="border-t border-[var(--border-default)] px-3 py-3">
        <button className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface-tertiary)] text-[10px] font-semibold text-[var(--text-primary)]">
            D
          </div>
          <span className="flex-1 truncate text-left text-xs">Dev User</span>
          <ChevronDown size={12} />
        </button>
      </div>
    </aside>
  )
}

