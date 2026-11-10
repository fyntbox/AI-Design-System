import {
  CANONICAL_COMPONENTS,
  findCanonicalComponent,
  type ComponentSpecification,
} from '@dso/design-system-core'

export interface ComposedElement {
  componentId: string
  canonicalName: string
  role: string
  defaultProps?: Record<string, any>
  isOptional?: boolean
}

export interface ComponentComposition {
  id: string
  name: string
  category: 'headers' | 'cards' | 'modals' | 'tables' | 'forms' | 'feedback'
  description: string
  elements: ComposedElement[]
  layout: {
    direction: 'row' | 'column' | 'grid'
    gap: string
    alignment: 'start' | 'center' | 'end' | 'stretch'
    responsiveBreakpoints: {
      mobileDirection?: 'row' | 'column'
      collapseBelowWidth?: number
    }
  }
}

/**
 * Standard Canonical Compositions
 */
export const CANONICAL_COMPOSITIONS: ComponentComposition[] = [
  {
    id: 'comp.search-and-filter-header',
    name: 'SearchAndFilterHeader',
    category: 'headers',
    description: 'Universal search bar with dropdown filters, active filter badges, and action triggers',
    layout: {
      direction: 'row',
      gap: '12px',
      alignment: 'center',
      responsiveBreakpoints: {
        mobileDirection: 'column',
        collapseBelowWidth: 640,
      },
    },
    elements: [
      { componentId: 'forms.searchinput', canonicalName: 'SearchInput', role: 'search-input' },
      { componentId: 'forms.select', canonicalName: 'Select', role: 'category-filter', isOptional: true },
      { componentId: 'actions.button', canonicalName: 'Button', role: 'apply-filter-action' },
      { componentId: 'feedback.badge', canonicalName: 'Badge', role: 'active-counter', isOptional: true },
    ],
  },
  {
    id: 'comp.user-profile-card',
    name: 'UserProfileCard',
    category: 'cards',
    description: 'Compact user information card with avatar, role badge, details, and action buttons',
    layout: {
      direction: 'column',
      gap: '16px',
      alignment: 'stretch',
      responsiveBreakpoints: {
        collapseBelowWidth: 480,
      },
    },
    elements: [
      { componentId: 'containment.card', canonicalName: 'Card', role: 'container' },
      { componentId: 'visual.avatar', canonicalName: 'Avatar', role: 'user-photo' },
      { componentId: 'feedback.badge', canonicalName: 'Badge', role: 'role-tag' },
      { componentId: 'actions.button', canonicalName: 'Button', role: 'contact-action' },
    ],
  },
  {
    id: 'comp.settings-modal',
    name: 'SettingsModal',
    category: 'modals',
    description: 'Confirmation and settings dialog incorporating inputs, toggles, and modal actions',
    layout: {
      direction: 'column',
      gap: '24px',
      alignment: 'stretch',
      responsiveBreakpoints: {
        collapseBelowWidth: 520,
      },
    },
    elements: [
      { componentId: 'overlays.dialog', canonicalName: 'Dialog', role: 'modal-container' },
      { componentId: 'forms.input', canonicalName: 'Input', role: 'setting-text-field' },
      { componentId: 'selection.switch', canonicalName: 'Switch', role: 'setting-toggle' },
      { componentId: 'actions.button', canonicalName: 'Button', role: 'submit-action' },
    ],
  },
  {
    id: 'comp.data-table-toolbar',
    name: 'DataTableToolbar',
    category: 'tables',
    description: 'Dense tabular data controls with bulk action triggers, search, and pagination summaries',
    layout: {
      direction: 'row',
      gap: '8px',
      alignment: 'center',
      responsiveBreakpoints: {
        mobileDirection: 'column',
        collapseBelowWidth: 768,
      },
    },
    elements: [
      { componentId: 'forms.searchinput', canonicalName: 'SearchInput', role: 'table-search' },
      { componentId: 'actions.button', canonicalName: 'Button', role: 'export-button' },
      { componentId: 'navigation.pagination', canonicalName: 'Pagination', role: 'page-controls' },
    ],
  },
]

/**
 * Composition Planner (Phase 6)
 *
 * Synthesizes and validates multi-component layouts using only valid
 * components from the 67 canonical registry.
 */
export class CompositionPlanner {
  /**
   * Retrieves all predefined canonical compositions.
   */
  public getCanonicalCompositions(): ComponentComposition[] {
    return CANONICAL_COMPOSITIONS
  }

  /**
   * Validates that a composition references strictly registered canonical components.
   */
  public validateComposition(composition: ComponentComposition): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!composition.elements || composition.elements.length === 0) {
      errors.push(`Composition "${composition.name}" has no elements`)
    }

    for (const elem of composition.elements) {
      const match = findCanonicalComponent(elem.canonicalName) || findCanonicalComponent(elem.componentId)
      if (!match) {
        errors.push(
          `Composition "${composition.name}" references non-canonical component "${elem.canonicalName}" (${elem.componentId})`
        )
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  /**
   * Plans a bespoke composition for a domain pattern.
   */
  public planComposition(
    name: string,
    category: ComponentComposition['category'],
    componentNames: string[],
    layoutOptions: Partial<ComponentComposition['layout']> = {}
  ): ComponentComposition {
    const elements: ComposedElement[] = []

    for (const nameOrId of componentNames) {
      const spec = findCanonicalComponent(nameOrId)
      if (!spec) {
        throw new Error(`Cannot compose: Component "${nameOrId}" is not in the canonical catalogue.`)
      }
      elements.push({
        componentId: spec.id || `component.${spec.name.toLowerCase()}`,
        canonicalName: spec.name,
        role: spec.category,
      })
    }

    const composition: ComponentComposition = {
      id: `comp.${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
      name,
      category,
      description: `Composed pattern for ${name}`,
      elements,
      layout: {
        direction: layoutOptions.direction || 'row',
        gap: layoutOptions.gap || '16px',
        alignment: layoutOptions.alignment || 'center',
        responsiveBreakpoints: layoutOptions.responsiveBreakpoints || { collapseBelowWidth: 640 },
      },
    }

    const val = this.validateComposition(composition)
    if (!val.valid) {
      throw new Error(`Invalid composition: ${val.errors.join('; ')}`)
    }

    return composition
  }
}

export const globalCompositionPlanner = new CompositionPlanner()

