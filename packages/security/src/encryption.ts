import { randomBytes, createCipheriv, createDecipheriv, createHash } from 'node:crypto'

const ALGORITHM = 'aes-256-gcm'
const IV_LENGTH = 12
const TAG_LENGTH = 16

function getDerivedKey(customKey?: string): Buffer {
  const rawKey =
    customKey ||
    process.env.APP_ENCRYPTION_SECRET ||
    process.env.FIGMA_ENCRYPTION_KEY ||
    'default-32-byte-secret-key-ds-os-prod!!'

  if (rawKey.length === 32) {
    return Buffer.from(rawKey, 'utf8')
  }
  return createHash('sha256').update(rawKey).digest()
}

/**
 * Encrypts sensitive secrets (API keys, OAuth tokens) using AES-256-GCM.
 * Output format: "hex(iv):hex(authTag):hex(encryptedContent)"
 */
export function encryptSecret(plainText: string, secretKey?: string): string {
  if (!plainText) return ''
  const key = getDerivedKey(secretKey)
  const iv = randomBytes(IV_LENGTH)
  const cipher = createCipheriv(ALGORITHM, key, iv)

  let encrypted = cipher.update(plainText, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  const authTag = cipher.getAuthTag()

  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`
}

/**
 * Decrypts ciphertext encrypted with AES-256-GCM.
 */
export function decryptSecret(cipherText: string, secretKey?: string): string {
  if (!cipherText) return ''
  const parts = cipherText.split(':')
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted payload format. Expected iv:authTag:ciphertext')
  }

  const [ivHex, authTagHex, encryptedHex] = parts
  if (!ivHex || !authTagHex || !encryptedHex) {
    throw new Error('Missing encryption component in payload')
  }

  const key = getDerivedKey(secretKey)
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
 * Generates a one-way deterministic SHA-256 hash for secure secret lookup and indexing.
 */
export function generateDeterministicSecretHash(secret: string): string {
  return createHash('sha256').update(secret).digest('hex')
}

