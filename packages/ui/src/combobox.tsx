'use client'

import * as React from 'react'
import { ChevronDown, Check, Search, X } from 'lucide-react'
import { cn } from './utils'

export interface ComboboxOption {
  label: string
  value: string
}

export interface ComboboxProps {
  options: ComboboxOption[]
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}

export function Combobox({
  options,
  value,
  onChange,
  placeholder = 'Select an option...',
  disabled = false,
  className,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const inputRef = React.useRef<HTMLInputElement | null>(null)

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filteredOptions = React.useMemo(() => {
    if (!query.trim()) return options
    const q = query.toLowerCase()
    return options.filter((o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q))
  }, [options, query])

  const selectedOption = options.find((o) => o.value === value)

  const handleSelect = (val: string) => {
    onChange(val)
    setOpen(false)
    setQuery('')
  }

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      <div
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        tabIndex={disabled ? -1 : 0}
        onClick={() => {
          if (!disabled) {
            setOpen(!open)
            setTimeout(() => inputRef.current?.focus(), 50)
          }
        }}
        className={cn(
          'flex h-10 w-full items-center justify-between rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-3 text-xs transition-colors cursor-pointer select-none',
          'focus-visible:outline-none focus-visible:border-[var(--action-primary)] focus-visible:ring-1 focus-visible:ring-[var(--action-primary)]',
          disabled && 'opacity-50 pointer-events-none'
        )}
      >
        <span className={selectedOption ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-tertiary)]'}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className="h-4 w-4 text-[var(--text-tertiary)]" />
      </div>

      {open && (
        <div className="absolute top-full left-0 z-50 mt-1 max-h-64 w-full overflow-hidden rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-1 shadow-lg animate-in fade-in-0 zoom-in-95">
          <div className="flex items-center border-b border-[var(--border-default)] px-2 pb-1.5 pt-0.5">
            <Search className="mr-2 h-3.5 w-3.5 text-[var(--text-tertiary)]" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter options..."
              className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <div className="mt-1 max-h-48 overflow-auto">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-center text-xs text-[var(--text-tertiary)]">
                No results found.
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value
                return (
                  <div
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    className={cn(
                      'flex items-center justify-between px-2.5 py-1.5 rounded-[var(--radius-sm,4px)] text-xs transition-colors cursor-pointer select-none',
                      isSelected
                        ? 'bg-[var(--action-primary)]/10 text-[var(--action-primary)] font-semibold'
                        : 'text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]'
                    )}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-[var(--action-primary)]" />}
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}

