import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  ContinuousIntelligenceEngine,
  continuousIntelligenceEngine,
} from '../../packages/ai-engine/src/continuous-intelligence'
import type { DesignSystemSpecification } from '../../packages/design-core/src'

describe('Continuous Intelligence Engine (Phase 8)', () => {
  it('records user token and component overrides', () => {
    const engine = new ContinuousIntelligenceEngine()

    const rec = engine.recordOverride({
      projectId: 'proj-unit-test',
      category: 'radius',
      tokenPath: 'foundations.radius.md',
      originalValue: 6,
      overriddenValue: 12,
      reason: 'Prefers softer rounded cards',
    })

    assert.ok(rec.id.startsWith('ovr-'))
    assert.strictEqual(rec.projectId, 'proj-unit-test')
    assert.strictEqual(rec.category, 'radius')
    assert.strictEqual(rec.overriddenValue, 12)

    const projectOverrides = engine.getOverrides('proj-unit-test')
    assert.ok(projectOverrides.some((o) => o.id === rec.id))
  })

  it('analyzes override patterns and identifies systemic drift', () => {
    const engine = new ContinuousIntelligenceEngine()

    engine.recordOverride({
      projectId: 'proj-drift-test',
      category: 'color',
      tokenPath: 'themes.light.action.primary',
      originalValue: '#2563EB',
      overriddenValue: '#1D4ED8',
    })
    engine.recordOverride({
      projectId: 'proj-drift-test',
      category: 'color',
      tokenPath: 'themes.light.action.primary',
      originalValue: '#2563EB',
      overriddenValue: '#1D4ED8',
    })

    const patterns = engine.analyzeOverridePatterns('proj-drift-test')
    const primaryPattern = patterns.find((p) => p.tokenPath === 'themes.light.action.primary')

    assert.ok(primaryPattern, 'Should find pattern for themes.light.action.primary')
    assert.strictEqual(primaryPattern.occurrences, 2)
    assert.ok(primaryPattern.driftSummary.includes('Predominantly adjusted from'))
  })

  it('generates actionable agent recommendations from drift patterns', () => {
    const engine = new ContinuousIntelligenceEngine()
    const dummySpec: DesignSystemSpecification = {
      name: 'Test DS',
      version: '1.0.0',
      description: 'Test',
      framework: 'react',
      platform: 'web',
      foundations: {} as any,
      themes: { light: {} as any },
      components: [],
    }

    const recommendations = engine.generateRecommendations(dummySpec)
    assert.ok(recommendations.length >= 3, 'Must generate multiple intelligence recommendations')

    const routingRec = recommendations.find((r) => r.category === 'routing')
    assert.ok(routingRec, 'Must recommend fast model routing')
    assert.strictEqual(routingRec.priority, 'high')

    const promptRec = recommendations.find((r) => r.category === 'prompt')
    assert.ok(promptRec, 'Must recommend prompt improvements')
  })

  it('returns a comprehensive generation analytics snapshot', () => {
    const snapshot = continuousIntelligenceEngine.getAnalyticsSnapshot()

    assert.ok(snapshot.totalGenerations > 0)
    assert.ok(snapshot.averageGenerationLatencyMs > 0)
    assert.ok(snapshot.averageQualityScore >= 90)
    assert.ok(snapshot.modelUsageBreakdown['anthropic/claude-3.5-sonnet'])
    assert.ok(snapshot.modelUsageBreakdown['anthropic/claude-3.5-haiku'])
  })
})

