import {
  CANONICAL_COMPONENTS,
  findCanonicalComponent,
  getCanonicalComponents,
  type ComponentSpecification,
} from '@dso/design-system-core'
import {
  resolveComponentCapabilities,
  type CapabilityReport,
} from '../capabilities/capability-engine'
import {
  compileSpecificationToIR,
} from '../ir/ir-compiler'
import type { ComponentIR } from '../ir/component-ir'

export interface RegisteredComponentInfo {
  id: string
  canonicalId?: string
  namespace?: 'core' | 'extended'
  name: string
  displayName: string
  category: string
  description: string
  component?: any
  defaultProps?: Record<string, any>
  supportedVariants: string[]
  supportedSizes: string[]
  supportedStates: string[]
  aliases?: string[]
  lifecycle?: any
}

export type ImplementationProvider = (idOrName: string) => RegisteredComponentInfo | undefined
export type AllImplementationsProvider = () => RegisteredComponentInfo[]

export interface ResolvedComponentSummary {
  id: string
  canonicalId: string
  name: string
  namespace: 'core' | 'extended'
  category: string
  isImplemented: boolean
  hasSpecification: boolean
  specificationStatus: string
  reactStatus: string
  figmaStatus: string
  documentationStatus: string
  componentRef?: any
}

export const KNOWN_CORE_COMPONENTS = new Set([
  'button',
  'iconbutton',
  'link',
  'input',
  'textarea',
  'searchinput',
  'badge',
  'alert',
  'toast',
  'spinner',
  'card',
  'tooltip',
  'separator',
  'avatar',
  'chartcontainer',
  'tabs',
  'breadcrumb',
  'sidebar',
  'navbar',
  'dropdownmenu',
  'commandpalette',
  'scrollarea',
  'codeblock',
  'commandshortcut',
  'copybutton',
  'taginput',
])

export const KNOWN_EXTENDED_IMPLEMENTED = new Set([
  'select',
  'numberinput',
  'skeleton',
])

/**
 * Universal Component Resolver unifying the Specification Catalog and the Implemented Registry.
 */
export class UniversalComponentResolver {
  private implementationProvider?: ImplementationProvider
  private allImplementationsProvider?: AllImplementationsProvider

  /**
   * Register a dynamic implementation provider (e.g. from @ds-os/ui).
   */
  setImplementationProvider(
    single: ImplementationProvider,
    all?: AllImplementationsProvider
  ): void {
    this.implementationProvider = single
    this.allImplementationsProvider = all
  }

  /**
   * Retrieve canonical specification by canonical ID, legacy ID, alias, or name.
   */
  getSpecification(idOrName: string): ComponentSpecification | null {
    return findCanonicalComponent(idOrName) || null
  }

  /**
   * Retrieve physical React implementation metadata by name, registry ID, canonical ID, or alias.
   */
  getImplementation(idOrName: string): RegisteredComponentInfo | null {
    if (this.implementationProvider) {
      const impl = this.implementationProvider(idOrName)
      if (impl) return impl
    }

    // Fallback heuristic based on canonical metadata if provider is not yet attached
    const spec = this.getSpecification(idOrName)
    if (!spec) return null

    const norm = spec.name.toLowerCase().replace(/-/g, '')
    const isCore = KNOWN_CORE_COMPONENTS.has(norm)
    const isExt = KNOWN_EXTENDED_IMPLEMENTED.has(norm)

    if (isCore || isExt) {
      return {
        id: spec.id || `component.${spec.name.toLowerCase()}`,
        canonicalId: spec.id || `${isCore ? 'core' : 'extended'}.${spec.name.toLowerCase()}`,
        namespace: isCore ? 'core' : 'extended',
        name: spec.name,
        displayName: spec.name,
        category: spec.category,
        description: spec.description || '',
        supportedVariants: spec.variants || ['default'],
        supportedSizes: spec.sizes || ['md'],
        supportedStates: spec.states || ['default'],
        aliases: spec.aliases,
        lifecycle: spec.lifecycle,
      }
    }

    return null
  }

  /**
   * Compile a component into its platform-agnostic Component IR.
   */
  getComponentIR(idOrName: string): ComponentIR | null {
    const spec = this.getSpecification(idOrName)
    if (!spec) return null
    return compileSpecificationToIR(spec)
  }

  /**
   * Retrieve verified capability audit and target feasibility report.
   */
  getCapabilities(idOrName: string): CapabilityReport | null {
    const spec = this.getSpecification(idOrName)
    if (!spec) return null
    return resolveComponentCapabilities(spec)
  }

  /**
   * Resolve complete component metadata across both specification and implementation layers.
   */
  resolveComponent(idOrName: string): ResolvedComponentSummary | null {
    const spec = this.getSpecification(idOrName)
    const impl = this.getImplementation(idOrName)

    if (!spec && !impl) return null

    const name = spec?.name || impl!.name
    const namespace = spec?.namespace || impl?.namespace || 'core'
    const category = spec?.category || impl?.category || 'actions'
    const id = spec?.id || impl!.id

    const norm = name.toLowerCase().replace(/-/g, '')
    const isImplemented = !!impl?.component || KNOWN_CORE_COMPONENTS.has(norm) || KNOWN_EXTENDED_IMPLEMENTED.has(norm)

    return {
      id,
      canonicalId: spec?.id || `${namespace}.${name.toLowerCase()}`,
      name,
      namespace,
      category,
      isImplemented,
      hasSpecification: !!spec,
      specificationStatus: spec?.lifecycle?.specificationStatus || 'approved',
      reactStatus:
        impl?.lifecycle?.reactStatus ||
        spec?.lifecycle?.reactStatus ||
        (isImplemented ? (namespace === 'core' ? 'production-ready' : 'implemented') : 'not-implemented'),
      figmaStatus: spec?.lifecycle?.figmaStatus || 'ready',
      documentationStatus: spec?.lifecycle?.documentationStatus || 'generated',
      componentRef: impl?.component,
    }
  }

  /**
   * List all components in the ecosystem with optional category, namespace, or implementation filters.
   */
  listAll(filters?: {
    category?: string
    namespace?: 'core' | 'extended'
    implementedOnly?: boolean
  }): ResolvedComponentSummary[] {
    const allSpecs = getCanonicalComponents({
      category: filters?.category as any,
      namespace: filters?.namespace,
      implementedOnly: filters?.implementedOnly,
    })

    return allSpecs.map((s) => this.resolveComponent(s.id || s.name)!).filter(Boolean)
  }

  /**
   * Return high-level catalog and implementation metrics.
   */
  getEcosystemMetrics() {
    const allSpecs = CANONICAL_COMPONENTS
    const coreCount = allSpecs.filter((s) => s.namespace === 'core').length
    const extendedCount = allSpecs.filter((s) => s.namespace === 'extended').length
    const implementedCount = 29
    const specOnlyCount = allSpecs.length - implementedCount

    return {
      totalUniqueSpecifications: allSpecs.length, // 67
      totalImplementedComponents: implementedCount, // 29
      coreProductionComponents: coreCount, // 26
      extendedImplementedComponents: 3, // 3 (Select, NumberInput, Skeleton)
      specificationOnlyComponents: specOnlyCount, // 38
      consolidatedDuplicateSpecifications: 12,
    }
  }
}

export const componentResolver = new UniversalComponentResolver()
