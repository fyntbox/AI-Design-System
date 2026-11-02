import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import {
  generateSpacingScale,
  generateRadiusScale,
  generateGridTokens,
} from '@ds-os/design-tokens'

describe('deterministic-generators', () => {
  test('generates valid 4px-base spacing scale', () => {
    const scale = generateSpacingScale()
    assert.equal(scale['space/1']?.$value, '4px')
    assert.equal(scale['space/2']?.$value, '8px')
    assert.equal(scale['space/3']?.$value, '12px')
    assert.equal(scale['space/4']?.$value, '16px')
    assert.equal(scale['space/6']?.$value, '24px')
    assert.equal(scale['space/8']?.$value, '32px')
    assert.equal(scale['space/16']?.$value, '64px')
  })

  test('generates radius scales for all defined presets', () => {
    const subtle = generateRadiusScale('subtle')
    assert.equal(subtle['radius/sm']?.$value, '4px')
    assert.equal(subtle['radius/md']?.$value, '8px')
    assert.equal(subtle['radius/lg']?.$value, '12px')
    assert.equal(subtle['radius/full']?.$value, '9999px')

    const sharp = generateRadiusScale('sharp')
    assert.equal(sharp['radius/md']?.$value, '4px')

    const rounded = generateRadiusScale('rounded')
    assert.equal(rounded['radius/md']?.$value, '10px')
  })

  test('generates responsive grid breakpoints & column definitions', () => {
    const grid = generateGridTokens()
    assert.equal(grid['breakpoint/sm']?.$value, '640px')
    assert.equal(grid['breakpoint/md']?.$value, '768px')
    assert.equal(grid['breakpoint/lg']?.$value, '1024px')
    assert.equal(grid['grid/lg/columns']?.$value, 12)
    assert.equal(grid['grid/sm/columns']?.$value, 4)
  })
})

