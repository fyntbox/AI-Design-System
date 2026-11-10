import { toKebabCase } from './naming-utils'
import type { ComponentPadding, ComponentDimensionItem } from '../schemas/component.schema'

/**
 * Returns a stable identifier for a design token.
 * Example:
 *   getStableTokenId('primitive', 'color/primary/600') => "primitive.color.primary.600"
 *   getStableTokenId('semantic', 'color/surface/canvas', 'dark') => "semantic.dark.color.surface.canvas"
 */
export function getStableTokenId(
  layer: 'primitive' | 'semantic' | 'component',
  tokenPath: string,
  theme?: string | null
): string {
  const cleanPath = tokenPath
    .replace(/^\{+|\}+$/g, '')
    .replace(/[/\s_]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .toLowerCase()

  if (layer === 'semantic' && theme) {
    return `semantic.${theme.toLowerCase()}.${cleanPath}`
  }

  return `${layer.toLowerCase()}.${cleanPath}`
}

/**
 * Returns a stable identifier for a component.
 * Example:
 *   getStableComponentId('SearchInput') => "component.search-input"
 *   getStableComponentId('Button') => "component.button"
 */
export function getStableComponentId(componentName: string): string {
  return `component.${toKebabCase(componentName)}`
}

/**
 * Returns a stable identifier for a component variant/state instance.
 * Example:
 *   getStableVariantId('Button', 'primary', 'md', 'hover') => "component.button.primary.md.hover"
 */
export function getStableVariantId(
  componentName: string,
  variant: string,
  size?: string,
  state?: string
): string {
  const parts = [
    getStableComponentId(componentName),
    toKebabCase(variant || 'default'),
  ]
  if (size) parts.push(toKebabCase(size))
  if (state) parts.push(toKebabCase(state))
  return parts.join('.')
}

/**
 * Normalizes dimension padding into explicit 4-directional logical pixels.
 * Guarantees that asymmetric padding is preserved without loss.
 */
export function normalizeComponentPadding(
  dimension?: Partial<ComponentDimensionItem>
): ComponentPadding {
  if (!dimension) {
    return { top: 0, right: 0, bottom: 0, left: 0 }
  }

  // 1. If explicit 4-directional padding object already exists
  if (dimension.padding && typeof dimension.padding === 'object') {
    return {
      top: Number(dimension.padding.top ?? 0),
      right: Number(dimension.padding.right ?? 0),
      bottom: Number(dimension.padding.bottom ?? 0),
      left: Number(dimension.padding.left ?? 0),
    }
  }

  // 2. Extract from paddingX / paddingY / horizontalPadding / verticalPadding
  const pxRaw = (dimension as any).horizontalPadding ?? dimension.paddingX
  const pyRaw = (dimension as any).verticalPadding ?? dimension.paddingY

  const px = typeof pxRaw === 'number'
    ? pxRaw
    : typeof pxRaw === 'string'
      ? parseFloat(pxRaw) || 0
      : 0

  const py = typeof pyRaw === 'number'
    ? pyRaw
    : typeof pyRaw === 'string'
      ? parseFloat(pyRaw) || 0
      : 0

  return {
    top: py,
    right: px,
    bottom: py,
    left: px,
  }
}

/**
 * Computes a deterministic SHA-256 fingerprint for a design system specification.
 * Used for change detection, drift analysis, and version tagging.
 */
export function computeSpecificationHash(spec: unknown): string {
  function sortObject(val: unknown): unknown {
    if (val === null || typeof val !== 'object') {
      return val
    }
    if (Array.isArray(val)) {
      return val.map(sortObject)
    }
    const sortedKeys = Object.keys(val as Record<string, unknown>).sort()
    const result: Record<string, unknown> = {}
    for (const key of sortedKeys) {
      // Exclude volatile timestamps or hashes when hashing
      if (key === 'hash' || key === 'updatedAt' || key === 'lastSyncedAt') continue
      result[key] = sortObject((val as Record<string, unknown>)[key])
    }
    return result
  }

  const normalizedJson = JSON.stringify(sortObject(spec))
  try {
    // If running in Node.js environment
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const isBrowser = typeof globalThis !== 'undefined' && 'window' in (globalThis as any)
    const cryptoMod = !isBrowser ? (globalThis as any).require?.('crypto') || require('crypto') : null
    if (cryptoMod && typeof cryptoMod.createHash === 'function') {
      return cryptoMod.createHash('sha256').update(normalizedJson).digest('hex').substring(0, 16)
    }
  } catch {
    // Fallback in browser environment
  }

  // Pure deterministic 64-bit / 16-char hex hash fallback for browser/client
  let h1 = 0xdeadbeef ^ 0, h2 = 0x41c6ce57 ^ 0
  for (let i = 0, ch; i < normalizedJson.length; i++) {
    ch = normalizedJson.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  const hex = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(16, '0')
  return hex.substring(0, 16)
}

