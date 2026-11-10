import { describe, it } from 'node:test'
import assert from 'node:assert'
import fs from 'node:fs'
import path from 'node:path'
import { getContrastRatio, checkWcagCompliance } from '../../packages/design-core/src/utilities/color-utils'

describe('Theme System Migration — Phase 7: Quality Gate, Contrast & Accessibility Auditing', () => {
  const rootDir = process.cwd()

  describe('1. Mathematical Contrast Audits (WCAG 2.2 AA & AAA Standards)', () => {
    // Reference token values from light.css and dark.css
    const darkTokens = {
      bgPrimary: '#09090B',
      bgSecondary: '#111113',
      bgTertiary: '#18181B',
      textPrimary: '#FAFAFA',
      textSecondary: '#D4D4D8',
      textMuted: '#A1A1AA',
      textInverse: '#121212',
      accent: '#F9F9F9',
    }

    const lightTokens = {
      bgPrimary: '#FFFFFF',
      bgSecondary: '#FAFAFA',
      bgTertiary: '#F4F4F5',
      textPrimary: '#09090B',
      textSecondary: '#3F3F46',
      textMuted: '#71717A',
      textInverse: '#FAFAFA',
      accent: '#18181B',
    }

    it('validates Dark Theme primary text meets WCAG AAA standards (>= 7.0:1)', () => {
      const res = checkWcagCompliance(darkTokens.textPrimary, darkTokens.bgPrimary)
      assert.ok(res.isAccessible, `Contrast ratio ${res.ratio} must be accessible`)
      assert.strictEqual(res.level, 'AAA', `Expected AAA, got ${res.level} (${res.ratio}:1)`)
      assert.ok(res.ratio >= 15.0, `Expected extreme contrast >= 15:1 for dark primary text, got ${res.ratio}`)
    })

    it('validates Dark Theme secondary text meets WCAG AAA standards (>= 7.0:1)', () => {
      const onPrimary = checkWcagCompliance(darkTokens.textSecondary, darkTokens.bgPrimary)
      assert.strictEqual(onPrimary.level, 'AAA', `Expected AAA on primary bg, got ${onPrimary.ratio}:1`)

      const onSecondary = checkWcagCompliance(darkTokens.textSecondary, darkTokens.bgSecondary)
      assert.strictEqual(onSecondary.level, 'AAA', `Expected AAA on secondary surface, got ${onSecondary.ratio}:1`)
    })

    it('validates Dark Theme action button label against accent meets WCAG AAA (>= 7.0:1)', () => {
      const res = checkWcagCompliance(darkTokens.textInverse, darkTokens.accent)
      assert.strictEqual(res.level, 'AAA', `Button text contrast must be AAA, got ${res.ratio}:1`)
    })

    it('validates Light Theme primary text meets WCAG AAA standards (>= 7.0:1)', () => {
      const res = checkWcagCompliance(lightTokens.textPrimary, lightTokens.bgPrimary)
      assert.ok(res.isAccessible, `Contrast ratio ${res.ratio} must be accessible`)
      assert.strictEqual(res.level, 'AAA', `Expected AAA, got ${res.level} (${res.ratio}:1)`)
      assert.ok(res.ratio >= 18.0, `Expected extreme contrast >= 18:1 for light primary text, got ${res.ratio}`)
    })

    it('validates Light Theme secondary text meets WCAG AAA standards (>= 7.0:1)', () => {
      const onPrimary = checkWcagCompliance(lightTokens.textSecondary, lightTokens.bgPrimary)
      assert.strictEqual(onPrimary.level, 'AAA', `Expected AAA on primary bg, got ${onPrimary.ratio}:1`)

      const onSecondary = checkWcagCompliance(lightTokens.textSecondary, lightTokens.bgSecondary)
      assert.strictEqual(onSecondary.level, 'AAA', `Expected AAA on secondary surface, got ${onSecondary.ratio}:1`)
    })

    it('validates Light Theme action button label against accent meets WCAG AAA (>= 7.0:1)', () => {
      const res = checkWcagCompliance(lightTokens.textInverse, lightTokens.accent)
      assert.strictEqual(res.level, 'AAA', `Button text contrast must be AAA, got ${res.ratio}:1`)
    })

    it('validates status functional colors satisfy minimum WCAG AA (>= 4.5:1)', () => {
      // Light mode status text on soft backgrounds
      const lightSuccess = checkWcagCompliance('#15803D', '#F0FDF4')
      const lightWarning = checkWcagCompliance('#B45309', '#FFFBEB')
      const lightError = checkWcagCompliance('#B91C1C', '#FEF2F2')
      const lightInfo = checkWcagCompliance('#1D4ED8', '#EFF6FF')

      assert.ok(lightSuccess.isAccessible, `Light success ratio ${lightSuccess.ratio} must be accessible`)
      assert.ok(lightWarning.isAccessible, `Light warning ratio ${lightWarning.ratio} must be accessible`)
      assert.ok(lightError.isAccessible, `Light error ratio ${lightError.ratio} must be accessible`)
      assert.ok(lightInfo.isAccessible, `Light info ratio ${lightInfo.ratio} must be accessible`)

      // Dark mode status indicators against dark canvas (#09090B)
      const darkSuccess = checkWcagCompliance('#4ADE80', '#09090B')
      const darkWarning = checkWcagCompliance('#FCD34D', '#09090B')
      const darkError = checkWcagCompliance('#F87171', '#09090B')

      assert.ok(darkSuccess.isAccessible, `Dark success ratio ${darkSuccess.ratio} must be accessible`)
      assert.ok(darkWarning.isAccessible, `Dark warning ratio ${darkWarning.ratio} must be accessible`)
      assert.ok(darkError.isAccessible, `Dark error ratio ${darkError.ratio} must be accessible`)
    })

    it('validates focus indicator contrast ratio satisfies WCAG 2.2 requirements (>= 3.0:1)', () => {
      const darkFocusRatio = getContrastRatio('#F9F9F9', '#09090B')
      assert.ok(darkFocusRatio >= 3.0, `Dark focus ring contrast must be >= 3:1, got ${darkFocusRatio}`)

      const lightFocusRatio = getContrastRatio('#18181B', '#FFFFFF')
      assert.ok(lightFocusRatio >= 3.0, `Light focus ring contrast must be >= 3:1, got ${lightFocusRatio}`)
    })
  })

  describe('2. Accessibility Attributes & Touch Navigation', () => {
    it('verifies ThemeSwitcher implements accessible ARIA radiogroup semantics', () => {
      const switcherFile = fs.readFileSync(
        path.join(rootDir, 'apps/web/src/components/theme/theme-switcher.tsx'),
        'utf-8'
      )

      assert.ok(switcherFile.includes('role="radiogroup"'), 'ThemeSwitcher must declare role="radiogroup"')
      assert.ok(switcherFile.includes('aria-label="Theme selection"'), 'ThemeSwitcher must have an accessible name')
      assert.ok(switcherFile.includes('role="radio"'), 'Theme options must have role="radio"')
      assert.ok(switcherFile.includes('aria-checked='), 'Theme options must have aria-checked')
    })

    it('verifies Topbar icon buttons have explicit aria-label attributes', () => {
      const topbarFile = fs.readFileSync(
        path.join(rootDir, 'apps/web/src/components/navigation/topbar.tsx'),
        'utf-8'
      )

      assert.ok(
        topbarFile.includes('aria-label="User Profile and Account Menu"') ||
        topbarFile.includes('aria-label="MCP Server Status"'),
        'Topbar interactive button must have accessible aria-label'
      )
      assert.ok(topbarFile.includes('aria-label="Notifications"'), 'Notifications button must have aria-label')
    })

    it('verifies focus-visible outlines and interactive border indicators in stylesheet utilities', () => {
      const focusCss = fs.readFileSync(
        path.join(rootDir, 'packages/ui/src/styles/utilities/focus.css'),
        'utf-8'
      )
      const globalsCss = fs.readFileSync(
        path.join(rootDir, 'apps/web/src/app/globals.css'),
        'utf-8'
      )

      assert.ok(focusCss.includes(':focus-visible'), 'focus.css must define :focus-visible rules')
      assert.ok(
        globalsCss.includes('button:focus-visible') && globalsCss.includes('border-color: var(--action-primary)'),
        'globals.css must apply high-contrast border-color to button:focus-visible'
      )
    })
  })

  describe('3. Motion & Transition Accessibility (prefers-reduced-motion)', () => {
    it('verifies index.css implements reduced motion overrides per PRD §16.4', () => {
      const indexCss = fs.readFileSync(
        path.join(rootDir, 'packages/ui/src/styles/index.css'),
        'utf-8'
      )

      assert.ok(
        indexCss.includes('@media (prefers-reduced-motion: reduce)'),
        'Must declare prefers-reduced-motion media query'
      )
      assert.ok(
        indexCss.includes('transition-duration: 0.01ms !important'),
        'Must clamp transitions to 0.01ms under reduced motion'
      )
      assert.ok(
        indexCss.includes('animation-duration: 0.01ms !important'),
        'Must clamp animations to 0.01ms under reduced motion'
      )
    })

    it('verifies restrained theme transitions for standard motion (PRD §11.3)', () => {
      const indexCss = fs.readFileSync(
        path.join(rootDir, 'packages/ui/src/styles/index.css'),
        'utf-8'
      )

      assert.ok(
        indexCss.includes('160ms ease'),
        'Standard theme switching transitions must be restrained to 160ms ease'
      )
    })
  })

  describe('4. Anti-Flash & SSR Hydration Safety', () => {
    it('verifies layout.tsx declares suppressHydrationWarning on <html>', () => {
      const layoutFile = fs.readFileSync(
        path.join(rootDir, 'apps/web/src/app/layout.tsx'),
        'utf-8'
      )

      assert.ok(
        layoutFile.includes('suppressHydrationWarning'),
        'Root <html> element must include suppressHydrationWarning to prevent SSR mismatch'
      )
      assert.ok(
        layoutFile.includes('<ThemeScript />') || layoutFile.includes('<ThemeScript/>'),
        'Root layout must embed <ThemeScript /> in head for zero-flash initialization'
      )
    })

    it('verifies ThemeScript runs before body render to eliminate theme flashes', () => {
      const scriptFile = fs.readFileSync(
        path.join(rootDir, 'apps/web/src/components/theme/theme-script.tsx'),
        'utf-8'
      )

      assert.ok(
        scriptFile.includes('dangerouslySetInnerHTML'),
        'ThemeScript must execute synchronous inline script'
      )
      assert.ok(
        scriptFile.includes('dso-theme-preference'),
        'ThemeScript must read stored preference key'
      )
      assert.ok(
        scriptFile.includes('prefers-color-scheme: dark'),
        'ThemeScript must evaluate system media query'
      )
    })
  })
})
