import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import {
  getStableTokenId,
  getStableComponentId,
  getStableVariantId,
  normalizeComponentPadding,
  computeSpecificationHash,
  toKebabCase,
} from '../../packages/design-core/src/index'

describe('Stable Identifiers & Layout Model (Phase 1)', () => {
  test('toKebabCase handles camelCase, PascalCase, and spaced strings', () => {
    assert.equal(toKebabCase('SearchInput'), 'search-input')
    assert.equal(toKebabCase('SegmentedControl'), 'segmented-control')
    assert.equal(toKebabCase('button_primary'), 'button-primary')
    assert.equal(toKebabCase('Button Primary Action'), 'button-primary-action')
  })

  test('getStableTokenId produces deterministic dot-separated IDs', () => {
    assert.equal(
      getStableTokenId('primitive', 'color/primary/600'),
      'primitive.color.primary.600'
    )
    assert.equal(
      getStableTokenId('semantic', 'color/surface/canvas', 'dark'),
      'semantic.dark.color.surface.canvas'
    )
    assert.equal(
      getStableTokenId('semantic', '{color/action/primary/background}'),
      'semantic.color.action.primary.background'
    )
    assert.equal(
      getStableTokenId('primitive', 'spacing/4'),
      'primitive.spacing.4'
    )
  })

  test('getStableComponentId and getStableVariantId generate predictable IDs', () => {
    assert.equal(getStableComponentId('SearchInput'), 'component.search-input')
    assert.equal(getStableComponentId('Button'), 'component.button')

    assert.equal(
      getStableVariantId('Button', 'primary', 'md', 'hover'),
      'component.button.primary.md.hover'
    )
    assert.equal(
      getStableVariantId('AlertDialog', 'danger', 'lg', 'default'),
      'component.alert-dialog.danger.lg.default'
    )
  })

  test('normalizeComponentPadding strictly preserves asymmetric 4-direction padding', () => {
    // 1. Explicit 4-directional padding
    const explicit = normalizeComponentPadding({
      padding: { top: 12, right: 24, bottom: 8, left: 16 },
    })
    assert.deepEqual(explicit, { top: 12, right: 24, bottom: 8, left: 16 })

    // 2. Symmetric paddingX and paddingY
    const symmetric = normalizeComponentPadding({
      paddingX: '16px',
      paddingY: 8,
    })
    assert.deepEqual(symmetric, { top: 8, right: 16, bottom: 8, left: 16 })

    // 3. Fallback when undefined
    const fallback = normalizeComponentPadding(undefined)
    assert.deepEqual(fallback, { top: 0, right: 0, bottom: 0, left: 0 })
  })

  test('computeSpecificationHash produces consistent hash regardless of key order', () => {
    const objA = {
      name: 'Design System',
      version: '1.0.0',
      foundations: { colors: { primary: '#635BFF' }, spacing: { unit: 4 } },
    }
    const objB = {
      version: '1.0.0',
      foundations: { spacing: { unit: 4 }, colors: { primary: '#635BFF' } },
      name: 'Design System',
    }

    const hashA = computeSpecificationHash(objA)
    const hashB = computeSpecificationHash(objB)

    assert.equal(hashA, hashB)
    assert.equal(typeof hashA, 'string')
    assert.equal(hashA.length, 16)
  })
})

