import { randomBytes, createCipheriv, createDecipheriv } from 'node:crypto'

const ALGORITHM = 'aes-256-gcm'
const IV_LENGTH = 12
const TAG_LENGTH = 16

/**
 * Returns a 32-byte Buffer from the provided key string or environment fallback.
 */
function getDerivedKey(customKey?: string): Buffer {
  const rawKey = customKey || process.env.FIGMA_ENCRYPTION_KEY || 'default-dev-figma-secret-key-32b!!'
  // Ensure exactly 32 bytes via sha256 or padding
  if (rawKey.length === 32) {
    return Buffer.from(rawKey, 'utf8')
  }
  const { createHash } = require('node:crypto')
  return createHash('sha256').update(rawKey).digest()
}

/**
 * Encrypts an OAuth token string using AES-256-GCM.
 * Output format: "hex(iv):hex(authTag):hex(encryptedContent)"
 */
export function encryptToken(plainText: string, customKey?: string): string {
  if (!plainText) return ''
  const key = getDerivedKey(customKey)
  const iv = randomBytes(IV_LENGTH)
  const cipher = createCipheriv(ALGORITHM, key, iv)

  let encrypted = cipher.update(plainText, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  const authTag = cipher.getAuthTag()

  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`
}

/**
 * Decrypts an encrypted token string using AES-256-GCM.
 */
export function decryptToken(cipherText: string, customKey?: string): string {
  if (!cipherText) return ''
  const parts = cipherText.split(':')
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted token payload format')
  }

  const [ivHex, authTagHex, encryptedHex] = parts
  if (!ivHex || !authTagHex || !encryptedHex) {
    throw new Error('Invalid encrypted token payload components')
  }

  const key = getDerivedKey(customKey)
  const iv = Buffer.from(ivHex, 'hex')
  const authTag = Buffer.from(authTagHex, 'hex')

  const decipher = createDecipheriv(ALGORITHM, key, iv)
  decipher.setAuthTag(authTag)

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, 'hex')),
    decipher.final(),
  ]).toString('utf8')

  return decrypted
}

/**
 * Generates OAuth 2.0 PKCE code verifier and SHA-256 challenge.
 */
export function generatePkcePair(): {
  codeVerifier: string
  codeChallenge: string
  codeChallengeMethod: 'S256'
} {
  const codeVerifier = randomBytes(32).toString('base64url')
  const { createHash } = require('node:crypto')
  const codeChallenge = createHash('sha256').update(codeVerifier).digest('base64url')
  return {
    codeVerifier,
    codeChallenge,
    codeChallengeMethod: 'S256',
  }
}

export const encryptFigmaToken = encryptToken
export const decryptFigmaToken = decryptToken

