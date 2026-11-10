export class AppError extends Error {
  code: string
  statusCode: number

  constructor(message: string, code: string, statusCode: number) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.statusCode = statusCode
  }
}

export type ApiResponse<T> = {
  data: T
  error?: string
  meta?: Record<string, unknown>
}

export function createApiResponse<T>(
  data: T,
  error?: string,
  meta?: Record<string, unknown>
): ApiResponse<T> {
  return { data, ...(error !== undefined ? { error } : {}), ...(meta !== undefined ? { meta } : {}) }
}

// Production Hardening & Security (Phase 11)
export * from './security'
export * from './rate-limiter'
export * from './cache-manager'
export * from './worker-resilience'
export * from './ai-cost-tracker'
export * from './profiler'
export * from './credit-accountant'
export * from './idempotency'
