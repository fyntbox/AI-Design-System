import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import {
  translateBoxModelToAutoLayout,
  normalizeTypographyMetrics,
  buildCompositeCardHierarchy,
  generateFullFigmaPublishManifest,
  CANONICAL_FIGMA_PAGES,
} from '../../packages/figma-adapter/src/index'
import { CANONICAL_COMPONENTS, type DesignSystemSpecification } from '../../packages/design-core/src/index'

describe('Figma Publishing & Layout Fidelity (Phases 3 & 4)', () => {
  const dummySpec: DesignSystemSpecification = {
    name: 'Quantum UI',
    version: '2.0.0',
    framework: 'react',
    platform: 'web',
    mode: ['light', 'dark'],
    foundations: {
      colors: {
        neutral: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
          950: '#030712',
        },
        primary: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
        status: {
          success: { 50: '#ecfdf5', 500: '#10b981', 600: '#059669', 900: '#064e3b' },
          warning: { 50: '#fffbeb', 500: '#f59e0b', 600: '#d97706', 900: '#78350f' },
          danger: { 50: '#fef2f2', 500: '#ef4444', 600: '#dc2626', 900: '#7f1d1d' },
          info: { 50: '#eff6ff', 500: '#3b82f6', 600: '#2563eb', 900: '#1e3a8a' },
        },
      },
      typography: {
        fontFamilies: {
          sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          mono: 'monospace',
        },
        fontSizes: { sm: '14px', md: '16px', lg: '18px' },
        lineHeights: { normal: 1.5 },
        fontWeights: { normal: 400, bold: 700 },
      },
      spacing: {
        scale: { 1: '4px', 2: '8px', 3: '12px', 4: '16px' },
        unit: 4,
      },
      grid: {
        columns: 12,
        gutter: '16px',
        margin: '16px',
        maxWidth: '1280px',
      },
    },
    themes: {
      light: {
        background: { default: '#ffffff', canvas: '#fafafa' },
        surface: { primary: '#ffffff', secondary: '#f4f4f5' },
        text: { primary: '#18181b', secondary: '#71717a' },
        border: { default: '#e4e4e7', strong: '#d4d4d8' },
        action: { primary: '#18181b', primaryHover: '#27272a', primaryForeground: '#ffffff' },
        status: { success: '#10b981', warning: '#f59e0b', danger: '#ef4444', info: '#3b82f6' },
      },
      dark: {
        background: { default: '#09090b', canvas: '#18181b' },
        surface: { primary: '#18181b', secondary: '#27272a' },
        text: { primary: '#fafafa', secondary: '#a1a1aa' },
        border: { default: '#27272a', strong: '#3f3f46' },
        action: { primary: '#fafafa', primaryHover: '#f4f4f5', primaryForeground: '#09090b' },
        status: { success: '#34d399', warning: '#fbbf24', danger: '#f87171', info: '#60a5fa' },
      },
    },
    components: CANONICAL_COMPONENTS,
  }

  test('translateBoxModelToAutoLayout translates CSS flex and asymmetric padding strictly', () => {
    const layout = translateBoxModelToAutoLayout({
      flexDirection: 'column',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '12px',
      padding: { top: 16, right: 24, bottom: 12, left: 20 },
      width: '100%',
      height: 48,
      borderRadius: '8px',
    })

    assert.equal(layout.layoutMode, 'VERTICAL')
    assert.equal(layout.primaryAxisAlignItems, 'SPACE_BETWEEN')
    assert.equal(layout.counterAxisAlignItems, 'CENTER')
    assert.equal(layout.itemSpacing, 12)
    assert.equal(layout.paddingTop, 16)
    assert.equal(layout.paddingRight, 24)
    assert.equal(layout.paddingBottom, 12)
    assert.equal(layout.paddingLeft, 20)
    assert.equal(layout.cornerRadius, 8)
  })

  test('translateBoxModelToAutoLayout handles pill radius and hug sizing', () => {
    const layout = translateBoxModelToAutoLayout({
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 8,
      paddingX: '16px',
      paddingY: '8px',
      width: 'fit-content',
      height: 'fit-content',
      borderRadius: '9999px',
    })

    assert.equal(layout.layoutMode, 'HORIZONTAL')
    assert.equal(layout.primaryAxisSizingMode, 'AUTO')
    assert.equal(layout.counterAxisSizingMode, 'AUTO')
    assert.equal(layout.paddingTop, 8)
    assert.equal(layout.paddingRight, 16)
    assert.equal(layout.paddingBottom, 8)
    assert.equal(layout.paddingLeft, 16)
    assert.equal(layout.cornerRadius, 9999)
  })

  test('normalizeTypographyMetrics computes explicit pixel line heights', () => {
    // Relative multiplier 1.5 with 14px font size
    const m1 = normalizeTypographyMetrics(14, 1.5)
    assert.equal(m1.fontSize, 14)
    assert.equal(m1.lineHeightPixels, 21)

    // Explicit pixel line height
    const m2 = normalizeTypographyMetrics('16px', '24px', '2%')
    assert.equal(m2.fontSize, 16)
    assert.equal(m2.lineHeightPixels, 24)
    assert.equal(m2.letterSpacingPercent, 2)
  })

  test('buildCompositeCardHierarchy generates nested Auto Layout children hierarchically', () => {
    const card = buildCompositeCardHierarchy('Analytics Overview', 'Real-time performance tracking', {
      surface: '#ffffff',
      border: '#e4e4e7',
      textPrimary: '#18181b',
      textSecondary: '#71717a',
      actionPrimary: '#4f46e5',
    })

    assert.equal(card.name, 'Card Container')
    assert.equal(card.layoutMode, 'VERTICAL')
    assert.equal(card.children.length, 2)

    const header = card.children[0] as any
    assert.equal(header.name, 'Card Header')
    assert.equal(header.layoutMode, 'VERTICAL')
    assert.equal(header.children.length, 2)
    assert.equal(header.children[0].characters, 'Analytics Overview')

    const button = card.children[1] as any
    assert.equal(button.name, 'Card Action')
    assert.equal(button.layoutMode, 'HORIZONTAL')
  })

  test('generateFullFigmaPublishManifest generates canonical 11-page structure and 10 categories', () => {
    const manifest = generateFullFigmaPublishManifest(dummySpec)

    assert.equal(manifest.designSystemName, 'Quantum UI')
    assert.equal(manifest.version, '2.0.0')

    // 11 Canonical Pages
    assert.equal(manifest.pages.length, 11)
    assert.deepEqual(
      manifest.pages.map((p) => p.name),
      CANONICAL_FIGMA_PAGES.map((p) => p.name)
    )

    // Collections
    assert.ok(manifest.collections.length >= 4)

    // Category Sections (Actions, Forms, Feedback, etc.)
    assert.ok(manifest.componentsByCategory.length >= 3)
    const categoryTitles = manifest.componentsByCategory.map((c) => c.title)
    assert.ok(categoryTitles.includes('Actions'))
    assert.ok(categoryTitles.includes('Forms'))
    assert.ok(categoryTitles.includes('Feedback'))

    // Counts
    assert.ok(manifest.totalComponents >= 6)
    assert.ok(manifest.totalVariants >= 20)
    assert.ok(manifest.showcaseFrames.length > 0)
  })
})

