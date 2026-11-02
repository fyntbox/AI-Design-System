/**
 * Latency Profiling & Performance Metrics Tracker
 * Monitored against PRD §20.3 thresholds:
 * - API reads: < 300ms (p95)
 * - Token editor response: < 100ms
 */

export interface LatencyStats {
  operation: string
  count: number
  minMs: number
  maxMs: number
  avgMs: number
  p50Ms: number
  p95Ms: number
  p99Ms: number
  targetThresholdMs?: number
  isCompliant: boolean
}

const latencySamples = new Map<string, number[]>()
const MAX_SAMPLES_PER_OPERATION = 1000

// Target thresholds in milliseconds from PRD §20.3
export const PERFORMANCE_THRESHOLDS: Record<string, number> = {
  'api.read': 300,
  'tokens.edit': 100,
  'figma.drift': 500,
  'code.export': 1000,
  'mcp.tool_execution': 500,
}

/**
 * Records a measured duration in milliseconds for an operation.
 */
export function recordLatency(operation: string, durationMs: number): void {
  let samples = latencySamples.get(operation)
  if (!samples) {
    samples = []
    latencySamples.set(operation, samples)
  }

  samples.push(Math.round(durationMs * 100) / 100)
  if (samples.length > MAX_SAMPLES_PER_OPERATION) {
    samples.shift()
  }
}

/**
 * Measures an asynchronous function and records its execution latency.
 */
export async function measureAsync<T>(
  operation: string,
  fn: () => Promise<T>
): Promise<{ result: T; durationMs: number }> {
  const start = performance.now()
  try {
    const result = await fn()
    const durationMs = performance.now() - start
    recordLatency(operation, durationMs)
    return { result, durationMs }
  } catch (err) {
    const durationMs = performance.now() - start
    recordLatency(`${operation}:error`, durationMs)
    throw err
  }
}

/**
 * Calculates percentile statistics for an operation.
 */
export function getLatencyStats(operation: string): LatencyStats {
  const samples = latencySamples.get(operation) || []

  if (samples.length === 0) {
    const threshold = PERFORMANCE_THRESHOLDS[operation]
    return {
      operation,
      count: 0,
      minMs: 0,
      maxMs: 0,
      avgMs: 0,
      p50Ms: 0,
      p95Ms: 0,
      p99Ms: 0,
      targetThresholdMs: threshold,
      isCompliant: true,
    }
  }

  const sorted = [...samples].sort((a, b) => a - b)
  const count = sorted.length
  const minMs = sorted[0]!
  const maxMs = sorted[count - 1]!
  const sum = sorted.reduce((acc, v) => acc + v, 0)
  const avgMs = Math.round((sum / count) * 100) / 100

  const p50Ms = sorted[Math.floor(count * 0.5)] || 0
  const p95Ms = sorted[Math.floor(count * 0.95)] || p50Ms
  const p99Ms = sorted[Math.floor(count * 0.99)] || p95Ms

  const threshold = PERFORMANCE_THRESHOLDS[operation]
  const isCompliant = threshold !== undefined ? p95Ms <= threshold : true

  return {
    operation,
    count,
    minMs,
    maxMs,
    avgMs,
    p50Ms,
    p95Ms,
    p99Ms,
    targetThresholdMs: threshold,
    isCompliant,
  }
}

/**
 * Returns snapshot of all tracked operations.
 */
export function getAllLatencyStats(): LatencyStats[] {
  return Array.from(latencySamples.keys()).map((op) => getLatencyStats(op))
}

/**
 * Clears recorded samples.
 */
export function clearLatencyMetrics(): void {
  latencySamples.clear()
}

