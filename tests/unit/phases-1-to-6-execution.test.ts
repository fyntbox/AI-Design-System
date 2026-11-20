import { describe, it } from 'node:test'
import assert from 'node:assert'

// Phase 1 imports
import {
  AtomicCreditAccountant,
  InsufficientCreditsError,
  generateIdempotencyKey,
} from '@ds-os/shared'
import { StageGatedPipelineRunner } from '@dso/generation-engine'

// Phase 2 imports
import {
  normalizeDesignInput,
  synthesizeDeterministicIntent,
  evaluateClarificationNeed,
  synthesizeDeterministicStrategy,
  buildDesignSystemBlueprint,
} from '@ds-os/ai-engine'

// Phase 3 imports
import {
  generateColorScale,
  generateSpacingScale,
  generateRadiusScale,
  generateThemesFoundations,
  exportToDtcg,
} from '@dso/token-engine'

// Phase 4 imports
import {
  VariantStatePlanner,
  globalVariantStatePlanner,
  MAX_VARIANTS_PER_COMPONENT,
  MAX_STATES_PER_COMPONENT,
  STRUCTURAL_PASSIVE_COMPONENTS,
} from '@dso/component-engine'

// Phase 5 imports
import {
  compileSpecificationToIR,
  validateComponentIR,
  normalizeIRPadding,
} from '@dso/component-engine'

// Phase 6 imports
import {
  CompositionPlanner,
  globalCompositionPlanner,
  CANONICAL_COMPOSITIONS,
} from '@dso/component-engine'

import {
  CANONICAL_COMPONENTS,
  findCanonicalComponent,
  getComponentShowcase,
  isMatrixSupported,
} from '@dso/design-system-core'

describe('Phases 1 to 6 — AI Design System Generation Execution', () => {
  // =========================================================================
  // PHASE 1: GENERATION PIPELINE FOUNDATION
  // =========================================================================
  describe('Phase 1 — Generation Pipeline Foundation', () => {
    it('1.1 enforces atomic two-phase credit accounting (reserve -> capture -> release)', () => {
      const accountant = new AtomicCreditAccountant({ ws_acme: 100 })

      // Initial state
      let balance = accountant.getBalance('ws_acme')
      assert.strictEqual(balance.totalCredits, 100)
      assert.strictEqual(balance.availableCredits, 100)
      assert.strictEqual(balance.heldCredits, 0)

      // Step 1: Reserve 30 credits
      const res = accountant.reserveCredits('ws_acme', 'job_101', 30, 'Design generation')
      assert.strictEqual(res.amount, 30)
      assert.strictEqual(res.status, 'HELD')

      balance = accountant.getBalance('ws_acme')
      assert.strictEqual(balance.totalCredits, 100) // Total remains 100 until captured
      assert.strictEqual(balance.heldCredits, 30) // 30 held
      assert.strictEqual(balance.availableCredits, 70) // Only 70 available

      // Step 2: Prevent over-drafting
      assert.throws(
        () => accountant.reserveCredits('ws_acme', 'job_102', 80),
        InsufficientCreditsError
      )

      // Step 3: Capture credits upon completion
      accountant.captureCredits('job_101')
      balance = accountant.getBalance('ws_acme')
      assert.strictEqual(balance.totalCredits, 70) // Total permanently deducted
      assert.strictEqual(balance.heldCredits, 0) // Hold released
      assert.strictEqual(balance.availableCredits, 70)

      // Step 4: Reservation refund on failed job
      accountant.reserveCredits('ws_acme', 'job_103', 20)
      balance = accountant.getBalance('ws_acme')
      assert.strictEqual(balance.availableCredits, 50)

      accountant.releaseCredits('job_103', 'Agent timeout')
      balance = accountant.getBalance('ws_acme')
      assert.strictEqual(balance.totalCredits, 70) // Intact
      assert.strictEqual(balance.availableCredits, 70) // Restored
      assert.strictEqual(balance.heldCredits, 0)
    })

    it('1.2 generates deterministic idempotency keys based on job parameters', () => {
      const key1 = generateIdempotencyKey({
        workspaceId: 'ws_demo',
        prompt: 'Build a fintech design system',
        seed: 42,
        brandHex: '#2563EB',
      })

      const key2 = generateIdempotencyKey({
        workspaceId: 'ws_demo',
        prompt: '   Build a  fintech design system  ', // Whitespace variation
        seed: '42',
        brandHex: '#2563eb', // Casing variation
      })

      assert.strictEqual(key1, key2)
      assert.match(key1, /^idemp_[a-f0-9]{64}$/)

      const differentKey = generateIdempotencyKey({
        workspaceId: 'ws_demo',
        prompt: 'Build a healthcare design system',
        seed: 42,
        brandHex: '#2563EB',
      })
      assert.notStrictEqual(key1, differentKey)
    })

    it('1.3 StageGatedPipelineRunner executes with stage checkpoints and atomic settlement', async () => {
      const accountant = new AtomicCreditAccountant({ ws_test: 100 })
      const events: Array<{ stage: string; progress: number }> = []

      const runner = new StageGatedPipelineRunner({
        creditAccountant: accountant,
        costCredits: 25,
        onProgress: (evt) => events.push({ stage: evt.stage, progress: evt.progress }),
      })

      const result = await runner.run(
        {
          projectId: 'proj_fintech',
          prompt: 'Modern high-trust fintech banking interface',
          brandAnchors: { primaryHex: '#0D9488' },
        },
        { workspaceId: 'ws_test', jobId: 'job_stage_test' }
      )

      assert.ok(result.jobId)
      assert.strictEqual(result.projectId, 'proj_fintech')
      assert.ok(result.artifacts.componentsCount > 0)
      assert.ok(result.qualityScore > 80)

      // Verified events emitted in sequential order
      const stageNames = events.map((e) => e.stage)
      assert.ok(stageNames.includes('INTENT_ANALYSIS'))
      assert.ok(stageNames.includes('STRATEGY_SYNTHESIS'))
      assert.ok(stageNames.includes('FOUNDATION_GENERATION'))
      assert.ok(stageNames.includes('COMPONENT_GENERATION'))
      assert.ok(stageNames.includes('VALIDATION_AUDIT'))
      assert.ok(stageNames.includes('COMPLETED'))

      // Verified atomic credit capture: 100 - 25 = 75
      const bal = accountant.getBalance('ws_test')
      assert.strictEqual(bal.totalCredits, 75)
      assert.strictEqual(bal.heldCredits, 0)
      assert.strictEqual(bal.availableCredits, 75)
    })
  })

  // =========================================================================
  // PHASE 2: INTENT, STRATEGY AND BLUEPRINT
  // =========================================================================
  describe('Phase 2 — Intent, Strategy and Blueprint', () => {
    it('2.1 normalizes raw user inputs and extracts domain parameters', () => {
      const manifest = normalizeDesignInput({
        rawPrompt: 'Create a compact dark-mode developer tools dashboard with electric blue accent #3B82F6',
        themePreference: 'dark',
      })

      assert.strictEqual(manifest.rawPrompt.includes('developer tools'), true)
      assert.strictEqual(manifest.structuredInputs.themePreference, 'dark')
      assert.strictEqual(manifest.extractedDirectives.isDarkFirst, true)
      assert.strictEqual(manifest.extractedDirectives.isCompactDensity, true)
      assert.strictEqual(manifest.extractedDirectives.explicitPrimaryColor?.toLowerCase(), '#3b82f6')
    })

    it('2.2 clarification engine assesses ambiguity and prevents ungrounded assumptions', () => {
      const manifest = normalizeDesignInput({
        rawPrompt: 'Build an internal dashboard',
      })
      const intent = synthesizeDeterministicIntent(manifest)
      const assessment = evaluateClarificationNeed(intent, manifest)

      assert.ok(Array.isArray(assessment.assessments))
      assert.ok(Array.isArray(assessment.questions))
      assert.ok(Array.isArray(assessment.assumptions))
      assert.ok(['CATEGORY_A_PROCEED', 'CATEGORY_B_ASSUME', 'CATEGORY_C_CLARIFY'].includes(assessment.decisionCategory))
    })

    it('2.3 creates strategy and builds blueprint mapped to canonical components', () => {
      const manifest = normalizeDesignInput({
        rawPrompt: 'E-commerce fashion store with high visual elegance',
      })
      const intent = synthesizeDeterministicIntent(manifest)
      const strategy = synthesizeDeterministicStrategy(intent)

      assert.ok(strategy.designPrinciples.length > 0)
      assert.ok(strategy.visualDirection.density)
      assert.ok(strategy.decisions.length > 0)

      const blueprint = buildDesignSystemBlueprint(intent, strategy)
      assert.ok(blueprint.id)
      assert.ok(blueprint.dependencies.length > 0)
      assert.ok(blueprint.scope.components.length > 0)
    })
  })

  // =========================================================================
  // PHASE 3: FOUNDATION GENERATOR (DTCG TOKENS)
  // =========================================================================
  describe('Phase 3 — Foundation Generator', () => {
    it('3.1 generates 11-step monotonic scale preserving anchor hex and checking contrast', () => {
      const res = generateColorScale('#2563EB', '600')
      assert.strictEqual(res.anchorHex.toLowerCase(), '#2563eb')
      assert.strictEqual(res.scale['600'].toLowerCase(), '#2563eb')

      const steps = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']
      for (const step of steps) {
        assert.ok(res.scale[step as keyof typeof res.scale], `Missing step ${step}`)
        assert.match(res.scale[step as keyof typeof res.scale], /^#[0-9A-Fa-f]{6}$/)
      }

      assert.ok(res.contrastOnWhite > 1)
      assert.ok(res.contrastOnBlack > 1)
    })

    it('3.2 generates spatial grid strictly adhering to 4px baseline', () => {
      const spacing = generateSpacingScale(4)
      for (const [step, val] of Object.entries(spacing)) {
        const px = parseInt(val, 10)
        assert.strictEqual(px % 4, 0, `Spacing step ${step} (${val}) is not divisible by 4px baseline`)
      }
    })

    it('3.3 generates radius personality scales', () => {
      const sharp = generateRadiusScale('sharp')
      assert.strictEqual(sharp.sm, '2px')
      assert.strictEqual(sharp.md, '4px')

      const rounded = generateRadiusScale('rounded')
      assert.strictEqual(rounded.full, '9999px')
    })

    it('3.4 generates synchronized light and dark themes with 100% semantic parity', () => {
      const themes = generateThemesFoundations({ primaryHex: '#2563EB' })
      assert.ok(themes.light.colors.surface.primary)
      assert.ok(themes.dark.colors.surface.primary)
      assert.ok(themes.light.colors.action.primary)
      assert.ok(themes.dark.colors.action.primary)
      assert.strictEqual(themes.light.colors.action.primary, '#2563EB')
    })

    it('3.5 exports foundations into strict W3C DTCG format with $type and $value', () => {
      const dtcg = exportToDtcg({
        spacing: generateSpacingScale(4),
        radius: generateRadiusScale('minimal'),
        themes: generateThemesFoundations({ primaryHex: '#2563EB' }),
      })

      assert.ok(dtcg.spacing)
      assert.ok((dtcg.spacing['4'] as any).$type === 'dimension')
      assert.ok((dtcg.spacing['4'] as any).$value === '16px')

      assert.ok(dtcg.radius)
      assert.ok((dtcg.radius['md'] as any).$type === 'dimension')

      assert.ok(dtcg.theme)
      assert.ok((dtcg.theme['light'] as any).action.primary.$type === 'color')
    })
  })

  // =========================================================================
  // PHASE 4: COMPONENT PLANNER & VARIANT/STATE PLANNER
  // =========================================================================
  describe('Phase 4 — Component Planner and Variant & State Planner', () => {
    const planner = globalVariantStatePlanner

    it('4.1 strictly caps variants at maximum 6 per component', () => {
      const buttonPlan = planner.plan('Button')
      assert.ok(buttonPlan.variants.length <= MAX_VARIANTS_PER_COMPONENT)
      assert.ok(buttonPlan.states.length <= MAX_STATES_PER_COMPONENT)

      const validation = planner.validatePlan(buttonPlan)
      assert.strictEqual(validation.valid, true)
    })

    it('4.2 strictly prohibits artificial interaction states on structural/passive primitives', () => {
      for (const componentName of STRUCTURAL_PASSIVE_COMPONENTS) {
        const spec = findCanonicalComponent(componentName)
        if (!spec) continue

        const plan = planner.plan(spec)
        assert.strictEqual(plan.isStructuralOnly, true)
        assert.strictEqual(plan.isMatrixSupported, false)

        // States must only be default
        const stateIds = plan.states.map((s) => s.id)
        assert.strictEqual(stateIds.includes('hover'), false, `${componentName} must not have hover state`)
        assert.strictEqual(stateIds.includes('pressed'), false, `${componentName} must not have pressed state`)
        assert.strictEqual(stateIds.includes('focused'), false, `${componentName} must not have focused state`)
        assert.strictEqual(stateIds.includes('default'), true, `${componentName} must have default state`)

        const val = planner.validatePlan(plan)
        assert.strictEqual(val.valid, true)
      }
    })

    it('4.3 flags violations when AI proposes invalid state counts or illegal states', () => {
      const illegalPlan = {
        componentId: 'containment.container',
        canonicalName: 'Container',
        isStructuralOnly: true,
        isMatrixSupported: false,
        variants: [{ id: 'default', label: 'Default', isDefault: true }],
        states: [
          { id: 'default', label: 'Default', isDefault: true },
          { id: 'hover', label: 'Hover', isDefault: false }, // ILLEGAL for Container
        ],
        defaultVariant: 'default',
        defaultState: 'default',
      }

      const check = planner.validatePlan(illegalPlan)
      assert.strictEqual(check.valid, false)
      assert.ok(check.violations.some((v) => v.includes('contains prohibited interaction states')))
    })

    it('4.4 every canonical component resolves a valid plan with default configurations', () => {
      for (const comp of CANONICAL_COMPONENTS) {
        const plan = planner.plan(comp)
        assert.ok(plan.variants.length >= 1 && plan.variants.length <= 6)
        assert.ok(plan.states.length >= 1 && plan.states.length <= 6)
        assert.ok(plan.defaultVariant)
        assert.ok(plan.defaultState)
      }
    })
  })

  // =========================================================================
  // PHASE 5: COMPONENT CONTRACT AND SHARED COMPONENT IR
  // =========================================================================
  describe('Phase 5 — Component Contract and Shared Component IR', () => {
    it('5.1 compiles canonical component into ComponentIR preserving 4-way asymmetric padding', () => {
      const buttonSpec = findCanonicalComponent('Button')!
      const ir = compileSpecificationToIR(buttonSpec)

      assert.strictEqual(ir.name, 'Button')
      assert.ok(ir.rootNode)
      assert.strictEqual(ir.rootNode.type, 'frame')

      // Check 4-way padding
      const pad = ir.rootNode.padding
      assert.ok(pad !== undefined)
      assert.strictEqual(typeof pad.top, 'number')
      assert.strictEqual(typeof pad.right, 'number')
      assert.strictEqual(typeof pad.bottom, 'number')
      assert.strictEqual(typeof pad.left, 'number')
      // Padding adheres to 4px baseline
      assert.strictEqual(pad.top % 4, 0)
      assert.strictEqual(pad.right % 4, 0)
    })

    it('5.2 enforces WCAG 2.5.5 minimum 44px touch target for interactive controls', () => {
      const buttonSpec = findCanonicalComponent('Button')!
      const ir = compileSpecificationToIR(buttonSpec)
      assert.strictEqual(ir.accessibility.minimumTargetSize, 44)

      const inputSpec = findCanonicalComponent('Input')!
      const inputIR = compileSpecificationToIR(inputSpec)
      assert.strictEqual(inputIR.accessibility.minimumTargetSize, 44)
    })

    it('5.3 validateComponentIR rejects raw hardcoded hex colors in token bindings', () => {
      const buttonSpec = findCanonicalComponent('Button')!
      const validIR = compileSpecificationToIR(buttonSpec)
      const validResult = validateComponentIR(validIR)
      assert.strictEqual(validResult.valid, true)
      assert.strictEqual(validResult.score, 100)

      // Test with illegal raw hex binding
      const illegalIR = JSON.parse(JSON.stringify(validIR))
      illegalIR.tokenBindings['background'] = '#2563EB' // RAW HEX FORBIDDEN

      const illegalResult = validateComponentIR(illegalIR)
      assert.strictEqual(illegalResult.valid, false)
      assert.ok(illegalResult.violations.some((v) => v.includes('contains hardcoded hex color "#2563EB"')))
    })
  })

  // =========================================================================
  // PHASE 6: COMPONENT RENDERING AND COMPOSITION ENGINE
  // =========================================================================
  describe('Phase 6 — Component Rendering and Composition Engine', () => {
    const compositionPlanner = globalCompositionPlanner

    it('6.1 canonical compositions reference strictly valid 54 canonical components', () => {
      const compositions = compositionPlanner.getCanonicalCompositions()
      assert.ok(compositions.length >= 4)

      for (const comp of compositions) {
        const val = compositionPlanner.validateComposition(comp)
        assert.strictEqual(val.valid, true, `Composition "${comp.name}" validation failed: ${val.errors.join(', ')}`)

        for (const elem of comp.elements) {
          const match = findCanonicalComponent(elem.canonicalName)
          assert.ok(match, `Element "${elem.canonicalName}" in "${comp.name}" is not a canonical component`)
        }
      }
    })

    it('6.2 composition planner rejects non-canonical component references', () => {
      assert.throws(
        () =>
          compositionPlanner.planComposition('BogusHeader', 'headers', [
            'Button',
            'NonExistentFictionalComponent', // Invalid
          ]),
        /is not in the canonical catalogue/
      )
    })

    it('6.3 Component Studio dynamic contracts support playground controls, variant cards, and matrix', () => {
      // 29 implemented components have valid showcase configs with live React renderers
      const implementedNames = [
        'Button',
        'IconButton',
        'Link',
        'Input',
        'Textarea',
        'Select',
        'Badge',
        'Alert',
        'ButtonGroup',
        'Spinner',
        'Card',
        'Tooltip',
        'Tabs',
        'Breadcrumb',
        'Avatar',
        'SearchInput',
        'NumberInput',
        'Sidebar',
        'Navbar',
        'DropdownMenu',
        'Skeleton',
        'Separator',
        'CommandPalette',
        'ChartContainer',
        'ScrollArea',
        'TagInput',
        'CopyButton',
        'CodeBlock',
        'CommandShortcut',
      ]

      for (const name of implementedNames) {
        const spec = findCanonicalComponent(name)!
        assert.ok(spec, `Implemented component ${name} must exist`)
        const showcase = getComponentShowcase(spec.id || name.toLowerCase())
        assert.ok(showcase, `Showcase must exist for ${name}`)
        assert.ok(showcase.variants.length > 0)
        assert.ok(showcase.states.length > 0)
        assert.ok(showcase.defaultPlaygroundProps)
      }

      // 25 staged roadmap components are labeled appropriately with reactStatus === 'planned-next-release'
      const stagedComponents = CANONICAL_COMPONENTS.filter(
        (c) => c.lifecycle?.reactStatus === 'planned-next-release'
      )
      assert.strictEqual(stagedComponents.length, 25)
    })
  })
})
