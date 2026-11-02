import {
  type DesignToken,
  type TokenCategory,
  pathToCssVar,
  resolveTokenValue,
} from '@ds-os/design-core'

export interface TokenEntry {
  path: string
  category: TokenCategory
  token: DesignToken
  theme?: 'light' | 'dark' | null
  isLocked?: boolean
}

export class TokenStore {
  private tokens: Map<string, TokenEntry> = new Map()

  /**
   * Sets or updates a token in the store.
   */
  setToken(entry: TokenEntry): void {
    const key = this.getKey(entry.path, entry.theme)
    this.tokens.set(key, entry)
  }

  /**
   * Retrieves a token entry by path and optional theme.
   */
  getToken(path: string, theme?: 'light' | 'dark' | null): TokenEntry | undefined {
    return this.tokens.get(this.getKey(path, theme))
  }

  /**
   * Locks a token to prevent overwriting during AI regeneration.
   * Per PRD §6.1 & §13.11.
   */
  lockToken(path: string, theme?: 'light' | 'dark' | null): void {
    const token = this.getToken(path, theme)
    if (token) {
      token.isLocked = true
    }
  }

  /**
   * Unlocks a token.
   */
  unlockToken(path: string, theme?: 'light' | 'dark' | null): void {
    const token = this.getToken(path, theme)
    if (token) {
      token.isLocked = false
    }
  }

  /**
   * Returns all tokens matching category.
   */
  getByCategory(category: TokenCategory): TokenEntry[] {
    return Array.from(this.tokens.values()).filter((t) => t.category === category)
  }

  /**
   * Resolves a token value, following all alias references.
   */
  getResolvedValue(path: string, theme?: 'light' | 'dark' | null): unknown {
    const entry = this.getToken(path, theme)
    if (!entry) return undefined

    const tokenMap = new Map<string, unknown>()
    for (const [k, v] of this.tokens.entries()) {
      tokenMap.set(v.path, v.token.$value)
    }

    return resolveTokenValue(entry.token.$value, tokenMap)
  }

  /**
   * Exports all resolved tokens as CSS variables string.
   */
  toCssVariables(theme?: 'light' | 'dark'): string {
    const lines: string[] = []
    for (const entry of this.tokens.values()) {
      if (!theme || !entry.theme || entry.theme === theme) {
        const val = this.getResolvedValue(entry.path, entry.theme)
        if (val !== undefined) {
          lines.push(`  ${pathToCssVar(entry.path)}: ${String(val)};`)
        }
      }
    }
    return lines.join('\n')
  }

  private getKey(path: string, theme?: 'light' | 'dark' | null): string {
    return theme ? `${path}@${theme}` : path
  }
}

