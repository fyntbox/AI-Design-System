import { describe, it, beforeEach } from 'node:test'
import assert from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'
import {
  resolveTheme,
  getSystemTheme,
  getStoredThemePreference,
  setStoredThemePreference,
  THEME_STORAGE_KEY,
  type ThemePreference,
} from '../../packages/ui/src/theme'

describe('Light & Dark Theme System (Phase 1 & Phase 2)', () => {
  // Mock localStorage in Node.js test environment
  const mockStorage: Record<string, string> = {}

  beforeEach(() => {
    for (const key of Object.keys(mockStorage)) {
      delete mockStorage[key]
    }
    // Polyfill global window & localStorage
    ;(globalThis as any).window = {
      matchMedia: (query: string) => ({
        matches: query.includes('dark'),
        addEventListener: () => {},
        removeEventListener: () => {},
      }),
    }
    ;(globalThis as any).localStorage = {
      getItem: (key: string) => mockStorage[key] || null,
      setItem: (key: string, val: string) => {
        mockStorage[key] = val
      },
      removeItem: (key: string) => {
        delete mockStorage[key]
      },
    }
  })

  describe('Theme Resolver & Preference Engine', () => {
    it('resolves explicit light preference directly to light', () => {
      assert.strictEqual(resolveTheme('light'), 'light')
    })

    it('resolves explicit dark preference directly to dark', () => {
      assert.strictEqual(resolveTheme('dark'), 'dark')
    })

    it('resolves system preference to dark when prefers-color-scheme is dark', () => {
      ;(globalThis as any).window.matchMedia = (query: string) => ({
        matches: query.includes('dark'),
      })
      assert.strictEqual(resolveTheme('system'), 'dark')
    })

    it('resolves system preference to light when prefers-color-scheme is light', () => {
      ;(globalThis as any).window.matchMedia = () => ({
        matches: false,
      })
      assert.strictEqual(resolveTheme('system'), 'light')
    })

    it('safely resolves to light when window is undefined (SSR)', () => {
      const origWindow = (globalThis as any).window
      delete (globalThis as any).window
      try {
        assert.strictEqual(resolveTheme('system'), 'light')
      } finally {
        ;(globalThis as any).window = origWindow
      }
    })
  })

  describe('Theme Storage Persistence', () => {
    it('returns fallback preference when localStorage is empty', () => {
      assert.strictEqual(getStoredThemePreference('system'), 'system')
      assert.strictEqual(getStoredThemePreference('light'), 'light')
    })

    it('stores and retrieves user theme preference correctly', () => {
      setStoredThemePreference('dark')
      assert.strictEqual(getStoredThemePreference(), 'dark')
      assert.strictEqual(mockStorage[THEME_STORAGE_KEY], 'dark')

      setStoredThemePreference('light')
      assert.strictEqual(getStoredThemePreference(), 'light')
      assert.strictEqual(mockStorage[THEME_STORAGE_KEY], 'light')
    })

    it('safely handles invalid or corrupt values in storage by returning fallback', () => {
      mockStorage[THEME_STORAGE_KEY] = 'invalid_theme_payload'
      assert.strictEqual(getStoredThemePreference('system'), 'system')
    })
  })

  describe('Stylesheet Architecture & Token Parity (Phase 1)', () => {
    const darkCssPath = path.resolve(process.cwd(), 'packages/ui/src/styles/themes/dark.css')
    const lightCssPath = path.resolve(process.cwd(), 'packages/ui/src/styles/themes/light.css')
    const semanticCssPath = path.resolve(process.cwd(), 'packages/ui/src/styles/themes/semantic.css')
    const statusCssPath = path.resolve(process.cwd(), 'packages/ui/src/styles/themes/status.css')

    it('preserves immutable reference dark theme tokens (PRD §3)', () => {
      assert.ok(fs.existsSync(darkCssPath), 'dark.css must exist')
      const darkContent = fs.readFileSync(darkCssPath, 'utf-8')

      // Check authoritative dark tokens
      assert.ok(darkContent.includes('--accent: #F9F9F9;'), 'Must preserve accent')
      assert.ok(darkContent.includes('--bg-primary: #09090B;'), 'Must preserve bg-primary')
      assert.ok(darkContent.includes('--bg-secondary: #111113;'), 'Must preserve bg-secondary')
      assert.ok(darkContent.includes('--bg-tertiary: #18181B;'), 'Must preserve bg-tertiary')
      assert.ok(darkContent.includes('--bg-canvas: #101113;'), 'Must preserve bg-canvas')
      assert.ok(darkContent.includes('--bg-hover: #1C1D21;'), 'Must preserve bg-hover')
      assert.ok(darkContent.includes('--text-primary: #FAFAFA;'), 'Must preserve text-primary')
      assert.ok(darkContent.includes('--text-secondary: #D4D4D8;'), 'Must preserve text-secondary')
      assert.ok(darkContent.includes('--text-muted: #A1A1AA;'), 'Must preserve text-muted')
      assert.ok(darkContent.includes('--text-inverse: #121212;'), 'Must preserve text-inverse')
      assert.ok(darkContent.includes('--border-selected: #F9F9F9;'), 'Must preserve border-selected')
      assert.ok(darkContent.includes('color-scheme: dark;'), 'Must set color-scheme to dark')
    })

    it('implements companion monochromatic light theme tokens (PRD §4)', () => {
      assert.ok(fs.existsSync(lightCssPath), 'light.css must exist')
      const lightContent = fs.readFileSync(lightCssPath, 'utf-8')

      // Check companion light tokens
      assert.ok(lightContent.includes('--accent: #18181B;'), 'Must configure dark neutral accent')
      assert.ok(lightContent.includes('--bg-primary: #FFFFFF;'), 'Must configure light bg-primary')
      assert.ok(lightContent.includes('--bg-secondary: #FAFAFA;'), 'Must configure light bg-secondary')
      assert.ok(lightContent.includes('--bg-tertiary: #F4F4F5;'), 'Must configure light bg-tertiary')
      assert.ok(lightContent.includes('--bg-canvas: #F8F9FA;'), 'Must configure light bg-canvas')
      assert.ok(lightContent.includes('--text-primary: #09090B;'), 'Must configure dark text-primary')
      assert.ok(lightContent.includes('--text-secondary: #3F3F46;'), 'Must configure dark text-secondary')
      assert.ok(lightContent.includes('--text-muted: #71717A;'), 'Must configure dark text-muted')
      assert.ok(lightContent.includes('--text-inverse: #FAFAFA;'), 'Must configure light text-inverse')
      assert.ok(lightContent.includes('--border-selected: #18181B;'), 'Must configure border-selected')
      assert.ok(lightContent.includes('color-scheme: light;'), 'Must set color-scheme to light')
    })

    it('enforces 100% token naming parity between light and dark palettes', () => {
      const darkContent = fs.readFileSync(darkCssPath, 'utf-8')
      const lightContent = fs.readFileSync(lightCssPath, 'utf-8')

      const extractVarNames = (css: string) => {
        const matches = css.match(/--[a-z0-9-]+(?=:)/g) || []
        return Array.from(new Set(matches)).sort()
      }

      const darkVars = extractVarNames(darkContent)
      const lightVars = extractVarNames(lightContent)

      assert.strictEqual(
        darkVars.length,
        lightVars.length,
        `Token counts must match. Dark: ${darkVars.length}, Light: ${lightVars.length}`
      )
      assert.deepStrictEqual(darkVars, lightVars, 'Every token in dark must exist identically in light')
    })

    it('defines semantic surface, interactive, component, and radius tokens', () => {
      assert.ok(fs.existsSync(semanticCssPath), 'semantic.css must exist')
      const semanticContent = fs.readFileSync(semanticCssPath, 'utf-8')

      assert.ok(semanticContent.includes('--surface-primary: var(--bg-primary);'))
      assert.ok(semanticContent.includes('--surface-secondary: var(--bg-secondary);'))
      assert.ok(semanticContent.includes('--button-primary-bg: var(--accent);'))
      assert.ok(semanticContent.includes('--button-primary-text: var(--text-inverse);'))
      assert.ok(semanticContent.includes('--input-bg: var(--bg-primary);'))
      assert.ok(semanticContent.includes('--card-bg: var(--bg-secondary);'))
      assert.ok(semanticContent.includes('--radius-sm: 6px;'), 'Must enforce PRD §2.3 minimum 6px controls')
      assert.ok(semanticContent.includes('--radius-md: 8px;'))
    })

    it('defines functional status tokens for success, warning, error, and info', () => {
      assert.ok(fs.existsSync(statusCssPath), 'status.css must exist')
      const statusContent = fs.readFileSync(statusCssPath, 'utf-8')

      assert.ok(statusContent.includes('--status-success:'))
      assert.ok(statusContent.includes('--status-warning:'))
      assert.ok(statusContent.includes('--status-error:'))
      assert.ok(statusContent.includes('--status-info:'))
    })
  })
})

