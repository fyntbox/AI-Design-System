'use client'

import * as React from 'react'
import type { ThemePreference, ResolvedTheme, ThemeContextValue } from './theme-types'
import { resolveTheme } from './theme-resolver'
import { getStoredThemePreference, setStoredThemePreference } from './theme-storage'

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

export interface ThemeProviderProps {
  children: React.ReactNode
  initialTheme?: ThemePreference
}

export function ThemeProvider({
  children,
  initialTheme = 'system',
}: ThemeProviderProps) {
  const [preference, setPreference] = React.useState<ThemePreference>(initialTheme)
  const [resolvedTheme, setResolvedTheme] = React.useState<ResolvedTheme>('light')
  const [mounted, setMounted] = React.useState(false)

  const applyTheme = React.useCallback((pref: ThemePreference) => {
    const resolved = resolveTheme(pref)
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = resolved
      document.documentElement.style.colorScheme = resolved
      if (resolved === 'dark') {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
    setResolvedTheme(resolved)
  }, [])

  const setTheme = React.useCallback(
    (nextPref: ThemePreference) => {
      setPreference(nextPref)
      setStoredThemePreference(nextPref)
      applyTheme(nextPref)
    },
    [applyTheme]
  )

  // Initialize and register OS listeners
  React.useEffect(() => {
    const saved = getStoredThemePreference(initialTheme)
    setPreference(saved)
    applyTheme(saved)
    setMounted(true)

    // Listen for OS system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleSystemChange = () => {
      const currentPref = getStoredThemePreference(initialTheme)
      if (currentPref === 'system') {
        applyTheme('system')
      }
    }

    // Listen for multi-tab updates
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'dso-theme-preference' && e.newValue) {
        const newPref = e.newValue as ThemePreference
        if (newPref === 'light' || newPref === 'dark' || newPref === 'system') {
          setPreference(newPref)
          applyTheme(newPref)
        }
      }
    }

    mediaQuery.addEventListener('change', handleSystemChange)
    window.addEventListener('storage', handleStorageChange)

    return () => {
      mediaQuery.removeEventListener('change', handleSystemChange)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [applyTheme, initialTheme])

  const contextValue = React.useMemo<ThemeContextValue>(
    () => ({
      preference,
      resolvedTheme: mounted ? resolvedTheme : 'light',
      setTheme,
    }),
    [preference, resolvedTheme, setTheme, mounted]
  )

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  )
}

/**
 * Hook to access current theme state and updater function.
 */
export function useTheme(): ThemeContextValue {
  const context = React.useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a <ThemeProvider>')
  }
  return context
}

