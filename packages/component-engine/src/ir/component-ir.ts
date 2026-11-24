import type {
  ComponentSpecification,
  ComponentCategory,
  ComponentLifecycle,
  ComponentDimensionItem,
} from '@dso/schemas'

export type IRNodeType = 'frame' | 'text' | 'icon' | 'vector' | 'slot' | 'instance'

export type IRSizingMode = 'HUG' | 'FILL' | 'FIXED'
export type IRLayoutDirection = 'HORIZONTAL' | 'VERTICAL' | 'NONE'
export type IRAlignment = 'START' | 'CENTER' | 'END' | 'SPACE_BETWEEN' | 'BASELINE'

export interface IRPadding {
  top: number
  right: number
  bottom: number
  left: number
}

export interface IRBaseNode {
  id: string
  name: string
  type: IRNodeType
  visible?: boolean
  opacity?: number
}

export interface IRFrameNode extends IRBaseNode {
  type: 'frame'
  layoutDirection: IRLayoutDirection
  horizontalSizing: IRSizingMode
  verticalSizing: IRSizingMode
  primaryAxisAlign: IRAlignment
  counterAxisAlign: IRAlignment
  padding: IRPadding
  gap: number
  width?: number | string
  height?: number | string
  minWidth?: number | string
  minHeight?: number | string
  maxWidth?: number | string
  maxHeight?: number | string
  bgToken?: string
  borderToken?: string
  radiusToken?: string
  borderWidth?: number
  borderRadius?: number | string
  children: IRNode[]
}

export interface IRTextNode extends IRBaseNode {
  type: 'text'
  content: string
  fontFamilyToken?: string
  fontSizeToken?: string
  fontWeightToken?: string
  lineHeightToken?: string
  colorToken?: string
  textAlign?: 'left' | 'center' | 'right'
}

export interface IRIconNode extends IRBaseNode {
  type: 'icon'
  iconName: string
  size: number
  colorToken?: string
  position?: 'leading' | 'trailing' | 'standalone'
}

export interface IRVectorNode extends IRBaseNode {
  type: 'vector'
  svgPath?: string
  width?: number
  height?: number
  fillToken?: string
  strokeToken?: string
}

export interface IRSlotNode extends IRBaseNode {
  type: 'slot'
  slotName: string
  allowedTypes?: string[]
  fallbackNode?: IRNode
}

export interface IRInstanceNode extends IRBaseNode {
  type: 'instance'
  targetComponentId: string
  variant?: string
  size?: string
  props?: Record<string, any>
}

export type IRNode =
  | IRFrameNode
  | IRTextNode
  | IRIconNode
  | IRVectorNode
  | IRSlotNode
  | IRInstanceNode

export interface IRPropertyDefinition {
  name: string
  type: 'string' | 'number' | 'boolean' | 'enum' | 'instanceSwap'
  defaultValue?: any
  options?: string[]
  description?: string
}

export interface IRVariantDefinition {
  name: string
  values: string[]
  defaultValue: string
}

export interface IRAccessibility {
  role?: string
  ariaAttributes?: Record<string, string> | string[]
  keyboardInteractions?: string[]
  minimumTargetSize: number
  focusable: boolean
}

export interface ComponentIR {
  id: string
  canonicalId: string
  name: string
  namespace: 'core' | 'extended'
  category: ComponentCategory
  description: string
  version: string
  rootNode: IRFrameNode
  properties: IRPropertyDefinition[]
  variants: IRVariantDefinition[]
  sizes: string[]
  states: string[]
  dimensions: Record<string, ComponentDimensionItem>
  tokenBindings: Record<string, string>
  capabilities: string[]
  accessibility: IRAccessibility
  lifecycle: ComponentLifecycle
}

