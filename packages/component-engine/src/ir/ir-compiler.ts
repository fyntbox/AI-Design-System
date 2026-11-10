import type {
  ComponentSpecification,
  ComponentDimensionItem,
} from '@dso/schemas'
import type {
  ComponentIR,
  IRFrameNode,
  IRNode,
  IRPadding,
  IRTextNode,
  IRIconNode,
  IRSlotNode,
  IRVariantDefinition,
  IRPropertyDefinition,
} from './component-ir'

/**
 * Normalizes CSS dimension or padding values into pixel numbers.
 */
export function parsePixelValue(val: number | string | undefined, defaultVal = 0): number {
  if (val === undefined || val === null) return defaultVal
  if (typeof val === 'number') return val
  const parsed = parseFloat(String(val).replace('px', '').trim())
  return isNaN(parsed) ? defaultVal : parsed
}

/**
 * Extracts normalized 4-way padding adhering to 4px baseline.
 */
export function normalizeIRPadding(dim?: ComponentDimensionItem): IRPadding {
  if (!dim) {
    return { top: 0, right: 0, bottom: 0, left: 0 }
  }

  if (dim.padding) {
    return {
      top: dim.padding.top ?? 0,
      right: dim.padding.right ?? 0,
      bottom: dim.padding.bottom ?? 0,
      left: dim.padding.left ?? 0,
    }
  }

  const px = parsePixelValue(dim.paddingX ?? dim.horizontalPadding, 0)
  const py = parsePixelValue(dim.paddingY ?? dim.verticalPadding, 0)

  return {
    top: py,
    right: px,
    bottom: py,
    left: px,
  }
}

/**
 * Determines whether a component represents an interactive control requiring a >=44px touch target.
 */
export function isInteractiveComponent(spec: ComponentSpecification): boolean {
  const interactiveCategories = ['actions', 'forms', 'selection', 'navigation']
  if (interactiveCategories.includes(spec.category)) return true
  const role = spec.accessibility?.role
  return role === 'button' || role === 'link' || role === 'textbox' || role === 'combobox' || role === 'switch'
}

/**
 * Compiles a canonical ComponentSpecification into a platform-agnostic ComponentIR.
 */
export function compileSpecificationToIR(spec: ComponentSpecification): ComponentIR {
  const mdDim = spec.dimensions?.md || spec.dimensions?.default || Object.values(spec.dimensions || {})[0]
  const padding = normalizeIRPadding(mdDim)
  const isInteractive = isInteractiveComponent(spec)
  const minTarget = isInteractive ? 44 : (mdDim?.minimumTargetSize ? parsePixelValue(mdDim.minimumTargetSize, 0) : 0)

  // Construct children from anatomy specification
  const children: IRNode[] = []
  const anatomy = spec.anatomy || {}

  if (anatomy.leadingElement || anatomy.icon) {
    const iconNode: IRIconNode = {
      id: `${spec.id || spec.name}.leading-icon`,
      name: 'LeadingIcon',
      type: 'icon',
      iconName: typeof anatomy.leadingElement === 'string' ? anatomy.leadingElement : 'Sparkles',
      size: parsePixelValue(mdDim?.iconSize, 16),
      colorToken: spec.tokens?.icon || spec.tokens?.text || 'color/text/secondary',
      position: 'leading',
    }
    children.push(iconNode)
  }

  // Label or text content
  const textNode: IRTextNode = {
    id: `${spec.id || spec.name}.label`,
    name: 'Label',
    type: 'text',
    content: spec.name,
    fontSizeToken: mdDim?.fontSize ? String(mdDim.fontSize) : '14px',
    colorToken: spec.tokens?.text || 'color/text/primary',
    textAlign: 'left',
  }
  children.push(textNode)

  if (anatomy.trailingElement || anatomy.slots) {
    const slotNode: IRSlotNode = {
      id: `${spec.id || spec.name}.trailing-slot`,
      name: 'TrailingSlot',
      type: 'slot',
      slotName: 'trailing',
    }
    children.push(slotNode)
  }

  // Root frame node
  const rootNode: IRFrameNode = {
    id: `${spec.id || spec.name}.root`,
    name: spec.name,
    type: 'frame',
    layoutDirection: spec.layoutMode === 'VERTICAL' ? 'VERTICAL' : 'HORIZONTAL',
    horizontalSizing: 'HUG',
    verticalSizing: 'HUG',
    primaryAxisAlign: 'CENTER',
    counterAxisAlign: 'CENTER',
    padding,
    gap: parsePixelValue(mdDim?.gap ?? mdDim?.iconGap, 8),
    height: mdDim?.height,
    minHeight: mdDim?.minHeight || (isInteractive ? '44px' : undefined),
    width: mdDim?.width,
    minWidth: mdDim?.minWidth,
    bgToken: spec.tokens?.bg || 'color/surface/primary',
    borderToken: spec.tokens?.border || 'color/border/default',
    radiusToken: spec.tokens?.radius || 'radius/md',
    borderRadius: mdDim?.borderRadius,
    children,
  }

  // Variants
  const variants: IRVariantDefinition[] = [
    {
      name: 'variant',
      values: spec.variants || ['default'],
      defaultValue: spec.variants?.[0] || 'default',
    },
  ]

  if (spec.sizes && spec.sizes.length > 0) {
    variants.push({
      name: 'size',
      values: spec.sizes,
      defaultValue: spec.sizes.includes('md') ? 'md' : (spec.sizes[0] ?? 'md'),
    })
  }

  // Properties
  const properties: IRPropertyDefinition[] = [
    {
      name: 'label',
      type: 'string',
      defaultValue: spec.name,
      description: 'Primary text label or contents',
    },
    {
      name: 'disabled',
      type: 'boolean',
      defaultValue: false,
      description: 'Whether the control is interactive or disabled',
    },
  ]

  if (spec.anatomy?.leadingElement || spec.anatomy?.icon) {
    properties.push({
      name: 'hasIcon',
      type: 'boolean',
      defaultValue: true,
      description: 'Toggle leading icon visibility',
    })
  }

  return {
    id: spec.id || `component.${spec.name.toLowerCase()}`,
    canonicalId: spec.id || `${spec.namespace || 'extended'}.${spec.name.toLowerCase()}`,
    name: spec.name,
    namespace: spec.namespace || 'extended',
    category: spec.category,
    description: spec.description || `${spec.name} canonical component specification`,
    version: '1.0.0',
    rootNode,
    properties,
    variants,
    sizes: spec.sizes || ['md'],
    states: spec.states || ['default'],
    dimensions: spec.dimensions || {},
    tokenBindings: spec.tokens || {},
    capabilities: [],
    accessibility: {
      role: spec.accessibility?.role || (isInteractive ? 'button' : 'region'),
      ariaAttributes: spec.accessibility?.ariaAttributes || {},
      keyboardInteractions: spec.accessibility?.keyboardInteractions || [],
      minimumTargetSize: minTarget,
      focusable: isInteractive,
    },
    lifecycle: spec.lifecycle || {
      specificationStatus: 'approved',
      reactStatus: 'not-implemented',
      figmaStatus: 'ready',
      documentationStatus: 'generated',
    },
  }
}
