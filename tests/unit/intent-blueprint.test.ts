import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  normalizeDesignInput,
  synthesizeDeterministicIntent,
  evaluateClarificationNeed,
  recordClarificationAnswers,
  createDesignStrategy,
  synthesizeDeterministicStrategy,
  DecisionRegistry,
  buildDesignSystemBlueprint,
  validateBlueprint,
} from '../../packages/ai-engine/src'

describe('Intent Intelligence & Clarification Engine (Phase 1)', () => {
  it('normalizes multi-channel input, extracts explicit colors, and detects domain', () => {
    const manifest = normalizeDesignInput({
      rawPrompt: 'Create a modern Fintech trading terminal with #635BFF as primary and #06B6D4 as secondary. High density with dark mode primary.',
      projectName: 'Apex Trader',
      platform: 'web',
    })

    assert.ok(manifest.requestId.startsWith('req_'))
    assert.strictEqual(manifest.structuredInputs.projectName, 'Apex Trader')
    assert.strictEqual(manifest.extractedDirectives.detectedDomain, 'Fintech')
    assert.strictEqual(manifest.extractedDirectives.explicitPrimaryColor, '#635bff')
    assert.strictEqual(manifest.extractedDirectives.explicitSecondaryColor, '#06b6d4')
    assert.strictEqual(manifest.extractedDirectives.isDarkFirst, true)
    assert.strictEqual(manifest.extractedDirectives.isCompactDensity, true)
  })

  it('detects unresolvable visual contradictions (Category D: monochrome vs colored status)', () => {
    const manifest = normalizeDesignInput({
      rawPrompt: 'Use only monochrome colors, but make every status clearly distinguishable using color.',
    })

    assert.strictEqual(manifest.extractedDirectives.hasMonochromeRequirement, true)
    assert.strictEqual(manifest.conflicts.length, 1)
    assert.strictEqual(manifest.conflicts[0].severity, 'contradiction')
    assert.ok(manifest.conflicts[0].description.includes('monochrome'))
  })

  it('classifies intent fields with explicit vs inferred tags and confidence scores', () => {
    const manifest = normalizeDesignInput({
      rawPrompt: 'A minimal B2B SaaS dashboard with Electric Indigo #635BFF primary color.',
    })

    const intent = synthesizeDeterministicIntent(manifest)

    assert.strictEqual(intent.visualDirection.primaryColor.classification, 'explicit')
    assert.strictEqual(intent.visualDirection.primaryColor.confidence, 1.0)
    assert.strictEqual(intent.visualDirection.primaryColor.value, '#635bff')

    assert.strictEqual(intent.visualDirection.density.classification, 'recommended')
    assert.strictEqual(intent.visualDirection.density.value, 'comfortable')

    assert.ok(intent.constraints.mandatory.some((m) => m.includes('#635bff')))
  })

  it('evaluates clarification risk: triggers Category C on contradictions and allows resolution', () => {
    const manifest = normalizeDesignInput({
      rawPrompt: 'Use only monochrome colors, but make every status clearly distinguishable using color.',
    })

    const intent = synthesizeDeterministicIntent(manifest)
    const result = evaluateClarificationNeed(intent, manifest)

    assert.strictEqual(result.requiresClarification, true)
    assert.strictEqual(result.decisionCategory, 'CATEGORY_C_CLARIFY')
    assert.ok(result.questions.length >= 1)
    assert.ok(result.overallRiskScore >= 0.65)

    // User answers clarification question
    const questionId = result.questions[0].id
    const updatedIntent = recordClarificationAnswers(
      intent.requestId,
      { [questionId]: 'opt-monochrome-with-status' },
      intent
    )

    // Re-evaluating with answered questions resolves Category C
    const postResult = evaluateClarificationNeed(updatedIntent, manifest)
    assert.strictEqual(postResult.requiresClarification, false)
    assert.notStrictEqual(postResult.decisionCategory, 'CATEGORY_C_CLARIFY')
  })
})

describe('Design Strategy, Decision Registry & Blueprint Validator (Phase 2)', () => {
  it('registers traceable decisions with provenance in DecisionRegistry and supports overrides', async () => {
    const registry = new DecisionRegistry()
    const manifest = normalizeDesignInput({
      rawPrompt: 'Fintech dashboard with #635BFF primary.',
    })
    const intent = synthesizeDeterministicIntent(manifest)
    const strategy = await createDesignStrategy(intent, registry)

    const colorDecisions = registry.getByCategory('color')
    assert.ok(colorDecisions.length >= 1)
    assert.strictEqual(colorDecisions[0].source, 'user_explicit')
    assert.ok(colorDecisions[0].decision.includes('#635bff'))

    // Test override
    const override = registry.overrideDecision(
      colorDecisions[0].decisionId,
      'Use deep navy #1E293B instead of #635BFF',
      'Client rebrand mandate'
    )
    assert.strictEqual(override.source, 'user_override')
    assert.strictEqual(override.status, 'approved')
    assert.strictEqual(colorDecisions[0].status, 'overridden')
  })

  it('constructs an immutable DesignSystemBlueprint contract and validates all 6 rules', async () => {
    const manifest = normalizeDesignInput({
      rawPrompt: 'Enterprise analytics dashboard with #635BFF primary.',
    })
    const intent = synthesizeDeterministicIntent(manifest)
    const strategy = await createDesignStrategy(intent)
    const blueprint = buildDesignSystemBlueprint(intent, strategy)

    assert.ok(blueprint.id.startsWith('blueprint_'))
    assert.strictEqual(blueprint.version, 1)
    assert.ok(blueprint.sourceHash.length > 0)
    assert.ok(blueprint.dependencies.length >= 10)

    const validation = validateBlueprint(blueprint)
    assert.strictEqual(validation.valid, true)
    assert.strictEqual(validation.score, 100)
    assert.strictEqual(validation.errors.length, 0)
    assert.strictEqual(validation.checkedRulesCount, 6)
  })

  it('fails blueprint validation when mandatory constraints are dropped', async () => {
    const manifest = normalizeDesignInput({
      rawPrompt: 'Fintech platform with #635BFF primary.',
    })
    const intent = synthesizeDeterministicIntent(manifest)
    const strategy = await createDesignStrategy(intent)
    const blueprint = buildDesignSystemBlueprint(intent, strategy)

    // Simulate dropped mandatory constraints
    blueprint.constraints.mandatory = []

    const validation = validateBlueprint(blueprint)
    assert.strictEqual(validation.valid, false)
    assert.ok(validation.score < 100)
    assert.ok(validation.errors.some((e) => e.includes('Mandatory user constraint was dropped')))
  })
})
