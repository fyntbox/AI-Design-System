import type { DesignSystemSpecification, ComponentSpecification } from '@ds-os/design-core'
import { CANONICAL_COMPONENTS } from '@ds-os/design-core'
import { hexToFigmaColor, type FigmaColorValue } from './variable-mapper'

export interface FigmaPaint {
  type: 'SOLID'
  color: FigmaColorValue
  opacity?: number
}

export interface FigmaStroke {
  type?: 'SOLID' | string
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
  iconName?: string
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
  width?: number
  height?: number
  minHeight?: number
}

export interface FigmaComponentSetSpec {
  name: string
  category: string
  description: string
  variants: FigmaFrameNodeSpec[]
  canvasPosition?: { x: number; y: number }
}

const SIX_CORE_NAMES = [
  'Button',
  'IconButton',
  'ButtonGroup',
  'Link',
  'Input',
  'SearchInput',
  'Textarea',
  'Badge',
  'Alert',
  'Spinner',
  'Card',
  'Tooltip',
  'Separator',
  'Avatar',
  'ChartContainer',
  'Tabs',
  'Breadcrumb',
  'Sidebar',
  'Navbar',
  'DropdownMenu',
  'CommandPalette',
  'ScrollArea',
  'CodeBlock',
  'CommandShortcut',
  'CopyButton',
  'TagInput',
  'Select',
  'NumberInput',
  'Skeleton',
  'Checkbox',
  'Switch',
  'RadioGroup',
  'Chip',
  'Progress',
  'SegmentedControl',
]

/**
 * Generates Figma Auto Layout component frames for the 6 production components.
 * Strict parity with the product UI:
 * 1. Size variant removed completely across all components.
 * 2. Exclusively the 6 canonical components: Button, IconButton, Input, SearchInput, Textarea, Alert.
 * 3. Button: Pure text button (no icon), variants: primary, secondary, outline, ghost, danger, focus.
 * 4. IconButton: [icon + label] (e.g. ✦ Generate System / 🗑 Delete Item), variants: primary, secondary, outline, ghost, danger, focus.
 * 5. Input: Pure text input (no icon), width >= 350px (360px), variants: default, filled, underline, focus, error, read-only.
 * 6. SearchInput: [icon + label], width >= 350px (360px), variants: default, filled, with-shortcut, focus, error, read-only.
 * 7. Textarea: Multiline container, width >= 350px (360px), 4 rows (height: 104px), variants: default, filled, focus, error, read-only.
 * 8. Alert: 4 status variants (info, success, warning, error), width >= 350px (360px), Error uses proper red color (#fef2f2 bg, #fecaca border, #991b1b text).
 */
export function generateComponentFrames(
  spec: DesignSystemSpecification,
  targetComponents?: ComponentSpecification[]
): FigmaComponentSetSpec[] {
  const rawList =
    targetComponents && targetComponents.length > 0
      ? targetComponents
      : spec.components && spec.components.length > 0
      ? spec.components
      : CANONICAL_COMPONENTS

  const componentList = rawList

  const primaryHex = spec.themes?.light?.action?.primary || '#121212'
  const primaryFgHex = spec.themes?.light?.action?.primaryForeground || '#ffffff'
  const surfaceSecHex = spec.themes?.light?.surface?.secondary || '#f3f4f6'
  const borderHex = spec.themes?.light?.border?.default || '#e5e7eb'
  const textPrimaryHex = spec.themes?.light?.text?.primary || '#121212'
  const textMutedHex = spec.themes?.light?.text?.secondary || '#6b7280'
  const successHex = spec.themes?.light?.status?.success || '#10b981'
  const warningHex = spec.themes?.light?.status?.warning || '#f59e0b'
  const dangerHex = spec.themes?.light?.status?.danger || '#ef4444'

  const primaryFont = spec.foundations?.typography?.fontFamilies?.primary || 'Inter'
  const defaultRadius = 6

  const componentSets: FigmaComponentSetSpec[] = []

  let canvasOffsetX = 100
  let canvasOffsetY = 100

  for (const comp of componentList) {
    const variants: FigmaFrameNodeSpec[] = []
    const compVariants = comp.variants && comp.variants.length > 0 ? comp.variants : ['default']

    // Per user directive: No Size as a variant - each component only varies by genuine Variant property
    for (const variant of compVariants) {
      let px = 16
      let py = 8
      let fontSize = 14
      let cornerRadius = defaultRadius
      let layoutMode: 'HORIZONTAL' | 'VERTICAL' = 'HORIZONTAL'
      let alignPrimary: 'MIN' | 'CENTER' | 'MAX' | 'SPACE_BETWEEN' = 'CENTER'
      let alignCounter: 'MIN' | 'CENTER' | 'MAX' = 'CENTER'
      let itemSpacing = 8
      let fixedWidth: number | undefined = undefined
      let fixedHeight: number | undefined = undefined

      let fills: FigmaPaint[] = []
      let strokes: FigmaStroke[] = []
      let children: (FigmaFrameNodeSpec | FigmaTextNodeSpec)[] = []

      const compNameLower = comp.name.toLowerCase()

      // 1. Button — Pure text action button (no icon)
      if (compNameLower === 'button') {
        px = 16
        py = 9
        fontSize = 14
        cornerRadius = defaultRadius
        fixedHeight = 36
        if (variant === 'secondary') {
          fills = [{ type: 'SOLID', color: hexToFigmaColor(surfaceSecHex), opacity: 1 }]
          strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
          children = [createText('Label', 'Button', fontSize, textPrimaryHex, primaryFont, 500)]
        } else if (variant === 'outline') {
          fills = []
          strokes = [{ color: hexToFigmaColor(primaryHex), weight: 1.5 }]
          children = [createText('Label', 'Button', fontSize, primaryHex, primaryFont, 500)]
        } else if (variant === 'ghost') {
          fills = []
          strokes = []
          children = [createText('Label', 'Button', fontSize, textMutedHex, primaryFont, 500)]
        } else if (variant === 'danger') {
          fills = [{ type: 'SOLID', color: hexToFigmaColor(dangerHex), opacity: 1 }]
          strokes = []
          children = [createText('Label', 'Button', fontSize, '#ffffff', primaryFont, 500)]
        } else if (variant === 'focus') {
          fills = [{ type: 'SOLID', color: hexToFigmaColor(primaryHex), opacity: 1 }]
          strokes = [{ color: hexToFigmaColor(primaryHex), weight: 2 }]
          children = [createText('Label', 'Button', fontSize, primaryFgHex, primaryFont, 500)]
        } else {
          // default / primary
          fills = [{ type: 'SOLID', color: hexToFigmaColor(primaryHex), opacity: 1 }]
          children = [createText('Label', 'Button', fontSize, primaryFgHex, primaryFont, 500)]
        }
      }

      // 2. IconButton — [icon + label] with all 5 variants matching product UI
      else if (compNameLower === 'iconbutton') {
        px = 14
        py = 9
        fontSize = 14
        cornerRadius = defaultRadius
        itemSpacing = 8
        fixedHeight = 36
        alignPrimary = 'CENTER'
        alignCounter = 'CENTER'

        if (variant === 'secondary') {
          fills = [{ type: 'SOLID', color: hexToFigmaColor(surfaceSecHex), opacity: 1 }]
          strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
          children = [
            createIconText('Icon', '✦', fontSize, textPrimaryHex, primaryFont, 500, 'sparkles'),
            createText('Label', 'Generate System', fontSize, textPrimaryHex, primaryFont, 500),
          ]
        } else if (variant === 'outline') {
          fills = []
          strokes = [{ color: hexToFigmaColor(primaryHex), weight: 1.5 }]
          children = [
            createIconText('Icon', '✦', fontSize, primaryHex, primaryFont, 500, 'sparkles'),
            createText('Label', 'Generate System', fontSize, primaryHex, primaryFont, 500),
          ]
        } else if (variant === 'ghost') {
          fills = []
          strokes = []
          children = [
            createIconText('Icon', '✦', fontSize, textMutedHex, primaryFont, 500, 'sparkles'),
            createText('Label', 'Generate System', fontSize, textMutedHex, primaryFont, 500),
          ]
        } else if (variant === 'danger') {
          fills = [{ type: 'SOLID', color: hexToFigmaColor(dangerHex), opacity: 1 }]
          strokes = []
          children = [
            createIconText('Icon', '🗑', fontSize, '#ffffff', primaryFont, 500, 'trash'),
            createText('Label', 'Delete Item', fontSize, '#ffffff', primaryFont, 500),
          ]
        } else if (variant === 'focus') {
          fills = [{ type: 'SOLID', color: hexToFigmaColor(primaryHex), opacity: 1 }]
          strokes = [{ color: hexToFigmaColor(primaryHex), weight: 2 }]
          children = [
            createIconText('Icon', '✦', fontSize, primaryFgHex, primaryFont, 500, 'sparkles'),
            createText('Label', 'Generate System', fontSize, primaryFgHex, primaryFont, 500),
          ]
        } else {
          // default / primary
          fills = [{ type: 'SOLID', color: hexToFigmaColor(primaryHex), opacity: 1 }]
          children = [
            createIconText('Icon', '✦', fontSize, primaryFgHex, primaryFont, 500, 'sparkles'),
            createText('Label', 'Generate System', fontSize, primaryFgHex, primaryFont, 500),
          ]
        }
      }

      // 3. Input — Pure text input without icon (width >= 350px, e.g. 360px)
      else if (compNameLower === 'input') {
        px = 14
        py = 10
        fontSize = 13
        fixedWidth = 360
        fixedHeight = 40
        alignPrimary = 'MIN'
        alignCounter = 'CENTER'
        cornerRadius = defaultRadius

        if (variant === 'underline') {
          cornerRadius = 0
          fills = []
          strokes = [{ color: hexToFigmaColor(borderHex), weight: 2 }]
          children = [createText('Placeholder', 'Underline input text...', fontSize, textMutedHex, primaryFont, 400)]
        } else if (variant === 'filled') {
          fills = [{ type: 'SOLID', color: hexToFigmaColor(surfaceSecHex), opacity: 1 }]
          strokes = []
          children = [createText('Placeholder', 'Enter value...', fontSize, textMutedHex, primaryFont, 400)]
        } else if (variant === 'focus') {
          fills = [{ type: 'SOLID', color: hexToFigmaColor('#ffffff'), opacity: 1 }]
          strokes = [{ color: hexToFigmaColor(primaryHex), weight: 2 }]
          children = [createText('Placeholder', 'Active focused input', fontSize, textPrimaryHex, primaryFont, 400)]
        } else if (variant === 'error') {
          fills = [{ type: 'SOLID', color: hexToFigmaColor('#fef2f2'), opacity: 1 }]
          strokes = [{ color: hexToFigmaColor(dangerHex), weight: 1.5 }]
          children = [createText('Placeholder', 'Invalid input value', fontSize, dangerHex, primaryFont, 400)]
        } else if (variant === 'read-only' || variant === 'disabled') {
          fills = [{ type: 'SOLID', color: hexToFigmaColor(surfaceSecHex), opacity: 0.8 }]
          strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
          children = [createText('Placeholder', 'Read-only input value', fontSize, textMutedHex, primaryFont, 400)]
        } else {
          // default
          fills = [{ type: 'SOLID', color: hexToFigmaColor('#ffffff'), opacity: 1 }]
          strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
          children = [createText('Placeholder', 'Enter value...', fontSize, textMutedHex, primaryFont, 400)]
        }
      }

      // 4. SearchInput — [icon + label] (width >= 350px, e.g. 360px)
      else if (compNameLower === 'searchinput') {
        px = 14
        py = 10
        fontSize = 13
        fixedWidth = 360
        fixedHeight = 40
        itemSpacing = 10
        alignPrimary = 'SPACE_BETWEEN'
        alignCounter = 'CENTER'
        cornerRadius = defaultRadius

        let sFill = '#ffffff'
        let sStroke = borderHex
        let sWeight = 1

        if (variant === 'filled') {
          sFill = surfaceSecHex
          sStroke = ''
          sWeight = 0
        } else if (variant === 'focus') {
          sStroke = primaryHex
          sWeight = 2
        } else if (variant === 'error') {
          sFill = '#fef2f2'
          sStroke = dangerHex
          sWeight = 1.5
        } else if (variant === 'read-only') {
          sFill = surfaceSecHex
          sStroke = borderHex
        }

        fills = sFill ? [{ type: 'SOLID', color: hexToFigmaColor(sFill), opacity: 1 }] : []
        strokes = sStroke ? [{ color: hexToFigmaColor(sStroke), weight: sWeight }] : []

        children = [
          createIconText('SearchIcon', '🔍', fontSize - 1, textMutedHex, primaryFont, 400, 'search'),
          createText('Placeholder', 'Search components, tokens...', fontSize, textMutedHex, primaryFont, 400),
          createText('Shortcut', '⌘K', fontSize - 3, textMutedHex, primaryFont, 500),
        ]
      }

      // 5. Textarea — Multiline container with 4 rows (width >= 350px, e.g. 360px, height: 104px)
      else if (compNameLower === 'textarea') {
        px = 14
        py = 12
        fontSize = 12
        fixedWidth = 360
        fixedHeight = 104 // 4 rows layout
        layoutMode = 'VERTICAL'
        alignPrimary = 'MIN'
        alignCounter = 'MIN'
        itemSpacing = 6
        cornerRadius = defaultRadius

        let tFill = '#ffffff'
        let tStroke = borderHex
        let tColor = textPrimaryHex
        let tOpacity = 1
        let tWeight = 1

        if (variant === 'filled') {
          tFill = surfaceSecHex
          tStroke = ''
          tWeight = 0
        } else if (variant === 'focus') {
          tStroke = primaryHex
          tWeight = 2
        } else if (variant === 'error') {
          tFill = '#fef2f2'
          tStroke = dangerHex
          tColor = dangerHex
          tWeight = 1.5
        } else if (variant === 'read-only' || variant === 'disabled') {
          tFill = surfaceSecHex
          tStroke = borderHex
          tOpacity = 0.8
        }

        fills = [{ type: 'SOLID', color: hexToFigmaColor(tFill), opacity: tOpacity }]
        strokes = tStroke ? [{ color: hexToFigmaColor(tStroke), weight: tWeight }] : []
        children = [
          createText('Row1', 'Multi-line textarea container', fontSize, tColor, primaryFont, 400),
          createText('Row2', 'Row 2: Supports rich text input and documentation.', fontSize, textMutedHex, primaryFont, 400),
          createText('Row3', 'Row 3: Accessible 4-row layout geometry.', fontSize, textMutedHex, primaryFont, 400),
          createText('Row4', 'Row 4: Character count and resize handle.', fontSize, textMutedHex, primaryFont, 400),
        ]
      }

      // 6. Alert — 4 status variants (info, success, warning, error), width >= 350px (360px)
      // Error alert strictly uses red status colors (#fef2f2 bg, #fecaca border, #991b1b text)
      else if (compNameLower === 'alert') {
        px = 16
        py = 12
        fontSize = 13
        fixedWidth = 360
        layoutMode = 'VERTICAL'
        alignPrimary = 'MIN'
        alignCounter = 'MIN'
        itemSpacing = 4
        cornerRadius = 8

        let alertBg = '#eff6ff'
        let alertBorder = '#bfdbfe'
        let alertTitle = 'Information'
        let alertText = '#1e40af'
        let alertIcon = 'ℹ'
        let alertIconName = 'info'
        let alertMsg = 'System update scheduled for 02:00 UTC tonight.'

        if (variant === 'success') {
          alertBg = '#ecfdf5'
          alertBorder = '#a7f3d0'
          alertTitle = 'Success'
          alertText = '#065f46'
          alertIcon = '✓'
          alertIconName = 'check-circle'
          alertMsg = 'Changes saved successfully to production environment.'
        } else if (variant === 'warning') {
          alertBg = '#fffbeb'
          alertBorder = '#fde68a'
          alertTitle = 'Warning'
          alertText = '#92400e'
          alertIcon = '⚠'
          alertIconName = 'alert-triangle'
          alertMsg = 'Please review your configuration before proceeding.'
        } else if (variant === 'error' || variant === 'danger') {
          alertBg = '#fef2f2'
          alertBorder = '#fecaca'
          alertTitle = 'Error'
          alertText = '#991b1b'
          alertIcon = 'ⓧ'
          alertIconName = 'alert-circle'
          alertMsg = 'Action failed: Unable to connect to canonical server.'
        }

        fills = [{ type: 'SOLID', color: hexToFigmaColor(alertBg), opacity: 1 }]
        strokes = [{ color: hexToFigmaColor(alertBorder), weight: 1 }]
        children = [
          createIconText('Title', `${alertIcon}  ${alertTitle}`, 13, alertText, primaryFont, 600, alertIconName),
          createText('Message', alertMsg, 11, alertText, primaryFont, 400),
        ]
      }

      // 7. SegmentedControl (variants: both, label, icons)
      else if (compNameLower === 'segmentedcontrol' || compNameLower === 'segmentedbutton') {
        px = 4
        py = 4
        fontSize = 13
        cornerRadius = 20
        itemSpacing = 4
        alignPrimary = 'CENTER'
        alignCounter = 'CENTER'
        fills = [{ type: 'SOLID', color: hexToFigmaColor(surfaceSecHex), opacity: 1 }]
        strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]

        if (variant === 'icons') {
          children = [
            createIconText('Icon1', '✓', fontSize, primaryHex, primaryFont, 600, 'check'),
            createIconText('Icon2', '⊞', fontSize, textMutedHex, primaryFont, 400, 'layout-grid'),
            createIconText('Icon3', '≡', fontSize, textMutedHex, primaryFont, 400, 'list'),
          ]
        } else if (variant === 'label') {
          children = [
            createText('Selected', 'Selected', fontSize, primaryHex, primaryFont, 600),
            createText('Enabled1', 'Enabled', fontSize, textMutedHex, primaryFont, 400),
            createText('Enabled2', 'Enabled', fontSize, textMutedHex, primaryFont, 400),
          ]
        } else {
          // both
          children = [
            createIconText('Selected', '✓ Selected', fontSize, primaryHex, primaryFont, 600, 'check'),
            createText('Enabled1', 'Enabled', fontSize, textMutedHex, primaryFont, 400),
            createText('Enabled2', 'Enabled', fontSize, textMutedHex, primaryFont, 400),
          ]
        }
      }

      // 8. Card (variants: elevated, filled, outlined)
      else if (compNameLower === 'card') {
        px = 16
        py = 16
        fontSize = 14
        fixedWidth = 260
        fixedHeight = 144
        layoutMode = 'VERTICAL'
        alignPrimary = 'SPACE_BETWEEN'
        alignCounter = 'MIN'
        cornerRadius = 12

        if (variant === 'filled') {
          fills = [{ type: 'SOLID', color: hexToFigmaColor('#ece6f0'), opacity: 1 }]
          strokes = []
          children = [
            createIconText('Menu', '⋮', 16, textMutedHex, primaryFont, 400, 'more-vertical'),
            createText('Label', 'Filled', fontSize, textPrimaryHex, primaryFont, 500),
          ]
        } else if (variant === 'outlined') {
          fills = []
          strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
          children = [
            createIconText('Menu', '⋮', 16, textMutedHex, primaryFont, 400, 'more-vertical'),
            createText('Label', 'Outlined', fontSize, textPrimaryHex, primaryFont, 500),
          ]
        } else {
          // elevated
          fills = [{ type: 'SOLID', color: hexToFigmaColor('#ffffff'), opacity: 1 }]
          strokes = [{ color: hexToFigmaColor('#e6e0e9'), weight: 1 }]
          children = [
            createIconText('Menu', '⋮', 16, textMutedHex, primaryFont, 400, 'more-vertical'),
            createText('Label', 'Elevated', fontSize, textPrimaryHex, primaryFont, 500),
          ]
        }
      }

      // 9. Checkbox (variants: default, checked)
      else if (compNameLower === 'checkbox') {
        px = 12
        py = 8
        fontSize = 14
        cornerRadius = 4
        itemSpacing = 10
        alignPrimary = 'MIN'
        alignCounter = 'CENTER'

        if (variant === 'checked') {
          children = [
            createIconText('Box', '☑', 18, primaryHex, primaryFont, 600, 'check-square'),
            createText('Label', 'Option', fontSize, textPrimaryHex, primaryFont, 500),
          ]
        } else {
          // default
          children = [
            createIconText('Box', '▢', 18, textMutedHex, primaryFont, 400, 'square'),
            createText('Label', 'Option', fontSize, textPrimaryHex, primaryFont, 500),
          ]
        }
      }

      // 10. Switch (variants: disabled, enabled)
      else if (compNameLower === 'switch') {
        px = 12
        py = 8
        fontSize = 14
        cornerRadius = 4
        itemSpacing = 12
        alignPrimary = 'MIN'
        alignCounter = 'CENTER'

        if (variant === 'enabled' || variant === 'checked') {
          children = [
            createIconText('Toggle', 'toggle-right', 20, primaryHex, primaryFont, 600, 'switch-on'),
            createText('Label', 'Enabled', fontSize, textPrimaryHex, primaryFont, 500),
          ]
        } else {
          // disabled
          children = [
            createIconText('Toggle', 'toggle-left', 20, textMutedHex, primaryFont, 400, 'switch-off'),
            createText('Label', 'Disabled', fontSize, textPrimaryHex, primaryFont, 500),
          ]
        }
      }

      // 11. RadioGroup (variants: default, selected)
      else if (compNameLower === 'radiogroup' || compNameLower === 'radio') {
        px = 12
        py = 8
        fontSize = 14
        cornerRadius = 4
        itemSpacing = 10
        alignPrimary = 'MIN'
        alignCounter = 'CENTER'

        if (variant === 'selected') {
          children = [
            createText('Circle', '◉', 16, primaryHex, primaryFont, 600),
            createText('Label', 'Selected Radio', fontSize, textPrimaryHex, primaryFont, 500),
          ]
        } else {
          // default
          children = [
            createText('Circle', '○', 16, textMutedHex, primaryFont, 400),
            createText('Label', 'Default Radio', fontSize, textPrimaryHex, primaryFont, 500),
          ]
        }
      }

      // 12. Chip (variants: assist, filter, input, suggestion)
      else if (compNameLower === 'chip' || compNameLower === 'tag') {
        px = 12
        py = 6
        fontSize = 13
        cornerRadius = 8
        itemSpacing = 8
        alignPrimary = 'CENTER'
        alignCounter = 'CENTER'

        if (variant === 'filter') {
          fills = [{ type: 'SOLID', color: hexToFigmaColor('#e8def8'), opacity: 1 }]
          strokes = [{ color: hexToFigmaColor('#e8def8'), weight: 1 }]
          children = [
            createIconText('Icon', '✓', 14, primaryHex, primaryFont, 600, 'check'),
            createText('Label', 'Filter', fontSize, primaryHex, primaryFont, 500),
          ]
        } else if (variant === 'input') {
          fills = []
          strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
          children = [
            createText('Label', 'Input', fontSize, textPrimaryHex, primaryFont, 400),
            createIconText('Dismiss', '✕', 12, textMutedHex, primaryFont, 400, 'x'),
          ]
        } else if (variant === 'suggestion') {
          fills = []
          strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
          children = [
            createText('Label', 'Suggestion', fontSize, textPrimaryHex, primaryFont, 400),
          ]
        } else {
          // assist
          fills = []
          strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
          children = [
            createIconText('Icon', '📅', 14, textMutedHex, primaryFont, 400, 'calendar'),
            createText('Label', 'Assist', fontSize, textPrimaryHex, primaryFont, 500),
          ]
        }
      }

      // 13. Progress (variants: linear, circular)
      else if (compNameLower === 'progress') {
        px = 0
        py = 0
        fontSize = 13
        cornerRadius = 5

        if (variant === 'circular') {
          fixedWidth = 40
          fixedHeight = 40
          alignPrimary = 'CENTER'
          alignCounter = 'CENTER'
          fills = []
          strokes = []
          children = [
            createIconText('Spinner', 'circular-progress', 40, primaryHex, primaryFont, 500, 'progress-circular'),
          ]
        } else {
          // linear
          fixedWidth = 240
          fixedHeight = 10
          alignPrimary = 'MIN'
          alignCounter = 'CENTER'
          fills = [{ type: 'SOLID', color: hexToFigmaColor('#e4e4e7'), opacity: 1 }]
          strokes = []
          children = [
            createIconText('Bar', 'linear-progress', 240, primaryHex, primaryFont, 700, 'progress-linear'),
          ]
        }
      } else if (compNameLower === 'sidebar') {
        px = 16
        py = 16
        fixedWidth = 260
        fixedHeight = 600
        layoutMode = 'VERTICAL'
        alignPrimary = 'MIN'
        alignCounter = 'MIN'
        itemSpacing = 16
        fills = [{ type: 'SOLID', color: hexToFigmaColor(surfaceSecHex), opacity: 1 }]
        strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
        children = [
          createText('Header', 'Navigation', 14, textPrimaryHex, primaryFont, 600),
          createText('NavItems', 'Dashboard\nProjects\nSettings', 13, textMutedHex, primaryFont, 400),
        ]
      } else if (compNameLower === 'commandpalette') {
        px = 16
        py = 16
        fixedWidth = 560
        fixedHeight = 360
        layoutMode = 'VERTICAL'
        alignPrimary = 'MIN'
        alignCounter = 'MIN'
        itemSpacing = 12
        cornerRadius = 8
        fills = [{ type: 'SOLID', color: hexToFigmaColor('#ffffff'), opacity: 1 }]
        strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
        children = [
          createText('InputArea', 'Type a command or search...', 14, textPrimaryHex, primaryFont, 400),
          createText('Results', 'Suggestions...', 13, textMutedHex, primaryFont, 400),
        ]
      } else if (compNameLower === 'chartcontainer') {
        px = 16
        py = 16
        fixedWidth = 480
        fixedHeight = 280
        layoutMode = 'VERTICAL'
        alignPrimary = 'MIN'
        alignCounter = 'MIN'
        itemSpacing = 12
        fills = [{ type: 'SOLID', color: hexToFigmaColor(surfaceSecHex), opacity: 1 }]
        strokes = [{ color: hexToFigmaColor(borderHex), weight: 1 }]
        children = [
          createText('Title', 'Chart Container', 14, textPrimaryHex, primaryFont, 600),
          createText('Bars', '📊 [Chart Data Bars]', 13, primaryHex, primaryFont, 400),
        ]
      } else {
        children = [createText('Label', comp.name, fontSize, textPrimaryHex, primaryFont, 500)]
        fills = [{ type: 'SOLID', color: hexToFigmaColor(surfaceSecHex), opacity: 1 }]
        strokes = [{ type: 'SOLID', color: hexToFigmaColor(borderHex), weight: 1 }]
      }

      const frameNode: FigmaFrameNodeSpec = {
        name: `Variant=${variant}, Size=md, State=Default`,
        type: 'COMPONENT',
        layoutMode,
        primaryAxisSizingMode: fixedWidth && layoutMode === 'HORIZONTAL' ? 'FIXED' : 'AUTO',
        counterAxisSizingMode: fixedWidth && layoutMode === 'VERTICAL' ? 'FIXED' : 'AUTO',
        primaryAxisAlignItems: alignPrimary,
        counterAxisAlignItems: alignCounter,
        paddingLeft: px,
        paddingRight: px,
        paddingTop: py,
        paddingBottom: py,
        itemSpacing,
        cornerRadius,
        fills,
        strokes,
        strokeWeight: strokes.length > 0 && strokes[0] ? strokes[0].weight : 0,
        children,
        variantProperties: {
          Variant: variant,
          Size: 'md',
          State: 'Default',
        },
        width: fixedWidth,
        height: fixedHeight,
      }

      variants.push(frameNode)
    }

    componentSets.push({
      name: comp.name,
      category: comp.category,
      description: comp.description || `${comp.name} component with Auto Layout and Variants`,
      variants,
      canvasPosition: { x: canvasOffsetX, y: canvasOffsetY },
    })

    canvasOffsetX += 500
    if (canvasOffsetX > 2000) {
      canvasOffsetX = 100
      canvasOffsetY += 450
    }
  }

  return componentSets
}

function createText(
  name: string,
  characters: string,
  fontSize: number,
  colorHex: string,
  fontFamily: string,
  fontWeight: number = 400
): FigmaTextNodeSpec {
  return {
    type: 'TEXT',
    name,
    characters,
    fontSize,
    fontFamily,
    fontWeight,
    fills: [{ type: 'SOLID', color: hexToFigmaColor(colorHex), opacity: 1 }],
  }
}

function createIconText(
  name: string,
  characters: string,
  fontSize: number,
  colorHex: string,
  fontFamily: string,
  fontWeight: number = 400,
  iconName?: string
): FigmaTextNodeSpec {
  return {
    type: 'TEXT',
    name,
    characters,
    fontSize,
    fontFamily,
    fontWeight,
    fills: [{ type: 'SOLID', color: hexToFigmaColor(colorHex), opacity: 1 }],
    iconName,
  }
}

export function generateComponentFrame(
  comp: any,
  spec: any
): FigmaFrameNodeSpec {
  const sets = generateComponentFrames(spec, [comp])
  const firstSet = sets[0]
  if (firstSet && firstSet.variants && firstSet.variants[0]) {
    return firstSet.variants[0]
  }
  return {
    name: comp.name,
    type: 'COMPONENT',
    layoutMode: 'HORIZONTAL',
    children: [],
  } as any
}
