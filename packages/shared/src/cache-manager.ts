/**
 * Production Multi-Tier Cache Engine
 * Provides in-memory LRU caching, version-keyed caching, and performance statistics.
 */

interface CacheEntry<T> {
  value: T
  expiresAt: number
  lastAccessed: number
}

export interface CacheStats {
  hits: number
  misses: number
  hitRatio: number
  size: number
  maxEntries: number
}

export class CacheManager {
  private cache = new Map<string, CacheEntry<any>>()
  private maxEntries: number
  private defaultTtlMs: number
  private hits = 0
  private misses = 0
  private accessCounter = 0

  constructor(maxEntries = 500, defaultTtlMs = 5 * 60 * 1000) {
    this.maxEntries = maxEntries
    this.defaultTtlMs = defaultTtlMs
  }

  /**
   * Retrieves an item from the cache.
   */
  get<T>(key: string): T | undefined {
    const entry = this.cache.get(key)
    const now = Date.now()

    if (!entry) {
      this.misses++
      return undefined
    }

    if (entry.expiresAt > 0 && entry.expiresAt < now) {
      this.cache.delete(key)
      this.misses++
      return undefined
    }

    // Update monotonic access sequence
    entry.lastAccessed = ++this.accessCounter
    this.hits++
    return entry.value as T
  }

  /**
   * Stores an item in the cache.
   */
  set<T>(key: string, value: T, ttlMs?: number): void {
    const now = Date.now()
    const actualTtl = ttlMs !== undefined ? ttlMs : this.defaultTtlMs
    const expiresAt = actualTtl > 0 ? now + actualTtl : 0

    // Evict least recently used if at capacity
    if (this.cache.size >= this.maxEntries && !this.cache.has(key)) {
      this.evictLru()
    }

    this.cache.set(key, {
      value,
      expiresAt,
      lastAccessed: ++this.accessCounter,
    })
  }

  /**
   * Reads from cache or computes value on demand.
   */
  async getOrCompute<T>(
    key: string,
    computeFn: () => Promise<T>,
    ttlMs?: number
  ): Promise<T> {
    const cached = this.get<T>(key)
    if (cached !== undefined) {
      return cached
    }

    const computed = await computeFn()
    this.set(key, computed, ttlMs)
    return computed
  }

  /**
   * Invalidate a single key or all keys matching a prefix.
   */
  invalidate(patternOrKey: string): number {
    let deletedCount = 0

    if (this.cache.has(patternOrKey)) {
      this.cache.delete(patternOrKey)
      return 1
    }

    for (const key of this.cache.keys()) {
      if (key.startsWith(patternOrKey) || key.includes(patternOrKey)) {
        this.cache.delete(key)
        deletedCount++
      }
    }

    return deletedCount
  }

  /**
   * Returns cache metrics.
   */
  getStats(): CacheStats {
    const total = this.hits + this.misses
    const hitRatio = total > 0 ? Math.round((this.hits / total) * 100) / 100 : 0

    return {
      hits: this.hits,
      misses: this.misses,
      hitRatio,
      size: this.cache.size,
      maxEntries: this.maxEntries,
    }
  }

  /**
   * Clears the entire cache and resets counters.
   */
  clear(): void {
    this.cache.clear()
    this.hits = 0
    this.misses = 0
  }

  private evictLru(): void {
    let oldestKey: string | null = null
    let oldestTime = Infinity

    for (const [key, entry] of this.cache.entries()) {
      if (entry.lastAccessed < oldestTime) {
        oldestTime = entry.lastAccessed
        oldestKey = key
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey)
    }
  }
}

// Global shared cache instance
const globalForCache = globalThis as unknown as {
  globalAppCache: CacheManager | undefined
}

export const appCache = globalForCache.globalAppCache ?? new CacheManager(1000, 10 * 60 * 1000)

if (process.env.NODE_ENV !== 'production') {
  globalForCache.globalAppCache = appCache
}

/**
 * Builds standard cache key for design systems and export bundles.
 */
export function buildVersionCacheKey(
  projectId: string,
  version: string,
  resourceType: 'tokens' | 'css' | 'tailwind' | 'react' | 'zip' | 'spec'
): string {
  const normVer = version.replace(/^v/, '').trim()
  return `ds:${projectId}:v${normVer}:${resourceType}`
}
