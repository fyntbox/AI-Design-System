import { test, describe } from 'node:test'
import assert from 'node:assert/strict'
import {
  encryptToken,
  decryptToken,
  FigmaApiClient,
} from '../../packages/figma-adapter/src/index'

describe('Figma Connection & OAuth Setup (Phase 2)', () => {
  const TEST_KEY = '0123456789abcdef0123456789abcdef' // 32 bytes

  test('encryptToken and decryptToken provide lossless round-trip encryption', () => {
    const originalToken = 'figd_test_access_token_1234567890abcdef'
    const encrypted = encryptToken(originalToken, TEST_KEY)

    assert.notEqual(encrypted, originalToken)
    assert.match(encrypted, /^[0-9a-f]{24}:[0-9a-f]{32}:[0-9a-f]+$/)

    const decrypted = decryptToken(encrypted, TEST_KEY)
    assert.equal(decrypted, originalToken)
  })

  test('decryptToken throws an error on corrupted ciphertext or auth tag', () => {
    const originalToken = 'figd_secure_token'
    const encrypted = encryptToken(originalToken, TEST_KEY)
    const [iv, tag, data] = encrypted.split(':')

    // Tamper with data deterministically
    const flippedTag = tag.slice(0, -2) + (tag.slice(-2) === '00' ? 'ff' : '00')
    const corrupted = `${iv}:${flippedTag}:${data}`
    assert.throws(() => decryptToken(corrupted, TEST_KEY))
  })

  test('decryptToken rejects invalid format payloads', () => {
    assert.throws(() => decryptToken('invalid-format-string', TEST_KEY))
    assert.equal(decryptToken('', TEST_KEY), '')
  })

  test('FigmaApiClient initializes with custom config', () => {
    const client = new FigmaApiClient({
      baseUrl: 'https://api.figma.com',
      timeoutMs: 5000,
      maxRetries: 2,
    })
    assert.ok(client)
    assert.equal(typeof client.exchangeOAuthCode, 'function')
    assert.equal(typeof client.getCurrentUser, 'function')
    assert.equal(typeof client.getFile, 'function')
  })

  test('exchangeOAuthCode rejects when client credentials are missing', async () => {
    const client = new FigmaApiClient()
    await assert.rejects(
      async () => {
        await client.exchangeOAuthCode('test_code', 'http://localhost:3000/callback', '', '')
      },
      {
        message: /FIGMA_CLIENT_ID and FIGMA_CLIENT_SECRET must be configured/,
      }
    )
  })
})

