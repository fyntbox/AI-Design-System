/**
 * In-Memory Sliding-Window Rate Limiter
 * Zero-Redis architecture for high-throughput local and single-node production.
 */

export interface RateLimitOptions {
  windowMs: number // Time window in milliseconds, e.g. 60000 (1 minute)
  maxRequests: number // Max allowed requests per window, e.g. 100
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetMs: number
  currentCount: number
}

export class RateLimiter {
  private requests: Map<string, number[]> = new Map()
  private windowMs: number
  private maxRequests: number

  constructor(options: RateLimitOptions = { windowMs: 60000, maxRequests: 100 }) {
    this.windowMs = options.windowMs
    this.maxRequests = options.maxRequests
  }

  /**
   * Evaluates request against sliding window limit.
   */
  public check(key: string): RateLimitResult {
    const now = Date.now()
    const cutoff = now - this.windowMs

    let timestamps = this.requests.get(key) || []
    // Filter out expired timestamps
    timestamps = timestamps.filter((t) => t > cutoff)

    const currentCount = timestamps.length

    if (currentCount >= this.maxRequests) {
      const oldest = timestamps[0] || now
      const resetMs = Math.max(0, oldest + this.windowMs - now)
      this.requests.set(key, timestamps)

      return {
        allowed: false,
        remaining: 0,
        resetMs,
        currentCount,
      }
    }

    // Record this request
    timestamps.push(now)
    this.requests.set(key, timestamps)

    const oldest = timestamps[0] || now
    const resetMs = Math.max(0, oldest + this.windowMs - now)

    return {
      allowed: true,
      remaining: this.maxRequests - timestamps.length,
      resetMs,
      currentCount: timestamps.length,
    }
  }

  /**
   * Resets rate limit bucket for key
   */
  public reset(key: string): void {
    this.requests.delete(key)
  }

  /**
   * Cleans up stale entries to prevent memory leak
   */
  public sweep(): number {
    const now = Date.now()
    const cutoff = now - this.windowMs
    let removed = 0

    for (const [key, timestamps] of this.requests.entries()) {
      const valid = timestamps.filter((t) => t > cutoff)
      if (valid.length === 0) {
        this.requests.delete(key)
        removed++
      } else {
        this.requests.set(key, valid)
      }
    }

    return removed
  }
}

export const defaultRateLimiter = new RateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 120,
})

export function checkRateLimit(key: string, limiter: RateLimiter = defaultRateLimiter): RateLimitResult {
  return limiter.check(key)
}

