import { computeSpecificationHash } from '@ds-os/design-core'

export type CacheCategory = 'intent' | 'foundation' | 'component' | 'documentation'

export interface CacheEntry<T = any> {
  key: string
  category: CacheCategory
  value: T
  createdAt: number
  expiresAt: number
  accessCount: number
}

export interface CacheStatistics {
  hits: number
  misses: number
  totalEntries: number
  hitRatePercentage: number
}

export class MultiTierCacheManager {
  private cache = new Map<string, CacheEntry>()
  private maxEntries: number
  private defaultTtlMs: number
  private hits = 0
  private misses = 0

  constructor(maxEntries: number = 200, defaultTtlMs: number = 1000 * 60 * 60 * 24) {
    this.maxEntries = maxEntries
    this.defaultTtlMs = defaultTtlMs
  }

  public generateKey(category: CacheCategory, input: any, extraSalt: string = 'v1'): string {
    const raw = `${category}:${JSON.stringify(input)}:${extraSalt}`
    return `${category}_${computeSpecificationHash({ raw } as any)}`
  }

  public get<T>(key: string): T | undefined {
    const entry = this.cache.get(key)
    if (!entry) {
      this.misses++
      return undefined
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key)
      this.misses++
      return undefined
    }

    entry.accessCount++
    this.hits++
    return entry.value as T
  }

  public set<T>(key: string, category: CacheCategory, value: T, ttlMs?: number): void {
    if (this.cache.size >= this.maxEntries) {
      // Evict least recently accessed entry
      let lruKey: string | null = null
      let lowestCount = Infinity
      for (const [k, v] of this.cache.entries()) {
        if (v.accessCount < lowestCount) {
          lowestCount = v.accessCount
          lruKey = k
        }
      }
      if (lruKey) this.cache.delete(lruKey)
    }

    const now = Date.now()
    this.cache.set(key, {
      key,
      category,
      value,
      createdAt: now,
      expiresAt: now + (ttlMs || this.defaultTtlMs),
      accessCount: 1,
    })
  }

  public invalidateByCategory(category: CacheCategory): number {
    let count = 0
    for (const [k, v] of this.cache.entries()) {
      if (v.category === category) {
        this.cache.delete(k)
        count++
      }
    }
    return count
  }

  public getStats(): CacheStatistics {
    const total = this.hits + this.misses
    const hitRatePercentage = total > 0 ? parseFloat(((this.hits / total) * 100).toFixed(1)) : 0
    return {
      hits: this.hits,
      misses: this.misses,
      totalEntries: this.cache.size,
      hitRatePercentage,
    }
  }

  public clear(): void {
    this.cache.clear()
    this.hits = 0
    this.misses = 0
  }
}

export const multiTierCacheManager = new MultiTierCacheManager()

