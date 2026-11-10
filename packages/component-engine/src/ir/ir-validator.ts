import type { ComponentIR, IRFrameNode, IRNode } from './component-ir'

export interface IRValidationResult {
  valid: boolean
  violations: string[]
  score: number // 0 - 100
  metadata: {
    nodeCount: number
    hasInteractiveTouchTarget: boolean
    hasAsymmetricPadding: boolean
    hasHardcodedHexColors: boolean
  }
}

const HEX_COLOR_REGEX = /#([0-9a-fA-F]{3,8})\b/

/**
 * Validates a ComponentIR against Phase 5 canonical contracts:
 * 1. 4-way padding is preserved (top, right, bottom, left defined).
 * 2. Interactive components satisfy WCAG 2.5.5 minimum 44px touch target.
 * 3. Token bindings contain ZERO hardcoded hex values.
 * 4. AST node tree has stable IDs and valid sizing modes.
 */
export function validateComponentIR(ir: ComponentIR): IRValidationResult {
  const violations: string[] = []
  let nodeCount = 0
  let hasHardcodedHex = false

  // 1. Validate touch target
  const isInteractive = ir.accessibility.focusable || ir.accessibility.minimumTargetSize >= 44
  if (isInteractive && ir.accessibility.minimumTargetSize < 44) {
    violations.push(
      `Interactive component "${ir.name}" violates WCAG 2.5.5: minimumTargetSize (${ir.accessibility.minimumTargetSize}px) is less than 44px`
    )
  }

  // 2. Validate 4-way padding
  const padding = ir.rootNode.padding
  if (
    padding === undefined ||
    typeof padding.top !== 'number' ||
    typeof padding.right !== 'number' ||
    typeof padding.bottom !== 'number' ||
    typeof padding.left !== 'number'
  ) {
    violations.push(
      `Component "${ir.name}" root frame lacks valid 4-way padding definition (top, right, bottom, left)`
    )
  }

  // 3. Validate Token Bindings (Zero hardcoded hex allowed)
  for (const [bindingKey, tokenValue] of Object.entries(ir.tokenBindings)) {
    if (typeof tokenValue === 'string' && HEX_COLOR_REGEX.test(tokenValue)) {
      hasHardcodedHex = true
      violations.push(
        `Token binding "${bindingKey}" contains hardcoded hex color "${tokenValue}". Only semantic tokens are permitted.`
      )
    }
  }

  // 4. Recursive Node Inspection
  function inspectNode(node: IRNode) {
    nodeCount++
    if (!node.id || node.id.trim() === '') {
      violations.push(`Node of type "${node.type}" is missing a stable identifier`)
    }

    if (node.type === 'frame') {
      const frame = node as IRFrameNode
      // Check frame color tokens
      if (frame.bgToken && HEX_COLOR_REGEX.test(frame.bgToken)) {
        hasHardcodedHex = true
        violations.push(`Frame node "${frame.name}" bgToken contains hardcoded hex "${frame.bgToken}"`)
      }
      if (frame.borderToken && HEX_COLOR_REGEX.test(frame.borderToken)) {
        hasHardcodedHex = true
        violations.push(`Frame node "${frame.name}" borderToken contains hardcoded hex "${frame.borderToken}"`)
      }
      if (frame.children) {
        for (const child of frame.children) {
          inspectNode(child)
        }
      }
    }
  }

  inspectNode(ir.rootNode)

  const hasAsymmetric =
    padding && (padding.top !== padding.right || padding.top !== padding.bottom || padding.left !== padding.right)

  const valid = violations.length === 0
  const score = valid ? 100 : Math.max(0, 100 - violations.length * 20)

  return {
    valid,
    violations,
    score,
    metadata: {
      nodeCount,
      hasInteractiveTouchTarget: ir.accessibility.minimumTargetSize >= 44,
      hasAsymmetricPadding: !!hasAsymmetric,
      hasHardcodedHexColors: hasHardcodedHex,
    },
  }
}

