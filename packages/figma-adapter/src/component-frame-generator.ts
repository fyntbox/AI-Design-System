import type { DesignSystemSpecification, ComponentSpecification } from '@ds-os/design-core'
import { CANONICAL_COMPONENTS } from '@ds-os/design-core'
import { hexToFigmaColor, type FigmaColorValue } from './variable-mapper'

export interface FigmaPaint {
  type: 'SOLID'
  color: FigmaColorValue
  opacity?: number
}

export interface FigmaStroke {
  color: FigmaColorValue
  weight: number
  opacity?: number
}

export interface FigmaTextNodeSpec {
  type: 'TEXT'
  name: string
  characters: string
  fontSize: number
  fontFamily: string
  fontWeight?: number | string
  fills: FigmaPaint[]
  lineHeight?: number
}

export interface FigmaFrameNodeSpec {
  name: string
  type: 'FRAME' | 'COMPONENT' | 'INSTANCE'
  layoutMode: 'HORIZONTAL' | 'VERTICAL' | 'NONE'
  primaryAxisSizingMode: 'FIXED' | 'AUTO'
  counterAxisSizingMode: 'FIXED' | 'AUTO'
  primaryAxisAlignItems: 'MIN' | 'CENTER' | 'MAX' | 'SPACE_BETWEEN'
  counterAxisAlignItems: 'MIN' | 'CENTER' | 'MAX'
  paddingLeft: number
  paddingRight: number
  paddingTop: number
  paddingBottom: number
  itemSpacing: number
  cornerRadius: number
  fills: FigmaPaint[]
  strokes: FigmaStroke[]
  strokeWeight: number
  children: (FigmaFrameNodeSpec | FigmaTextNodeSpec)[]
  variantProperties?: Record<string, string>
}

export interface FigmaComponentSetSpec {
  name: string
  category: string
  description: string
  variants: FigmaFrameNodeSpec[]
  canvasPosition?: { x: number; y: number }
}

/**
 * Generates Figma Auto Layout component frames for canonical components.
 * Per PRD §11.5: Frame structures, Auto Layout, Component Sets, Variants.
 */
export function generateComponentFrames(
  spec: DesignSystemSpecification,
  targetComponents?: ComponentSpecification[]
): FigmaComponentSetSpec[] {
  const componentList =
    targetComponents && targetComponents.length > 0
      ? targetComponents
      : spec.components && spec.components.length > 0
      ? spec.components
      : CANONICAL_COMPONENTS
  const primaryHex = spec.themes?.light?.action?.primary || '#121212'
  const primaryFgHex = spec.themes?.light?.action?.primaryForeground || '#ffffff'
  const surfaceSecHex = spec.themes?.light?.surface?.secondary || '#f3f4f6'
  const borderHex = spec.themes?.light?.border?.default || '#e5e7eb'
  const textPrimaryHex = spec.themes?.light?.text?.primary || '#121212'
  const textMutedHex = spec.themes?.light?.text?.secondary || '#6b7280'
  const successHex = spec.themes?.light?.status?.success || '#10b981'
  const dangerHex = spec.themes?.light?.status?.danger || '#ef4444'

  const primaryFont = spec.foundations?.typography?.fontFamilies?.primary || 'Inter'
  const defaultRadius = 6

  const componentSets: FigmaComponentSetSpec[] = []

  let canvasOffsetX = 100
  let canvasOffsetY = 100

  for (const comp of componentList) {
    const variants: FigmaFrameNodeSpec[] = []
    const compVariants = comp.variants && comp.variants.length > 0 ? comp.variants : ['primary', 'secondary', 'outline']
    const compSizes = comp.sizes && comp.sizes.length > 0 ? comp.sizes : ['sm', 'md', 'lg']

    for (const variant of compVariants) {
      for (const size of compSizes) {
        // Compute padding & dimension based on size
        let px = 16
        let py = 8
        let fontSize = 14
        let cornerRadius = defaultRadius
        let labelText = comp.name

        if (size === 'sm') {
          px = 12
          py = 6
          fontSize = 12
          cornerRadius = 4
        } else if (size === 'lg') {
          px = 20
          py = 10
          fontSize = 16
          cornerRadius = 8
        }

        // Style based on variant
        let fills: FigmaPaint[] = []
        let strokes: FigmaStroke[] = []
        let textFillHex = textPrimaryHex

        if (comp.name.toLowerCase() === 'button') {
          if (variant === 'primary') {
            fills = [{ type: 'SOLID', color: hexToFigmaColor(primaryHex), opacity: 1 }]
            textFillHex = primaryFgHex
          } else if (variant === 'secondary') {
            fills = [{ type: 'SOLID', color: hexToFigmaColor(surfaceSecHex), opacity: 1 }]
            textFillHex = textPrimaryHex
          } else if (variant === 'outline') {
            fills = []
            strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
            textFillHex = textPrimaryHex
          } else if (variant === 'ghost') {
            fills = []
            textFillHex = textPrimaryHex
          } else if (variant === 'destructive' || variant === 'danger') {
            fills = [{ type: 'SOLID', color: hexToFigmaColor(dangerHex), opacity: 1 }]
            textFillHex = '#ffffff'
          }
          labelText = `${comp.name} ${size.toUpperCase()}`
        } else if (comp.name.toLowerCase() === 'badge') {
          px = 8
          py = 2
          fontSize = size === 'sm' ? 10 : size === 'lg' ? 13 : 11
          cornerRadius = 9999 // Pill

          if (variant === 'success') {
            fills = [{ type: 'SOLID', color: hexToFigmaColor(successHex), opacity: 0.15 }]
            textFillHex = successHex
          } else if (variant === 'danger' || variant === 'destructive') {
            fills = [{ type: 'SOLID', color: hexToFigmaColor(dangerHex), opacity: 0.15 }]
            textFillHex = dangerHex
          } else if (variant === 'outline') {
            fills = []
            strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
            textFillHex = textPrimaryHex
          } else {
            fills = [{ type: 'SOLID', color: hexToFigmaColor(surfaceSecHex), opacity: 1 }]
            textFillHex = textPrimaryHex
          }
          labelText = variant.toUpperCase()
        } else if (comp.name.toLowerCase() === 'input') {
          px = 12
          py = 8
          fills = [{ type: 'SOLID', color: hexToFigmaColor('#ffffff'), opacity: 1 }]
          strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
          textFillHex = textMutedHex
          labelText = `Enter ${comp.name.toLowerCase()}...`
        } else if (comp.name.toLowerCase() === 'card') {
          px = 24
          py = 20
          fills = [{ type: 'SOLID', color: hexToFigmaColor('#ffffff'), opacity: 1 }]
          strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
          cornerRadius = 8
          textFillHex = textPrimaryHex
          labelText = 'Card Title'
        } else {
          // Generic component
          fills = [{ type: 'SOLID', color: hexToFigmaColor(surfaceSecHex), opacity: 1 }]
          strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
          labelText = `${comp.name} (${variant})`
        }

        const textNode: FigmaTextNodeSpec = {
          type: 'TEXT',
          name: 'Label',
          characters: labelText,
          fontSize,
          fontFamily: primaryFont,
          fontWeight: 500,
          fills: [{ type: 'SOLID', color: hexToFigmaColor(textFillHex), opacity: 1 }],
        }

        const frameNode: FigmaFrameNodeSpec = {
          name: `${comp.name}/Variant=${variant}, Size=${size}, State=Default`,
          type: 'COMPONENT',
          layoutMode: 'HORIZONTAL',
          primaryAxisSizingMode: 'AUTO',
          counterAxisSizingMode: 'AUTO',
          primaryAxisAlignItems: 'CENTER',
          counterAxisAlignItems: 'CENTER',
          paddingLeft: px,
          paddingRight: px,
          paddingTop: py,
          paddingBottom: py,
          itemSpacing: 8,
          cornerRadius,
          fills,
          strokes,
          strokeWeight: strokes.length > 0 && strokes[0] ? strokes[0].weight : 0,
          children: [textNode],
          variantProperties: {
            Variant: variant,
            Size: size,
            State: 'Default',
          },
        }

        variants.push(frameNode)
      }
    }

    componentSets.push({
      name: comp.name,
      category: comp.category,
      description: comp.description || `${comp.name} component with Auto Layout and Variants`,
      variants,
      canvasPosition: { x: canvasOffsetX, y: canvasOffsetY },
    })

    canvasOffsetX += 450
    if (canvasOffsetX > 1800) {
      canvasOffsetX = 100
      canvasOffsetY += 400
    }
  }

  return componentSets
}
