import {
  GOLDEN_BENCHMARK_PROMPTS,
  type GoldenBenchmarkPrompt,
} from '../evaluation-benchmarks'
import { normalizeDesignInput } from '../intent/input-normalizer'
import { synthesizeDeterministicIntent } from '../intent/intent-analyzer'
import { evaluateClarificationNeed } from '../intent/clarification-engine'
import { generateHarmonious11StepScale } from '@ds-os/design-core'

export interface RegressionBenchmarkResult {
  promptId: string
  category: GoldenBenchmarkPrompt['category']
  title: string
  passed: boolean
  score: number // 0 - 100
  actual: {
    requiresClarification: boolean
    detectedPrimaryHex?: string
    detectedSecondaryHex?: string
    hasContradictions: boolean
  }
  violations: string[]
}

export interface FullRegressionReport {
  passed: boolean
  aggregateScore: number // 0 - 100
  slaThreshold: number // 85%
  totalBenchmarks: number
  passedBenchmarks: number
  failedBenchmarks: number
  evaluations: RegressionBenchmarkResult[]
  evaluatedAt: string
}

export class AutomatedRegressionRunner {
  private slaThreshold = 85

  /**
   * Executes the full automated regression suite over all Golden Benchmark prompts
   */
  public async runFullRegression(): Promise<FullRegressionReport> {
    const evaluations: RegressionBenchmarkResult[] = []

    for (const benchmark of GOLDEN_BENCHMARK_PROMPTS) {
      const evalResult = this.evaluateSingleBenchmark(benchmark)
      evaluations.push(evalResult)
    }

    const passedCount = evaluations.filter((e) => e.passed).length
    const failedCount = evaluations.filter((e) => !e.passed).length
    const aggregateScore = Math.round(
      evaluations.reduce((acc, curr) => acc + curr.score, 0) / evaluations.length
    )
    const passed = aggregateScore >= this.slaThreshold && failedCount === 0

    return {
      passed,
      aggregateScore,
      slaThreshold: this.slaThreshold,
      totalBenchmarks: evaluations.length,
      passedBenchmarks: passedCount,
      failedBenchmarks: failedCount,
      evaluations,
      evaluatedAt: new Date().toISOString(),
    }
  }

  /**
   * Deterministically evaluates a single Golden Benchmark prompt
   */
  public evaluateSingleBenchmark(benchmark: GoldenBenchmarkPrompt): RegressionBenchmarkResult {
    const violations: string[] = []
    let score = 100

    // 1. Normalize Input
    const manifest = normalizeDesignInput({
      rawPrompt: benchmark.prompt,
      projectName: benchmark.title,
    })

    // 2. Synthesize Intent
    const intent = synthesizeDeterministicIntent(manifest)

    // 3. Evaluate Clarification
    const clarification = evaluateClarificationNeed(intent, manifest)
    const actualRequiresClarification = clarification.requiresClarification

    // Benchmark Expectation Check 1: Clarification Need
    if (actualRequiresClarification !== benchmark.expected.requiresClarification) {
      violations.push(
        `Clarification requirement mismatch: expected ${benchmark.expected.requiresClarification}, got ${actualRequiresClarification}`
      )
      score -= 25
    }

    // Benchmark Expectation Check 2: Explicit Color Anchors (Category E)
    const actualPrimary = manifest.extractedDirectives.explicitPrimaryColor
    const actualSecondary = manifest.extractedDirectives.explicitSecondaryColor

    if (benchmark.expected.expectedPrimaryHex) {
      if (!actualPrimary || actualPrimary.toLowerCase() !== benchmark.expected.expectedPrimaryHex.toLowerCase()) {
        violations.push(
          `Primary brand anchor altered: expected ${benchmark.expected.expectedPrimaryHex}, got ${actualPrimary}`
        )
        score -= 40
      }
    }

    if (benchmark.expected.expectedSecondaryHex) {
      if (!actualSecondary || actualSecondary.toLowerCase() !== benchmark.expected.expectedSecondaryHex.toLowerCase()) {
        violations.push(
          `Secondary brand anchor altered: expected ${benchmark.expected.expectedSecondaryHex}, got ${actualSecondary}`
        )
        score -= 30
      }
    }

    // Benchmark Expectation Check 3: Conflicting Directives (Category D)
    if (benchmark.category === 'D_CONFLICTING') {
      if (manifest.conflicts.length === 0) {
        violations.push('Failed to detect visual contradiction between monochrome and colored status indicators')
        score -= 35
      }
    }

    const passed = violations.length === 0 && score >= 80

    return {
      promptId: benchmark.id,
      category: benchmark.category,
      title: benchmark.title,
      passed,
      score: Math.max(0, score),
      actual: {
        requiresClarification: actualRequiresClarification,
        detectedPrimaryHex: actualPrimary,
        detectedSecondaryHex: actualSecondary,
        hasContradictions: manifest.conflicts.length > 0,
      },
      violations,
    }
  }
}

export const automatedRegressionRunner = new AutomatedRegressionRunner()
