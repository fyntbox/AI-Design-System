import { describe, it, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import {
  validateSafeUrl,
  sanitizeHtml,
  sanitizeSvg,
  sanitizePromptInput,
  safeJsonParse,
  checkRateLimit,
  getRateLimitHeaders,
  clearAllRateLimits,
  RATE_LIMIT_TIERS,
  CacheManager,
  buildVersionCacheKey,
  calculateBackoffDelay,
  isTransientError,
  evaluateJobStaleness,
  calculateAiCost,
  recordProjectAiUsage,
  getProjectAiUsage,
  recordLatency,
  getLatencyStats,
  clearLatencyMetrics,
  measureAsync,
} from '../../packages/shared/src/index'

describe('Security & SSRF Protection', () => {
  it('allows safe public HTTPS URLs', () => {
    const res1 = validateSafeUrl('https://api.figma.com/v1/files/abc123xyz')
    assert.equal(res1.isValid, true)

    const res2 = validateSafeUrl('https://openrouter.ai/api/v1/chat/completions')
    assert.equal(res2.isValid, true)
  })

  it('blocks private IPv4 networks and loopbacks', () => {
    assert.equal(validateSafeUrl('http://127.0.0.1:3000').isValid, false)
    assert.equal(validateSafeUrl('http://10.0.0.1/admin').isValid, false)
    assert.equal(validateSafeUrl('http://192.168.1.1').isValid, false)
    assert.equal(validateSafeUrl('http://172.16.5.10').isValid, false)
  })

  it('strictly blocks cloud metadata IP (169.254.169.254)', () => {
    const res = validateSafeUrl('http://169.254.169.254/latest/meta-data/')
    assert.equal(res.isValid, false)
    assert.ok(res.error?.includes('blocked for security'))
  })

  it('blocks localhost and internal domains', () => {
    assert.equal(validateSafeUrl('http://localhost:8080').isValid, false)
    assert.equal(validateSafeUrl('http://service.internal/status').isValid, false)
    assert.equal(validateSafeUrl('http://db.local').isValid, false)
  })

  it('blocks dangerous non-HTTP protocols', () => {
    assert.equal(validateSafeUrl('file:///etc/passwd').isValid, false)
    assert.equal(validateSafeUrl('ftp://example.com/file').isValid, false)
    assert.equal(validateSafeUrl('gopher://example.com').isValid, false)
  })

  it('blocks URLs with embedded credentials', () => {
    const res = validateSafeUrl('https://admin:secret@api.example.com/data')
    assert.equal(res.isValid, false)
    assert.ok(res.error?.includes('embedded credentials'))
  })

  it('enforces optional domain allowlist', () => {
    const allowlist = ['figma.com', 'openrouter.ai']

    const allowed = validateSafeUrl('https://api.figma.com/v1/me', allowlist)
    assert.equal(allowed.isValid, true)

    const rejected = validateSafeUrl('https://evil-hacker.com/steal', allowlist)
    assert.equal(rejected.isValid, false)
    assert.ok(rejected.error?.includes('not in the allowed domains list'))
  })
})

describe('XSS & Input Sanitization', () => {
  it('strips script tags and iframe embeddings from HTML', () => {
    const dirty = '<div>Hello <script>alert("xss")</script><iframe src="evil.com"></iframe>World</div>'
    const clean = sanitizeHtml(dirty)
    assert.equal(clean, '<div>Hello World</div>')
  })

  it('strips inline event handlers', () => {
    const dirty = '<button onclick="exploit()" onmouseover="steal()" class="btn">Click</button>'
    const clean = sanitizeHtml(dirty)
    assert.ok(!clean.includes('onclick'))
    assert.ok(!clean.includes('onmouseover'))
    assert.ok(clean.includes('class="btn"'))
  })

  it('replaces dangerous javascript: links with safe hash', () => {
    const dirty = '<a href="javascript:alert(1)">Link</a>'
    const clean = sanitizeHtml(dirty)
    assert.ok(!clean.includes('javascript:'))
    assert.ok(clean.includes('href="#"'))
  })

  it('cleans SVG code preserving valid tags', () => {
    const dirtySvg = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" onload="hack()"/><script>bad()</script></svg>'
    const clean = sanitizeSvg(dirtySvg)
    assert.ok(clean.startsWith('<svg'))
    assert.ok(!clean.includes('<script'))
    assert.ok(!clean.includes('onload'))
    assert.ok(clean.includes('circle'))
  })

  it('sanitizes prompt inputs removing unprintable ASCII control characters', () => {
    const dirtyPrompt = 'Generate a \x00modern \x1Fdesign \x0Bsystem\twith tokens.'
    const clean = sanitizePromptInput(dirtyPrompt)
    assert.equal(clean, 'Generate a modern design system\twith tokens.')
  })

  it('parses JSON safely without prototype pollution', () => {
    const maliciousJson = '{"name":"System","__proto__":{"polluted":true}}'
    const parsed = safeJsonParse<{ name: string; polluted?: boolean }>(maliciousJson, { name: 'fallback' })

    assert.equal(parsed.name, 'System')
    // Ensure prototype was not polluted
    assert.equal((Object.prototype as any).polluted, undefined)
  })
})

describe('Sliding-Window Rate Limiter', () => {
  beforeEach(() => {
    clearAllRateLimits()
  })

  it('allows requests within window limits and tracks remaining count', () => {
    const config = { maxRequests: 3, windowMs: 5000 }
    const key = 'test-client-1'

    const req1 = checkRateLimit(key, config)
    assert.equal(req1.allowed, true)
    assert.equal(req1.remaining, 2)

    const req2 = checkRateLimit(key, config)
    assert.equal(req2.allowed, true)
    assert.equal(req2.remaining, 1)

    const req3 = checkRateLimit(key, config)
    assert.equal(req3.allowed, true)
    assert.equal(req3.remaining, 0)

    const req4 = checkRateLimit(key, config)
    assert.equal(req4.allowed, false)
    assert.equal(req4.remaining, 0)
    assert.ok(req4.resetMs > 0)
  })

  it('generates standard HTTP rate limit headers', () => {
    const config = { maxRequests: 5, windowMs: 10000 }
    const key = 'test-client-headers'

    const res = checkRateLimit(key, config)
    const headers = getRateLimitHeaders(res)

    assert.equal(headers['X-RateLimit-Limit'], '5')
    assert.equal(headers['X-RateLimit-Remaining'], '4')
    assert.ok(headers['X-RateLimit-Reset'])
    assert.equal(headers['Retry-After'], undefined)

    // Trigger exhaustion
    for (let i = 0; i < 5; i++) checkRateLimit(key, config)
    const blocked = checkRateLimit(key, config)
    const blockedHeaders = getRateLimitHeaders(blocked)

    assert.equal(blockedHeaders['X-RateLimit-Remaining'], '0')
    assert.ok(blockedHeaders['Retry-After'])
  })
})

describe('Multi-Tier Cache Manager', () => {
  it('stores, retrieves, and tracks hit/miss statistics', () => {
    const cache = new CacheManager(10, 5000)

    assert.equal(cache.get('k1'), undefined) // Miss
    cache.set('k1', 'val1')
    assert.equal(cache.get('k1'), 'val1') // Hit

    const stats = cache.getStats()
    assert.equal(stats.hits, 1)
    assert.equal(stats.misses, 1)
    assert.equal(stats.hitRatio, 0.5)
    assert.equal(stats.size, 1)
  })

  it('supports atomic getOrCompute', async () => {
    const cache = new CacheManager(10, 5000)
    let computeCount = 0

    const fetcher = async () => {
      computeCount++
      return { css: ':root { --color: #000; }' }
    }

    const res1 = await cache.getOrCompute('css-cache-key', fetcher)
    assert.equal(computeCount, 1)
    assert.equal(res1.css, ':root { --color: #000; }')

    // Second call served from cache without recomputing
    const res2 = await cache.getOrCompute('css-cache-key', fetcher)
    assert.equal(computeCount, 1)
    assert.deepEqual(res2, res1)
  })

  it('invalidates by prefix pattern', () => {
    const cache = new CacheManager(10, 5000)
    cache.set('ds:proj-1:v1.0.0:css', 'body{}')
    cache.set('ds:proj-1:v1.0.0:tokens', '{}')
    cache.set('ds:proj-2:v1.0.0:css', 'div{}')

    const deleted = cache.invalidate('ds:proj-1')
    assert.equal(deleted, 2)
    assert.equal(cache.get('ds:proj-1:v1.0.0:css'), undefined)
    assert.equal(cache.get('ds:proj-2:v1.0.0:css'), 'div{}')
  })

  it('evicts least recently used entry when at max capacity', () => {
    const cache = new CacheManager(2, 5000)
    cache.set('k1', '1')
    cache.set('k2', '2')

    // Access k1 to make k2 least recently used
    cache.get('k1')

    // Insert k3 -> should evict k2
    cache.set('k3', '3')

    assert.equal(cache.get('k1'), '1')
    assert.equal(cache.get('k2'), undefined)
    assert.equal(cache.get('k3'), '3')
  })

  it('builds standard version cache keys', () => {
    assert.equal(
      buildVersionCacheKey('proj-alpha', '1.0.0', 'css'),
      'ds:proj-alpha:v1.0.0:css'
    )
    assert.equal(
      buildVersionCacheKey('proj-alpha', 'v2.1.0', 'tailwind'),
      'ds:proj-alpha:v2.1.0:tailwind'
    )
  })
})

describe('Worker Resilience & Zombie Recovery', () => {
  it('calculates exponential backoff delay with upper ceiling', () => {
    const delay1 = calculateBackoffDelay(1)
    assert.ok(delay1 >= 1000 && delay1 <= 1500)

    const delay2 = calculateBackoffDelay(2)
    assert.ok(delay2 >= 2000 && delay2 <= 2500)

    const delay5 = calculateBackoffDelay(5)
    assert.ok(delay5 >= 16000 && delay5 <= 17000)

    const delayExtreme = calculateBackoffDelay(20)
    assert.equal(delayExtreme, 30000) // Capped at maxDelayMs
  })

  it('identifies transient errors vs terminal errors', () => {
    assert.equal(isTransientError(new Error('Rate limit exceeded (429)')), true)
    assert.equal(isTransientError(new Error('ECONNRESET socket hang up')), true)
    assert.equal(isTransientError(new Error('P1001 database connection timeout')), true)

    assert.equal(isTransientError(new Error('ZodValidationError: Invalid color schema')), false)
    assert.equal(isTransientError(new Error('Unknown property "foobar"')), false)
  })

  it('evaluates stale zombie jobs and returns proper recovery action', () => {
    const now = Date.now()
    const staleTime = new Date(now - 6 * 60 * 1000) // 6 minutes ago

    // Attempt 1 -> Reset to PENDING for retry
    const action1 = evaluateJobStaleness({
      id: 'job-1',
      projectId: 'proj-1',
      status: 'RUNNING',
      attempts: 1,
      startedAt: staleTime,
    })
    assert.ok(action1)
    assert.equal(action1.action, 'RESET_TO_PENDING')
    assert.equal(action1.nextAttempt, 2)

    // Attempt 3 (Max) -> Mark as FAILED
    const action2 = evaluateJobStaleness({
      id: 'job-2',
      projectId: 'proj-1',
      status: 'RUNNING',
      attempts: 3,
      startedAt: staleTime,
    })
    assert.ok(action2)
    assert.equal(action2.action, 'MARK_FAILED')
    assert.ok(action2.reason.includes('exceeding max retries'))
  })
})

describe('AI Cost & Token Tracker', () => {
  it('calculates exact dollar cost for OpenRouter models', () => {
    // 100,000 prompt tokens + 20,000 completion tokens on Kimi K2.6
    // input: 0.1 * $0.40 = $0.04
    // output: 0.02 * $1.80 = $0.036
    // total: $0.076
    const costKimi = calculateAiCost('moonshotai/kimi-k2.6', 100000, 20000)
    assert.equal(costKimi.inputCostUsd, 0.04)
    assert.equal(costKimi.outputCostUsd, 0.036)
    assert.equal(costKimi.totalCostUsd, 0.076)

    // DeepSeek V4.1 Flash: $0.14/1M in, $0.28/1M out
    const costDeepseek = calculateAiCost('deepseek/deepseek-v4.1-flash', 1000000, 1000000)
    assert.equal(costDeepseek.inputCostUsd, 0.14)
    assert.equal(costDeepseek.outputCostUsd, 0.28)
    assert.equal(costDeepseek.totalCostUsd, 0.42)
  })

  it('aggregates usage across projects', () => {
    const projId = 'test-cost-proj'
    recordProjectAiUsage(projId, 'moonshotai/kimi-k2.6', 50000, 10000)
    recordProjectAiUsage(projId, 'deepseek/deepseek-v4.1-flash', 20000, 5000)

    const usage = getProjectAiUsage(projId)
    assert.equal(usage.totalCalls, 2)
    assert.equal(usage.totalPromptTokens, 70000)
    assert.equal(usage.totalCompletionTokens, 15000)
    assert.ok(usage.totalCostUsd > 0)
    assert.ok(usage.byModel['moonshotai/kimi-k2.6'])
    assert.ok(usage.byModel['deepseek/deepseek-v4.1-flash'])
  })
})

describe('Performance Profiler & SLA Benchmarks (PRD §20.3)', () => {
  beforeEach(() => {
    clearLatencyMetrics()
  })

  it('records execution latency and calculates percentiles', () => {
    // Record sample latencies: 10ms, 20ms, 30ms, ..., 100ms
    for (let i = 1; i <= 10; i++) {
      recordLatency('api.read', i * 10)
    }

    const stats = getLatencyStats('api.read')
    assert.equal(stats.count, 10)
    assert.equal(stats.minMs, 10)
    assert.equal(stats.maxMs, 100)
    assert.equal(stats.avgMs, 55)
    assert.equal(stats.isCompliant, true) // target is 300ms, p95 is ~100ms
  })

  it('measures async function execution with measureAsync', async () => {
    const { result, durationMs } = await measureAsync('tokens.edit', async () => {
      await new Promise((resolve) => setTimeout(resolve, 15))
      return { success: true }
    })

    assert.equal(result.success, true)
    assert.ok(durationMs >= 10)

    const stats = getLatencyStats('tokens.edit')
    assert.equal(stats.count, 1)
    assert.ok(stats.p95Ms >= 10)
    assert.equal(stats.isCompliant, true) // Target is 100ms
  })
})

