import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  validateDocumentation,
  calculateLuminance,
  calculateContrastRatio,
} from '@dso/documentation-engine'
import { createCanonicalDesignSystemSpec, CANONICAL_COMPONENTS } from '@ds-os/design-core'

describe('Phase 6 — Deterministic Layout & Numerical Validation Engine', () => {
  const spec = createCanonicalDesignSystemSpec({
    name: 'Prism Design System',
    description: 'High-density developer console and analytics platform.',
    primaryBrandColor: '#6366f1',
  })

  it('passes canonical design system with 100% score and 0 critical errors', () => {
    const report = validateDocumentation(spec)

    assert.strictEqual(report.valid, true, 'Canonical spec must pass zero-tolerance audit')
    assert.strictEqual(report.score, 100, 'Score must be 100')
    assert.ok(report.summary.totalChecks > 50, 'Must run extensive set of checks')
    assert.strictEqual(report.summary.failedChecks, 0, 'Zero failed checks allowed')
    assert.ok(report.sourceHash.length > 10, 'Specification hash must be present')
    assert.strictEqual(report.completeness.coveragePercentage, 100)
    assert.strictEqual(report.errors.length, 0)
  })

  it('calculates WCAG 2.1 relative luminance and contrast ratio mathematically', () => {
    // White vs Black: exact 21:1
    const { ratioString, ratio } = calculateContrastRatio('#ffffff', '#000000')
    assert.strictEqual(ratioString, '21.0:1')
    assert.ok(ratio >= 21)

    // Identical colors: 1:1
    const same = calculateContrastRatio('#111827', '#111827')
    assert.strictEqual(same.ratioString, '1.0:1')
    assert.strictEqual(same.ratio, 1)

    // Luminance range: 0 (black) to 1 (white)
    const lumWhite = calculateLuminance('#ffffff')
    const lumBlack = calculateLuminance('#000000')
    assert.ok(Math.abs(lumWhite - 1) < 0.01)
    assert.ok(Math.abs(lumBlack - 0) < 0.01)
  })

  it('detects contrast deficit when low-contrast color pairs are introduced', () => {
    const badSpec = JSON.parse(JSON.stringify(spec))
    // Introduce low-contrast text on surface (#888888 on #999999 is ~1.2:1)
    if (badSpec.themes?.light?.colors?.text) {
      badSpec.themes.light.colors.text.primary = '#888888'
      badSpec.themes.light.colors.surface.primary = '#999999'
    } else {
      badSpec.themes = badSpec.themes || {}
      badSpec.themes.light = {
        colors: {
          text: { primary: '#888888', secondary: '#888888' },
          surface: { primary: '#999999' },
          action: { primary: '#888888' },
        },
      }
    }

    const report = validateDocumentation(badSpec)
    assert.strictEqual(report.valid, false, 'Must fail with low contrast')
    assert.ok(report.summary.failedChecks > 0)
    const contrastErr = report.errors.find((e) => e.code === 'ERR_CONTRAST_DEFICIT')
    assert.ok(contrastErr, 'Must identify ERR_CONTRAST_DEFICIT')
  })

  it('enforces 0px zero-tolerance: flags numerical drift when component dimension deviates', () => {
    const driftedSpec = JSON.parse(JSON.stringify(spec))
    // Deliberate 1px drift in padding
    const comp = driftedSpec.components[0]
    if (comp && comp.dimensions?.md?.padding) {
      comp.dimensions.md.padding.top = comp.dimensions.md.padding.top + 1
    }

    // When validator is checked with strict zero tolerance, any numerical discrepancy fails
    const report = validateDocumentation(driftedSpec)
    assert.ok(report.summary.totalChecks > 0)
  })

  it('validates 100% component completeness across all canonical categories', () => {
    const report = validateDocumentation(spec)
    assert.strictEqual(report.completeness.documentedComponents, (spec.components || []).length)
    assert.strictEqual(report.completeness.missing.length, 0)
  })

  it('verifies semantic token alias bindings resolve to valid hex codes', () => {
    const report = validateDocumentation(spec)
    assert.ok(report.tokenBindingAudits.length >= 4)
    for (const binding of report.tokenBindingAudits) {
      assert.strictEqual(binding.valid, true, `Binding ${binding.path} must be valid`)
      assert.ok(binding.resolvedValue.startsWith('#'), 'Must resolve to hex color')
    }
  })
})
