/**
 * Figma Plugin — Main thread (code.ts)
 * Implemented in Phase 8.
 *
 * Responsibilities:
 *   - Receive design system payloads from the platform
 *   - Create Figma variables (color, typography, spacing, radius)
 *   - Create variable collections (Primitives, Semantic/Light, Semantic/Dark)
 *   - Generate component frames with Auto Layout
 *   - Create component variants
 *   - Export selected Figma data back to the platform
 *   - Show sync status in plugin UI
 */

figma.showUI(__html__, { width: 480, height: 600, title: 'Design System OS' })

figma.ui.onmessage = (msg: { type: string; payload?: unknown }) => {
  console.log('[DS-OS Plugin] Received message:', msg.type)
  // Phase 8: implement message handlers here
}

