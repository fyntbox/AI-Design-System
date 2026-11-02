import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  isValidTokenPath,
  pathToCssVar,
  pathToFigmaVar,
  pathToSegments,
  segmentsToPath,
} from '../../packages/design-core/src/utilities/naming-utils'

describe('naming-utils', () => {
  it('validates standard slash-separated token paths', () => {
    assert.equal(isValidTokenPath('color/text/primary'), true)
    assert.equal(isValidTokenPath('spacing/4'), true)
    assert.equal(isValidTokenPath('radius/md'), true)
    assert.equal(isValidTokenPath('typography/heading/xl'), true)
  })

  it('rejects invalid token paths', () => {
    assert.equal(isValidTokenPath(''), false)
    assert.equal(isValidTokenPath('/leading/slash'), false)
    assert.equal(isValidTokenPath('trailing/slash/'), false)
  })

  it('converts token paths to CSS variables', () => {
    assert.equal(pathToCssVar('color/text/primary'), '--color-text-primary')
    assert.equal(pathToCssVar('spacing/4'), '--spacing-4')
    assert.equal(pathToCssVar('radius/md'), '--radius-md')
  })

  it('converts token paths to Figma variables', () => {
    assert.equal(pathToFigmaVar('Color/Text/Primary'), 'color/text/primary')
  })

  it('converts between paths and segment arrays', () => {
    const segments = pathToSegments('color/text/primary')
    assert.deepEqual(segments, ['color', 'text', 'primary'])
    assert.equal(segmentsToPath(segments), 'color/text/primary')
  })
})
