import type { ThemePreference, ResolvedTheme } from './theme-types'

/**
 * Resolves a user's theme preference to a concrete runtime mode ('light' | 'dark').
 * In 'system' mode, checks the operating system's prefers-color-scheme.
 */
export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  if (preference === 'light' || preference === 'dark') {
    return preference
  }

  // System mode
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }

  return 'light'
}

/**
 * Checks if the system prefers dark mode.
 */
export function getSystemTheme(): ResolvedTheme {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return 'light'
}

