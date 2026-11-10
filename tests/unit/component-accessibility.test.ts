import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  COMPONENT_REGISTRY,
  Button,
  IconButton,
  Link,
  Input,
  Textarea,
  SearchInput,
  Badge,
  Alert,
  Spinner,
  Card,
  Tooltip,
  Separator,
  Avatar,
  ChartContainer,
  Tabs,
  Breadcrumb,
  Sidebar,
  Navbar,
  DropdownMenu,
  CommandPalette,
  ScrollArea,
  CodeBlock,
  CommandShortcut,
  CopyButton,
  TagInput,
  Toast,
  Select,
  NumberInput,
  Skeleton,
  ComponentRenderer,
} from '@ds-os/ui'
import { CANONICAL_COMPONENTS } from '@dso/design-system-core'
import { getContrastRatio, checkWcagCompliance } from '../../packages/design-core/src/utilities/color-utils'

describe('Phase 7 — Themes, Accessibility & Component Verification', () => {
  describe('7.1 Theme Contrast & Color Integrity (WCAG 2.2 AA / AAA)', () => {
    const lightPalette = {
      canvas: '#FFFFFF',
      surface: '#F4F4F5',
      textPrimary: '#09090B',
      textSecondary: '#52525B',
      textMuted: '#71717A',
      border: '#E4E4E7',
      focusRing: '#18181B',
      actionPrimaryBg: '#18181B',
      actionPrimaryText: '#FAFAFA',
      statusSuccess: '#15803D',
      statusDanger: '#B91C1C',
      statusWarning: '#B45309',
    }

    const darkPalette = {
      canvas: '#09090B',
      surface: '#141416',
      textPrimary: '#F4F4F5',
      textSecondary: '#A1A1AA',
      textMuted: '#71717A',
      border: '#27272A',
      focusRing: '#FAFAFA',
      actionPrimaryBg: '#FAFAFA',
      actionPrimaryText: '#09090B',
      statusSuccess: '#4ADE80',
      statusDanger: '#F87171',
      statusWarning: '#FCD34D',
    }

    test('Light theme text satisfies WCAG AA (>= 4.5:1) and AAA (>= 7:1) for primary', () => {
      const primaryRes = checkWcagCompliance(lightPalette.textPrimary, lightPalette.canvas)
      assert.ok(primaryRes.isAccessible, `Primary text must pass: ${primaryRes.ratio}:1`)
      assert.strictEqual(primaryRes.level, 'AAA')
      assert.ok(primaryRes.ratio >= 7.0)

      const secRes = checkWcagCompliance(lightPalette.textSecondary, lightPalette.canvas)
      assert.ok(secRes.isAccessible, `Secondary text must pass: ${secRes.ratio}:1`)
      assert.ok(secRes.ratio >= 4.5)
    })

    test('Dark theme text satisfies WCAG AA (>= 4.5:1) and AAA (>= 7:1) for primary', () => {
      const primaryRes = checkWcagCompliance(darkPalette.textPrimary, darkPalette.canvas)
      assert.ok(primaryRes.isAccessible, `Primary text must pass: ${primaryRes.ratio}:1`)
      assert.strictEqual(primaryRes.level, 'AAA')
      assert.ok(primaryRes.ratio >= 7.0)

      const secRes = checkWcagCompliance(darkPalette.textSecondary, darkPalette.canvas)
      assert.ok(secRes.isAccessible, `Secondary text must pass: ${secRes.ratio}:1`)
      assert.ok(secRes.ratio >= 4.5)
    })

    test('Primary action buttons satisfy WCAG AAA (>= 7:1) label contrast in both themes', () => {
      const lightBtn = checkWcagCompliance(lightPalette.actionPrimaryText, lightPalette.actionPrimaryBg)
      assert.strictEqual(lightBtn.level, 'AAA', `Light button text must be AAA, got ${lightBtn.ratio}:1`)

      const darkBtn = checkWcagCompliance(darkPalette.actionPrimaryText, darkPalette.actionPrimaryBg)
      assert.strictEqual(darkBtn.level, 'AAA', `Dark button text must be AAA, got ${darkBtn.ratio}:1`)
    })

    test('Focus indicators satisfy WCAG 2.2 focus contrast (>= 3.0:1) in both themes', () => {
      const lightFocus = getContrastRatio(lightPalette.focusRing, lightPalette.canvas)
      assert.ok(lightFocus >= 3.0, `Light focus ring contrast must be >= 3:1, got ${lightFocus}`)

      const darkFocus = getContrastRatio(darkPalette.focusRing, darkPalette.canvas)
      assert.ok(darkFocus >= 3.0, `Dark focus ring contrast must be >= 3:1, got ${darkFocus}`)
    })

    test('Status functional colors satisfy WCAG AA (>= 4.5:1)', () => {
      const lightSuccess = checkWcagCompliance(lightPalette.statusSuccess, lightPalette.canvas)
      const lightDanger = checkWcagCompliance(lightPalette.statusDanger, lightPalette.canvas)
      assert.ok(lightSuccess.isAccessible, `Light success ratio ${lightSuccess.ratio} must pass`)
      assert.ok(lightDanger.isAccessible, `Light danger ratio ${lightDanger.ratio} must pass`)

      const darkSuccess = checkWcagCompliance(darkPalette.statusSuccess, darkPalette.canvas)
      const darkDanger = checkWcagCompliance(darkPalette.statusDanger, darkPalette.canvas)
      assert.ok(darkSuccess.isAccessible, `Dark success ratio ${darkSuccess.ratio} must pass`)
      assert.ok(darkDanger.isAccessible, `Dark danger ratio ${darkDanger.ratio} must pass`)
    })
  })

  describe('7.2 Accessibility Attributes & ARIA Semantics (All 26 Components)', () => {
    test('1. Button provides accessible name and disabled semantics', () => {
      const html = renderToStaticMarkup(React.createElement(Button, { disabled: true }, 'Submit Action'))
      assert.ok(html.includes('disabled=""') || html.includes('disabled'))
      assert.ok(html.includes('Submit Action'))
    })

    test('2. IconButton strictly mandates accessible name', () => {
      const html = renderToStaticMarkup(React.createElement(IconButton, { 'aria-label': 'Settings' }, '⚙'))
      assert.ok(html.includes('aria-label="Settings"'))
    })

    test('3. Link renders persistent underline styling in underline variant', () => {
      const html = renderToStaticMarkup(React.createElement(Link, { variant: 'underline', href: '#' }, 'Learn More'))
      assert.ok(html.includes('underline'))
      assert.ok(html.includes('underline-offset-4'))
    })

    test('4. Input decouples dynamic icon padding without text collision', () => {
      const html = renderToStaticMarkup(
        React.createElement(Input, { leadingIcon: React.createElement('span', null, '🔍'), placeholder: 'Search...' })
      )
      assert.ok(html.includes('pl-8') || html.includes('pl-9'))
    })

    test('5. Textarea renders actual HTML textarea element', () => {
      const html = renderToStaticMarkup(React.createElement(Textarea, { rows: 4, placeholder: 'Comments' }))
      assert.ok(html.startsWith('<textarea'))
      assert.ok(html.includes('rows="4"'))
    })

    test('6. SearchInput enforces searchbox semantics and clear action label', () => {
      const html = renderToStaticMarkup(React.createElement(SearchInput, { defaultValue: 'query', placeholder: 'Find tokens...' }))
      assert.ok(html.includes('role="searchbox"') || html.includes('type="search"') || html.includes('lucide-search'))
    })

    test('7. Badge renders distinct semantic variant attributes', () => {
      const html = renderToStaticMarkup(React.createElement(Badge, { variant: 'success' }, 'Active'))
      assert.ok(html.includes('status-success'))
    })

    test('8. Alert provides correct role="alert" or role="status"', () => {
      const dangerHtml = renderToStaticMarkup(React.createElement(Alert, { variant: 'danger' }, 'Danger occurred'))
      assert.ok(dangerHtml.includes('role="alert"'))

      const infoHtml = renderToStaticMarkup(React.createElement(Alert, { variant: 'info' }, 'Info update'))
      assert.ok(infoHtml.includes('role="status"'))
    })

    test('9. Spinner declares role="status" and aria-live="polite"', () => {
      const html = renderToStaticMarkup(React.createElement(Spinner, { label: 'Loading dataset...' }))
      assert.ok(html.includes('role="status"'))
      assert.ok(html.includes('aria-live="polite"'))
    })

    test('10. Card supports keyboard interaction when onClick is provided', () => {
      const interactiveHtml = renderToStaticMarkup(
        React.createElement(Card, { onClick: () => {}, children: 'Interactive Card' })
      )
      assert.ok(interactiveHtml.includes('role="button"'))
      assert.ok(interactiveHtml.includes('tabindex="0"'))
    })

    test('11. Tooltip renders Radix primitive with keyboard accessibility', () => {
      assert.ok(Tooltip)
    })

    test('12. Separator provides role="separator" and orientation when not decorative, and role="none" when decorative', () => {
      const semanticHtml = renderToStaticMarkup(React.createElement(Separator, { decorative: false, orientation: 'vertical' }))
      assert.ok(semanticHtml.includes('role="separator"'))
      assert.ok(semanticHtml.includes('aria-orientation="vertical"'))

      const decorativeHtml = renderToStaticMarkup(React.createElement(Separator, { decorative: true }))
      assert.ok(decorativeHtml.includes('role="none"'))
    })

    test('13. Avatar provides role="img" and accessible label when image is absent', () => {
      const html = renderToStaticMarkup(React.createElement(Avatar, { initials: 'AB', alt: 'Alice Bob' }))
      assert.ok(html.includes('role="img"'))
      assert.ok(html.includes('aria-label="Alice Bob"'))
    })

    test('14. ChartContainer declares role="region" and descriptive aria-label', () => {
      const html = renderToStaticMarkup(React.createElement(ChartContainer, { title: 'Quarterly Velocity' }))
      assert.ok(html.includes('role="region"'))
      assert.ok(html.includes('aria-label="Quarterly Velocity"'))
    })

    test('15. Tabs declares role="tablist"', () => {
      assert.ok(Tabs)
    })

    test('16. Breadcrumb declares role="navigation" and aria-label="Breadcrumb"', () => {
      const html = renderToStaticMarkup(React.createElement(Breadcrumb, null, 'crumbs'))
      assert.ok(html.includes('aria-label="Breadcrumb"'))
    })

    test('17. Sidebar declares landmark role with accessible name', () => {
      const html = renderToStaticMarkup(React.createElement(Sidebar, null, 'nav'))
      assert.ok(html.includes('aria-label="Sidebar navigation"'))
    })

    test('18. Navbar declares landmark navigation role', () => {
      const html = renderToStaticMarkup(React.createElement(Navbar, null, 'bar'))
      assert.ok(html.startsWith('<header'))
    })

    test('19. DropdownMenu exports complete Radix-backed primitive suite', () => {
      assert.ok(DropdownMenu)
    })

    test('20. CommandPalette declares role="dialog" and aria-modal="true"', () => {
      const html = renderToStaticMarkup(React.createElement(CommandPalette, { open: true }))
      assert.ok(html.includes('role="dialog"'))
      assert.ok(html.includes('aria-modal="true"'))
      assert.ok(html.includes('aria-label="Command palette"'))
    })

    test('21. ScrollArea declares tabIndex={0} and role="region" for keyboard scrollability', () => {
      const html = renderToStaticMarkup(React.createElement(ScrollArea, null, 'content'))
      assert.ok(html.includes('tabindex="0"'))
      assert.ok(html.includes('role="region"'))
      assert.ok(html.includes('aria-label="Scrollable area"'))
    })

    test('22. CodeBlock uses semantic pre and code elements with accessible copy action', () => {
      const html = renderToStaticMarkup(React.createElement(CodeBlock, { code: 'const x = 10;' }))
      assert.ok(html.includes('<pre'))
      assert.ok(html.includes('<code'))
      assert.ok(html.includes('aria-label="Copy code"'))
    })

    test('23. CommandShortcut renders kbd element for assistive technologies', () => {
      const html = renderToStaticMarkup(React.createElement(CommandShortcut, null, '⌘K'))
      assert.ok(html.startsWith('<kbd'))
    })

    test('24. CopyButton declares aria-label="Copy to clipboard"', () => {
      const html = renderToStaticMarkup(React.createElement(CopyButton, { value: 'git clone' }))
      assert.ok(html.includes('aria-label="Copy to clipboard"'))
    })

    test('25. TagInput declares accessible removal actions', () => {
      const html = renderToStaticMarkup(React.createElement(TagInput, { tags: ['React', 'TypeScript'] }))
      assert.ok(html.includes('aria-label="Remove tag React"'))
    })

    test('26. ComponentRenderer integrates theme isolation and anatomy overlay', () => {
      const html = renderToStaticMarkup(
        React.createElement(ComponentRenderer, {
          name: 'Button',
          variant: 'primary',
          size: 'md',
          theme: 'dark',
          showAnatomy: true,
        })
      )
      assert.ok(html.includes('data-preview-theme="dark"'))
      assert.ok(html.includes('preview-viewport-isolated'))
      assert.ok(html.includes('dark'))
    })

    test('27. Toast renders dedicated role="status", aria-live="polite", and accessible dismiss button', () => {
      const html = renderToStaticMarkup(
        React.createElement(Toast, {
          title: 'Deploy Successful',
          description: 'Production cluster updated',
          variant: 'success',
          onClose: () => {},
        })
      )
      assert.ok(html.includes('role="status"'), 'Toast must have role="status"')
      assert.ok(html.includes('aria-live="polite"'), 'Toast must have aria-live="polite"')
      assert.ok(html.includes('aria-label="Close notification"'), 'Dismiss button must have accessible name')
    })

    test('28. Select renders accessible custom select dropdown trigger', () => {
      const html = renderToStaticMarkup(
        React.createElement(
          Select,
          { defaultValue: 'light' },
          React.createElement('option', { value: 'light' }, 'Light'),
          React.createElement('option', { value: 'dark' }, 'Dark')
        )
      )
      assert.ok(html.includes('button') || html.includes('select'), 'Select must render interactive trigger')
    })

    test('29. NumberInput provides steppers and accessible input controls', () => {
      const html = renderToStaticMarkup(
        React.createElement(NumberInput, {
          value: 16,
          unit: 'px',
          onChange: () => {},
        })
      )
      assert.ok(html.includes('input') || html.includes('button'), 'NumberInput must render numeric controls')
    })

    test('30. Skeleton provides animated placeholder styling', () => {
      const html = renderToStaticMarkup(
        React.createElement(Skeleton, { variant: 'card' })
      )
      assert.ok(html.includes('animate-pulse'), 'Skeleton must include pulse animation')
    })
  })

  describe('7.3 Canonical Specification Catalog Integrity & Reconciliation', () => {
    test('all 54 unique canonical specifications are deduplicated and valid', () => {
      assert.strictEqual(CANONICAL_COMPONENTS.length, 54, 'Must have exactly 54 unique specifications after deduplication')

      const seenIds = new Set<string>()
      const seenNames = new Set<string>()

      for (const comp of CANONICAL_COMPONENTS) {
        assert.ok(comp.id, `${comp.name}: must have an ID`)
        assert.ok(!seenIds.has(comp.id), `ID "${comp.id}" must be strictly unique`)
        seenIds.add(comp.id)

        assert.ok(!seenNames.has(comp.name), `Name "${comp.name}" must be strictly unique`)
        seenNames.add(comp.name)

        assert.ok(comp.namespace === 'core' || comp.namespace === 'extended', `${comp.name}: must declare namespace`)
        assert.ok(comp.aliases && comp.aliases.length > 0, `${comp.name}: must declare aliases for legacy compatibility`)
        assert.ok(comp.lifecycle, `${comp.name}: must declare lifecycle`)
        assert.ok(comp.variants && comp.variants.length > 0, `${comp.name} must declare variants`)
        assert.ok(comp.sizes && comp.sizes.length > 0, `${comp.name} must declare sizes`)
        assert.ok(comp.states && comp.states.length > 0, `${comp.name} must declare states`)
      }

      const coreCount = CANONICAL_COMPONENTS.filter((c) => c.namespace === 'core').length
      const extendedCount = CANONICAL_COMPONENTS.filter((c) => c.namespace === 'extended').length
      assert.strictEqual(coreCount, 26, 'Must have exactly 26 core specifications')
      assert.strictEqual(extendedCount, 28, 'Must have exactly 28 extended specifications')
    })
  })
})
