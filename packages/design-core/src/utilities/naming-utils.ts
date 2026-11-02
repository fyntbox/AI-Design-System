/**
 * Predictable naming adapters across formats.
 * Per PRD §5.2: "Names must remain consistent across all exports."
 */

/**
 * Validates whether a token path follows predictable slash-separated format:
 * e.g. "color/text/primary", "spacing/4", "radius/md"
 */
export function isValidTokenPath(path: string): boolean {
  return /^[a-z][a-z0-9]*(?:\/[a-z0-9-]+)*$/i.test(path)
}

/**
 * Converts a slash-separated path to a CSS variable name.
 * e.g. "color/text/primary" -> "--color-text-primary"
 */
export function pathToCssVar(path: string): string {
  const sanitized = path.replace(/\//g, '-').toLowerCase()
  return sanitized.startsWith('--') ? sanitized : `--${sanitized}`
}

/**
 * Converts a slash-separated path to a Figma variable name.
 * e.g. "color/text/primary" -> "color/text/primary"
 */
export function pathToFigmaVar(path: string): string {
  return path.toLowerCase()
}

/**
 * Converts a slash-separated path to an array of keys for nested object traversal.
 * e.g. "color/text/primary" -> ["color", "text", "primary"]
 */
export function pathToSegments(path: string): string[] {
  return path.split('/').filter(Boolean)
}

/**
 * Converts segment keys to a slash-separated token path.
 * e.g. ["color", "text", "primary"] -> "color/text/primary"
 */
export function segmentsToPath(segments: string[]): string {
  return segments.join('/')
}

