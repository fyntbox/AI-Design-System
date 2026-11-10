import { test } from 'node:test'
import assert from 'node:assert'
import {
  mapTokensToFigmaCollections,
  generateComponentFrames,
  detectFigmaDrift,
  importFigmaVariables,
  hexToFigmaColor,
  figmaColorToHex,
  type FigmaCollectionPayload,
} from '../../packages/figma-adapter/src'
import type { DesignSystemSpecification } from '../../packages/design-core/src'

const mockSpec: DesignSystemSpecification = {
  name: 'Acme DS',
  version: '1.0.0',
  description: 'Acme Design System',
  framework: 'react',
  platform: 'web',
  mode: ['light', 'dark'],
  foundations: {
    colors: {
      brand: {
        primary: {
          '500': '#3b82f6',
          '950': '#0f172a',
        },
      },
      neutral: {
        '50': '#f8fafc',
        '950': '#020617',
      },
      status: {
        success: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444',
      },
    },
    typography: {
      fontFamilies: {
        primary: 'Inter',
        mono: 'JetBrains Mono',
      },
      scale: {
        headingXl: { fontSize: '32px', lineHeight: '40px', fontWeight: 700 },
        headingLg: { fontSize: '24px', lineHeight: '32px', fontWeight: 600 },
        headingMd: { fontSize: '20px', lineHeight: '28px', fontWeight: 600 },
        bodyMd: { fontSize: '16px', lineHeight: '24px', fontWeight: 400 },
        bodySm: { fontSize: '14px', lineHeight: '20px', fontWeight: 400 },
      },
    },
    spacing: {
      base: 4,
      scale: {
        xs: '4px',
        sm: '8px',
        md: '16px',
        lg: '24px',
      },
      radius: {
        sm: '4px',
        md: '8px',
        lg: '16px',
        full: '9999px',
      },
      radiusPersonality: 'rounded',
    },
    grid: {
      breakpoints: { sm: 640, md: 768, lg: 1024, xl: 1280 },
      desktop: { columns: 12, gutter: 24, margin: 32 },
      tablet: { columns: 8, gutter: 16, margin: 24 },
      mobile: { columns: 4, gutter: 12, margin: 16 },
    },
  },
  themes: {
    light: {
      background: { default: '#ffffff', subtle: '#f8fafc' },
      surface: { primary: '#ffffff', secondary: '#f1f5f9' },
      text: { primary: '#0f172a', secondary: '#64748b' },
      border: { default: '#e2e8f0', strong: '#cbd5e1' },
      action: { primary: '#3b82f6', primaryHover: '#2563eb', primaryForeground: '#ffffff' },
      status: { success: '#10b981', warning: '#f59e0b', danger: '#ef4444' },
      focus: { ring: '#3b82f6' },
    },
    dark: {
      background: { default: '#090d16', subtle: '#0f172a' },
      surface: { primary: '#0f172a', secondary: '#1e293b' },
      text: { primary: '#f8fafc', secondary: '#94a3b8' },
      border: { default: '#1e293b', strong: '#334155' },
      action: { primary: '#60a5fa', primaryHover: '#3b82f6', primaryForeground: '#090d16' },
      status: { success: '#34d399', warning: '#fbbf24', danger: '#f87171' },
      focus: { ring: '#60a5fa' },
    },
  },
  components: [],
}

test('figma-adapter: color conversions', () => {
  const figmaColor = hexToFigmaColor('#3b82f6')
  assert.ok(Math.abs(figmaColor.r - 0.231) < 0.01)
  assert.ok(Math.abs(figmaColor.g - 0.51) < 0.01)
  assert.ok(Math.abs(figmaColor.b - 0.965) < 0.01)

  const backToHex = figmaColorToHex(figmaColor)
  assert.strictEqual(backToHex, '#3b82f6')
})

test('figma-adapter: mapTokensToFigmaCollections generates expected collections and modes', () => {
  const collections = mapTokensToFigmaCollections(mockSpec)
  assert.ok(collections.length >= 4)

  const names = collections.map((c) => c.name)
  assert.ok(names.includes('Primitives'))
  assert.ok(names.includes('Semantic Colors'))
  assert.ok(names.includes('Spacing & Radius'))
  assert.ok(names.includes('Typography'))

  const semantic = collections.find((c) => c.name === 'Semantic Colors')
  assert.ok(semantic)
  assert.deepStrictEqual(semantic.modes, ['Light', 'Dark'])

  const bgDefault = semantic.variables.find((v) => v.name === 'background/default')
  assert.ok(bgDefault)
  assert.strictEqual(bgDefault.resolvedType, 'COLOR')
  assert.ok(bgDefault.valuesByMode?.Light)
  assert.ok(bgDefault.valuesByMode?.Dark)

  const spacing = collections.find((c) => c.name === 'Spacing & Radius')
  assert.ok(spacing)
  const spacingMd = spacing.variables.find((v) => v.name === 'spacing/md')
  assert.ok(spacingMd)
  assert.strictEqual(spacingMd.resolvedType, 'FLOAT')
  assert.strictEqual(spacingMd.value, 16)
})

test('figma-adapter: generateComponentFrames generates Auto Layout component sets', () => {
  const componentSets = generateComponentFrames(mockSpec)
  assert.ok(componentSets.length > 0)

  const buttonSet = componentSets.find((c) => c.name.toLowerCase() === 'button')
  assert.ok(buttonSet)
  assert.ok(buttonSet.variants.length >= 6) // variants * sizes

  const primaryMd = buttonSet.variants.find((v) =>
    v.name.includes('Variant=primary') && v.name.includes('Size=md')
  )
  assert.ok(primaryMd)
  assert.strictEqual(primaryMd.layoutMode, 'HORIZONTAL')
  assert.strictEqual(primaryMd.primaryAxisAlignItems, 'CENTER')
  assert.strictEqual(primaryMd.counterAxisAlignItems, 'CENTER')
  assert.strictEqual(primaryMd.children.length, 1)
  assert.strictEqual(primaryMd.children[0]?.type, 'TEXT')
})

test('figma-adapter: detectFigmaDrift correctly identifies sync, modified, deleted, added', () => {
  const baselineCollections = mapTokensToFigmaCollections(mockSpec)

  // 1. Perfect match -> 100% score
  const perfectReport = detectFigmaDrift(mockSpec, baselineCollections)
  assert.strictEqual(perfectReport.driftScore, 100)
  assert.strictEqual(perfectReport.modifiedCount, 0)
  assert.strictEqual(perfectReport.deletedCount, 0)
  assert.strictEqual(perfectReport.addedCount, 0)
  assert.ok(perfectReport.synchronizedCount > 0)

  // 2. Introduce drift
  const driftedCollections: FigmaCollectionPayload[] = JSON.parse(
    JSON.stringify(baselineCollections)
  )

  // Modify background/default
  const semantic = driftedCollections.find((c) => c.name === 'Semantic Colors')
  const bg = semantic?.variables.find((v) => v.name === 'background/default')
  if (bg && bg.valuesByMode) {
    bg.valuesByMode['Light'] = hexToFigmaColor('#ff0000') // Red drift
  }

  // Add custom variable in Figma
  semantic?.variables.push({
    name: 'brand/heroGradient',
    collectionName: 'Semantic Colors',
    resolvedType: 'COLOR',
    value: hexToFigmaColor('#ffaa00'),
    description: 'Ad-hoc designer variable',
  })

  // Remove a variable in Figma (simulate deleted in Figma)
  if (semantic) {
    semantic.variables = semantic.variables.filter((v) => v.name !== 'focus/ring')
  }

  const driftReport = detectFigmaDrift(mockSpec, driftedCollections)
  assert.ok(driftReport.driftScore < 100)
  assert.ok(driftReport.modifiedCount >= 1)
  assert.ok(driftReport.addedCount >= 1)
  assert.ok(driftReport.deletedCount >= 1)
})

test('figma-adapter: importFigmaVariables applies updates to canonical spec', () => {
  const incomingCollections: FigmaCollectionPayload[] = [
    {
      name: 'Semantic Colors',
      modes: ['Light', 'Dark'],
      variables: [
        {
          name: 'background/default',
          collectionName: 'Semantic Colors',
          resolvedType: 'COLOR',
          value: hexToFigmaColor('#eeeeee'),
          valuesByMode: {
            Light: hexToFigmaColor('#f0f0f0'),
            Dark: hexToFigmaColor('#111111'),
          },
        },
      ],
    },
    {
      name: 'Spacing & Radius',
      modes: ['Value'],
      variables: [
        {
          name: 'spacing/md',
          collectionName: 'Spacing & Radius',
          resolvedType: 'FLOAT',
          value: 20,
        },
      ],
    },
  ]

  const { updatedSpec, changes } = importFigmaVariables(incomingCollections, mockSpec)
  assert.strictEqual(updatedSpec.themes.light.background.default, '#f0f0f0')
  assert.strictEqual(updatedSpec.themes.dark.background.default, '#111111')
  assert.strictEqual(updatedSpec.foundations.spacing.scale.md, '20px')
  assert.ok(changes.length >= 3)
})

test('figma-adapter: generates Auto Layout frames with native properties for expanded 50-component catalogue', () => {
  const compSets = generateComponentFrames(mockSpec)
  assert.ok(compSets.length >= 50, `Expected at least 50 component sets, got ${compSets.length}`)

  // Verify SearchInput
  const searchSet = compSets.find((s) => s.name === 'SearchInput')
  assert.ok(searchSet, 'SearchInput component set must exist')
  assert.ok(searchSet.variants.length > 0)
  const searchVariant = searchSet.variants[0]
  assert.strictEqual(searchVariant.layoutMode, 'HORIZONTAL')
  assert.strictEqual(searchVariant.primaryAxisAlignItems, 'SPACE_BETWEEN')
  assert.ok(searchVariant.children.some((c) => c.name === 'SearchIcon'))
  assert.ok(searchVariant.children.some((c) => c.name === 'Shortcut'))

  // Verify Sidebar
  const sidebarSet = compSets.find((s) => s.name === 'Sidebar')
  assert.ok(sidebarSet, 'Sidebar component set must exist')
  const sidebarVariant = sidebarSet.variants[0]
  assert.strictEqual(sidebarVariant.layoutMode, 'VERTICAL')
  assert.ok(sidebarVariant.children.some((c) => c.name === 'Header'))

  // Verify CommandPalette
  const commandSet = compSets.find((s) => s.name === 'CommandPalette')
  assert.ok(commandSet, 'CommandPalette component set must exist')
  const commandVariant = commandSet.variants[0]
  assert.strictEqual(commandVariant.layoutMode, 'VERTICAL')

  // Verify ChartContainer
  const chartSet = compSets.find((s) => s.name === 'ChartContainer')
  assert.ok(chartSet, 'ChartContainer component set must exist')
  const chartVariant = chartSet.variants[0]
  assert.strictEqual(chartVariant.layoutMode, 'VERTICAL')
  assert.ok(chartVariant.children.some((c) => c.name === 'Bars'))
})

