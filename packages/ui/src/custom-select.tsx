'use client'

import * as React from 'react'
import { ChevronDown, Check } from 'lucide-react'
import { cn } from './utils'

export interface SelectOption {
  value: string
  label: string
  description?: string
  icon?: React.ReactNode
}

export interface CustomSelectProps {
  value: string
  onChange: (value: string) => void
  options: (SelectOption | string)[]
  placeholder?: string
  className?: string
  disabled?: boolean
  size?: 'sm' | 'md'
  id?: string
  name?: string
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = 'Select an option...',
  className,
  disabled = false,
  size = 'md',
  id,
  name,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)

  // Normalize options to SelectOption[]
  const normalizedOptions: SelectOption[] = React.useMemo(() => {
    return options.map((opt) => {
      if (typeof opt === 'string') {
        return { value: opt, label: opt.charAt(0).toUpperCase() + opt.slice(1) }
      }
      return opt
    })
  }, [options])

  const selectedOption = normalizedOptions.find((opt) => opt.value === value)

  // Close on click outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Close on Escape key
  React.useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  const handleSelect = (val: string) => {
    onChange(val)
    setIsOpen(false)
  }

  const heightClass = size === 'sm' ? 'h-7 text-xs px-2.5' : 'h-8 text-xs px-3'

  return (
    <div ref={containerRef} className={cn('relative w-full select-none', className)}>
      {/* Hidden input for form compatibility */}
      {name && <input type="hidden" name={name} value={value} id={id} />}

      {/* Trigger Button */}
      <button
        type="button"
        id={id}
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={cn(
          'flex w-full items-center justify-between rounded-[2px] border border-[var(--border-default)] bg-[var(--surface-primary)] text-left text-[var(--text-primary)] transition-all cursor-pointer',
          'focus-visible:outline-none focus-visible:border-[var(--action-primary)] focus-visible:ring-1 focus-visible:ring-[var(--action-primary)]',
          'hover:border-[var(--border-strong)]',
          disabled && 'opacity-50 cursor-not-allowed',
          heightClass
        )}
      >
        <span className="truncate font-medium">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          size={13}
          className={cn(
            'shrink-0 text-[var(--text-tertiary)] transition-transform duration-150',
            isOpen && 'rotate-180 text-[var(--text-primary)]'
          )}
        />
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <div
          role="listbox"
          className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-[2px] border border-[var(--border-default)] bg-[var(--surface-primary)] p-1 shadow-md text-xs focus:outline-none"
        >
          {normalizedOptions.map((opt) => {
            const isSelected = opt.value === value
            return (
              <div
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(opt.value)}
                className={cn(
                  'flex items-center justify-between rounded-[2px] px-2.5 py-1.5 cursor-pointer transition-colors',
                  isSelected
                    ? 'bg-[var(--surface-secondary)] font-semibold text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                <div className="flex items-center gap-2 truncate">
                  {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                  <span className="truncate">{opt.label}</span>
                </div>
                {isSelected && (
                  <Check size={12} className="shrink-0 text-[var(--action-primary)]" />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

