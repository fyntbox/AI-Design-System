import { describe, it } from 'node:test'
import assert from 'node:assert'
import {
  CANONICAL_COMPONENTS,
  getCanonicalComponents,
  findCanonicalComponent,
  ComponentSpecificationSchema,
  type ComponentCategory,
} from '@ds-os/design-core'
import {
  generateComponentSpecification,
  regenerateComponentSpecification,
} from '@ds-os/ai-engine'
import { buildComponentPrompt } from '@ds-os/ai-prompts'

describe('component-studio (Phase 5)', () => {
  it('includes at least 20 components covering all 6 PRD §8.1 categories', () => {
    assert.ok(CANONICAL_COMPONENTS.length >= 20, `Expected >= 20 components, got ${CANONICAL_COMPONENTS.length}`)

    const requiredCategories: ComponentCategory[] = [
      'actions',
      'forms',
      'feedback',
      'surfaces',
      'navigation',
      'data',
    ]

    const presentCategories = new Set(CANONICAL_COMPONENTS.map((c) => c.category))
    for (const cat of requiredCategories) {
      assert.ok(presentCategories.has(cat), `Category "${cat}" must be present in canonical components`)
    }
  })

  it('validates every canonical component against ComponentSpecificationSchema', () => {
    for (const comp of CANONICAL_COMPONENTS) {
      const parsed = ComponentSpecificationSchema.safeParse(comp)
      assert.ok(
        parsed.success,
        `Component "${comp.name}" failed schema validation: ${JSON.stringify(parsed.error?.format())}`
      )
    }
  })

  it('filters components by category and search keyword correctly', () => {
    const actionComps = getCanonicalComponents({ category: 'actions' })
    assert.ok(actionComps.length >= 4)
    for (const c of actionComps) {
      assert.strictEqual(c.category, 'actions')
    }

    const searchRes = getCanonicalComponents({ query: 'button' })
    assert.ok(searchRes.length >= 2)
    assert.ok(searchRes.some((c) => c.name === 'Button'))
    assert.ok(searchRes.some((c) => c.name === 'IconButton'))
  })

  it('finds single components case-insensitively', () => {
    const btn = findCanonicalComponent('button')
    assert.ok(btn)
    assert.strictEqual(btn.name, 'Button')

    const input = findCanonicalComponent('INPUT')
    assert.ok(input)
    assert.strictEqual(input.name, 'Input')

    const notFound = findCanonicalComponent('NonExistentWidget')
    assert.strictEqual(notFound, undefined)
  })

  it('generates component specification deterministically when unconfigured', async () => {
    const res = await generateComponentSpecification('Button', { category: 'actions' })
    assert.ok(res.data)
    assert.strictEqual(res.data.name, 'Button')
    assert.ok(res.data.variants.includes('primary'))
    assert.ok(res.data.sizes.includes('md'))
  })

  it('regenerates single component with custom instructions without breaking spec', async () => {
    const res = await regenerateComponentSpecification(
      'Button',
      'Add ghost-danger variant and increase border radius'
    )
    assert.ok(res.data)
    assert.strictEqual(res.data.name, 'Button')
    assert.ok(res.data.description?.includes('Refined'))
  })

  it('builds structured prompt with anatomy and accessibility guidelines', () => {
    const prompt = buildComponentPrompt({
      componentName: 'Dialog',
      category: 'surfaces',
      instructions: 'Ensure full keyboard focus trapping',
    })

    assert.ok(prompt.system.includes('ComponentSpecificationSchema'))
    assert.ok(prompt.user.includes('Dialog'))
    assert.ok(prompt.user.includes('surfaces'))
    assert.ok(prompt.user.includes('Ensure full keyboard focus trapping'))
  })
})

