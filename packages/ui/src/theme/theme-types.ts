/**
 * Design System OS — Authoritative Theme Types
 */

export type ThemePreference = 'light' | 'dark' | 'system'

export type ResolvedTheme = 'light' | 'dark'

export interface ThemeContextValue {
  preference: ThemePreference
  resolvedTheme: ResolvedTheme
  setTheme: (theme: ThemePreference) => void
}

export interface ThemeOption {
  value: ThemePreference
  label: string
  icon: 'sun' | 'moon' | 'monitor'
}

export const THEME_STORAGE_KEY = 'dso-theme-preference'

