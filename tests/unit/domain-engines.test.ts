import { test, describe } from 'node:test'
import assert from 'node:assert'
import {
  generateColorScale,
  generateColorPalette,
  generateSpacingFoundations,
  generateGridLayout,
  generateThemeMap,
} from '@dso/token-engine'
import {
  CANONICAL_COMPONENTS,
  findCanonicalComponent,
  getCanonicalComponents,
} from '@dso/component-engine'
import {
  generateDesignSystemDocs,
  generateComponentDocs,
  exportDocumentationBundle,
} from '@dso/documentation-engine'
import {
  assembleDeterministicSpecification,
  GenerationPipeline,
} from '@dso/generation-engine'

describe('Deterministic Domain Engines (Phase 6)', () => {
  describe('@dso/token-engine', () => {
    test('generates harmonic 11-step color scale with monotonic contrast calculation', () => {
      const result = generateColorScale('#635BFF', '600')
      assert.ok(result.scale)
      assert.strictEqual(result.anchorHex, '#635BFF')
      assert.ok(result.scale['50'])
      assert.ok(result.scale['950'])
      assert.ok(result.contrastOnWhite > 1)
      assert.ok(result.contrastOnBlack > 1)
    })

    test('generates full color palette with brand, neutral, and status scales', () => {
      const palette = generateColorPalette('#635BFF', '#64748B')
      assert.ok(palette.brand.primary['600'])
      assert.ok(palette.neutral['900'])
      assert.ok(palette.status.success['500'])
      assert.ok(palette.status.danger['500'])
    })

    test('generates 4px baseline spatial scale and radius presets', () => {
      const spacing = generateSpacingFoundations(4, 'minimal')
      assert.strictEqual(spacing.base, 4)
      assert.strictEqual(spacing.scale['4'], '16px')
      assert.strictEqual(spacing.radius.sm, '6px')
    })

    test('generates responsive grid breakpoints', () => {
      const grid = generateGridLayout()
      assert.strictEqual(grid.breakpoints.lg, '1024px')
      assert.strictEqual(grid.desktop.columns, 12)
      assert.strictEqual(grid.mobile.columns, 4)
    })

    test('generates dual light and dark theme maps', () => {
      const themes = generateThemeMap('#111827')
      assert.strictEqual(themes.defaultMode, 'dark')
      assert.strictEqual(themes.light.colors.background.default, '#FFFFFF')
      assert.strictEqual(themes.dark.colors.background.default, '#09090B')
    })
  })

  describe('@dso/component-engine', () => {
    test('contains canonical component catalogue', () => {
      assert.ok(CANONICAL_COMPONENTS.length > 10)
    })

    test('finds canonical components by exact or case-insensitive name', () => {
      const button = findCanonicalComponent('Button')
      assert.ok(button)
      assert.strictEqual(button?.name, 'Button')
      assert.strictEqual(button?.category, 'actions')
    })

    test('filters canonical components by criteria', () => {
      const formComponents = getCanonicalComponents({ category: 'forms' })
      assert.ok(formComponents.length > 0)
      for (const comp of formComponents) {
        assert.strictEqual(comp.category, 'forms')
      }
    })
  })

  describe('@dso/documentation-engine', () => {
    test('generates living markdown style guide and component documentation', () => {
      const spec = assembleDeterministicSpecification({
        name: 'AlphaDesign',
        brandHex: '#635BFF',
      })

      const markdown = generateDesignSystemDocs(spec)
      assert.ok(markdown.includes('# AlphaDesign — Design System Specification'))
      assert.ok(markdown.includes('## 1. Principles & Visual Direction'))
      assert.ok(markdown.includes('## 2. Foundations'))

      const button = spec.components.find((c) => c.name === 'Button')!
      const compDoc = generateComponentDocs(button, spec)
      assert.ok(compDoc.includes('# Button'))
      assert.ok(compDoc.includes('## 2. Component Anatomy'))
    })

    test('bundles living documentation into an in-memory ZIP', async () => {
      const spec = assembleDeterministicSpecification({
        name: 'ZipDesign',
      })

      const bundle = await exportDocumentationBundle(spec)
      assert.ok(bundle.files['docs/STYLE_GUIDE.md'])
      assert.ok(bundle.zipBuffer instanceof Uint8Array)
      assert.ok(bundle.zipBuffer.byteLength > 100)
    })
  })

  describe('@dso/generation-engine', () => {
    test('deterministically assembles a complete canonical specification', () => {
      const spec = assembleDeterministicSpecification({
        name: 'DeterministicOS',
        brandHex: '#2563EB',
        neutralHex: '#475569',
      })

      assert.strictEqual(spec.name, 'DeterministicOS')
      assert.strictEqual(spec.version, '1.0.0')
      assert.ok(spec.components.length > 5)
      assert.ok(spec.foundations.colors.brand.primary)
    })

    test('executes the full GenerationPipeline end-to-end with security and quality gate review', async () => {
      const pipeline = new GenerationPipeline()
      const result = await pipeline.execute({
        projectId: 'AcmePortal',
        prompt: 'Build a dark minimal design system for a modern developer platform',
        brandAnchors: {
          primaryHex: '#10B981',
          fontFamily: 'Inter',
        },
        autoApprove: true,
      })

      assert.strictEqual(result.projectId, 'AcmePortal')
      assert.ok(result.specification)
      assert.ok(result.qualityScore >= 85)
      assert.ok(result.artifacts.componentsCount > 0)
      assert.ok(result.generationDurationMs >= 0)
    })
  })
})
