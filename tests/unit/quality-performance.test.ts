import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  type DesignSystemSpecification,
  CANONICAL_COMPONENTS,
  generateHarmonious11StepScale,
} from '@ds-os/design-core'
import {
  qualityGateEngine,
  RefinementController,
  modelRouter,
  MultiTierCacheManager,
  CheckpointStore,
  IncrementalRegenerator,
  normalizeDesignInput,
  synthesizeDeterministicIntent,
} from '../../packages/ai-engine/src'

function createSampleSpec(overrides?: Partial<DesignSystemSpecification>): DesignSystemSpecification {
  const primaryScale = generateHarmonious11StepScale('#635bff', '600')
  const neutralScale = generateHarmonious11StepScale('#64748b', '600')

  const base: DesignSystemSpecification = {
    id: 'test-ds-1',
    name: 'Test Design System',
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
        '12': '48px',
        '16': '64px',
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
        background: { default: '#FFFFFF', surface: '#F8FAFC' },
        text: { primary: '#0F172A', secondary: '#475569' },
        action: { primary: '#635BFF', primaryHover: '#4F46E5', primaryActive: '#4338CA' },
        border: { default: '#E2E8F0', focus: '#635BFF' },
        focus: { ring: '#635BFF' },
      } as any,
      dark: {
        background: { default: '#020617', surface: '#0F172A' },
        text: { primary: '#F8FAFC', secondary: '#94A3B8' },
        action: { primary: '#818CF8', primaryHover: '#6366F1', primaryActive: '#4F46E5' },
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

  return { ...base, ...overrides }
}

describe('Quality Engineering & 4-Layer Auditing (Phase 5)', () => {
  it('enforces zero-tolerance hard quality gate on failing WCAG AA contrast', () => {
    // Light text #94A3B8 on #FFFFFF yields ~2.3:1 contrast (well below 4.5:1 requirement)
    const failingSpec = createSampleSpec({
      themes: {
        light: {
          background: { default: '#FFFFFF', surface: '#F8FAFC' },
          text: { primary: '#94A3B8', secondary: '#CBD5E1' }, // Low contrast!
          action: { primary: '#635BFF' },
        } as any,
        dark: {
          background: { default: '#020617', surface: '#0F172A' },
          text: { primary: '#F8FAFC', secondary: '#94A3B8' },
          action: { primary: '#818CF8' },
        } as any,
      },
    })

    const report = qualityGateEngine.auditDesignSystem(failingSpec)

    assert.strictEqual(report.passed, false, 'Quality gate must fail on low contrast')
    assert.ok(report.hardGateViolations.length > 0, 'Must record hard gate violation')
    assert.ok(
      report.hardGateViolations.some((v) => v.includes('AccessibilityAuditor') && v.includes('themes.light.text.primary')),
      'Must pinpoint AccessibilityAuditor violation at themes.light.text.primary'
    )
    assert.ok(report.overallScore <= 65, 'Score should be capped on hard gate violation')
  })

  it('passes quality gate when contrast meets WCAG AA, token syntax is clean, and scales are complete', () => {
    const compliantSpec = createSampleSpec()
    const report = qualityGateEngine.auditDesignSystem(compliantSpec)

    assert.strictEqual(report.passed, true, 'Compliant spec must pass all quality gates')
    assert.strictEqual(report.hardGateViolations.length, 0, 'Must have zero hard gate violations')
    assert.ok(report.overallScore >= 80, `Overall score should be >= 80, got ${report.overallScore}`)

    // Verify all 4 independent reviewers provided findings
    const reviewerNames = report.reviewerFindings.map((f) => f.reviewerName)
    assert.ok(reviewerNames.includes('AccessibilityAuditor'))
    assert.ok(reviewerNames.includes('TechnicalAuditor'))
    assert.ok(reviewerNames.includes('RequirementAuditor'))
    assert.ok(reviewerNames.includes('DesignAuditor'))
  })

  it('detects dropped user brand primary anchor as a critical requirement failure', () => {
    const manifest = normalizeDesignInput({
      rawPrompt: 'Fintech dashboard with #635BFF primary color.',
    })
    const intent = synthesizeDeterministicIntent(manifest)

    // Spec deliberately modifies primary anchor from #635bff to #10b981
    const driftedSpec = createSampleSpec({
      foundations: {
        ...createSampleSpec().foundations,
        colors: {
          brand: {
            primary: generateHarmonious11StepScale('#10B981', '600'),
          },
        } as any,
      },
    })

    const report = qualityGateEngine.auditDesignSystem(driftedSpec, intent)

    assert.strictEqual(report.passed, false, 'Quality gate must fail when user anchor is altered')
    assert.ok(
      report.hardGateViolations.some((v) => v.includes('RequirementAuditor') && v.includes('primary brand color anchor was altered')),
      'Must record critical requirement violation for dropped primary anchor'
    )
  })
})

describe('Bounded Targeted Refinement Engine (Phase 5)', () => {
  it('automatically repairs failing contrast in targeted repair loop without full regeneration', async () => {
    const failingSpec = createSampleSpec({
      themes: {
        light: {
          background: { default: '#FFFFFF', surface: '#F8FAFC' },
          text: { primary: '#94A3B8', secondary: '#CBD5E1' }, // Low contrast
          action: { primary: '#635BFF' },
        } as any,
        dark: {
          background: { default: '#020617', surface: '#0F172A' },
          text: { primary: '#F8FAFC', secondary: '#94A3B8' },
          action: { primary: '#818CF8' },
        } as any,
      },
    })

    const initialReport = qualityGateEngine.auditDesignSystem(failingSpec)
    assert.strictEqual(initialReport.passed, false)

    const controller = new RefinementController()
    const result = await controller.executeTargetedRefinement(failingSpec, initialReport)

    assert.strictEqual(result.success, true, 'Refinement loop must successfully repair defects')
    assert.strictEqual(result.finalReport.passed, true, 'Final audited report must pass')
    assert.strictEqual(result.repairedSpecification.themes.light.text.primary, '#0F172A')
    assert.ok(result.appliedRepairs.length > 0)
    assert.ok(result.appliedRepairs.some((r) => r.includes('Calibrated Light Theme text.primary')))
  })

  it('automatically restores dropped explicit primary anchor in targeted refinement loop', async () => {
    const manifest = normalizeDesignInput({
      rawPrompt: 'Fintech dashboard with #635BFF primary color.',
    })
    const intent = synthesizeDeterministicIntent(manifest)

    const driftedSpec = createSampleSpec({
      foundations: {
        ...createSampleSpec().foundations,
        colors: {
          brand: {
            primary: generateHarmonious11StepScale('#10B981', '600'),
          },
        } as any,
      },
    })

    const initialReport = qualityGateEngine.auditDesignSystem(driftedSpec, intent)
    assert.strictEqual(initialReport.passed, false)

    const controller = new RefinementController()
    const result = await controller.executeTargetedRefinement(driftedSpec, initialReport, intent)

    assert.strictEqual(result.success, true)
    assert.strictEqual(result.repairedSpecification.foundations.colors.brand.primary['600'], '#635bff')
    assert.ok(result.appliedRepairs.some((r) => r.includes('#635bff')))
  })
})

describe('Multi-Tier Model Router (Phase 6)', () => {
  it('correctly routes tasks across Tier 0 through Tier 3 based on reasoning complexity', () => {
    // Tier 0 Deterministic: String parsing, scales, color math
    const normRoute = modelRouter.routeTask('input_normalization')
    assert.strictEqual(normRoute.tier, 'tier_0_deterministic')
    assert.strictEqual(normRoute.isDeterministic, true)
    assert.strictEqual(normRoute.costCeilingUsd, 0.0)

    const colorRoute = modelRouter.routeTask('color_synthesis')
    assert.strictEqual(colorRoute.tier, 'tier_0_deterministic')
    assert.strictEqual(colorRoute.isDeterministic, true)

    // Tier 1 Fast: Intent extraction & Clarifications
    const intentRoute = modelRouter.routeTask('intent_extraction')
    assert.strictEqual(intentRoute.tier, 'tier_1_fast')
    assert.strictEqual(intentRoute.isDeterministic, false)
    assert.strictEqual(intentRoute.recommendedModel, 'z-ai/glm-5.3-flash')

    const clarifRoute = modelRouter.routeTask('clarification_generation')
    assert.strictEqual(clarifRoute.tier, 'tier_1_fast')

    // Tier 2 Reasoning: High-level architectural strategy & audits
    const stratRoute = modelRouter.routeTask('design_strategy')
    assert.strictEqual(stratRoute.tier, 'tier_2_reasoning')
    assert.strictEqual(stratRoute.recommendedModel, 'moonshotai/kimi-k2.6')

    const auditRoute = modelRouter.routeTask('design_auditing')
    assert.strictEqual(auditRoute.tier, 'tier_2_reasoning')

    // Tier 3 Coding: Component specifications & Code generator
    const compRoute = modelRouter.routeTask('component_specification')
    assert.strictEqual(compRoute.tier, 'tier_3_coding')
    assert.strictEqual(compRoute.recommendedModel, 'deepseek/deepseek-v4.1-flash')

    const codeRoute = modelRouter.routeTask('code_generation')
    assert.strictEqual(codeRoute.tier, 'tier_3_coding')
  })
})

describe('Multi-Tier Cache Manager (Phase 6)', () => {
  it('generates deterministic cache keys and tracks hit/miss statistics', () => {
    const cache = new MultiTierCacheManager(50)
    const key1 = cache.generateKey('intent', { prompt: 'Fintech app' })
    const key2 = cache.generateKey('intent', { prompt: 'Fintech app' })
    const key3 = cache.generateKey('intent', { prompt: 'E-commerce app' })

    assert.strictEqual(key1, key2, 'Deterministic hashing must produce identical keys for same input')
    assert.notStrictEqual(key1, key3, 'Different input must produce different cache key')

    // Store & Retrieve
    cache.set(key1, 'intent', { domain: 'Fintech' })
    const retrieved = cache.get<{ domain: string }>(key1)
    assert.deepStrictEqual(retrieved, { domain: 'Fintech' })

    // Non-existent key
    const missing = cache.get('non-existent-key')
    assert.strictEqual(missing, undefined)

    const stats = cache.getStats()
    assert.strictEqual(stats.hits, 1)
    assert.strictEqual(stats.misses, 1)
    assert.strictEqual(stats.hitRatePercentage, 50.0)
  })

  it('enforces LRU eviction when cache capacity is exceeded', () => {
    const smallCache = new MultiTierCacheManager(3)

    smallCache.set('k1', 'foundation', { v: 1 })
    smallCache.set('k2', 'foundation', { v: 2 })
    smallCache.set('k3', 'foundation', { v: 3 })

    // Access k1 and k2 to boost their access count
    smallCache.get('k1')
    smallCache.get('k2')

    // Add 4th item, should evict k3 (least accessed)
    smallCache.set('k4', 'foundation', { v: 4 })

    assert.ok(smallCache.get('k1') !== undefined, 'k1 should be preserved')
    assert.ok(smallCache.get('k2') !== undefined, 'k2 should be preserved')
    assert.ok(smallCache.get('k4') !== undefined, 'k4 should exist')
    assert.strictEqual(smallCache.get('k3'), undefined, 'k3 should have been evicted')
  })

  it('invalidates cache entries by category', () => {
    const cache = new MultiTierCacheManager(20)

    cache.set('c1', 'component', { name: 'Button' })
    cache.set('c2', 'component', { name: 'Input' })
    cache.set('f1', 'foundation', { primary: '#635bff' })

    const invalidatedCount = cache.invalidateByCategory('component')
    assert.strictEqual(invalidatedCount, 2)
    assert.strictEqual(cache.get('c1'), undefined)
    assert.strictEqual(cache.get('c2'), undefined)
    assert.ok(cache.get('f1') !== undefined, 'foundation cache should remain unaffected')
  })
})

describe('Workflow Checkpoint Store (Phase 6)', () => {
  it('saves stage checkpoints and verifies crash recovery feasibility', () => {
    const store = new CheckpointStore()
    const genId = 'gen-recovery-test'

    store.saveCheckpoint(genId, 'normalizing', ['normalize_input'], { manifest: { id: 'm1' } })
    store.saveCheckpoint(genId, 'analyzing_intent', ['normalize_input', 'analyze_intent'], {
      intent: { domain: 'Healthcare' },
    })

    const latest = store.getLatestCheckpoint(genId)
    assert.ok(latest)
    assert.strictEqual(latest.stage, 'analyzing_intent')
    assert.strictEqual(latest.completedTasks.length, 2)
    assert.strictEqual(store.canResume(genId), true)

    // Complete workflow
    store.saveCheckpoint(genId, 'completed', ['all_done'], {})
    assert.strictEqual(store.canResume(genId), false, 'Completed workflow cannot be resumed')

    // Clear
    store.clear(genId)
    assert.strictEqual(store.getLatestCheckpoint(genId), undefined)
  })
})

describe('Incremental Regenerator (Phase 6)', () => {
  it('incrementally updates primary color, recalculating themes while preserving unaffected foundations', () => {
    const spec = createSampleSpec()
    const regenerator = new IncrementalRegenerator()

    const result = regenerator.updatePrimaryColor(spec, '#10B981')

    assert.strictEqual(
      result.updatedSpecification.foundations.colors.brand.primary['600'],
      '#10b981',
      'Brand primary 600 must update to new color'
    )
    assert.strictEqual(
      result.updatedSpecification.themes.light.action.primary,
      '#10b981',
      'Light action.primary must update to new color'
    )
    assert.strictEqual(
      result.updatedSpecification.foundations.typography.primaryFont,
      'Inter',
      'Typography must remain completely preserved'
    )
    assert.strictEqual(
      result.updatedSpecification.foundations.spacing['4'],
      '16px',
      'Spacing must remain completely preserved'
    )

    assert.ok(result.affectedTokens.includes('themes.light.action.primary'))
    assert.ok(result.affectedComponents.includes('Button'))
    assert.ok(result.preservedSections.includes('foundations.typography'))
    assert.strictEqual(result.validation.passed, true)
    assert.ok(result.latencyMs < 100, `Incremental update must be ultra-fast (<100ms), took ${result.latencyMs}ms`)
  })
})

