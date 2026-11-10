import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import {
  validateFigmaPublication,
  generateFullFigmaPublishManifest,
  DesignSystemDependencyGraph,
  resolvePublicationConflicts,
} from '../../packages/figma-adapter/src/index'
import { CANONICAL_COMPONENTS, type DesignSystemSpecification } from '../../packages/design-core/src/index'

describe('Figma Validation & Incremental Sync (Phases 5 & 6)', () => {
  const testSpec: DesignSystemSpecification = {
    name: 'Nexus Design System',
    version: '1.2.0',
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
        action: { primary: '#4f46e5', primaryHover: '#4338ca', primaryForeground: '#ffffff' },
        status: { success: '#10b981', warning: '#f59e0b', danger: '#ef4444', info: '#3b82f6' },
      },
      dark: {
        background: { default: '#09090b', canvas: '#18181b' },
        surface: { primary: '#18181b', secondary: '#27272a' },
        text: { primary: '#fafafa', secondary: '#a1a1aa' },
        border: { default: '#27272a', strong: '#3f3f46' },
        action: { primary: '#6366f1', primaryHover: '#4f46e5', primaryForeground: '#09090b' },
        status: { success: '#34d399', warning: '#fbbf24', danger: '#f87171', info: '#60a5fa' },
      },
    },
    components: CANONICAL_COMPONENTS,
  }

  test('validateFigmaPublication verifies full 11-page structure and 0px padding tolerance', () => {
    const manifest = generateFullFigmaPublishManifest(testSpec)
    const report = validateFigmaPublication(testSpec, manifest)

    assert.equal(report.status, 'PASSED')
    assert.ok(report.overallScore >= 95)
    assert.equal(report.structuralValidation.passed, true)
    assert.equal(report.layoutValidation.passed, true)
    assert.equal(report.tokenBindingValidation.passed, true)

    // Structural check ensures 11 pages
    const pageCheck = report.structuralValidation.checks.find((c) => c.id === 'struct-11-pages')
    assert.ok(pageCheck)
    assert.equal(pageCheck.status, 'PASS')
    assert.equal(pageCheck.actual, 11)

    // Layout check ensures 0px padding drift
    const paddingCheck = report.layoutValidation.checks.find((c) => c.id === 'layout-padding-fidelity')
    assert.ok(paddingCheck)
    assert.equal(paddingCheck.status, 'PASS')
  })

  test('validateFigmaPublication detects and flags missing pages when incomplete', () => {
    const manifest = generateFullFigmaPublishManifest(testSpec)
    // Corrupt manifest by dropping 3 pages
    manifest.pages = manifest.pages.slice(0, 8)

    const report = validateFigmaPublication(testSpec, manifest)
    const pageCheck = report.structuralValidation.checks.find((c) => c.id === 'struct-11-pages')
    assert.ok(pageCheck)
    assert.equal(pageCheck.status, 'FAIL')
    assert.equal(report.structuralValidation.passed, false)
  })

  test('DesignSystemDependencyGraph builds DAG and propagates downstream impact accurately', () => {
    const graph = new DesignSystemDependencyGraph(testSpec)
    assert.ok(graph.getAllNodes().length > 20)

    // Verify primitive node exists
    const primNode = graph.getNode('primitive.color.primary.600')
    assert.ok(primNode)
    assert.ok(primNode.dependents.length > 0)

    // Modify primary.600 -> computes downstream affected semantic tokens and components
    const changeset = graph.computeDownstreamImpact(['primitive.color.primary.600'])

    assert.ok(changeset.affectedSemanticTokens.length > 0)
    assert.ok(changeset.affectedComponents.length > 0)
    assert.ok(changeset.affectedSemanticTokens.includes('action/primary'))
    assert.ok(changeset.affectedComponents.includes('Button'))
    assert.ok(changeset.totalAffectedNodes > 0)
  })

  test('resolvePublicationConflicts handles KEEP_WEB policy strictly', () => {
    const mockDriftReport: any = {
      driftScore: 90,
      items: [
        {
          name: 'action/primary',
          collection: 'Semantic Colors',
          status: 'MODIFIED',
          canonicalValue: '#4f46e5',
          figmaValue: '#dc2626',
        },
      ],
    }

    const result = resolvePublicationConflicts('KEEP_WEB', testSpec, mockDriftReport)

    assert.equal(result.policy, 'KEEP_WEB')
    assert.equal(result.totalConflicts, 1)
    assert.equal(result.actions[0].action, 'OVERWRITE_FIGMA')
    assert.equal(result.actions[0].appliedValue, '#4f46e5')
  })

  test('resolvePublicationConflicts handles KEEP_FIGMA policy by updating canonical theme', () => {
    const mockDriftReport: any = {
      driftScore: 90,
      items: [
        {
          name: 'action/primary',
          collection: 'Semantic Colors',
          status: 'MODIFIED',
          canonicalValue: '#4f46e5',
          figmaValue: '#10b981',
        },
      ],
    }

    const result = resolvePublicationConflicts('KEEP_FIGMA', testSpec, mockDriftReport)

    assert.equal(result.policy, 'KEEP_FIGMA')
    assert.equal(result.actions[0].action, 'IMPORT_TO_WEB')
    assert.equal(result.actions[0].appliedValue, '#10b981')
    assert.ok(result.updatedSpec)
    assert.equal(result.updatedSpec?.themes?.light?.action?.primary, '#10b981')
  })
})

