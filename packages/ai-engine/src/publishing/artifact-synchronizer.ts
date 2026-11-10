import type { PublishTarget } from './unified-publisher'

export interface TargetDependencyRule {
  target: PublishTarget
  dependentPaths: string[]
  description: string
}

export const TARGET_DEPENDENCY_RULES: TargetDependencyRule[] = [
  {
    target: 'web_preview',
    dependentPaths: ['foundations.*', 'themes.*', 'components.*', 'metadata.*'],
    description: 'Web Preview reflects all foundational, thematic, and component changes.',
  },
  {
    target: 'code_generator',
    dependentPaths: [
      'foundations.colors.*',
      'foundations.typography.*',
      'foundations.spacing.*',
      'foundations.radius.*',
      'foundations.motion.*',
      'themes.*',
      'components.*',
    ],
    description: 'Code Generator produces CSS custom properties, Tailwind theme, DTCG, and React files.',
  },
  {
    target: 'figma_library',
    dependentPaths: [
      'foundations.colors.*',
      'foundations.typography.*',
      'foundations.spacing.*',
      'foundations.radius.*',
      'themes.*',
      'components.*',
    ],
    description: 'Figma Library syncs Variable Collections (Primitives & Themes) and Auto Layout component sets.',
  },
  {
    target: 'mcp_resources',
    dependentPaths: ['foundations.*', 'themes.*', 'components.*', 'rules.*'],
    description: 'MCP Resources expose structured JSON representations to external AI coding agents.',
  },
  {
    target: 'documentation',
    dependentPaths: ['foundations.*', 'components.*', 'description', 'name'],
    description: 'Documentation generates human-readable guidelines, component APIs, and accessibility rules.',
  },
]

export class ArtifactSynchronizer {
  /**
   * Deterministically calculates which downstream targets must be regenerated
   * when a list of canonical paths are modified.
   */
  public calculateAffectedTargets(changedPaths: string[]): PublishTarget[] {
    const affected = new Set<PublishTarget>()

    for (const rule of TARGET_DEPENDENCY_RULES) {
      for (const pattern of rule.dependentPaths) {
        const matches = changedPaths.some((path) => this.pathMatchesPattern(path, pattern))
        if (matches) {
          affected.add(rule.target)
          break
        }
      }
    }

    return Array.from(affected)
  }

  /**
   * Checks whether a changed path (e.g. 'foundations.colors.brand.primary')
   * matches a dependency pattern (e.g. 'foundations.colors.*' or 'foundations.*')
   */
  public pathMatchesPattern(path: string, pattern: string): boolean {
    if (pattern === '*' || pattern === path) return true
    if (pattern.endsWith('.*')) {
      const prefix = pattern.slice(0, -2)
      return path.startsWith(prefix)
    }
    return false
  }

  /**
   * Validates that all published downstream targets are synchronized with the canonical hash
   */
  public validateSynchronization(
    canonicalHash: string,
    targetHashes: Record<PublishTarget, string>
  ): { isSynchronized: boolean; outOfSyncTargets: PublishTarget[] } {
    const outOfSyncTargets: PublishTarget[] = []

    for (const [target, hash] of Object.entries(targetHashes) as Array<[PublishTarget, string]>) {
      if (hash !== canonicalHash) {
        outOfSyncTargets.push(target)
      }
    }

    return {
      isSynchronized: outOfSyncTargets.length === 0,
      outOfSyncTargets,
    }
  }
}

export const artifactSynchronizer = new ArtifactSynchronizer()

