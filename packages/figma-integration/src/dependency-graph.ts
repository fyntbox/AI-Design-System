import type { DesignSystemSpecification, ComponentSpecification } from '@ds-os/design-core'
import { CANONICAL_COMPONENTS } from '@ds-os/design-core'

export interface DependencyNode {
  id: string
  name: string
  type: 'PRIMITIVE_TOKEN' | 'SEMANTIC_TOKEN' | 'COMPONENT'
  dependencies: string[] // IDs of upstream nodes this node depends on
  dependents: string[] // IDs of downstream nodes that depend on this node
}

export interface IncrementalChangeset {
  modifiedPrimitives: string[]
  affectedSemanticTokens: string[]
  affectedComponents: string[]
  totalAffectedNodes: number
  severity: 'PATCH' | 'MINOR' | 'MAJOR'
  summary: string
}

export class DesignSystemDependencyGraph {
  private nodes = new Map<string, DependencyNode>()

  constructor(spec?: DesignSystemSpecification) {
    if (spec) {
      this.buildFromSpec(spec)
    }
  }

  /**
   * Constructs the dependency graph from a design system specification.
   */
  buildFromSpec(spec: DesignSystemSpecification): void {
    this.nodes.clear()

    // 1. Add Primitive Tokens
    const colors = spec.foundations?.colors as any
    const neutral = colors?.neutral || {}
    for (const step of Object.keys(neutral)) {
      const id = `primitive.color.neutral.${step}`
      this.addNode(id, `neutral/${step}`, 'PRIMITIVE_TOKEN')
    }

    const primary = colors?.brand?.primary || colors?.primary || {}
    for (const step of Object.keys(primary)) {
      const id = `primitive.color.primary.${step}`
      this.addNode(id, `primary/${step}`, 'PRIMITIVE_TOKEN')
    }

    // 2. Add Semantic Theme Tokens & Link to Primitives
    const light = spec.themes?.light || {}
    const semanticMappings: Array<{ id: string; name: string; primitiveRef: string }> = [
      { id: 'semantic.color.action.primary', name: 'action/primary', primitiveRef: 'primitive.color.primary.600' },
      { id: 'semantic.color.action.primaryHover', name: 'action/primaryHover', primitiveRef: 'primitive.color.primary.700' },
      { id: 'semantic.color.surface.primary', name: 'surface/primary', primitiveRef: 'primitive.color.neutral.50' },
      { id: 'semantic.color.surface.secondary', name: 'surface/secondary', primitiveRef: 'primitive.color.neutral.100' },
      { id: 'semantic.color.text.primary', name: 'text/primary', primitiveRef: 'primitive.color.neutral.900' },
      { id: 'semantic.color.text.secondary', name: 'text/secondary', primitiveRef: 'primitive.color.neutral.600' },
      { id: 'semantic.color.border.default', name: 'border/default', primitiveRef: 'primitive.color.neutral.200' },
      { id: 'semantic.color.focus.ring', name: 'focus/ring', primitiveRef: 'primitive.color.primary.600' },
    ]

    for (const sem of semanticMappings) {
      this.addNode(sem.id, sem.name, 'SEMANTIC_TOKEN', [sem.primitiveRef])
    }

    // 3. Add Components & Link to Semantic Tokens
    const compList: ComponentSpecification[] =
      spec.components && spec.components.length > 0 ? spec.components : CANONICAL_COMPONENTS

    for (const comp of compList) {
      const compId = comp.id || `component.${comp.name.toLowerCase()}`
      const compDeps: string[] = []

      if (comp.tokens) {
        for (const tokenPath of Object.values(comp.tokens)) {
          const normToken = tokenPath.replace(/[/\s]+/g, '.').toLowerCase()
          // Match to semantic token node
          for (const semId of this.nodes.keys()) {
            if (semId.includes(normToken)) {
              compDeps.push(semId)
            }
          }
        }
      }

      // Default semantic bindings if tokens map was empty
      if (compDeps.length === 0) {
        compDeps.push('semantic.color.action.primary', 'semantic.color.text.primary')
      }

      this.addNode(compId, comp.name, 'COMPONENT', compDeps)
    }
  }

  private addNode(
    id: string,
    name: string,
    type: 'PRIMITIVE_TOKEN' | 'SEMANTIC_TOKEN' | 'COMPONENT',
    dependencies: string[] = []
  ): void {
    let node = this.nodes.get(id)
    if (!node) {
      node = { id, name, type, dependencies: [], dependents: [] }
      this.nodes.set(id, node)
    }

    for (const depId of dependencies) {
      if (!node.dependencies.includes(depId)) {
        node.dependencies.push(depId)
      }
      let depNode = this.nodes.get(depId)
      if (!depNode) {
        depNode = { id: depId, name: depId, type: 'PRIMITIVE_TOKEN', dependencies: [], dependents: [] }
        this.nodes.set(depId, depNode)
      }
      if (!depNode.dependents.includes(id)) {
        depNode.dependents.push(id)
      }
    }
  }

  /**
   * Computes downstream impacted nodes when one or more primitive tokens are updated.
   */
  computeDownstreamImpact(modifiedTokenIds: string[]): IncrementalChangeset {
    const visited = new Set<string>()
    const affectedSemantics = new Set<string>()
    const affectedComponents = new Set<string>()

    const queue = [...modifiedTokenIds]

    while (queue.length > 0) {
      const currentId = queue.shift()!
      if (visited.has(currentId)) continue
      visited.add(currentId)

      const node = this.nodes.get(currentId)
      if (!node) continue

      for (const depId of node.dependents) {
        const depNode = this.nodes.get(depId)
        if (!depNode) continue

        if (depNode.type === 'SEMANTIC_TOKEN') {
          affectedSemantics.add(depNode.name)
        } else if (depNode.type === 'COMPONENT') {
          affectedComponents.add(depNode.name)
        }

        if (!visited.has(depId)) {
          queue.push(depId)
        }
      }
    }

    const totalAffected = affectedSemantics.size + affectedComponents.size
    const severity: 'PATCH' | 'MINOR' | 'MAJOR' =
      affectedComponents.size > 15 ? 'MAJOR' : affectedComponents.size > 0 ? 'MINOR' : 'PATCH'

    return {
      modifiedPrimitives: modifiedTokenIds,
      affectedSemanticTokens: Array.from(affectedSemantics),
      affectedComponents: Array.from(affectedComponents),
      totalAffectedNodes: totalAffected,
      severity,
      summary: `Changing ${modifiedTokenIds.length} primitive token(s) propagates to ${affectedSemantics.size} semantic aliases and ${affectedComponents.size} component sets.`,
    }
  }

  getNode(id: string): DependencyNode | undefined {
    return this.nodes.get(id)
  }

  getAllNodes(): DependencyNode[] {
    return Array.from(this.nodes.values())
  }
}
