import type { ComponentDimensionItem, ComponentPadding } from '@ds-os/design-core'
import { normalizeComponentPadding } from '@ds-os/design-core'
import type { FigmaFrameNodeSpec, FigmaTextNodeSpec, FigmaPaint, FigmaStroke } from './component-frame-generator'
import { hexToFigmaColor } from './variable-mapper'

export interface BoxModelInput {
  display?: string
  flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse'
  alignItems?: 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'baseline'
  justifyContent?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around'
  gap?: number | string
  padding?: ComponentPadding
  paddingX?: number | string
  paddingY?: number | string
  width?: number | string
  height?: number | string
  minWidth?: number | string
  minHeight?: number | string
  maxWidth?: number | string
  maxHeight?: number | string
  borderRadius?: number | string
}

export interface AutoLayoutOutput {
  layoutMode: 'HORIZONTAL' | 'VERTICAL' | 'NONE'
  primaryAxisSizingMode: 'FIXED' | 'AUTO'
  counterAxisSizingMode: 'FIXED' | 'AUTO'
  primaryAxisAlignItems: 'MIN' | 'CENTER' | 'MAX' | 'SPACE_BETWEEN'
  counterAxisAlignItems: 'MIN' | 'CENTER' | 'MAX'
  paddingTop: number
  paddingRight: number
  paddingBottom: number
  paddingLeft: number
  itemSpacing: number
  cornerRadius: number
}

/**
 * Translates CSS flexbox and box model properties to exact native Figma Auto Layout properties.
 * Enforces the rule: Never collapse asymmetric padding into a single scalar.
 */
export function translateBoxModelToAutoLayout(input: BoxModelInput): AutoLayoutOutput {
  // 1. Layout Mode
  let layoutMode: 'HORIZONTAL' | 'VERTICAL' | 'NONE' = 'HORIZONTAL'
  if (input.flexDirection === 'column' || input.flexDirection === 'column-reverse') {
    layoutMode = 'VERTICAL'
  } else if (input.display === 'none') {
    layoutMode = 'NONE'
  }

  // 2. Padding (Exact 4-direction preservation)
  const normPadding = normalizeComponentPadding({
    padding: input.padding,
    paddingX: input.paddingX,
    paddingY: input.paddingY,
  })

  // 3. Gap / Item spacing
  let itemSpacing = 0
  if (typeof input.gap === 'number') {
    itemSpacing = Math.round(input.gap)
  } else if (typeof input.gap === 'string') {
    itemSpacing = Math.round(parseFloat(input.gap.replace('px', '')) || 0)
  }

  // 4. Primary Axis Alignment (justify-content)
  let primaryAxisAlignItems: 'MIN' | 'CENTER' | 'MAX' | 'SPACE_BETWEEN' = 'MIN'
  if (input.justifyContent === 'center') {
    primaryAxisAlignItems = 'CENTER'
  } else if (input.justifyContent === 'flex-end') {
    primaryAxisAlignItems = 'MAX'
  } else if (input.justifyContent === 'space-between') {
    primaryAxisAlignItems = 'SPACE_BETWEEN'
  }

  // 5. Counter Axis Alignment (align-items)
  let counterAxisAlignItems: 'MIN' | 'CENTER' | 'MAX' = 'CENTER'
  if (input.alignItems === 'flex-start') {
    counterAxisAlignItems = 'MIN'
  } else if (input.alignItems === 'flex-end') {
    counterAxisAlignItems = 'MAX'
  } else if (input.alignItems === 'center') {
    counterAxisAlignItems = 'CENTER'
  }

  // 6. Sizing modes (Hug vs Fixed)
  const isWidthFixed = typeof input.width === 'number' || (typeof input.width === 'string' && !input.width.includes('%') && !input.width.includes('fit'))
  const isHeightFixed = typeof input.height === 'number' || (typeof input.height === 'string' && !input.height.includes('fit') && !input.height.includes('auto'))

  const primaryAxisSizingMode: 'FIXED' | 'AUTO' =
    layoutMode === 'HORIZONTAL'
      ? isWidthFixed ? 'FIXED' : 'AUTO'
      : isHeightFixed ? 'FIXED' : 'AUTO'

  const counterAxisSizingMode: 'FIXED' | 'AUTO' =
    layoutMode === 'HORIZONTAL'
      ? isHeightFixed ? 'FIXED' : 'AUTO'
      : isWidthFixed ? 'FIXED' : 'AUTO'

  // 7. Corner Radius
  let cornerRadius = 0
  if (typeof input.borderRadius === 'number') {
    cornerRadius = input.borderRadius
  } else if (typeof input.borderRadius === 'string') {
    if (input.borderRadius.includes('full') || input.borderRadius.includes('9999')) {
      cornerRadius = 9999
    } else {
      cornerRadius = Math.round(parseFloat(input.borderRadius.replace('px', '')) || 0)
    }
  }

  return {
    layoutMode,
    primaryAxisSizingMode,
    counterAxisSizingMode,
    primaryAxisAlignItems,
    counterAxisAlignItems,
    paddingTop: normPadding.top,
    paddingRight: normPadding.right,
    paddingBottom: normPadding.bottom,
    paddingLeft: normPadding.left,
    itemSpacing,
    cornerRadius,
  }
}

/**
 * Normalizes font size, explicit pixel line height, and letter spacing.
 * Eliminates font-rasterization clipping in Figma by computing exact pixel line heights.
 */
export function normalizeTypographyMetrics(
  fontSizeInput: number | string,
  lineHeightInput?: number | string,
  letterSpacingInput?: number | string
): {
  fontSize: number
  lineHeightPixels: number
  letterSpacingPercent: number
} {
  const fontSize = typeof fontSizeInput === 'number'
    ? fontSizeInput
    : parseFloat(String(fontSizeInput).replace('px', '')) || 14

  let lineHeightPixels = Math.round(fontSize * 1.5) // Standard 1.5 multiplier default

  if (typeof lineHeightInput === 'number') {
    if (lineHeightInput <= 3) {
      // Relative multiplier like 1.25, 1.4, 1.5
      lineHeightPixels = Math.round(fontSize * lineHeightInput)
    } else {
      // Explicit pixels
      lineHeightPixels = Math.round(lineHeightInput)
    }
  } else if (typeof lineHeightInput === 'string') {
    if (lineHeightInput.endsWith('px')) {
      lineHeightPixels = Math.round(parseFloat(lineHeightInput) || fontSize * 1.5)
    } else if (lineHeightInput.endsWith('rem') || lineHeightInput.endsWith('em')) {
      lineHeightPixels = Math.round(parseFloat(lineHeightInput) * 16)
    } else {
      const parsed = parseFloat(lineHeightInput)
      if (!isNaN(parsed)) {
        lineHeightPixels = parsed <= 3 ? Math.round(fontSize * parsed) : Math.round(parsed)
      }
    }
  }

  let letterSpacingPercent = 0
  if (typeof letterSpacingInput === 'number') {
    letterSpacingPercent = letterSpacingInput
  } else if (typeof letterSpacingInput === 'string') {
    if (letterSpacingInput.endsWith('%')) {
      letterSpacingPercent = parseFloat(letterSpacingInput) || 0
    } else if (letterSpacingInput.endsWith('em')) {
      letterSpacingPercent = (parseFloat(letterSpacingInput) || 0) * 100
    }
  }

  return {
    fontSize,
    lineHeightPixels,
    letterSpacingPercent,
  }
}

/**
 * Generates composite nested Auto Layout frame hierarchies (e.g. Card with Header, Body, Footer)
 * preserving child Auto Layout frames, padding, and alignments.
 */
export function buildCompositeCardHierarchy(
  title: string,
  description: string,
  themeHexColors: {
    surface: string
    border: string
    textPrimary: string
    textSecondary: string
    actionPrimary: string
  }
): FigmaFrameNodeSpec {
  const surfaceFill: FigmaPaint = {
    type: 'SOLID',
    color: hexToFigmaColor(themeHexColors.surface),
  }
  const borderStroke: FigmaStroke = {
    color: hexToFigmaColor(themeHexColors.border),
    weight: 1,
  }
  const textPrimaryFill: FigmaPaint = {
    type: 'SOLID',
    color: hexToFigmaColor(themeHexColors.textPrimary),
  }
  const textMutedFill: FigmaPaint = {
    type: 'SOLID',
    color: hexToFigmaColor(themeHexColors.textSecondary),
  }
  const actionFill: FigmaPaint = {
    type: 'SOLID',
    color: hexToFigmaColor(themeHexColors.actionPrimary),
  }

  // 1. Header Frame (Vertical Auto Layout)
  const headerFrame: FigmaFrameNodeSpec = {
    name: 'Card Header',
    type: 'FRAME',
    layoutMode: 'VERTICAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    primaryAxisAlignItems: 'MIN',
    counterAxisAlignItems: 'MIN',
    paddingLeft: 0,
    paddingRight: 0,
    paddingTop: 0,
    paddingBottom: 0,
    itemSpacing: 4,
    cornerRadius: 0,
    fills: [],
    strokes: [],
    strokeWeight: 0,
    children: [
      {
        type: 'TEXT',
        name: 'Title',
        characters: title,
        fontSize: 16,
        fontFamily: 'Inter',
        fontWeight: 600,
        fills: [textPrimaryFill],
        lineHeight: 24,
      },
      {
        type: 'TEXT',
        name: 'Description',
        characters: description,
        fontSize: 13,
        fontFamily: 'Inter',
        fontWeight: 400,
        fills: [textMutedFill],
        lineHeight: 18,
      },
    ],
  }

  // 2. Action Button (Nested Horizontal Auto Layout)
  const actionButton: FigmaFrameNodeSpec = {
    name: 'Card Action',
    type: 'FRAME',
    layoutMode: 'HORIZONTAL',
    primaryAxisSizingMode: 'AUTO',
    counterAxisSizingMode: 'AUTO',
    primaryAxisAlignItems: 'CENTER',
    counterAxisAlignItems: 'CENTER',
    paddingLeft: 14,
    paddingRight: 14,
    paddingTop: 8,
    paddingBottom: 8,
    itemSpacing: 6,
    cornerRadius: 6,
    fills: [actionFill],
    strokes: [],
    strokeWeight: 0,
    children: [
      {
        type: 'TEXT',
        name: 'Label',
        characters: 'Explore',
        fontSize: 12,
        fontFamily: 'Inter',
        fontWeight: 500,
        fills: [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }],
        lineHeight: 16,
      },
    ],
  }

  // 3. Composite Container Frame (Vertical Auto Layout)
  return {
    name: 'Card Container',
    type: 'COMPONENT',
    layoutMode: 'VERTICAL',
    primaryAxisSizingMode: 'FIXED',
    counterAxisSizingMode: 'AUTO',
    primaryAxisAlignItems: 'MIN',
    counterAxisAlignItems: 'MIN',
    paddingLeft: 20,
    paddingRight: 20,
    paddingTop: 20,
    paddingBottom: 20,
    itemSpacing: 16,
    cornerRadius: 12,
    fills: [surfaceFill],
    strokes: [borderStroke],
    strokeWeight: 1,
    children: [headerFrame, actionButton],
  }
}

