/**
 * Worker Resilience, Exponential Backoff, and Zombie Recovery
 */

export interface RetryPolicy {
  maxRetries: number
  baseDelayMs: number
  maxDelayMs: number
  backoffMultiplier: number
}

export const DEFAULT_RETRY_POLICY: RetryPolicy = {
  maxRetries: 3,
  baseDelayMs: 1000,
  maxDelayMs: 30000,
  backoffMultiplier: 2,
}

/**
 * Calculates exponential backoff delay with jitter.
 */
export function calculateBackoffDelay(
  attempt: number,
  policy: RetryPolicy = DEFAULT_RETRY_POLICY
): number {
  if (attempt <= 1) return policy.baseDelayMs

  const exponential = policy.baseDelayMs * Math.pow(policy.backoffMultiplier, attempt - 1)
  // Add 10-20% jitter to prevent thundering herd
  const jitter = Math.floor(Math.random() * (policy.baseDelayMs * 0.2))
  const calculated = exponential + jitter

  return Math.min(calculated, policy.maxDelayMs)
}

/**
 * Categorizes whether an error is transient (network timeout, rate limit, DB connection)
 * or terminal (invalid schema, malformed syntax).
 */
export function isTransientError(error: unknown): boolean {
  if (!error) return false
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase()

  const transientKeywords = [
    'rate limit',
    '429',
    'econnreset',
    'etimedout',
    'timeout',
    'network',
    'fetch failed',
    'socket hang up',
    'database currently unreachable',
    "can't reach database server",
    'cant reach database server',
    'reach database server',
    'connection refused',
    'econnrefused',
    'ehostunreach',
    'connection closed',
    'connection terminated',
    'closed the connection unexpectedly',
    'p1001', // Prisma connection error
    'too many requests',
  ]

  return transientKeywords.some((keyword) => msg.includes(keyword))
}

export interface StaleJobSnapshot {
  id: string
  projectId: string
  status: string
  attempts: number
  startedAt: Date | string
}

export interface RecoveryAction {
  jobId: string
  action: 'RESET_TO_PENDING' | 'MARK_FAILED'
  reason: string
  nextAttempt: number
}

/**
 * Evaluates whether a running job has become a stale/zombie job and determines corrective action.
 */
export function evaluateJobStaleness(
  job: StaleJobSnapshot,
  staleTimeoutMs = 5 * 60 * 1000, // 5 minutes
  maxRetries = 3
): RecoveryAction | null {
  if (job.status !== 'RUNNING') return null

  const startTime = new Date(job.startedAt).getTime()
  const now = Date.now()
  const elapsed = now - startTime

  if (elapsed < staleTimeoutMs) {
    return null // Not stale yet
  }

  const currentAttempts = job.attempts || 1

  if (currentAttempts < maxRetries) {
    return {
      jobId: job.id,
      action: 'RESET_TO_PENDING',
      reason: `Job exceeded execution timeout of ${Math.round(staleTimeoutMs / 1000)}s; re-queueing for retry.`,
      nextAttempt: currentAttempts + 1,
    }
  }

  return {
    jobId: job.id,
    action: 'MARK_FAILED',
    reason: `Job timed out after ${currentAttempts} attempts exceeding max retries (${maxRetries}).`,
    nextAttempt: currentAttempts,
  }
}

