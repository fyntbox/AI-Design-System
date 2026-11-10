import { THEME_STORAGE_KEY, type ThemePreference } from './theme-types'

/**
 * Reads the stored theme preference from localStorage safely with validation.
 */
export function getStoredThemePreference(fallback: ThemePreference = 'system'): ThemePreference {
  if (typeof window === 'undefined') {
    return fallback
  }

  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved
    }
  } catch (err) {
    console.warn('[Theme Storage] Failed to read preference from localStorage:', err)
  }

  return fallback
}

/**
 * Persists the user's theme preference to localStorage.
 */
export function setStoredThemePreference(preference: ThemePreference): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference)
  } catch (err) {
    console.warn('[Theme Storage] Failed to persist preference to localStorage:', err)
  }
}

