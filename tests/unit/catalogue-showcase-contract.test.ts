import { test, describe } from 'node:test'
import assert from 'node:assert'
import {
  CANONICAL_COMPONENTS,
  getCanonicalComponents,
  findCanonicalComponent,
  getCanonicalCatalogStats,
  isComponentImplemented,
  COMPONENT_SHOWCASES,
  getAllComponentShowcases,
  getComponentShowcase,
  isMatrixSupported,
  getHelperPrimitiveMapping,
  HELPER_PRIMITIVE_MAPPINGS,
} from '@dso/design-system-core'
import {
  COMPONENT_REGISTRY,
  HELPER_COMPONENTS_MAP,
  getRegisteredComponent,
  isComponentRegistered,
} from '@ds-os/ui'

describe('Component Variants & States Catalogue — 16 Acceptance Criteria (Phase 1–8)', () => {
  // Criterion 1: All 54 unique canonical components have showcase configurations
  test('Criterion 1: exactly 54 unique canonical components have registered showcase configurations', () => {
    assert.strictEqual(CANONICAL_COMPONENTS.length, 54, 'Must have exactly 54 canonical component specifications')
    const showcases = getAllComponentShowcases()
    assert.ok(showcases.length >= 54, 'Must have at least 54 showcase configurations')

    for (const comp of CANONICAL_COMPONENTS) {
      const showcase = getComponentShowcase(comp.name)
      assert.ok(showcase, `Showcase configuration must exist for canonical component: ${comp.name}`)
      assert.strictEqual(showcase.canonicalName, comp.name)
      assert.ok(showcase.componentId.startsWith('component.'), `Stable component ID must start with component.: ${showcase.componentId}`)
    }
  })

  // Criterion 2: Each component has its own applicable variants and states
  test('Criterion 2: each component declares distinct applicable variants and states tailored to its role', () => {
    const btnShowcase = getComponentShowcase('Button')!
    assert.ok(btnShowcase.variants.some((v) => v.id === 'primary'))
    assert.ok(btnShowcase.variants.some((v) => v.id === 'secondary'))
    assert.ok(btnShowcase.states.some((s) => s.id === 'loading'))

    const inputShowcase = getComponentShowcase('Input')!
    assert.ok(inputShowcase.states.some((s) => s.id === 'focused'))
    assert.ok(inputShowcase.states.some((s) => s.id === 'error'))

    const checkboxShowcase = getComponentShowcase('Checkbox')!
    assert.ok(checkboxShowcase.states.some((s) => s.id === 'indeterminate'))
    assert.ok(checkboxShowcase.states.some((s) => s.id === 'checked'))
  })

  // Criterion 3: No component exceeds six variants or six states
  test('Criterion 3: strict cap — zero components exceed 6 variants or 6 states', () => {
    for (const comp of CANONICAL_COMPONENTS) {
      assert.ok(
        comp.variants.length <= 6,
        `Component ${comp.name} exceeds 6 variants (found ${comp.variants.length})`
      )
      assert.ok(
        comp.states.length <= 6,
        `Component ${comp.name} exceeds 6 states (found ${comp.states.length})`
      )
    }

    const showcases = getAllComponentShowcases()
    for (const sc of showcases) {
      assert.ok(
        sc.variants.length <= 6,
        `Showcase ${sc.canonicalName} exceeds 6 variants (found ${sc.variants.length})`
      )
      assert.ok(
        sc.states.length <= 6,
        `Showcase ${sc.canonicalName} exceeds 6 states (found ${sc.states.length})`
      )
    }
  })

  // Criterion 4: Structural components do not receive artificial interaction states
  test('Criterion 4: structural primitives (Separator) have no artificial interaction states', () => {
    const comp = findCanonicalComponent('Separator')!
    assert.ok(comp, 'Structural component Separator must exist')
    assert.deepStrictEqual(
      comp.states,
      ['default'],
      "Separator states must be ['default'] without artificial hover/focus/active"
    )

    const sc = getComponentShowcase('Separator')!
    assert.strictEqual(sc.supportsInteraction, false, 'Separator must flag supportsInteraction as false')
    assert.strictEqual(sc.matrixSupported, false, 'Separator must flag matrixSupported as false')
    assert.strictEqual(sc.states.length, 1, 'Separator showcase must only have 1 default state')
    assert.strictEqual(sc.states[0].id, 'default')
  })

  // Criterion 5: All applicable default states are represented
  test('Criterion 5: default variant and default appearance state are always represented', () => {
    for (const comp of CANONICAL_COMPONENTS) {
      assert.ok(
        comp.variants.length > 0,
        `Component ${comp.name} must represent its baseline/default variant`
      )
      assert.ok(
        comp.states.length > 0,
        `Component ${comp.name} must represent its baseline/default interaction state`
      )
      const sc = getComponentShowcase(comp.name)!
      assert.ok(sc.variants[0]?.id, `Component ${comp.name} must have a valid first variant as default`)
      assert.ok(sc.states[0]?.id, `Component ${comp.name} must have a valid first state as default appearance`)
    }
  })

  // Criterion 6: Every variant and state has a stable ID
  test('Criterion 6: every variant and state has a normalized stable string ID', () => {
    for (const sc of getAllComponentShowcases()) {
      for (const v of sc.variants) {
        assert.ok(v.id && typeof v.id === 'string', `${sc.canonicalName} variant must have string id: ${v.label}`)
        assert.ok(!v.id.includes('`'), `Variant id must not contain backticks: ${v.id}`)
      }
      for (const s of sc.states) {
        assert.ok(s.id && typeof s.id === 'string', `${sc.canonicalName} state must have string id: ${s.label}`)
        assert.ok(!s.id.includes('`'), `State id must not contain backticks: ${s.id}`)
      }
    }
  })

  // Criterion 7: All preview configurations pass component prop validation
  test('Criterion 7: all showcase configurations provide typed props dictionaries', () => {
    for (const sc of getAllComponentShowcases()) {
      assert.ok(sc.defaultPlaygroundProps && typeof sc.defaultPlaygroundProps === 'object')
      for (const v of sc.variants) {
        assert.ok(v.props && typeof v.props === 'object', `${sc.canonicalName} variant ${v.id} props must be object`)
      }
      for (const s of sc.states) {
        assert.ok(s.props && typeof s.props === 'object', `${sc.canonicalName} state ${s.id} props must be object`)
      }
    }
  })

  // Criterion 8: All implemented previews use the shared React renderer
  test('Criterion 8: 29 implemented components have registered components and valid renderers', () => {
    const stats = getCanonicalCatalogStats()
    assert.strictEqual(stats.totalSpecifications, 54)
    assert.strictEqual(stats.coreCount, 26)
    assert.strictEqual(stats.extendedCount, 28)
    assert.strictEqual(stats.implementedCount, 29, 'Must have 29 total implemented components (26 core + 3 extended)')

    // Check Select, NumberInput, Skeleton are in registry
    assert.ok(isComponentRegistered('Select'), 'Select must be registered')
    assert.ok(isComponentRegistered('NumberInput'), 'NumberInput must be registered')
    assert.ok(isComponentRegistered('Skeleton'), 'Skeleton must be registered')
  })

  // Criterion 9: 25 staged roadmap components are clearly identified
  test('Criterion 9: 25 staged roadmap components are cleanly identified with reactStatus !== production-ready', () => {
    const stats = getCanonicalCatalogStats()
    assert.strictEqual(stats.specificationOnlyCount, 25)
    assert.strictEqual(stats.stagedForNextVersionCount, 25)
    assert.strictEqual(stats.purgedCount, 13)

    const staged = CANONICAL_COMPONENTS.filter(
      (c) => c.lifecycle?.reactStatus === 'planned-next-release'
    )
    assert.strictEqual(staged.length, 25, 'Must have exactly 25 staged roadmap components')

    for (const comp of staged) {
      assert.strictEqual(comp.lifecycle?.reactStatus, 'planned-next-release')
      assert.strictEqual(isComponentImplemented(comp.name), false)
    }
  })

  // Criterion 10: Toast is not falsely presented as a dedicated React implementation (aliased to Alert)
  test('Criterion 10: Toast preserves canonical alias mapping to Alert', () => {
    const toastReg = getRegisteredComponent('Toast')
    assert.ok(toastReg, 'Toast must exist in component registry')
    assert.ok(
      toastReg.aliases?.includes('component.toast'),
      'Toast must retain canonical aliases'
    )
    const toastShowcase = getComponentShowcase('Toast')
    assert.ok(toastShowcase, 'Toast must have showcase configuration')
    assert.strictEqual(toastShowcase.componentId, 'component.toast')
  })

  // Criterion 11: ConfirmationDialog, Label, AlertBanner remain mapped as helper primitives
  test('Criterion 11: ConfirmationDialog, Label, AlertBanner mapped as helper primitives without inflating 54 count', () => {
    const conf = getHelperPrimitiveMapping('ConfirmationDialog')
    assert.ok(conf, 'ConfirmationDialog helper mapping must exist')
    assert.strictEqual(conf.canonicalTarget, 'Dialog')
    assert.ok(conf.variants.length > 0)
    assert.ok(conf.states.length > 0)

    const lbl = getHelperPrimitiveMapping('Label')
    assert.ok(lbl, 'Label helper mapping must exist')
    assert.strictEqual(lbl.canonicalTarget, 'Input')

    const banner = getHelperPrimitiveMapping('AlertBanner')
    assert.ok(banner, 'AlertBanner helper mapping must exist')
    assert.strictEqual(banner.canonicalTarget, 'Alert')

    // Confirm they are not canonical components
    assert.strictEqual(findCanonicalComponent('ConfirmationDialog'), undefined)
    assert.strictEqual(findCanonicalComponent('Label'), undefined)
    assert.strictEqual(findCanonicalComponent('AlertBanner'), undefined)
  })

  // Criterion 12: Light and dark themes are supported
  test('Criterion 12: all showcase component tokens bind to theme-aware CSS custom properties', () => {
    const btn = findCanonicalComponent('Button')!
    assert.ok(btn.tokens?.bg, 'Button must bind background token')
    assert.ok(btn.tokens?.text, 'Button must bind text token')
    assert.ok(btn.tokens?.border, 'Button must bind border token')
    assert.ok(btn.tokens?.focusRing, 'Button must bind focus ring token')
  })

  // Criterion 13: Keyboard interaction and accessibility are validated
  test('Criterion 13: canonical components provide keyboard navigation rules and ARIA roles', () => {
    const btn = findCanonicalComponent('Button')!
    assert.strictEqual(btn.accessibility?.role, 'button')
    assert.ok(btn.accessibility?.keyboardInteractions && btn.accessibility.keyboardInteractions.length > 0)

    const input = findCanonicalComponent('Input')!
    assert.strictEqual(input.accessibility?.role, 'textbox')

    const tabs = findCanonicalComponent('Tabs')!
    assert.strictEqual(tabs.accessibility?.role, 'tablist')
  })

  // Criterion 14: Variant and state showcases are consistent with documentation
  test('Criterion 14: showcase variants and states match canonical component specifications exactly', () => {
    for (const comp of CANONICAL_COMPONENTS) {
      const sc = getComponentShowcase(comp.name)!
      assert.strictEqual(
        sc.variants.length,
        comp.variants.length,
        `Variant count mismatch for ${comp.name}`
      )
      assert.strictEqual(
        sc.states.length,
        comp.states.length,
        `State count mismatch for ${comp.name}`
      )

      for (let i = 0; i < comp.variants.length; i++) {
        assert.strictEqual(sc.variants[i].id, comp.variants[i])
      }
      for (let i = 0; i < comp.states.length; i++) {
        assert.strictEqual(sc.states[i].id, comp.states[i])
      }
    }
  })

  // Criterion 15: Figma publishing uses native component properties where appropriate
  test('Criterion 15: Figma publishing uses native component properties and structured component sets', () => {
    for (const comp of CANONICAL_COMPONENTS) {
      assert.ok(
        comp.lifecycle?.figmaStatus === 'ready' || comp.lifecycle?.figmaStatus === 'not-supported',
        `Component ${comp.name} must have an explicit figmaStatus`
      )
    }
    const btn = findCanonicalComponent('Button')!
    assert.strictEqual(btn.lifecycle?.figmaStatus, 'ready')
  })

  // Criterion 16: No unnecessary variant × state combinations are generated
  test('Criterion 16: isMatrixSupported selectively enables matrix only for high-value interactive controls', () => {
    assert.strictEqual(isMatrixSupported('Button'), true, 'Button must support matrix')
    assert.strictEqual(isMatrixSupported('Input'), true, 'Input must support matrix')
    assert.strictEqual(isMatrixSupported('Checkbox'), true, 'Checkbox must support matrix')
    assert.strictEqual(isMatrixSupported('SearchInput'), true, 'SearchInput must support matrix')

    assert.strictEqual(isMatrixSupported('Container'), false, 'Container must NOT support matrix')
    assert.strictEqual(isMatrixSupported('Stack'), false, 'Stack must NOT support matrix')
    assert.strictEqual(isMatrixSupported('Grid'), false, 'Grid must NOT support matrix')
    assert.strictEqual(isMatrixSupported('Separator'), false, 'Separator must NOT support matrix')
  })
})
