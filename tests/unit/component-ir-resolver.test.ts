import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import {
  componentResolver,
  compileSpecificationToIR,
  resolveComponentCapabilities,
  UNIVERSAL_CAPABILITIES,
  type ComponentIR,
} from '@dso/component-engine'
import { CANONICAL_COMPONENTS, findCanonicalComponent } from '@dso/design-system-core'

describe('Step 3: Universal Component Contract & Component IR', () => {
  test('compiles canonical Button specification into valid ComponentIR', () => {
    const buttonSpec = findCanonicalComponent('Button')
    assert.ok(buttonSpec, 'Button specification must exist')

    const ir = compileSpecificationToIR(buttonSpec)
    assert.strictEqual(ir.name, 'Button')
    assert.strictEqual(ir.namespace, 'core')
    assert.strictEqual(ir.category, 'actions')
    assert.strictEqual(ir.rootNode.type, 'frame')
    assert.ok(ir.rootNode.children.length >= 2, 'Must include leading icon and label')

    // Touch target compliance
    assert.strictEqual(ir.accessibility.minimumTargetSize, 44, 'Interactive control must enforce >=44px touch target')
    assert.strictEqual(ir.accessibility.focusable, true)

    // Token bindings
    assert.ok(ir.tokenBindings.bg, 'Must declare background token binding')
    assert.ok(ir.tokenBindings.text, 'Must declare text token binding')
  })

  test('normalizes 4-way padding adhering to 4px baseline scale', () => {
    const cardSpec = findCanonicalComponent('Card')
    assert.ok(cardSpec)

    const ir = compileSpecificationToIR(cardSpec)
    assert.ok(typeof ir.rootNode.padding.top === 'number')
    assert.ok(typeof ir.rootNode.padding.right === 'number')
    assert.ok(typeof ir.rootNode.padding.bottom === 'number')
    assert.ok(typeof ir.rootNode.padding.left === 'number')
    assert.strictEqual(ir.rootNode.padding.top % 4, 0, 'Padding top must align to 4px baseline')
  })

  test('resolves capabilities correctly for action and form controls', () => {
    const buttonSpec = findCanonicalComponent('Button')
    const buttonReport = resolveComponentCapabilities(buttonSpec!)
    assert.ok(buttonReport.declaredCapabilities.some((c) => c.id === 'action.click'))
    assert.strictEqual(buttonReport.reactFeasibility, 'ready')

    const numberInputSpec = findCanonicalComponent('NumberInput')
    const numberReport = resolveComponentCapabilities(numberInputSpec!)
    assert.ok(numberReport.declaredCapabilities.some((c) => c.id === 'form.numeric-stepper'))
    assert.strictEqual(numberReport.reactFeasibility, 'ready')

    // Staged roadmap component (e.g. PasswordInput)
    const passwordInputSpec = findCanonicalComponent('PasswordInput')
    assert.ok(passwordInputSpec)
    const pwReport = resolveComponentCapabilities(passwordInputSpec)
    assert.ok(pwReport.declaredCapabilities.some((c) => c.id === 'form.text-entry'))
    assert.strictEqual(pwReport.reactFeasibility, 'requires-implementation')
  })

  test('UniversalComponentResolver resolves all 54 specifications with accurate metadata', () => {
    const metrics = componentResolver.getEcosystemMetrics()
    assert.strictEqual(metrics.totalUniqueSpecifications, 54, 'Must report exactly 54 unique specifications')
    assert.strictEqual(metrics.totalImplementedComponents, 29, 'Must report exactly 29 implemented components')
    assert.strictEqual(metrics.coreProductionComponents, 26, 'Must report exactly 26 core components')
    assert.strictEqual(metrics.extendedImplementedComponents, 3, 'Must report exactly 3 extended implemented components')
    assert.strictEqual(metrics.specificationOnlyComponents, 25, 'Must report exactly 25 specification-only / staged components')
    assert.strictEqual(metrics.consolidatedDuplicateSpecifications, 12, 'Must report 12 consolidated duplicates')

    // Resolve core component
    const resolvedBtn = componentResolver.resolveComponent('core.button')
    assert.ok(resolvedBtn)
    assert.strictEqual(resolvedBtn.name, 'Button')
    assert.strictEqual(resolvedBtn.namespace, 'core')
    assert.strictEqual(resolvedBtn.isImplemented, true)
    assert.strictEqual(resolvedBtn.reactStatus, 'production-ready')

    // Resolve extended implemented component
    const resolvedSelect = componentResolver.resolveComponent('Select')
    assert.ok(resolvedSelect)
    assert.strictEqual(resolvedSelect.name, 'Select')
    assert.strictEqual(resolvedSelect.namespace, 'extended')
    assert.strictEqual(resolvedSelect.isImplemented, true)
    assert.strictEqual(resolvedSelect.reactStatus, 'production-ready')

    // Resolve staged roadmap component
    const resolvedTable = componentResolver.resolveComponent('Table')
    assert.ok(resolvedTable)
    assert.strictEqual(resolvedTable.name, 'Table')
    assert.strictEqual(resolvedTable.namespace, 'extended')
    assert.strictEqual(resolvedTable.isImplemented, false)
    assert.strictEqual(resolvedTable.reactStatus, 'planned-next-release')
  })
})

