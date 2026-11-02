import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  isTokenAlias,
  normalizeReferencePath,
  resolveTokenValue,
  CircularReferenceError,
  UnresolvedTokenReferenceError,
} from '../../packages/design-core/src/utilities/token-resolver'

describe('token-resolver', () => {
  it('detects alias strings', () => {
    assert.equal(isTokenAlias('{primitive.color.gray.950}'), true)
    assert.equal(isTokenAlias('{color/text/primary}'), true)
    assert.equal(isTokenAlias('#ffffff'), false)
    assert.equal(isTokenAlias(16), false)
  })

  it('normalizes alias reference paths', () => {
    assert.equal(
      normalizeReferencePath('{primitive.color.gray.950}'),
      'primitive/color/gray/950'
    )
    assert.equal(normalizeReferencePath('{color/text/primary}'), 'color/text/primary')
  })

  it('resolves direct alias to primitive value', () => {
    const dictionary = {
      'primitive/color/gray/950': '#0a0a0a',
      'color/text/primary': '{primitive.color.gray.950}',
    }

    const resolved = resolveTokenValue(dictionary['color/text/primary'], dictionary)
    assert.equal(resolved, '#0a0a0a')
  })

  it('resolves chained transitive aliases', () => {
    const dictionary = {
      'primitive/color/gray/950': '#0a0a0a',
      'color/text/primary': '{primitive.color.gray.950}',
      'button/primary/foreground': '{color/text/primary}',
    }

    const resolved = resolveTokenValue(dictionary['button/primary/foreground'], dictionary)
    assert.equal(resolved, '#0a0a0a')
  })

  it('throws CircularReferenceError on circular dependencies', () => {
    const circularDict = {
      'token/a': '{token.b}',
      'token/b': '{token.a}',
    }

    assert.throws(
      () => resolveTokenValue(circularDict['token/a'], circularDict),
      CircularReferenceError
    )
  })

  it('throws UnresolvedTokenReferenceError when reference target does not exist', () => {
    const brokenDict = {
      'token/a': '{non.existent.token}',
    }

    assert.throws(
      () => resolveTokenValue(brokenDict['token/a'], brokenDict),
      UnresolvedTokenReferenceError
    )
  })
})
