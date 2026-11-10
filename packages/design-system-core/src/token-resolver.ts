/**
 * Resolves token alias references (e.g. "{primitive.color.gray.950}" or "{color/text/primary}").
 * Protects against infinite loops and circular dependencies.
 */

export class CircularReferenceError extends Error {
  constructor(path: string, chain: string[]) {
    super(`Circular reference detected for token "${path}": ${chain.join(' -> ')} -> ${path}`)
    this.name = 'CircularReferenceError'
  }
}

export class UnresolvedTokenReferenceError extends Error {
  constructor(reference: string, sourcePath?: string) {
    super(
      `Unresolved token reference "${reference}"${sourcePath ? ` in token "${sourcePath}"` : ''}`
    )
    this.name = 'UnresolvedTokenReferenceError'
  }
}

/**
 * Normalizes an alias string like "{primitive.color.gray.950}" or "{color/text/primary}"
 * into a standardized path: "color/text/primary"
 */
export function normalizeReferencePath(ref: string): string {
  const inner = ref.trim().replace(/^\{/, '').replace(/\}$/, '')
  return inner.replace(/\./g, '/')
}

/**
 * Checks if a value is an alias reference string (e.g. starts with "{" and ends with "}").
 */
export function isTokenAlias(value: unknown): value is string {
  return typeof value === 'string' && /^\{[^{}]+\}$/.test(value.trim())
}

/**
 * Resolves a token value from a token dictionary map.
 */
export function resolveTokenValue(
  value: unknown,
  tokensMap: Map<string, unknown> | Record<string, unknown>,
  visited: Set<string> = new Set()
): unknown {
  if (!isTokenAlias(value)) {
    return value
  }

  const normalizedPath = normalizeReferencePath(value)

  if (visited.has(normalizedPath)) {
    throw new CircularReferenceError(normalizedPath, Array.from(visited))
  }

  visited.add(normalizedPath)

  const referencedRaw =
    tokensMap instanceof Map ? tokensMap.get(normalizedPath) : tokensMap[normalizedPath]

  if (referencedRaw === undefined) {
    throw new UnresolvedTokenReferenceError(value)
  }

  // Recurse in case of chained aliases
  return resolveTokenValue(referencedRaw, tokensMap, visited)
}

