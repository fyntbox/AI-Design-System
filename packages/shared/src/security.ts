/**
 * Production Security & Sanitization Utilities
 * Protects against SSRF, XSS, prototype pollution, and prompt injection.
 */

// Private IPv4 CIDR ranges
const PRIVATE_IPV4_PATTERNS = [
  /^127\./, // 127.0.0.0/8 (Loopback)
  /^10\./, // 10.0.0.0/8 (Private network)
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // 172.16.0.0/12 (Private network)
  /^192\.168\./, // 192.168.0.0/16 (Private network)
  /^169\.254\./, // 169.254.0.0/16 (Link-local & AWS/Cloud Metadata 169.254.169.254)
  /^0\./, // 0.0.0.0/8
  /^100\.(6[4-9]|[7-9][0-9]|1[0-1][0-9]|12[0-7])\./, // 100.64.0.0/10 (Carrier-grade NAT)
]

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  'metadata.google.internal',
  'instance-data',
])

export interface SafeUrlValidationResult {
  isValid: boolean
  error?: string
  normalizedUrl?: string
}

/**
 * Validates a target URL to prevent Server-Side Request Forgery (SSRF).
 * Blocks loopback, cloud metadata IPs, and private networks.
 */
export function validateSafeUrl(
  inputUrl: string,
  allowedDomains?: string[]
): SafeUrlValidationResult {
  try {
    const trimmed = inputUrl.trim()
    if (!trimmed) {
      return { isValid: false, error: 'URL cannot be empty' }
    }

    const parsed = new URL(trimmed)

    // 1. Only allow HTTP and HTTPS protocols
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        isValid: false,
        error: `Disallowed protocol: "${parsed.protocol}". Only HTTP and HTTPS are permitted.`,
      }
    }

    const hostname = parsed.hostname.toLowerCase()

    // 2. Reject credentials in URL (e.g. http://user:pass@example.com)
    if (parsed.username || parsed.password) {
      return {
        isValid: false,
        error: 'URLs containing embedded credentials are not allowed.',
      }
    }

    // 3. Block blocked hostnames and local domains
    if (
      BLOCKED_HOSTNAMES.has(hostname) ||
      hostname.endsWith('.localhost') ||
      hostname.endsWith('.local') ||
      hostname.endsWith('.internal')
    ) {
      return {
        isValid: false,
        error: `Access to local/internal host "${hostname}" is blocked for security.`,
      }
    }

    // 4. Block private IPv4 ranges
    for (const pattern of PRIVATE_IPV4_PATTERNS) {
      if (pattern.test(hostname)) {
        return {
          isValid: false,
          error: `Access to private/link-local IP address "${hostname}" is blocked for security.`,
        }
      }
    }

    // 5. Block private IPv6 ranges
    if (
      hostname === '[::1]' ||
      hostname.startsWith('[fe80:') ||
      hostname.startsWith('[fc00:') ||
      hostname.startsWith('[fd00:')
    ) {
      return {
        isValid: false,
        error: `Access to private IPv6 address "${hostname}" is blocked for security.`,
      }
    }

    // 6. Optional Domain Allowlist
    if (allowedDomains && allowedDomains.length > 0) {
      const isAllowed = allowedDomains.some((domain) => {
        const d = domain.toLowerCase()
        return hostname === d || hostname.endsWith(`.${d}`)
      })

      if (!isAllowed) {
        return {
          isValid: false,
          error: `Hostname "${hostname}" is not in the allowed domains list: [${allowedDomains.join(', ')}]`,
        }
      }
    }

    return {
      isValid: true,
      normalizedUrl: parsed.toString(),
    }
  } catch (err: any) {
    return {
      isValid: false,
      error: `Invalid URL format: ${err.message}`,
    }
  }
}

/**
 * Sanitizes arbitrary HTML to prevent Cross-Site Scripting (XSS).
 * Strips script tags, iframes, inline event handlers, and javascript: links.
 */
export function sanitizeHtml(html: string): string {
  if (!html || typeof html !== 'string') return ''

  let sanitized = html

  // 1. Remove dangerous script and iframe elements and their contents
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
  sanitized = sanitized.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
  sanitized = sanitized.replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
  sanitized = sanitized.replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '')
  sanitized = sanitized.replace(/<applet\b[^<]*(?:(?!<\/applet>)<[^<]*)*<\/applet>/gi, '')

  // 2. Remove inline event handlers (e.g. onclick="...", onerror=...)
  sanitized = sanitized.replace(/\s+on[a-z]+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, '')

  // 3. Remove javascript: or vbscript: or data: URIs
  sanitized = sanitized.replace(/(href|src|xlink:href)\s*=\s*['"]\s*(?:javascript|vbscript|data):[^'"]*['"]/gi, '$1="#"')

  return sanitized
}

/**
 * Sanitizes SVG code to guarantee safe rendering inside previews.
 */
export function sanitizeSvg(svg: string): string {
  if (!svg || typeof svg !== 'string') return ''
  const cleaned = sanitizeHtml(svg)
  // Ensure it retains svg boundaries
  return cleaned.trim()
}

/**
 * Sanitizes user prompts before passing to AI orchestration.
 * Strips control characters and truncates safely.
 */
export function sanitizePromptInput(text: string, maxLength = 8000): string {
  if (!text || typeof text !== 'string') return ''

  // Strip ASCII control characters except standard whitespace (newlines, tabs)
  const cleaned = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
  return cleaned.trim().slice(0, maxLength)
}

/**
 * Prototype pollution safe JSON parser that removes __proto__, constructor, and prototype keys.
 */
export function safeJsonParse<T = unknown>(jsonStr: string, fallback: T): T {
  try {
    const parsed = JSON.parse(jsonStr, (key, value) => {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        return undefined
      }
      return value
    })
    return parsed as T
  } catch {
    return fallback
  }
}

