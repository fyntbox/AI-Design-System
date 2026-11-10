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
  selectComponentsForIntent,
} from '@ds-os/ai-engine'
import { generateReactComponent } from '@ds-os/code-generator'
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

  it('covers all 10 canonical categories in Master Specification v1.0 with at least 50 components', () => {
    assert.ok(
      CANONICAL_COMPONENTS.length >= 50,
      `Expected at least 50 components in master catalog, found ${CANONICAL_COMPONENTS.length}`
    )

    const all10Categories: ComponentCategory[] = [
      'actions',
      'forms',
      'selection',
      'navigation',
      'feedback',
      'surfaces',
      'overlays',
      'data',
      'layout',
      'advanced',
    ]

    const presentCategories = new Set(CANONICAL_COMPONENTS.map((c) => c.category))
    for (const cat of all10Categories) {
      assert.ok(presentCategories.has(cat), `Category "${cat}" must be populated in canonical catalog`)
    }
  })

  it('enforces Rule 1: dynamically selects tailored component inventory based on product intent', () => {
    // 1. General SaaS Dashboard
    const saasComps = selectComponentsForIntent({
      productType: 'SaaS Platform',
      domain: 'Cloud Infrastructure',
      rawPrompt: 'Build a modern B2B analytics dashboard',
    })
    const saasNames = saasComps.map((c) => c.name)
    assert.ok(saasNames.includes('Table'), 'SaaS must include Table')
    assert.ok(saasNames.includes('StatCard'), 'SaaS must include StatCard')
    assert.ok(saasNames.includes('Sidebar'), 'SaaS must include Sidebar')
    assert.ok(saasNames.includes('Tabs'), 'SaaS must include Tabs')
    assert.ok(saasComps.length >= 18 && saasComps.length <= 40, `SaaS inventory should be focused, got ${saasComps.length}`)

    // 2. AI-first platform
    const aiComps = selectComponentsForIntent({
      productType: 'AI SaaS',
      rawPrompt: 'AI-first generative agent assistant workspace with streaming prompt chat',
    })
    const aiNames = aiComps.map((c) => c.name)
    assert.ok(aiNames.includes('CodeBlock'), 'AI platform must include CodeBlock')
    assert.ok(aiNames.includes('CopyButton'), 'AI platform must include CopyButton')
    assert.ok(aiNames.includes('CommandShortcut'), 'AI platform must include CommandShortcut')
    assert.ok(aiNames.includes('CommandPalette'), 'AI platform must include CommandPalette')

    // 3. User keyword override
    const customComps = selectComponentsForIntent({
      rawPrompt: 'Simple app with a star rating, multi-step stepper, and file upload dropzone',
    })
    const customNames = customComps.map((c) => c.name)
    assert.ok(customNames.includes('Rating'), 'Must include Rating when mentioned in prompt')
    assert.ok(customNames.includes('Stepper'), 'Must include Stepper when mentioned in prompt')
    assert.ok(customNames.includes('FileUpload'), 'Must include FileUpload when mentioned in prompt')
  })

  it('enforces Rule 2: strictly separates primitive colors from semantic colors (zero raw hex or primitive tokens)', () => {
    for (const comp of CANONICAL_COMPONENTS) {
      if (!comp.tokens) continue
      for (const [key, tokenPath] of Object.entries(comp.tokens)) {
        // Must never contain hardcoded hex colors
        assert.ok(
          !tokenPath.startsWith('#'),
          `Component "${comp.name}" token "${key}" contains raw hex color "${tokenPath}". Must be semantic token path.`
        )
        // Must never directly reference raw primitive color scales
        assert.ok(
          !tokenPath.startsWith('primitive/color/'),
          `Component "${comp.name}" token "${key}" directly references primitive scale "${tokenPath}". Must use semantic token role.`
        )
      }
    }
  })

  it('enforces Rule 3: generates production React 19 + TypeScript code with Tailwind v4 classes', () => {
    const dummySpec = {
      name: 'Acme DS',
      version: '1.0.0',
      description: 'Test design system',
      foundations: {} as any,
      components: CANONICAL_COMPONENTS,
      motion: {} as any,
    }

    const buttonComp = findCanonicalComponent('Button')!
    const res = generateReactComponent(buttonComp, dummySpec)
    assert.ok(res.code.includes('export function Button') || res.code.includes('export const Button'))
    assert.ok(res.fileName === 'Button.tsx')
    assert.ok(res.code.includes('interface ButtonProps'))

    const searchInput = findCanonicalComponent('SearchInput')!
    const searchRes = generateReactComponent(searchInput, dummySpec)
    assert.ok(searchRes.code.includes('SearchInput'))
    assert.ok(searchRes.fileName === 'SearchInput.tsx')
  })
})

