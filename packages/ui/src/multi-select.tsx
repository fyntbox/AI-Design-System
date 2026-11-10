'use client'

import * as React from 'react'
import { ChevronDown, X, Check } from 'lucide-react'
import { cn } from './utils'

export interface MultiSelectOption {
  label: string
  value: string
}

export interface MultiSelectProps {
  options: MultiSelectOption[]
  selected: string[]
  onChange: (selected: string[]) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}

export function MultiSelect({
  options,
  selected,
  onChange,
  placeholder = 'Select items...',
  disabled = false,
  className,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const toggleOption = (val: string) => {
    if (selected.includes(val)) {
      onChange(selected.filter((s) => s !== val))
    } else {
      onChange([...selected, val])
    }
  }

  const removeOption = (val: string, e: React.MouseEvent) => {
    e.stopPropagation()
    onChange(selected.filter((s) => s !== val))
  }

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      <div
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault()
            !disabled && setOpen(!open)
          }
        }}
        className={cn(
          'flex min-h-[40px] w-full flex-wrap items-center justify-between gap-1.5 rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-3 py-1.5 text-xs transition-colors cursor-pointer select-none',
          'focus-visible:outline-none focus-visible:border-[var(--action-primary)] focus-visible:ring-1 focus-visible:ring-[var(--action-primary)]',
          disabled && 'opacity-50 pointer-events-none'
        )}
      >
        <div className="flex flex-wrap items-center gap-1 min-w-0">
          {selected.length === 0 ? (
            <span className="text-[var(--text-tertiary)]">{placeholder}</span>
          ) : (
            selected.map((val) => {
              const opt = options.find((o) => o.value === val)
              return (
                <span
                  key={val}
                  className="inline-flex items-center gap-1 rounded-[var(--radius-sm,4px)] bg-[var(--surface-secondary)] px-2 py-0.5 text-xs font-medium text-[var(--text-primary)] border border-[var(--border-default)]"
                >
                  <span>{opt?.label || val}</span>
                  <button
                    type="button"
                    onClick={(e) => removeOption(val, e)}
                    className="hover:opacity-75 focus:outline-none"
                    aria-label={`Remove ${opt?.label || val}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )
            })
          )}
        </div>

        <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
      </div>

      {open && (
        <div className="absolute top-full left-0 z-50 mt-1 max-h-60 w-full overflow-auto rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-1 shadow-lg animate-in fade-in-0 zoom-in-95">
          {options.map((opt) => {
            const isSelected = selected.includes(opt.value)
            return (
              <div
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => toggleOption(opt.value)}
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
          })}
        </div>
      )}
    </div>
  )
}

