/**
 * Sensitive Data & PII Redaction Primitives
 */

const SENSITIVE_KEYS = [
  'password',
  'token',
  'accesstoken',
  'refreshtoken',
  'secret',
  'authorization',
  'apikey',
  'clientsecret',
  'privatekey',
]

/**
 * Deeply scrubs sensitive keys (passwords, tokens, secrets) from objects
 * prior to structured logging or public serialization.
 */
export function redactSensitiveObject<T>(input: T): T {
  if (!input || typeof input !== 'object') {
    return input
  }

  if (Array.isArray(input)) {
    return input.map((item) => redactSensitiveObject(item)) as unknown as T
  }

  const result: Record<string, any> = {}

  for (const [key, value] of Object.entries(input)) {
    const keyLower = key.toLowerCase()
    const isSensitive = SENSITIVE_KEYS.some((s) => keyLower.includes(s))

    if (isSensitive && typeof value === 'string') {
      result[key] = '[REDACTED_SECRET]'
    } else if (value && typeof value === 'object') {
      result[key] = redactSensitiveObject(value)
    } else {
      result[key] = value
    }
  }

  return result as T
}

