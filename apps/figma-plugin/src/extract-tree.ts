/**
 * Recursive Figma Canvas Node Tree Extractor (Blueprint 2 Part 5)
 * Extracts structured node trees from selected canvas frames for compilation into React 19 pages.
 */

export interface ExtractedFigmaNode {
  id: string
  name: string
  type: string
  layoutMode?: 'NONE' | 'HORIZONTAL' | 'VERTICAL'
  primaryAxisAlignItems?: string
  counterAxisAlignItems?: string
  itemSpacing?: number
  paddingTop?: number
  paddingRight?: number
  paddingBottom?: number
  paddingLeft?: number
  width?: number
  height?: number
  fills?: Array<{
    type: string
    color?: { r: number; g: number; b: number }
    opacity?: number
    visible?: boolean
  }>
  characters?: string
  children?: ExtractedFigmaNode[]
  componentId?: string
}

/**
 * Recursively extracts a SceneNode into a JSON-serializable ExtractedFigmaNode tree
 */
export function extractNodeTree(node: SceneNode): ExtractedFigmaNode {
  const result: ExtractedFigmaNode = {
    id: node.id,
    name: node.name,
    type: node.type,
    width: Math.round(node.width),
    height: Math.round(node.height),
  }

  // Auto Layout properties (FrameNode, ComponentNode, InstanceNode)
  if ('layoutMode' in node) {
    result.layoutMode = node.layoutMode
    result.primaryAxisAlignItems = String(node.primaryAxisAlignItems)
    result.counterAxisAlignItems = String(node.counterAxisAlignItems)
    result.itemSpacing = Math.round(node.itemSpacing || 0)
    result.paddingTop = Math.round(node.paddingTop || 0)
    result.paddingRight = Math.round(node.paddingRight || 0)
    result.paddingBottom = Math.round(node.paddingBottom || 0)
    result.paddingLeft = Math.round(node.paddingLeft || 0)
  }

  // Fills / Background
  if ('fills' in node && Array.isArray(node.fills)) {
    result.fills = node.fills
      .filter((f) => f.type === 'SOLID')
      .map((f: SolidPaint) => ({
        type: f.type,
        color: {
          r: Math.round(f.color.r * 1000) / 1000,
          g: Math.round(f.color.g * 1000) / 1000,
          b: Math.round(f.color.b * 1000) / 1000,
        },
        opacity: f.opacity !== undefined ? Math.round(f.opacity * 100) / 100 : 1,
        visible: f.visible !== false,
      }))
  }

  // Text Nodes
  if (node.type === 'TEXT') {
    result.characters = (node as TextNode).characters
  }

  // Component Instances
  if (node.type === 'INSTANCE') {
    const inst = node as InstanceNode
    result.componentId = inst.mainComponent?.id || inst.id
  }

  // Recursive Children
  if ('children' in node && Array.isArray((node as any).children)) {
    result.children = (node as any).children.map((child: SceneNode) => extractNodeTree(child))
  }

  return result
}
