/**
 * W3C DTCG Token Compiler for Antigravity Design System (ADS)
 * Dual-Theme, CSS Custom Properties, Tailwind v4 @theme inline, and Figma Variables Payload
 */

export interface DtcgTokenNode {
  $value?: string | number | Record<string, any>
  $type?: string
  $description?: string
  $extensions?: Record<string, any>
  [key: string]: any
}

export interface CompiledDtcgTokens {
  cssVariables: string
  tailwindInline: string
  figmaVariablesPayload: {
    collections: Array<{
      name: string
      modes: string[]
      variables: Array<{
        name: string
        type: 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN'
        description?: string
        valuesByMode: Record<string, any>
      }>
    }>
  }
  typescriptConstants: string
  flatTokenMap: Record<string, string>
}

export interface CompileOptions {
  collectionName?: string
  defaultMode?: string
  alternateMode?: string
}

/**
 * Deep merges two objects without mutating originals
 */
export function deepMerge(target: any, source: any): any {
  const output = { ...target }
  for (const key of Object.keys(source)) {
    if (key === '$schema') continue
    if (source[key] && typeof source[key] === 'object' && !('$value' in source[key])) {
      output[key] = deepMerge(output[key] || {}, source[key])
    } else {
      output[key] = source[key]
    }
  }
  return output
}

/**
 * Flattens nested DTCG token trees into dot-separated paths
 */
export function flattenDtcgTokens(obj: any, prefix = ''): Record<string, { value: any; type?: string; description?: string }> {
  const result: Record<string, { value: any; type?: string; description?: string }> = {}

  for (const key of Object.keys(obj)) {
    if (key.startsWith('$')) continue
    const val = obj[key]
    const nextPrefix = prefix ? `${prefix}.${key}` : key

    if (val && typeof val === 'object' && '$value' in val) {
      result[nextPrefix] = {
        value: val.$value,
        type: val.$type,
        description: val.$description,
      }
    } else if (val && typeof val === 'object') {
      Object.assign(result, flattenDtcgTokens(val, nextPrefix))
    }
  }

  return result
}

/**
 * Resolves token alias references like {color.brand.500} with circular dependency detection
 */
export function resolveTokenAliases(
  rawMap: Record<string, string | number>
): Record<string, string> {
  const resolved: Record<string, string> = {}
  const resolving = new Set<string>()

  function resolveValue(pathKey: string): string {
    if (resolving.has(pathKey)) {
      throw new Error(`Circular token reference detected: ${pathKey}`)
    }
    const rawVal = rawMap[pathKey]
    if (rawVal === undefined) {
      throw new Error(`Unresolved token reference: ${pathKey}`)
    }
    const val = String(rawVal)

    if (val.startsWith('{') && val.endsWith('}')) {
      const targetRef = val.slice(1, -1).trim()
      resolving.add(pathKey)
      const res = resolveValue(targetRef)
      resolving.delete(pathKey)
      return res
    }
    return val
  }

  for (const k of Object.keys(rawMap)) {
    resolved[k] = resolveValue(k)
  }

  return resolved
}

/**
 * Converts dot-separated token path to CSS custom property name
 * e.g. "color.brand.primary" -> "--color-brand-primary"
 */
export function toCssVarName(tokenPath: string): string {
  return (
    '--' +
    tokenPath
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .replace(/\./g, '-')
      .replace(/_/g, '-')
      .toLowerCase()
  )
}

/**
 * Parses Hex color to Figma RGB (0-1 range)
 */
export function hexToFigmaRgb(hex: string): { r: number; g: number; b: number; a: number } {
  let clean = hex.replace('#', '').trim()
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('')
  }
  if (clean.length === 6) {
    clean += 'ff'
  }
  const num = parseInt(clean, 16)
  const r = ((num >> 24) & 255) / 255
  const g = ((num >> 16) & 255) / 255
  const b = ((num >> 8) & 255) / 255
  const a = (num & 255) / 255
  return {
    r: Math.round(r * 1000) / 1000,
    g: Math.round(g * 1000) / 1000,
    b: Math.round(b * 1000) / 1000,
    a: Math.round(a * 1000) / 1000,
  }
}

/**
 * Primary DTCG Compiler function
 */
export function compileDtcgTokens(
  tokensObj: Record<string, any>,
  options: CompileOptions = {}
): CompiledDtcgTokens {
  const collectionName = options.collectionName || 'ADS Tokens'
  const defaultMode = options.defaultMode || 'Light'
  const alternateMode = options.alternateMode || 'Dark'

  const flatTokens = flattenDtcgTokens(tokensObj)
  const rawValues: Record<string, string | number> = {}

  for (const [k, v] of Object.entries(flatTokens)) {
    if (typeof v.value === 'object' && v.value !== null) {
      rawValues[k] = v.value[defaultMode.toLowerCase()] || v.value.light || v.value.default || JSON.stringify(v.value)
    } else {
      rawValues[k] = v.value
    }
  }

  const resolvedMap = resolveTokenAliases(rawValues)

  // 1. Build CSS Variables (Light + Dark)
  const lightVars: string[] = [':root, [data-theme="light"], [data-preview-theme="light"] {']
  const darkVars: string[] = [':root[data-theme="dark"], [data-theme="dark"], .dark, [data-preview-theme="dark"] {']

  for (const [tokenKey, val] of Object.entries(flatTokens)) {
    const cssName = toCssVarName(tokenKey)
    if (typeof val.value === 'object' && val.value !== null) {
      const lightVal = val.value.light || val.value[defaultMode.toLowerCase()] || resolvedMap[tokenKey] || ''
      const darkVal = val.value.dark || val.value[alternateMode.toLowerCase()] || lightVal
      lightVars.push(`  ${cssName}: ${lightVal};`)
      darkVars.push(`  ${cssName}: ${darkVal};`)
    } else {
      const resolved = resolvedMap[tokenKey]
      lightVars.push(`  ${cssName}: ${resolved};`)
    }
  }

  lightVars.push('}')
  darkVars.push('}')

  const cssVariables = `${lightVars.join('\n')}\n\n${darkVars.join('\n')}\n\n@media (prefers-reduced-motion: reduce) {\n  :root {\n    --motion-duration-fast: 0ms;\n    --motion-duration-base: 0ms;\n    --motion-duration-slow: 0ms;\n  }\n}`

  // 2. Build Tailwind v4 @theme inline
  const tailwindLines: string[] = ['@theme inline {']
  for (const tokenKey of Object.keys(resolvedMap)) {
    const cssName = toCssVarName(tokenKey)
    const tailwindKey = cssName.replace(/^--/, '')
    tailwindLines.push(`  --${tailwindKey}: var(${cssName});`)
  }
  tailwindLines.push('}')
  const tailwindInline = tailwindLines.join('\n')

  // 3. Build Figma Variables Payload
  const figmaVariables: Array<{
    name: string
    type: 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN'
    description?: string
    valuesByMode: Record<string, any>
  }> = []

  for (const [tokenKey, meta] of Object.entries(flatTokens)) {
    const figmaName = tokenKey.replace(/\./g, '/')
    let figmaType: 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN' = 'STRING'

    if (
      meta.type === 'color' ||
      tokenKey.startsWith('color') ||
      (typeof meta.value === 'string' && meta.value.startsWith('#'))
    ) {
      figmaType = 'COLOR'
    } else if (
      meta.type === 'dimension' ||
      meta.type === 'number' ||
      typeof meta.value === 'number'
    ) {
      figmaType = 'FLOAT'
    }

    const valuesByMode: Record<string, any> = {}

    if (typeof meta.value === 'object' && meta.value !== null) {
      const lightVal = meta.value.light || meta.value[defaultMode.toLowerCase()]
      const darkVal = meta.value.dark || meta.value[alternateMode.toLowerCase()] || lightVal

      if (figmaType === 'COLOR') {
        valuesByMode[defaultMode] = typeof lightVal === 'string' && lightVal.startsWith('#') ? hexToFigmaRgb(lightVal) : lightVal
        valuesByMode[alternateMode] = typeof darkVal === 'string' && darkVal.startsWith('#') ? hexToFigmaRgb(darkVal) : darkVal
      } else if (figmaType === 'FLOAT') {
        valuesByMode[defaultMode] = parseFloat(String(lightVal).replace('px', '')) || 0
        valuesByMode[alternateMode] = parseFloat(String(darkVal).replace('px', '')) || 0
      } else {
        valuesByMode[defaultMode] = lightVal
        valuesByMode[alternateMode] = darkVal
      }
    } else {
      const resolved = resolvedMap[tokenKey] || ''
      if (figmaType === 'COLOR' && resolved.startsWith('#')) {
        const rgb = hexToFigmaRgb(resolved)
        valuesByMode[defaultMode] = rgb
        valuesByMode[alternateMode] = rgb
      } else if (figmaType === 'FLOAT') {
        const num = parseFloat(resolved.replace('px', '')) || 0
        valuesByMode[defaultMode] = num
        valuesByMode[alternateMode] = num
      } else {
        valuesByMode[defaultMode] = resolved
        valuesByMode[alternateMode] = resolved
      }
    }

    figmaVariables.push({
      name: figmaName,
      type: figmaType,
      description: meta.description,
      valuesByMode,
    })
  }

  const figmaVariablesPayload = {
    collections: [
      {
        name: collectionName,
        modes: [defaultMode, alternateMode],
        variables: figmaVariables,
      },
    ],
  }

  // 4. Build TypeScript Constants
  const tsLines: string[] = [
    '/**',
    ' * AUTOGENERATED FROM W3C DTCG TOKENS by DTCG Token Compiler',
    ' * Do not edit directly.',
    ' */',
    '',
    'export const TOKENS = {',
  ]

  for (const [k, v] of Object.entries(resolvedMap)) {
    tsLines.push(`  ${JSON.stringify(k)}: ${JSON.stringify(v)},`)
  }
  tsLines.push('} as const;', '')
  tsLines.push('export type TokenName = keyof typeof TOKENS;', '')
  tsLines.push('export function getToken(name: TokenName): string {', '  return TOKENS[name];', '}', '')

  const typescriptConstants = tsLines.join('\n')

  return {
    cssVariables,
    tailwindInline,
    figmaVariablesPayload,
    typescriptConstants,
    flatTokenMap: resolvedMap,
  }
}
