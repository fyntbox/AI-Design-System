import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  GOLDEN_BENCHMARK_PROMPTS,
  evaluateSpecificationAgainstBenchmark,
  runRegressionBenchmarkSuite,
} from '../../packages/ai-engine/src/evaluation-benchmarks'
import { CANONICAL_COMPONENTS } from '../../packages/design-core/src/utilities/canonical-components'
import type { DesignSystemSpecification } from '../../packages/design-core/src'

describe('AI Evaluation Benchmarks (Phase 8)', () => {
  const sampleSpec: DesignSystemSpecification = {
    name: 'Enterprise Apex Design System',
    version: '1.0.0',
    description: 'Production design system',
    framework: 'react',
    platform: 'web',
    foundations: {
      colors: {
        brand: {
          primary: {
            '50': '#EEF2FF',
            '500': '#635BFF',
            '600': '#635BFF',
            '700': '#4F46E5',
          },
        },
      },
      spacing: { '4': 16 },
      radius: { md: 8 },
      typography: {
        fontFamily: { primary: 'Inter, sans-serif' },
        scale: {},
      },
    } as any,
    themes: {
      light: {
        background: { default: '#FFFFFF' },
        text: { primary: '#111827' },
      } as any,
    },
    components: CANONICAL_COMPONENTS,
  }

  it('contains golden benchmark prompts across Categories A through F', () => {
    assert.strictEqual(GOLDEN_BENCHMARK_PROMPTS.length, 6)

    const categories = GOLDEN_BENCHMARK_PROMPTS.map((b) => b.category)
    assert.ok(categories.includes('A_SIMPLE'), 'Category A must exist')
    assert.ok(categories.includes('B_DETAILED'), 'Category B must exist')
    assert.ok(categories.includes('C_AMBIGUOUS'), 'Category C must exist')
    assert.ok(categories.includes('D_CONFLICTING'), 'Category D must exist')
    assert.ok(categories.includes('E_BRAND'), 'Category E must exist')
    assert.ok(categories.includes('F_TECHNICAL'), 'Category F must exist')
  })

  it('evaluates Category E (Brand Anchors) verifying hex color preservation', () => {
    const brandBenchmark = GOLDEN_BENCHMARK_PROMPTS.find((p) => p.category === 'E_BRAND')!
    assert.ok(brandBenchmark)

    const evalResult = evaluateSpecificationAgainstBenchmark(sampleSpec, brandBenchmark, 280)
    assert.ok(evalResult.passed, 'Spec should pass brand evaluation')
    assert.ok(evalResult.overallScore >= 80, `Expected score >= 80, got ${evalResult.overallScore}`)
    assert.strictEqual(evalResult.category, 'E_BRAND')
    assert.ok(evalResult.metrics.intentAccuracyScore >= 90)
    assert.ok(evalResult.metrics.contrastAccessibilityScore >= 90)
  })

  it('executes the full regression benchmark suite returning aggregated quality score', () => {
    const suite = runRegressionBenchmarkSuite(sampleSpec)

    assert.ok(suite.suiteId.startsWith('suite-'))
    assert.strictEqual(suite.totalTests, 6)
    assert.ok(suite.passedTests >= 5, `Expected at least 5 passes, got ${suite.passedTests}`)
    assert.ok(suite.overallQualityScore >= 80, `Quality score must be >= 80, got ${suite.overallQualityScore}`)
    assert.ok(suite.averageLatencyMs > 0)
    assert.ok(suite.totalCostUsd > 0)
    assert.strictEqual(suite.evaluations.length, 6)
  })
})

