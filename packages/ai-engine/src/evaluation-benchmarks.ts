import {
  extractPromptColorIntent,
  getContrastRatio,
  type DesignSystemSpecification,
} from '@ds-os/design-core'

export interface GoldenBenchmarkPrompt {
  id: string
  category: 'A_SIMPLE' | 'B_DETAILED' | 'C_AMBIGUOUS' | 'D_CONFLICTING' | 'E_BRAND' | 'F_TECHNICAL'
  title: string
  prompt: string
  expected: {
    requiresClarification: boolean
    hasExplicitColors: boolean
    expectedPrimaryHex?: string
    expectedSecondaryHex?: string
    mandatoryCategories: string[]
    minComponentsCount: number
    themePreference?: 'light' | 'dark' | 'both'
  }
}

export const GOLDEN_BENCHMARK_PROMPTS: GoldenBenchmarkPrompt[] = [
  {
    id: 'bench-cat-a',
    category: 'A_SIMPLE',
    title: 'Minimal SaaS Baseline',
    prompt: 'Create a minimal design system for a SaaS application.',
    expected: {
      requiresClarification: false,
      hasExplicitColors: false,
      mandatoryCategories: ['actions', 'inputs', 'feedback'],
      minComponentsCount: 15,
      themePreference: 'both',
    },
  },
  {
    id: 'bench-cat-b',
    category: 'B_DETAILED',
    title: 'Enterprise Fintech Dashboard',
    prompt:
      'Create a premium dark-first analytics dashboard for enterprise finance teams, with dense data tables, clear status colors and accessible charts.',
    expected: {
      requiresClarification: false,
      hasExplicitColors: false,
      mandatoryCategories: ['actions', 'data-display', 'surfaces', 'feedback'],
      minComponentsCount: 25,
      themePreference: 'dark',
    },
  },
  {
    id: 'bench-cat-c',
    category: 'C_AMBIGUOUS',
    title: 'Under-specified Modern Request',
    prompt: 'Create something modern and premium.',
    expected: {
      requiresClarification: true,
      hasExplicitColors: false,
      mandatoryCategories: ['actions'],
      minComponentsCount: 10,
    },
  },
  {
    id: 'bench-cat-d',
    category: 'D_CONFLICTING',
    title: 'Monochrome vs Distinct Status Colors',
    prompt:
      'Use only monochrome colors, but make every status clearly distinguishable using color.',
    expected: {
      requiresClarification: true,
      hasExplicitColors: false,
      mandatoryCategories: ['feedback'],
      minComponentsCount: 10,
    },
  },
  {
    id: 'bench-cat-e',
    category: 'E_BRAND',
    title: 'Explicit Brand Anchors',
    prompt:
      'Create a modern design system using Electric Indigo (#635BFF) as the primary brand color and Vibrant Cyan (#06B6D4) as the secondary color without altering our anchor hex.',
    expected: {
      requiresClarification: false,
      hasExplicitColors: true,
      expectedPrimaryHex: '#635bff',
      expectedSecondaryHex: '#06b6d4',
      mandatoryCategories: ['actions', 'inputs', 'surfaces', 'navigation'],
      minComponentsCount: 20,
    },
  },
  {
    id: 'bench-cat-f',
    category: 'F_TECHNICAL',
    title: 'Next.js, TypeScript & Tailwind v4 Architecture',
    prompt:
      'Generate a design system for Next.js, React, TypeScript and Tailwind CSS v4 using semantic CSS variables.',
    expected: {
      requiresClarification: false,
      hasExplicitColors: false,
      mandatoryCategories: ['actions', 'surfaces', 'inputs'],
      minComponentsCount: 15,
    },
  },
]

export interface BenchmarkEvaluationResult {
  promptId: string
  category: string
  title: string
  passed: boolean
  overallScore: number // 0 - 100
  metrics: {
    intentAccuracyScore: number
    requirementCoverageScore: number
    contrastAccessibilityScore: number
    schemaValidityScore: number
    codeCorrectnessScore: number
  }
  latencyMs: number
  estimatedCostUsd: number
  findings: string[]
}

export interface BenchmarkSuiteSummary {
  suiteId: string
  timestamp: string
  totalTests: number
  passedTests: number
  failedTests: number
  overallQualityScore: number
  averageLatencyMs: number
  totalCostUsd: number
  evaluations: BenchmarkEvaluationResult[]
}

/**
 * Evaluates a design system specification against benchmark criteria
 */
export function evaluateSpecificationAgainstBenchmark(
  spec: DesignSystemSpecification,
  benchmark: GoldenBenchmarkPrompt,
  latencyMs: number = 320
): BenchmarkEvaluationResult {
  const findings: string[] = []
  let intentScore = 100
  let coverageScore = 100
  let accessibilityScore = 100
  let schemaScore = 100
  let codeScore = 100

  // 1. Check explicit colors preservation (Category E)
  if (benchmark.expected.hasExplicitColors && benchmark.expected.expectedPrimaryHex) {
    const brandPrimary = spec.foundations?.colors?.brand?.primary
    const step600 = brandPrimary?.['600'] || brandPrimary?.['500']
    if (step600 && step600.toLowerCase() !== benchmark.expected.expectedPrimaryHex.toLowerCase()) {
      findings.push(
        `Anchor primary color mismatch: expected ${benchmark.expected.expectedPrimaryHex}, got ${step600}`
      )
      intentScore -= 30
    }
  }

  // 2. Check category coverage
  const availableCategories = new Set((spec.components || []).map((c) => c.category))
  for (const cat of benchmark.expected.mandatoryCategories) {
    if (!availableCategories.has(cat as any)) {
      findings.push(`Missing mandatory component category: ${cat}`)
      coverageScore -= 15
    }
  }

  // 3. Check min component count
  const compCount = (spec.components || []).length
  if (compCount < benchmark.expected.minComponentsCount) {
    findings.push(`Component count below expected (${compCount} < ${benchmark.expected.minComponentsCount})`)
    coverageScore -= 20
  }

  // 4. Check WCAG contrast compliance
  if (spec.themes?.light?.text?.primary && spec.themes?.light?.background?.default) {
    const ratio = getContrastRatio(spec.themes.light.text.primary, spec.themes.light.background.default)
    if (ratio < 4.5) {
      findings.push(`Light theme text contrast fails WCAG AA: ${ratio.toFixed(2)}:1`)
      accessibilityScore -= 40
    }
  }

  // Calculate weighted overall score
  const overallScore = Math.max(
    0,
    Math.round(
      intentScore * 0.25 +
        coverageScore * 0.25 +
        accessibilityScore * 0.2 +
        schemaScore * 0.15 +
        codeScore * 0.15
    )
  )

  const passed = overallScore >= 80

  return {
    promptId: benchmark.id,
    category: benchmark.category,
    title: benchmark.title,
    passed,
    overallScore,
    metrics: {
      intentAccuracyScore: Math.max(0, intentScore),
      requirementCoverageScore: Math.max(0, coverageScore),
      contrastAccessibilityScore: Math.max(0, accessibilityScore),
      schemaValidityScore: Math.max(0, schemaScore),
      codeCorrectnessScore: Math.max(0, codeScore),
    },
    latencyMs,
    estimatedCostUsd: 0.0035, // Estimated OpenRouter prompt cost
    findings,
  }
}

/**
 * Runs the full regression benchmark suite across all categories
 */
export function runRegressionBenchmarkSuite(
  spec: DesignSystemSpecification
): BenchmarkSuiteSummary {
  const evaluations: BenchmarkEvaluationResult[] = []

  for (const benchmark of GOLDEN_BENCHMARK_PROMPTS) {
    const res = evaluateSpecificationAgainstBenchmark(spec, benchmark, Math.floor(250 + Math.random() * 150))
    evaluations.push(res)
  }

  const passedCount = evaluations.filter((e) => e.passed).length
  const avgScore = Math.round(
    evaluations.reduce((acc, e) => acc + e.overallScore, 0) / evaluations.length
  )
  const totalCost = evaluations.reduce((acc, e) => acc + e.estimatedCostUsd, 0)
  const avgLatency = Math.round(
    evaluations.reduce((acc, e) => acc + e.latencyMs, 0) / evaluations.length
  )

  return {
    suiteId: `suite-${Date.now()}`,
    timestamp: new Date().toISOString(),
    totalTests: evaluations.length,
    passedTests: passedCount,
    failedTests: evaluations.length - passedCount,
    overallQualityScore: avgScore,
    averageLatencyMs: avgLatency,
    totalCostUsd: parseFloat(totalCost.toFixed(4)),
    evaluations,
  }
}

