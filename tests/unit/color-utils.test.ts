import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  hexToRgb,
  rgbToHsl,
  getContrastRatio,
  checkWcagCompliance,
} from '../../packages/design-core/src/utilities/color-utils'

describe('color-utils', () => {
  it('correctly converts hex to RGB', () => {
    assert.deepEqual(hexToRgb('#ffffff'), { r: 255, g: 255, b: 255 })
    assert.deepEqual(hexToRgb('#000000'), { r: 0, g: 0, b: 0 })
    assert.deepEqual(hexToRgb('#121212'), { r: 18, g: 18, b: 18 })
  })

  it('correctly converts 3-character hex to RGB', () => {
    assert.deepEqual(hexToRgb('#fff'), { r: 255, g: 255, b: 255 })
    assert.deepEqual(hexToRgb('#000'), { r: 0, g: 0, b: 0 })
  })

  it('calculates exact black-on-white contrast ratio', () => {
    const ratio = getContrastRatio('#000000', '#ffffff')
    assert.equal(ratio, 21)
  })

  it('calculates equal color contrast ratio as 1', () => {
    const ratio = getContrastRatio('#ffffff', '#ffffff')
    assert.equal(ratio, 1)
  })

  it('validates WCAG AA & AAA compliance for dark text on white', () => {
    const result = checkWcagCompliance('#121212', '#ffffff')
    assert.ok(result.ratio > 15)
    assert.equal(result.level, 'AAA')
    assert.equal(result.isAccessible, true)
  })

  it('identifies failing contrast for low-contrast pairs', () => {
    const result = checkWcagCompliance('#cccccc', '#ffffff')
    assert.equal(result.isAccessible, false)
    assert.equal(result.level, 'FAIL')
  })
})
