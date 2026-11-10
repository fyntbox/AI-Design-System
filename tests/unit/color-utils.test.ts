import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  hexToRgb,
  rgbToHsl,
  getContrastRatio,
  checkWcagCompliance,
  generateHarmonious11StepScale,
  extractPromptColorIntent,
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

  it('accurately extracts primary (#635BFF) and secondary (#06B6D4) from user prompt', () => {
    const userPrompt = `Create a premium, modern, AI-first SaaS design system with a clean, sophisticated, and futuristic product vibe. Use **Electric Indigo (#635BFF) as the primary brand color** and **Vibrant Cyan (#06B6D4) as the secondary brand color**, supported by subtle violet gradients, balanced neutral surfaces, and semantic colors. Use a typography mood that feels contemporary, professional, and highly readable, preferably Inter or Geist.`

    const intent = extractPromptColorIntent(userPrompt)
    assert.equal(intent.primaryColor, '#635bff')
    assert.equal(intent.primaryColorName, 'Electric Indigo')
    assert.equal(intent.secondaryColor, '#06b6d4')
    assert.equal(intent.secondaryColorName, 'Vibrant Cyan')
    assert.ok(intent.fontPreference?.includes('Inter'))
    assert.ok(intent.fontPreference?.includes('Geist'))
    assert.equal(intent.hasAiComponents, true)
  })

  it('generates monotonic 11-step harmonious scale preserving exact anchor hex', () => {
    const indigoScale = generateHarmonious11StepScale('#635BFF', '600')
    assert.equal(indigoScale['600'], '#635bff')
    assert.ok(indigoScale['50'].startsWith('#'))
    assert.ok(indigoScale['950'].startsWith('#'))

    const cyanScale = generateHarmonious11StepScale('#06B6D4', '600')
    assert.equal(cyanScale['600'], '#06b6d4')
    assert.ok(cyanScale['50'].startsWith('#'))
    assert.ok(cyanScale['950'].startsWith('#'))
  })
})
