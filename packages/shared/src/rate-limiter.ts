/**
 * In-Memory Sliding-Window Rate Limiter
 * Provides per-user, per-IP, and per-token rate limiting without requiring external Redis.
 */

export interface RateLimitConfig {
  maxRequests: number
  windowMs: number
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetMs: number
  limit: number
}

export const RATE_LIMIT_TIERS = {
  // Heavy AI generation (tokens, full system, regeneration)
  AI_GENERATION: { maxRequests: 10, windowMs: 60 * 1000 }, // 10 req / min
  // State mutations (saving tokens, editing components, figma sync push)
  MUTATIONS: { maxRequests: 30, windowMs: 60 * 1000 }, // 30 req / min
  // High-frequency reads (getting tokens, diffs, live previews)
  READS: { maxRequests: 120, windowMs: 60 * 1000 }, // 120 req / min
} as const

// Store sliding-window timestamps per rate-limit key
const requestLogStore = new Map<string, number[]>()

// Cleanup interval to avoid memory leaks over time
let lastCleanup = Date.now()
const CLEANUP_INTERVAL_MS = 60 * 1000

function sweepExpiredKeys(windowMs: number) {
  const now = Date.now()
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return
  lastCleanup = now

  const cutoff = now - windowMs
  for (const [key, timestamps] of requestLogStore.entries()) {
    const valid = timestamps.filter((t) => t > cutoff)
    if (valid.length === 0) {
      requestLogStore.delete(key)
    } else {
      requestLogStore.set(key, valid)
    }
  }
}

/**
 * Checks and increments rate limit for a given identifier key.
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig = RATE_LIMIT_TIERS.READS
): RateLimitResult {
  const now = Date.now()
  const windowStart = now - config.windowMs

  sweepExpiredKeys(config.windowMs)

  let timestamps = requestLogStore.get(key) || []
  // Filter out timestamps outside current sliding window
  timestamps = timestamps.filter((t) => t > windowStart)

  if (timestamps.length >= config.maxRequests) {
    const oldest = timestamps[0] || now
    const resetMs = Math.max(0, oldest + config.windowMs - now)

    return {
      allowed: false,
      remaining: 0,
      resetMs,
      limit: config.maxRequests,
    }
  }

  // Record this request
  timestamps.push(now)
  requestLogStore.set(key, timestamps)

  const oldest = timestamps[0] || now
  const resetMs = Math.max(0, oldest + config.windowMs - now)
  const remaining = Math.max(0, config.maxRequests - timestamps.length)

  return {
    allowed: true,
    remaining,
    resetMs,
    limit: config.maxRequests,
  }
}

/**
 * Converts a RateLimitResult into standard HTTP headers.
 */
export function getRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(Math.ceil(result.resetMs / 1000)),
  }

  if (!result.allowed) {
    headers['Retry-After'] = String(Math.ceil(result.resetMs / 1000))
  }

  return headers
}

/**
 * Resets rate limit for a specific key (useful for tests or admin overrides).
 */
export function resetRateLimit(key: string): void {
  requestLogStore.delete(key)
}

/**
 * Clears all rate limit records.
 */
export function clearAllRateLimits(): void {
  requestLogStore.clear()
}

