import { createHash } from 'node:crypto'

export interface IdempotencyPayload {
  workspaceId: string
  prompt: string
  seed?: number | string
  version?: string
  brandHex?: string
  framework?: string
}

/**
 * Generates a deterministic SHA-256 idempotency key based on canonical job parameters.
 * Identical inputs always produce the exact same key.
 */
export function generateIdempotencyKey(payload: IdempotencyPayload): string {
  const normalized = {
    workspaceId: payload.workspaceId.trim().toLowerCase(),
    prompt: payload.prompt.trim().replace(/\s+/g, ' ').toLowerCase(),
    seed: payload.seed !== undefined ? String(payload.seed) : '0',
    version: payload.version ? payload.version.trim() : '1.0.0',
    brandHex: payload.brandHex ? payload.brandHex.trim().toLowerCase() : '',
    framework: payload.framework ? payload.framework.trim().toLowerCase() : 'react',
  }

  const serialized = JSON.stringify(normalized, Object.keys(normalized).sort())
  return `idemp_${createHash('sha256').update(serialized).digest('hex')}`
}

