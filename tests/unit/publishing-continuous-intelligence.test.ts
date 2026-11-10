import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  type DesignSystemSpecification,
  CANONICAL_COMPONENTS,
  generateHarmonious11StepScale,
  computeSpecificationHash,
} from '@ds-os/design-core'
import {
  unifiedPublisher,
  artifactSynchronizer,
  staleArtifactDetector,
  type RegisteredArtifactRecord,
  type PublishTarget,
  promptExperimentEngine,
  modelRoutingOptimizer,
  automatedRegressionRunner,
  continuousIntelligenceEngine,
} from '../../packages/ai-engine/src'

function createSampleSpec(): DesignSystemSpecification {
  const primaryScale = generateHarmonious11StepScale('#635bff', '600')
  const neutralScale = generateHarmonious11StepScale('#64748b', '600')

  return {
    id: 'test-ds-pub-1',
    name: 'Apex Design System',
    version: '1.0.0',
    mode: ['light', 'dark'],
    foundations: {
      colors: {
        brand: {
          primary: primaryScale,
          secondary: generateHarmonious11StepScale('#06b6d4', '600'),
        },
        neutral: neutralScale,
      } as any,
      typography: {
        primaryFont: 'Inter',
        headingFont: 'Inter',
        monoFont: 'JetBrains Mono',
        scale: {
          headingXl: { fontSize: '36px', lineHeight: '44px', fontWeight: 700 },
          headingLg: { fontSize: '30px', lineHeight: '38px', fontWeight: 700 },
          headingMd: { fontSize: '24px', lineHeight: '32px', fontWeight: 600 },
          headingSm: { fontSize: '20px', lineHeight: '28px', fontWeight: 600 },
          bodyLg: { fontSize: '18px', lineHeight: '28px', fontWeight: 400 },
          bodyMd: { fontSize: '16px', lineHeight: '24px', fontWeight: 400 },
          bodySm: { fontSize: '14px', lineHeight: '20px', fontWeight: 400 },
          caption: { fontSize: '12px', lineHeight: '16px', fontWeight: 400 },
        } as any,
      },
      spacing: {
        '0': '0px',
        '1': '4px',
        '2': '8px',
        '3': '12px',
        '4': '16px',
        '6': '24px',
        '8': '32px',
      },
      radius: {
        none: '0px',
        sm: '4px',
        md: '8px',
        lg: '12px',
        full: '9999px',
      },
      motion: {
        durations: { fast: '150ms', normal: '250ms', slow: '400ms' },
        easings: { easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)' },
      } as any,
      grids: {
        columns: 12,
        gutter: '24px',
        margin: '32px',
      } as any,
    },
    themes: {
      light: {
        background: { default: '#FFFFFF' },
        surface: { primary: '#F8FAFC', secondary: '#F1F5F9' },
        text: { primary: '#0F172A', secondary: '#475569' },
        action: { primary: '#635BFF', primaryHover: '#4F46E5', primaryForeground: '#FFFFFF', primaryActive: '#4338CA' },
        border: { default: '#E2E8F0', focus: '#635BFF' },
        focus: { ring: '#635BFF' },
      } as any,
      dark: {
        background: { default: '#020617' },
        surface: { primary: '#0F172A', secondary: '#1E293B' },
        text: { primary: '#F8FAFC', secondary: '#94A3B8' },
        action: { primary: '#818CF8', primaryHover: '#6366F1', primaryForeground: '#FFFFFF', primaryActive: '#4F46E5' },
        border: { default: '#1E293B', focus: '#818CF8' },
        focus: { ring: '#818CF8' },
      } as any,
    },
    components: CANONICAL_COMPONENTS.slice(0, 5),
    metadata: {
      density: 'comfortable',
      colorMode: 'system',
    } as any,
  }
}

describe('Publishing & Multi-Channel Synchronization (Phase 7)', () => {
  it('publishes unified synchronized outputs across Code, Figma, MCP, and Web Preview', async () => {
    const spec = createSampleSpec()
    const result = await unifiedPublisher.publishDesignSystem(spec, {
      includeZipArchive: false,
    })

    assert.ok(result.publicationId.startsWith('pub_'))
    assert.strictEqual(result.designSystemName, 'Apex Design System')
    assert.strictEqual(result.version, '1.0.0')
    assert.ok(result.canonicalHash.length > 0)
    assert.strictEqual(result.syncedTargets.length, 5)

    // 1. Code output verification
    assert.ok(result.outputs.code.cssVariables.includes('--background: #FFFFFF'))
    assert.ok(result.outputs.code.tailwindTheme.includes('@theme inline'))
    assert.ok(result.outputs.code.dtcgTokensJson.includes('$type'))
    assert.ok(result.outputs.code.reactComponents.length > 0)
    assert.ok(result.outputs.code.barrelIndex.includes('export'))

    // 2. Figma output verification
    assert.strictEqual(result.outputs.figma.pages.length, 11, 'Must generate standard 11-page structure')
    assert.ok(result.outputs.figma.collections.length >= 3, 'Must map primitive and semantic collections')
    assert.ok(result.outputs.figma.totalComponents >= 5)

    // 3. MCP resources verification
    const uris = result.outputs.mcp.resources.map((r) => r.uri)
    assert.ok(uris.includes('design-system-os://overview'))
    assert.ok(uris.includes('design-system-os://tokens/all'))
    assert.ok(uris.includes('design-system-os://tokens/colors'))
    assert.ok(uris.includes('design-system-os://themes/light'))
    assert.ok(uris.includes('design-system-os://themes/dark'))
    assert.ok(uris.includes('design-system-os://components/all'))
    assert.ok(uris.includes('design-system-os://guidelines'))

    // 4. Web Preview verification
    assert.strictEqual(result.outputs.webPreview.componentsCount, 5)
    assert.deepStrictEqual(result.outputs.webPreview.themeModes, ['light', 'dark'])
  })

  it('calculates affected downstream publishing targets based on changed dependency paths', () => {
    // When only color changes
    const colorTargets = artifactSynchronizer.calculateAffectedTargets(['foundations.colors.brand.primary.600'])
    assert.ok(colorTargets.includes('code_generator'))
    assert.ok(colorTargets.includes('figma_library'))
    assert.ok(colorTargets.includes('web_preview'))
    assert.ok(colorTargets.includes('mcp_resources'))

    // When only components change
    const compTargets = artifactSynchronizer.calculateAffectedTargets(['components.Button'])
    assert.ok(compTargets.includes('code_generator'))
    assert.ok(compTargets.includes('figma_library'))
    assert.ok(compTargets.includes('documentation'))
    assert.ok(compTargets.includes('mcp_resources'))
  })

  it('detects stale downstream artifacts and selectively reconciles out-of-sync targets', async () => {
    const spec = createSampleSpec()
    const canonicalHash = computeSpecificationHash(spec)

    const registered = new Map<PublishTarget, RegisteredArtifactRecord>()
    // Target 1: Synced
    registered.set('web_preview', {
      target: 'web_preview',
      sourceHash: canonicalHash,
      version: '1.0.0',
      lastPublishedAt: new Date().toISOString(),
    })
    // Target 2: Stale (hash mismatch from earlier version)
    registered.set('figma_library', {
      target: 'figma_library',
      sourceHash: 'old-stale-hash-12345',
      version: '0.9.0',
      lastPublishedAt: new Date(Date.now() - 3600000).toISOString(),
    })
    // Target 3: Missing (code_generator, mcp_resources, documentation not registered yet)

    const staleReport = staleArtifactDetector.detectStaleArtifacts(spec, registered)
    assert.strictEqual(staleReport.isCompletelySynchronized, false)
    assert.strictEqual(staleReport.syncedCount, 1)
    assert.strictEqual(staleReport.staleCount, 1)
    assert.strictEqual(staleReport.missingCount, 3)

    // Reconcile
    const reconcileRes = await staleArtifactDetector.reconcileStaleArtifacts(spec, registered)
    assert.strictEqual(reconcileRes.reconciled, true)
    assert.ok(reconcileRes.regeneratedTargets.includes('figma_library'))
    assert.ok(reconcileRes.regeneratedTargets.includes('code_generator'))

    // Post-reconciliation verification
    const postReport = staleArtifactDetector.detectStaleArtifacts(spec, registered)
    assert.strictEqual(postReport.isCompletelySynchronized, true)
    assert.strictEqual(postReport.staleCount, 0)
    assert.strictEqual(postReport.missingCount, 0)
    assert.strictEqual(postReport.syncedCount, 5)
  })
})

describe('Continuous Intelligence & Self-Healing Feedback (Phase 8)', () => {
  it('evaluates prompt experiment variants and identifies winning prompt with statistical delta', () => {
    const specA = createSampleSpec()
    const metricsA = {
      ...promptExperimentEngine.scoreSpecification(specA, 2200, 0.02),
      overallQualityScore: 88,
    }

    // Variant B has higher quality due to lower latency and perfect contrast
    const metricsB = {
      ...metricsA,
      avgLatencyMs: 1400,
      avgCostUsd: 0.012,
      overallQualityScore: 98,
    }

    const expResult = promptExperimentEngine.evaluateExperiment(
      'exp_color_contrast_01',
      'var_color_v1_baseline',
      'var_color_v2_fewshot_contrast',
      metricsA,
      metricsB
    )

    assert.strictEqual(expResult.winnerVariantId, 'var_color_v2_fewshot_contrast')
    assert.ok(expResult.scoreDelta > 0)
    assert.strictEqual(expResult.confidenceInterval, 0.95)
    assert.ok(expResult.recommendation.includes('promoting Variant B'))
  })

  it('aggregates model execution telemetry and generates routing optimization advice', () => {
    // Record additional fast execution telemetry
    modelRoutingOptimizer.recordTelemetry({
      id: `tel-${Date.now()}`,
      taskType: 'component_specification',
      tier: 'tier_3_coding',
      model: 'deepseek/deepseek-v4.1-flash',
      provider: 'openrouter',
      latencyMs: 2100,
      costUsd: 0.009,
      inputTokens: 1200,
      outputTokens: 1100,
      qualityScore: 96,
      success: true,
      timestamp: new Date().toISOString(),
    })

    const metrics = modelRoutingOptimizer.getAggregatedMetrics('component_specification')
    assert.ok(metrics.length > 0)
    assert.strictEqual(metrics[0]?.taskType, 'component_specification')
    assert.ok(metrics[0]?.successRate >= 0.9)

    const advice = modelRoutingOptimizer.generateOptimizationAdvice('component_specification')
    assert.strictEqual(advice.taskType, 'component_specification')
    assert.strictEqual(advice.suggestedRecommendedModel, 'deepseek/deepseek-v4.1-flash')
    assert.ok(advice.expectedCostReductionPercentage > 0)
    assert.ok(advice.confidenceScore >= 0.9)
  })

  it('executes full automated regression suite over all 6 Golden Categories adhering to SLA', async () => {
    const regressionReport = await automatedRegressionRunner.runFullRegression()

    assert.strictEqual(regressionReport.totalBenchmarks, 6, 'Must test Categories A through F')
    assert.strictEqual(regressionReport.failedBenchmarks, 0, 'Zero benchmark regressions allowed')
    assert.strictEqual(regressionReport.passed, true)
    assert.ok(
      regressionReport.aggregateScore >= regressionReport.slaThreshold,
      `Aggregate regression score (${regressionReport.aggregateScore}) must meet SLA (${regressionReport.slaThreshold})`
    )

    // Verify Category E (Brand Anchors) exact hex preservation
    const catEEval = regressionReport.evaluations.find((e) => e.category === 'E_BRAND')
    assert.ok(catEEval)
    assert.strictEqual(catEEval.passed, true)
    assert.strictEqual(catEEval.actual.detectedPrimaryHex, '#635bff')
    assert.strictEqual(catEEval.actual.detectedSecondaryHex, '#06b6d4')

    // Verify Category D (Conflicting) detected contradiction
    const catDEval = regressionReport.evaluations.find((e) => e.category === 'D_CONFLICTING')
    assert.ok(catDEval)
    assert.strictEqual(catDEval.passed, true)
    assert.strictEqual(catDEval.actual.hasContradictions, true)
  })

  it('records user overrides and produces prescriptive self-healing recommendations', () => {
    // Record user override
    continuousIntelligenceEngine.recordOverride({
      projectId: 'proj-unit-test-1',
      category: 'radius',
      tokenPath: 'foundations.radius.md',
      originalValue: 4,
      overriddenValue: 8,
      reason: 'Prefers softer rounded cards',
    })

    const patterns = continuousIntelligenceEngine.analyzeOverridePatterns('proj-unit-test-1')
    assert.ok(patterns.length > 0)
    assert.strictEqual(patterns[0]?.category, 'radius')

    const recs = continuousIntelligenceEngine.generateRecommendations(undefined, 'proj-unit-test-1')
    assert.ok(recs.length >= 3)
    assert.ok(recs.some((r) => r.category === 'token-default' && r.autoApplicable))
    assert.ok(recs.some((r) => r.category === 'routing'))

    const analytics = continuousIntelligenceEngine.getAnalyticsSnapshot()
    assert.ok(analytics.totalGenerations > 0)
    assert.ok(analytics.averageQualityScore >= 90)
  })
})
