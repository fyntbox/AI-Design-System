'use client'

import * as React from 'react'
import { Sun, Moon, Monitor } from 'lucide-react'
import { useTheme, type ThemePreference } from '@ds-os/ui'

export interface ThemeSwitcherProps {
  className?: string
  variant?: 'pill' | 'dropdown' | 'icon-toggle'
}

export function ThemeSwitcher({ className = '', variant = 'pill' }: ThemeSwitcherProps) {
  const { preference, resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const options: Array<{ value: ThemePreference; label: string; icon: typeof Sun }> = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ]

  if (!mounted) {
    // Render skeleton/placeholder before mount to prevent layout shifts
    return (
      <div className={`inline-flex items-center rounded-full border border-[var(--border-default)] p-0.5 bg-[var(--surface-primary)] h-7 w-[92px] ${className}`} />
    )
  }

  if (variant === 'icon-toggle') {
    // Quick toggle between light & dark
    const nextMode: ThemePreference = resolvedTheme === 'dark' ? 'light' : 'dark'
    return (
      <button
        type="button"
        onClick={() => setTheme(nextMode)}
        className={`p-1.5 rounded-[var(--radius-md)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors cursor-pointer ${className}`}
        aria-label={`Switch to ${nextMode} theme`}
        title={`Current: ${preference} (${resolvedTheme}). Click to switch to ${nextMode}.`}
      >
        {resolvedTheme === 'dark' ? <Moon size={15} /> : <Sun size={15} />}
      </button>
    )
  }

  return (
    <div
      role="radiogroup"
      aria-label="Theme selection"
      className={`inline-flex items-center rounded-full border border-[var(--border-default)] p-0.5 bg-[var(--surface-primary)] shadow-2xs ${className}`}
    >
      {options.map((opt) => {
        const Icon = opt.icon
        const isSelected = preference === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => setTheme(opt.value)}
            className={`flex items-center justify-center p-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
              isSelected
                ? 'bg-[var(--action-primary)] text-[var(--text-inverse)] shadow-xs'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]'
            }`}
            title={`Use ${opt.label} theme`}
            aria-label={`${opt.label} theme`}
          >
            <Icon size={13} className="shrink-0" />
            <span className="sr-only">{opt.label}</span>
          </button>
        )
      })}
    </div>
  )
}

