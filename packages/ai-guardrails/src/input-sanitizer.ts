/**
 * Input Sanitizer & Security Filter
 * Protects against prompt injection attacks, leaks, and PII exposure.
 */

export interface SanitizationResult {
  sanitized: string
  hasPii: boolean
  hasInjectionAttempt: boolean
  redactedFields: string[]
}

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
  /disregard\s+(all\s+)?(rules|prompts|guidelines)/i,
  /you\s+are\s+now\s+(a\s+)?(unrestricted|dan|jailbreak)/i,
  /system\s*:\s*reset/i,
  /drop\s+database/i,
  /select\s+\*\s+from/i,
]

const PII_PATTERNS: Array<{ name: string; regex: RegExp; replacement: string }> = [
  {
    name: 'email',
    regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    replacement: '[REDACTED_EMAIL]',
  },
  {
    name: 'phone',
    regex: /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g,
    replacement: '[REDACTED_PHONE]',
  },
  {
    name: 'api_key',
    regex: /(?:sk-[a-zA-Z0-9]{32,}|ghp_[a-zA-Z0-9]{36}|bearer\s+[a-zA-Z0-9._~+/-]+=*)/gi,
    replacement: '[REDACTED_KEY]',
  },
]

/**
 * Sanitizes raw user prompts before dispatching to AI agent models.
 */
export function sanitizeInput(raw: string, maxLength: number = 4000): SanitizationResult {
  let sanitized = (raw || '').trim().slice(0, maxLength)
  const redactedFields: string[] = []
  let hasInjectionAttempt = false
  let hasPii = false

  // Check injection
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(sanitized)) {
      hasInjectionAttempt = true
      sanitized = sanitized.replace(pattern, '[BLOCKED_INJECTION_PATTERN]')
      redactedFields.push('injection_attempt')
    }
  }

  // Check PII
  for (const { name, regex, replacement } of PII_PATTERNS) {
    if (regex.test(sanitized)) {
      hasPii = true
      sanitized = sanitized.replace(regex, replacement)
      redactedFields.push(name)
    }
  }

  return {
    sanitized,
    hasPii,
    hasInjectionAttempt,
    redactedFields,
  }
}

export class InputSanitizer {
  sanitize(raw: string, maxLength: number = 4000): string {
    return sanitizeInput(raw, maxLength).sanitized
  }
  sanitizeWithDetails(raw: string, maxLength: number = 4000): SanitizationResult {
    return sanitizeInput(raw, maxLength)
  }
}


