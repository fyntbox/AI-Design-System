import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  MotionFoundationsSchema,
  MotionSpecificationSchema,
} from '@ds-os/design-core'
import {
  generateMotionFoundations,
  CANONICAL_MOTION_SPECS,
  motionTokensToCssVariables,
  DEFAULT_MOTION_DURATIONS,
  DEFAULT_MOTION_EASINGS,
  DEFAULT_MOTION_SPRINGS,
} from '@ds-os/design-tokens'
import {
  generateMotionSpecification,
  regenerateMotionSpecification,
} from '@ds-os/ai-engine'
import { buildMotionPrompt } from '@ds-os/ai-prompts'

describe('motion-studio (Phase 6)', () => {
  it('generates complete motion foundations matching MotionFoundationsSchema', () => {
    const foundations = generateMotionFoundations()
    const parsed = MotionFoundationsSchema.safeParse(foundations)
    assert.ok(
      parsed.success,
      `Motion foundations failed schema validation: ${JSON.stringify(parsed.error?.format())}`
    )
    assert.strictEqual(foundations.durations.fast, '150ms')
    assert.strictEqual(foundations.durations.normal, '250ms')
    assert.ok(foundations.springs.standard.stiffness > 0)
  })

  it('validates every canonical motion spec against MotionSpecificationSchema with mandatory reducedMotion', () => {
    assert.ok(CANONICAL_MOTION_SPECS.length >= 8, 'Expected at least 8 canonical motion specs')

    for (const spec of CANONICAL_MOTION_SPECS) {
      const parsed = MotionSpecificationSchema.safeParse(spec)
      assert.ok(
        parsed.success,
        `Motion spec "${spec.name}" failed schema validation: ${JSON.stringify(parsed.error?.format())}`
      )

      // Mandatory prefers-reduced-motion fallback check
      assert.ok(
        spec.reducedMotion !== undefined,
        `Motion spec "${spec.name}" must define a reducedMotion property`
      )
    }
  })

  it('generates valid CSS variables containing duration, easing, and spring annotations', () => {
    const foundations = generateMotionFoundations()
    const css = motionTokensToCssVariables(foundations)

    assert.ok(css.includes(':root {'))
    assert.ok(css.includes('--motion-duration-fast: 150ms;'))
    assert.ok(css.includes('--motion-easing-ease-out:'))
    assert.ok(css.includes('--motion-spring-standard-stiffness:'))
  })

  it('generates motion specification deterministically when unconfigured', async () => {
    const res = await generateMotionSpecification('Button', 'hover')
    assert.ok(res.data)
    assert.strictEqual(res.data.trigger, 'hover')
    assert.strictEqual(res.data.componentName, 'Button')
    assert.ok(res.data.duration)
  })

  it('regenerates motion specification with custom refinement instructions', async () => {
    const res = await regenerateMotionSpecification(
      'Dialog',
      'mount',
      'Make the modal entry extra bouncy and playful'
    )
    assert.ok(res.data)
    assert.strictEqual(res.data.trigger, 'mount')
    assert.strictEqual(res.data.componentName, 'Dialog')
    assert.ok(res.data.spring)
    assert.strictEqual(res.data.spring?.stiffness, 280) // bouncy
  })

  it('builds structured prompt enforcing reduced-motion and physics guidelines', () => {
    const prompt = buildMotionPrompt({
      componentName: 'Drawer',
      interactionType: 'mount',
      instructions: 'Smooth edge deceleration',
    })

    assert.ok(prompt.system.includes('MotionSpecificationSchema'))
    assert.ok(prompt.system.includes('reducedMotion'))
    assert.ok(prompt.user.includes('Drawer'))
    assert.ok(prompt.user.includes('mount'))
    assert.ok(prompt.user.includes('Smooth edge deceleration'))
  })
})

