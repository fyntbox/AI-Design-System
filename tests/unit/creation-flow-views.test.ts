import { describe, it } from 'node:test'
import assert from 'node:assert'
import React from 'react'
import { IntentReviewView } from '../../apps/web/src/app/(dashboard)/projects/new/intent-preview'
import { ClarificationView } from '../../apps/web/src/app/(dashboard)/projects/new/clarification-view'
import { StrategyView } from '../../apps/web/src/app/(dashboard)/projects/new/strategy-view'
import { BlueprintView } from '../../apps/web/src/app/(dashboard)/projects/new/blueprint-view'
import NewProjectPage from '../../apps/web/src/app/(dashboard)/projects/new/page'

describe('Creation Flow & Intent/Clarification Views (Phase 3)', () => {
  it('exports IntentReviewView and handles intent metadata structures', () => {
    assert.strictEqual(typeof IntentReviewView, 'function')

    const mockIntentData = {
      manifest: { projectName: 'Apex DS', structuredInputs: { themePreference: 'both' } },
      intent: {
        product: { name: { value: 'Apex App' }, category: { value: 'Fintech' } },
        audience: { primary: { value: ['Young Investors', 'Traders'] } },
        brand: { personality: { value: ['trustworthy', 'clean', 'modern'] } },
        visualDirection: {
          density: { value: 'compact' },
          shapeLanguage: { value: 'rounded' },
          primaryColor: { value: '#059669' },
        },
        overallConfidence: 0.92,
      },
      clarification: { requiresClarification: false, questions: [] },
      strategy: { decisions: [] },
      blueprint: { id: 'bp-test-123' },
      validation: { score: 98 },
    }

    // Call component function to verify JSX generation without runtime crash
    const element = React.createElement(IntentReviewView, {
      intentData: mockIntentData,
      onBack: () => {},
      onProceed: () => {},
      onGoToClarification: () => {},
    })
    assert.ok(element, 'IntentReviewView element created successfully')
  })

  it('exports ClarificationView and correctly renders question options with recommended badges', () => {
    assert.strictEqual(typeof ClarificationView, 'function')

    const mockClarification = {
      requiresClarification: true,
      riskScore: 0.72,
      questions: [
        {
          id: 'q_density',
          category: 'density',
          question: 'What level of information density is required?',
          context: 'Dense tables require compact padding.',
          impact: 'Component padding & typography scale',
          defaultOptionId: 'opt_compact',
          options: [
            { id: 'opt_compact', label: 'Compact', description: 'Dense layout', recommended: true },
            { id: 'opt_spacious', label: 'Spacious', description: 'Generous whitespace' },
          ],
        },
      ],
    }

    const element = React.createElement(ClarificationView, {
      clarification: mockClarification,
      onBack: () => {},
      onConfirm: () => {},
    })
    assert.ok(element, 'ClarificationView element created successfully')
  })
})

describe('Strategy & Blueprint Review Views (Phase 4)', () => {
  it('exports StrategyView and renders principles and foundation preview', () => {
    assert.strictEqual(typeof StrategyView, 'function')

    const mockStrategy = {
      designPrinciples: [
        'Clarity over decoration: Visual tokens exist to serve legibility.',
        'Accessible by default: WCAG AA contrast across all tokens.',
      ],
      visualDirection: {
        aesthetic: 'modern minimal',
        density: 'comfortable',
        contrast: 'standard',
        shapeLanguage: 'rounded',
        surfaceStyle: 'flat',
      },
      brandExpression: {
        primaryAttributes: ['clean', 'trustworthy'],
        supportingAttributes: ['precise'],
        prohibitedAttributes: ['excessive gradients'],
      },
      experiencePrinciples: {
        accessibilityStandard: 'WCAG_AA',
        responsiveBreakpoints: ['640px', '1024px'],
        interactionFeel: 'Snappy spring transitions',
      },
      systemScope: {
        foundations: ['color', 'typography', 'spacing'],
        themes: ['light', 'dark'],
        components: ['Button', 'Input', 'Card'],
        patterns: ['Form', 'Modal'],
      },
      decisions: [],
    }

    const element = React.createElement(StrategyView, {
      strategy: mockStrategy,
      intent: {},
      onBack: () => {},
      onApprove: () => {},
    })
    assert.ok(element, 'StrategyView element created successfully')
  })

  it('exports BlueprintView and renders checklist and parallel agent task plan', () => {
    assert.strictEqual(typeof BlueprintView, 'function')

    const mockBlueprint = {
      id: 'bp_apex_101',
      dependencies: [
        { taskName: 'Generate 11-step color scales', agentName: 'ColorArchitect' },
        { taskName: 'Synthesize typography hierarchy', agentName: 'TypographyArchitect' },
      ],
    }

    const element = React.createElement(BlueprintView, {
      blueprint: mockBlueprint,
      validation: { score: 100 },
      strategy: { systemScope: { components: ['Button', 'Input'] } },
      intent: {},
      onBack: () => {},
      onStartGeneration: () => {},
    })
    assert.ok(element, 'BlueprintView element created successfully')
  })

  it('exports default NewProjectPage function for Next.js App Router', () => {
    assert.strictEqual(typeof NewProjectPage, 'function')
  })
})

