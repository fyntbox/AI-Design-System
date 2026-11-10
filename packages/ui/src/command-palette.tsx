'use client'

import * as React from 'react'
import { Search, Command, ArrowRight } from 'lucide-react'
import { cn } from './utils'

export interface CommandItem {
  id: string
  label: string
  shortcut?: string
  category?: string
  onSelect?: () => void
}

export interface CommandPaletteProps extends React.HTMLAttributes<HTMLDivElement> {
  open?: boolean
  onClose?: () => void
  items?: CommandItem[]
  placeholder?: string
}

export function CommandPalette({
  className,
  open = true,
  onClose,
  items = [
    { id: '1', label: 'Go to Design System Tokens', shortcut: '⌘T', category: 'Navigation' },
    { id: '2', label: 'Export Code Suite', shortcut: '⌘E', category: 'Actions' },
    { id: '3', label: 'Run WCAG AA Contrast Audit', shortcut: '⌘A', category: 'Validation' },
  ],
  placeholder = 'Type a command or search...',
  ...props
}: CommandPaletteProps) {
  const [search, setSearch] = React.useState('')

  const filtered = items.filter((item) =>
    item.label.toLowerCase().includes(search.toLowerCase())
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      onClose?.()
    }
  }

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className={cn(
        'w-full max-w-lg overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-xl text-left select-none',
        className
      )}
      {...props}
    >
      <div className="flex items-center  px-3">
        <Search className="size-4 shrink-0 text-[var(--text-tertiary)]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-expanded={filtered.length > 0}
          aria-autocomplete="list"
          aria-label={placeholder}
          placeholder={placeholder}
          className="h-11 w-full bg-transparent px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] focus:outline-none"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close command palette"
          className="flex items-center gap-0.5 rounded border border-[var(--border-default)] bg-[var(--surface-secondary)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          ESC
        </button>
      </div>

      <div role="listbox" aria-label="Commands" className="max-h-60 overflow-y-auto p-2 space-y-1">
        {filtered.length === 0 ? (
          <div className="py-6 text-center text-xs text-[var(--text-tertiary)]">
            No commands matching &quot;{search}&quot;
          </div>
        ) : (
          filtered.map((item) => (
            <button
              key={item.id}
              role="option"
              aria-selected={false}
              type="button"
              onClick={item.onSelect}
              className="flex w-full items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors cursor-pointer text-left"
            >
              <span className="font-medium">{item.label}</span>
              {item.shortcut && (
                <span className="font-mono text-[10px] text-[var(--text-tertiary)]">
                  {item.shortcut}
                </span>
              )}
            </button>
          ))
        )}
      </div>
    </div>
  )
}
