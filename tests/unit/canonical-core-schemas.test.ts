import { test, describe } from 'node:test'
import assert from 'node:assert'
import {
  DesignTokenSchema,
  ColorFoundationsSchema,
  ComponentSpecificationSchema,
  ProductIntentSchema,
  GenerationJobSchema,
  ValidationReportSchema,
  PaginationParamsSchema,
} from '@dso/schemas'
import {
  createCanonicalSpecification,
  validateSpecification,
  computeSpecificationHash,
  getStableTokenId,
  getStableComponentId,
  getStableVariantId,
  normalizeComponentPadding,
  generateHarmonious11StepScale,
  getContrastRatio,
  checkWcagCompliance,
  toKebabCase,
  incrementSemver,
  calculateVersionDiff,
  resolveTokenValue,
  CircularReferenceError,
  CANONICAL_COMPONENTS,
} from '@dso/design-system-core'

describe('Canonical Schemas & Contracts (Phase 3)', () => {
  test('validates DTCG-compliant DesignTokenSchema', () => {
    const validToken = {
      $type: 'color',
      $value: '#635BFF',
      $description: 'Brand primary color',
      $extensions: {
        category: 'PRIMITIVE',
        path: 'color/brand/primary',
      },
    }
    const parsed = DesignTokenSchema.parse(validToken)
    assert.strictEqual(parsed.$type, 'color')
    assert.strictEqual(parsed.$value, '#635BFF')
  })

  test('validates ProductIntentSchema and ClassifiedFieldSchema', () => {
    const intent = {
      requestId: 'req_123',
      product: {
        name: { value: 'FinTech App', classification: 'explicit', confidence: 1.0 },
        category: { value: 'Finance', classification: 'inferred', confidence: 0.9 },
        purpose: { value: 'Banking dashboard', classification: 'explicit', confidence: 1.0 },
        platform: { value: ['web', 'ios'], classification: 'explicit', confidence: 0.95 },
        maturity: { value: 'growth', classification: 'recommended', confidence: 0.8 },
      },
      audience: {
        primary: { value: ['retail investors'], classification: 'explicit', confidence: 0.9 },
      },
      brand: {
        personality: { value: ['trustworthy', 'modern'], classification: 'explicit', confidence: 0.95 },
      },
      visualDirection: {
        aesthetic: { value: ['clean', 'minimal'], classification: 'explicit', confidence: 0.9 },
        minimalism: { value: 'high', classification: 'explicit', confidence: 0.9 },
        density: { value: 'comfortable', classification: 'inferred', confidence: 0.85 },
      },
      functionalRequirements: {
        mandatoryCategories: { value: ['actions', 'forms'], classification: 'explicit', confidence: 1.0 },
        mandatoryComponents: { value: ['Button', 'Input'], classification: 'explicit', confidence: 1.0 },
        themes: { value: ['light', 'dark'], classification: 'explicit', confidence: 1.0 },
      },
      technicalRequirements: {
        framework: { value: 'react', classification: 'explicit', confidence: 1.0 },
        styling: { value: 'tailwind-v4', classification: 'explicit', confidence: 1.0 },
        accessibility: { value: 'WCAG_AA', classification: 'explicit', confidence: 1.0 },
      },
    }

    const parsed = ProductIntentSchema.parse(intent)
    assert.strictEqual(parsed.product.name.value, 'FinTech App')
    assert.strictEqual(parsed.technicalRequirements.accessibility.value, 'WCAG_AA')
  })

  test('validates GenerationJobSchema and stage lifecycle', () => {
    const job = {
      id: 'job_456',
      projectId: 'proj_789',
      status: 'RUNNING',
      stage: 'FOUNDATION_GENERATION',
      progress: 45,
      activeAgent: 'ColorArchitect',
      events: [
        {
          id: 'evt_1',
          jobId: 'job_456',
          stage: 'INTENT_ANALYSIS',
          message: 'Intent analysis completed',
          level: 'SUCCESS',
        },
      ],
    }

    const parsed = GenerationJobSchema.parse(job)
    assert.strictEqual(parsed.status, 'RUNNING')
    assert.strictEqual(parsed.events.length, 1)
  })

  test('validates ValidationReportSchema with 4-layer taxonomy', () => {
    const report = {
      reportId: 'rep_101',
      passed: true,
      score: 98,
      totalIssues: 1,
      criticalCount: 0,
      warningCount: 1,
      infoCount: 0,
      issues: [
        {
          id: 'iss_1',
          layer: 'ACCESSIBILITY',
          severity: 'WARNING',
          target: 'color.status.warning',
          message: 'Low contrast on white background',
          suggestedFix: 'Darken amber token to step 700',
          autoFixable: true,
        },
      ],
    }

    const parsed = ValidationReportSchema.parse(report)
    assert.strictEqual(parsed.passed, true)
    assert.strictEqual(parsed.issues[0]?.layer, 'ACCESSIBILITY')
  })

  test('validates PaginationParamsSchema defaults and coercions', () => {
    const params = PaginationParamsSchema.parse({ page: '2', limit: '50' })
    assert.strictEqual(params.page, 2)
    assert.strictEqual(params.limit, 50)
    assert.strictEqual(params.sortOrder, 'asc')
  })
})

describe('Canonical Design System Core (Phase 4)', () => {
  test('creates authoritative v1.0 canonical specification deterministically', () => {
    const spec = createCanonicalSpecification({
      name: 'Acme Design System',
      primaryHex: '#635BFF',
      secondaryHex: '#06B6D4',
      fontFamily: 'Inter',
      radiusPersonality: 'rounded',
    })

    assert.strictEqual(spec.name, 'Acme Design System')
    assert.strictEqual(spec.version, '1.0.0')
    assert.strictEqual(spec.foundations.colors.brand.primary['600'].toLowerCase(), '#635bff')
    assert.strictEqual(spec.manifest?.generator, 'Design System OS v1.0')
    assert.ok(spec.manifest?.hash, 'Manifest contains computed SHA-256 hash')
    assert.ok(spec.components.length >= 6, 'Includes baseline canonical components')

    // Validates against authoritative validator
    const validated = validateSpecification(spec)
    assert.strictEqual(validated.name, spec.name)
  })

  test('computes deterministic specification hash regardless of key ordering', () => {
    const objA = { z: 1, a: 2, nested: { b: 3, a: 4 } }
    const objB = { nested: { a: 4, b: 3 }, a: 2, z: 1 }

    const hashA = computeSpecificationHash(objA)
    const hashB = computeSpecificationHash(objB)

    assert.strictEqual(hashA, hashB)
    assert.strictEqual(hashA.length, 16)
  })

  test('generates dot-separated stable identifiers', () => {
    assert.strictEqual(
      getStableTokenId('primitive', 'color/brand/primary/500'),
      'primitive.color.brand.primary.500'
    )
    assert.strictEqual(
      getStableTokenId('semantic', 'color/action/primary', 'dark'),
      'semantic.dark.color.action.primary'
    )
    assert.strictEqual(
      getStableComponentId('MultiSelectDropdown'),
      'component.multi-select-dropdown'
    )
    assert.strictEqual(
      getStableVariantId('Button', 'secondary', 'lg', 'active'),
      'component.button.secondary.lg.active'
    )
  })

  test('normalizes component padding preserving 4-directional geometry', () => {
    const padded = normalizeComponentPadding({ paddingX: 16, paddingY: 10 })
    assert.deepStrictEqual(padded, { top: 10, right: 16, bottom: 10, left: 16 })

    const asymmetric = normalizeComponentPadding({
      padding: { top: 12, right: 20, bottom: 14, left: 24 },
    })
    assert.deepStrictEqual(asymmetric, { top: 12, right: 20, bottom: 14, left: 24 })
  })

  test('executes deterministic WCAG contrast calculations', () => {
    const blackOnWhite = getContrastRatio('#000000', '#FFFFFF')
    assert.strictEqual(Math.round(blackOnWhite), 21)

    const compliance = checkWcagCompliance('#000000', '#FFFFFF', 14, false)
    assert.strictEqual(compliance.isAccessible, true)
    assert.strictEqual(compliance.level, 'AAA')
  })

  test('resolves token aliases and detects circular references safely', () => {
    const tokens = {
      'color/primary/default': '{color/primary/500}',
      'color/primary/500': '#635BFF',
    }

    const resolved = resolveTokenValue('{color/primary/default}', tokens)
    assert.strictEqual(resolved, '#635BFF')

    const circularTokens = {
      'token/a': '{token/b}',
      'token/b': '{token/a}',
    }
    assert.throws(() => {
      resolveTokenValue('{token/a}', circularTokens)
    }, CircularReferenceError)
  })

  test('calculates semver diffs between specification versions', () => {
    const spec1 = createCanonicalSpecification({ name: 'System 1', primaryHex: '#111827' })
    const spec2 = JSON.parse(JSON.stringify(spec1))

    // Add a component
    spec2.components.push({
      name: 'CustomWidget',
      category: 'actions',
      variants: ['default'],
      sizes: ['md'],
      states: ['idle'],
    })

    const diff = calculateVersionDiff(spec1, spec2)
    assert.strictEqual(diff.addedCount, 1)
    assert.strictEqual(diff.severity, 'MINOR')
    assert.strictEqual(diff.suggestedSemverBump, 'minor')

    const nextVersion = incrementSemver(spec1.version, diff.suggestedSemverBump)
    assert.strictEqual(nextVersion, '1.1.0')
  })
})
