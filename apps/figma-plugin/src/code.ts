/**
 * Figma Plugin — Main thread (code.ts)
 * Design System OS Native Integration (Phase 8)
 *
 * Responsibilities:
 *   - Create & manage Figma variable collections (Primitives, Semantic Colors, Spacing & Radius, Typography)
 *   - Handle multi-mode variable mapping (Light / Dark)
 *   - Generate Auto Layout component frames & component variant sets on canvas
 *   - Export local Figma variables back to DS-OS canonical format
 *   - Real-time drift detection inside the Figma sandbox
 */

import { extractNodeTree } from './extract-tree'

// Show the plugin UI
figma.showUI(__html__, { width: 480, height: 640, title: 'ADS — AI Design System' })

interface FigmaColorValue {
  r: number
  g: number
  b: number
  a?: number
}

interface FigmaVariablePayload {
  name: string
  collectionName: string
  resolvedType: 'COLOR' | 'FLOAT' | 'STRING'
  value: FigmaColorValue | number | string
  valuesByMode?: Record<string, FigmaColorValue | number | string>
  description?: string
}

interface FigmaCollectionPayload {
  name: string
  modes: string[]
  variables: FigmaVariablePayload[]
}

interface ComponentVariantSpec {
  name: string
  layoutMode: 'HORIZONTAL' | 'VERTICAL' | 'NONE'
  paddingLeft: number
  paddingRight: number
  paddingTop: number
  paddingBottom: number
  itemSpacing: number
  cornerRadius: number
  fills: Array<{ type: 'SOLID'; color: FigmaColorValue; opacity?: number }>
  strokes: Array<{ color: FigmaColorValue; weight: number }>
  strokeWeight: number
  children: Array<{
    type: 'TEXT'
    name: string
    characters: string
    fontSize: number
    fontFamily: string
    fontWeight?: number | string
    fills: Array<{ type: 'SOLID'; color: FigmaColorValue; opacity?: number }>
  }>
  variantProperties?: Record<string, string>
}

interface ComponentSetSpec {
  name: string
  category: string
  description: string
  variants: ComponentVariantSpec[]
  canvasPosition?: { x: number; y: number }
}

function parseFigmaColor(color: any): FigmaColorValue {
  if (typeof color === 'string') {
    let hex = color.replace('#', '').trim()
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('')
    if (hex.length >= 6) {
      const num = parseInt(hex.slice(0, 6), 16)
      return {
        r: ((num >> 16) & 255) / 255,
        g: ((num >> 8) & 255) / 255,
        b: (num & 255) / 255,
      }
    }
  }
  if (color && typeof color === 'object' && 'r' in color) {
    const r = color.r > 1 ? color.r / 255 : color.r
    const g = color.g > 1 ? color.g / 255 : color.g
    const b = color.b > 1 ? color.b / 255 : color.b
    return { r, g, b, ...(color.a !== undefined ? { a: color.a } : {}) }
  }
  return { r: 0, g: 0, b: 0 }
}

function figmaColorToHex(c: FigmaColorValue): string {
  const r = Math.round(c.r * 255).toString(16).padStart(2, '0')
  const g = Math.round(c.g * 255).toString(16).padStart(2, '0')
  const b = Math.round(c.b * 255).toString(16).padStart(2, '0')
  return `#${r}${g}${b}`
}

function normalizeVariableValue(resolvedType: string, val: any): any {
  if (val === undefined || val === null) return val
  if (resolvedType === 'COLOR') {
    return parseFigmaColor(val)
  }
  if (resolvedType === 'FLOAT') {
    if (typeof val === 'string') {
      const num = parseFloat(val.replace('px', '').trim())
      return isNaN(num) ? 0 : num
    }
    return typeof val === 'number' ? val : Number(val) || 0
  }
  if (resolvedType === 'STRING') {
    return String(val)
  }
  return val
}

async function loadDefaultFonts() {
  const fonts = [
    { family: 'Inter', style: 'Regular' },
    { family: 'Inter', style: 'Medium' },
    { family: 'Inter', style: 'Semi Bold' },
    { family: 'Inter', style: 'Bold' },
    { family: 'Roboto', style: 'Regular' },
    { family: 'Roboto', style: 'Medium' },
    { family: 'Arial', style: 'Regular' },
  ]
  for (const font of fonts) {
    try {
      await figma.loadFontAsync(font)
    } catch {
      // Ignore fonts not locally available
    }
  }
}

/**
 * Sync variable collections into Figma
 */
async function syncVariablesToFigma(collections: FigmaCollectionPayload[]) {
  let createdCount = 0
  let updatedCount = 0

  for (const colPayload of collections) {
    // Always re-fetch collections to get live references (avoids "incremental mode" error)
    const localCollections = await figma.variables.getLocalVariableCollectionsAsync()
    const localVariables = await figma.variables.getLocalVariablesAsync()

    let collection = localCollections.find((c) => c.name === colPayload.name)
    if (!collection) {
      try {
        collection = figma.variables.createVariableCollection(colPayload.name)
        // Re-fetch to get the live node reference after creation
        const refreshedCols = await figma.variables.getLocalVariableCollectionsAsync()
        collection = refreshedCols.find((c) => c.name === colPayload.name) ?? collection
      } catch (colErr) {
        console.warn(`[DS-OS] Failed to create collection ${colPayload.name}:`, colErr)
        continue
      }
    }

    // Set up collection modes
    const modeMap: Record<string, string> = {}
    const defaultModeId = collection.defaultModeId || collection.modes[0]?.modeId

    if (colPayload.modes && colPayload.modes.length > 0) {
      for (let i = 0; i < colPayload.modes.length; i++) {
        const modeName = colPayload.modes[i]!
        const existingMode = collection.modes.find(
          (m) => m.name.toLowerCase() === modeName.toLowerCase()
        )
        if (existingMode) {
          modeMap[modeName] = existingMode.modeId
        } else if (i < collection.modes.length) {
          try {
            const currentMode = collection.modes[i]!
            collection.renameMode(currentMode.modeId, modeName)
            modeMap[modeName] = currentMode.modeId
          } catch {
            modeMap[modeName] = defaultModeId
          }
        } else {
          try {
            const newModeId = collection.addMode(modeName)
            modeMap[modeName] = newModeId
          } catch {
            // Free Starter plan limit: 1 mode per collection
            modeMap[modeName] = defaultModeId
          }
        }
      }
    }

    // Create or update variables
    for (const vPayload of colPayload.variables) {
      try {
        let variable = localVariables.find(
          (v) => v.name === vPayload.name && v.variableCollectionId === collection!.id
        )

        if (!variable) {
          try {
            variable = figma.variables.createVariable(
              vPayload.name,
              collection,
              vPayload.resolvedType
            )
            localVariables.push(variable)
            createdCount++
          } catch (createErr: any) {
            // Variable may already exist or collection was updated
            const refreshed = await figma.variables.getLocalVariablesAsync()
            variable = refreshed.find(
              (v) => v.name === vPayload.name && v.variableCollectionId === collection!.id
            )
            if (!variable) {
              console.warn(`[DS-OS] Could not create variable ${vPayload.name}:`, createErr)
              continue
            }
            updatedCount++
          }
        } else {
          updatedCount++
        }

        if (vPayload.description && variable) {
          try {
            variable.description = vPayload.description
          } catch {}
        }

        // Apply values for modes
        if (variable) {
          if (vPayload.valuesByMode) {
            for (const [modeName, rawVal] of Object.entries(vPayload.valuesByMode)) {
              const targetModeId = modeMap[modeName] || defaultModeId
              if (!targetModeId) continue
              const val = normalizeVariableValue(vPayload.resolvedType, rawVal)
              try {
                variable.setValueForMode(targetModeId, val)
              } catch (err) {
                console.warn(`[DS-OS] Failed to set mode value for ${vPayload.name} (${modeName}):`, err)
              }
            }
          } else if (vPayload.value !== undefined && defaultModeId) {
            const val = normalizeVariableValue(vPayload.resolvedType, vPayload.value)
            try {
              variable.setValueForMode(defaultModeId, val)
            } catch (err) {
              console.warn(`[DS-OS] Failed to set default value for ${vPayload.name}:`, err)
            }
          }
        }
      } catch (varErr) {
        console.warn(`[DS-OS] Error processing variable ${vPayload.name}:`, varErr)
      }
    }
  }

  figma.notify(`Successfully synced ${createdCount + updatedCount} variables to Figma!`, {
    timeout: 3000,
  })

  figma.ui.postMessage({
    type: 'SYNC_VARIABLES_SUCCESS',
    data: { createdCount, updatedCount, total: createdCount + updatedCount },
  })
}

const LUCIDE_SVGS: Record<string, string> = {
  sparkles: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`,
  search: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  info: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`,
  'check-circle': `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>`,
  check: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  'check-square': `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="4"/><polyline points="8 12 11 15 16 9"/></svg>`,
  'switch-on': `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="20" viewBox="0 0 36 20" fill="none"><rect width="36" height="20" rx="10" fill="currentColor"/><circle cx="26" cy="10" r="7" fill="#ffffff"/></svg>`,
  'switch-off': `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="20" viewBox="0 0 36 20" fill="none"><rect width="36" height="20" rx="10" fill="#e4e4e7" stroke="#d4d4d8" stroke-width="1.5"/><circle cx="10" cy="10" r="6" fill="#71717a"/></svg>`,
  'progress-linear': `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="10" viewBox="0 0 240 10" fill="none"><rect width="240" height="10" rx="5" fill="#e4e4e7"/><rect width="144" height="10" rx="5" fill="currentColor"/></svg>`,
  'progress-circular': `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="16" stroke="#e4e4e7" stroke-width="4"/><circle cx="20" cy="20" r="16" stroke="currentColor" stroke-width="4" stroke-dasharray="100.5" stroke-dashoffset="35" stroke-linecap="round"/></svg>`,
  minus: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  x: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  calendar: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  'more-vertical': `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>`,
  'layout-grid': `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>`,
  list: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
  loader: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg>`,
  square: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="4"/></svg>`,
  'alert-triangle': `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  'alert-circle': `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  trash: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>`,
}

/**
 * Generate native Figma Auto Layout components on canvas
 */
async function generateComponentsInFigma(componentSets: ComponentSetSpec[]) {
  await loadDefaultFonts()
  let generatedComponentsCount = 0
  let generatedSetsCount = 0

  const createdSets: (ComponentSetNode | FrameNode | ComponentNode)[] = []

  let canvasX = 100
  let canvasY = 100
  let maxRowHeight = 0

  for (const setSpec of componentSets) {
    try {
      const createdVariantNodes: ComponentNode[] = []
      const usedVariantNames = new Set<string>()

      for (let vIndex = 0; vIndex < setSpec.variants.length; vIndex++) {
        try {
          const vSpec = setSpec.variants[vIndex]!
          const compNode = figma.createComponent()

          // Clean variant name for Figma property detection: e.g. "Variant=Primary, Size=md, State=Default"
          let rawName = (vSpec.name || '').replace(/^[^=]+\//, '').trim()
          if (!rawName.includes('=')) {
            rawName = `Variant=${rawName || (vIndex === 0 ? 'Default' : `Option ${vIndex + 1}`)}`
          }
          if (usedVariantNames.has(rawName)) {
            rawName = `${rawName}, Option=${vIndex + 1}`
          }
          usedVariantNames.add(rawName)
          compNode.name = rawName

          // Auto Layout settings
          compNode.layoutMode = vSpec.layoutMode === 'VERTICAL' ? 'VERTICAL' : 'HORIZONTAL'
          compNode.primaryAxisSizingMode = 'AUTO'
          compNode.counterAxisSizingMode = 'AUTO'

          // Apply explicit width if specified (e.g. Input, SearchInput, Textarea, Alert: width 360px >= 350px)
          if (typeof (vSpec as any).width === 'number') {
            const targetW = (vSpec as any).width
            if (compNode.layoutMode === 'HORIZONTAL') {
              compNode.primaryAxisSizingMode = 'FIXED'
              compNode.resize(targetW, compNode.height || 40)
            } else {
              compNode.counterAxisSizingMode = 'FIXED'
              compNode.resize(targetW, compNode.height || 40)
            }
          }

          // Apply explicit height if specified (e.g. Textarea 4-row container: 104px, Button/IconButton: 36px)
          if (typeof (vSpec as any).height === 'number') {
            const targetH = (vSpec as any).height
            if (compNode.layoutMode === 'VERTICAL') {
              compNode.primaryAxisSizingMode = 'FIXED'
            } else {
              compNode.counterAxisSizingMode = 'FIXED'
            }
            compNode.resize(compNode.width, targetH)
          }

          compNode.primaryAxisAlignItems =
            (vSpec as any).primaryAxisAlignItems === 'SPACE_BETWEEN'
              ? 'SPACE_BETWEEN'
              : (vSpec as any).primaryAxisAlignItems === 'MIN'
              ? 'MIN'
              : 'CENTER'
          compNode.counterAxisAlignItems =
            (vSpec as any).counterAxisAlignItems === 'MIN' ? 'MIN' : 'CENTER'

          compNode.paddingLeft = typeof vSpec.paddingLeft === 'number' ? vSpec.paddingLeft : 16
          compNode.paddingRight = typeof vSpec.paddingRight === 'number' ? vSpec.paddingRight : 16
          compNode.paddingTop = typeof vSpec.paddingTop === 'number' ? vSpec.paddingTop : 8
          compNode.paddingBottom = typeof vSpec.paddingBottom === 'number' ? vSpec.paddingBottom : 8
          compNode.itemSpacing = typeof vSpec.itemSpacing === 'number' ? vSpec.itemSpacing : 8
          compNode.cornerRadius = typeof vSpec.cornerRadius === 'number' ? vSpec.cornerRadius : 6

          // Fills
          if (vSpec.fills && vSpec.fills.length > 0) {
            compNode.fills = vSpec.fills.map((f) => ({
              type: 'SOLID',
              color: parseFigmaColor(f.color),
              opacity: f.opacity !== undefined ? Math.min(1, Math.max(0, f.opacity)) : 1,
            }))
          } else {
            compNode.fills = []
          }

          // Strokes
          if (vSpec.strokes && vSpec.strokes.length > 0 && vSpec.strokes[0]) {
            const s = vSpec.strokes[0]
            compNode.strokes = [
              {
                type: 'SOLID',
                color: parseFigmaColor(s.color),
              },
            ]
            compNode.strokeWeight = vSpec.strokeWeight || s.weight || 1
          } else {
            compNode.strokes = []
          }

          // ── Dedicated High-Fidelity Generator: SegmentedControl ──
          if (setSpec.name.toLowerCase() === 'segmentedcontrol' || setSpec.name.toLowerCase() === 'segmentedbutton') {
            compNode.layoutMode = 'HORIZONTAL'
            compNode.primaryAxisAlignItems = 'CENTER'
            compNode.counterAxisAlignItems = 'CENTER'
            compNode.primaryAxisSizingMode = 'AUTO'
            compNode.counterAxisSizingMode = 'AUTO'
            compNode.paddingLeft = 4
            compNode.paddingRight = 4
            compNode.paddingTop = 4
            compNode.paddingBottom = 4
            compNode.itemSpacing = 4
            compNode.cornerRadius = 20
            compNode.fills = [{ type: 'SOLID', color: parseFigmaColor('#f4f4f5') }]
            compNode.strokes = [{ type: 'SOLID', color: parseFigmaColor('#e4e4e7') }]
            compNode.strokeWeight = 1

            const variantKey = (vSpec.variantProperties?.['Variant'] || (vSpec.name || '')).toLowerCase()
            const isIcons = variantKey.includes('icon')
            const isLabel = variantKey.includes('label')

            interface SegmentDef {
              name: string
              label?: string
              iconKey?: string
              selected: boolean
            }

            let segments: SegmentDef[] = []
            if (isIcons) {
              segments = [
                { name: 'Segment — Selected', iconKey: 'check', selected: true },
                { name: 'Segment — Option 2', iconKey: 'layout-grid', selected: false },
                { name: 'Segment — Option 3', iconKey: 'list', selected: false },
              ]
            } else if (isLabel) {
              segments = [
                { name: 'Segment — Selected', label: 'Selected', selected: true },
                { name: 'Segment — Option 2', label: 'Enabled', selected: false },
                { name: 'Segment — Option 3', label: 'Enabled', selected: false },
              ]
            } else {
              // 'both'
              segments = [
                { name: 'Segment — Selected', label: 'Selected', iconKey: 'check', selected: true },
                { name: 'Segment — Option 2', label: 'Enabled', selected: false },
                { name: 'Segment — Option 3', label: 'Enabled', selected: false },
              ]
            }

            for (const seg of segments) {
              const segFrame = figma.createFrame()
              segFrame.name = seg.name
              segFrame.layoutMode = 'HORIZONTAL'
              segFrame.primaryAxisAlignItems = 'CENTER'
              segFrame.counterAxisAlignItems = 'CENTER'
              segFrame.primaryAxisSizingMode = 'AUTO'
              segFrame.counterAxisSizingMode = 'AUTO'
              segFrame.cornerRadius = 16
              segFrame.itemSpacing = 6

              if (isIcons) {
                segFrame.paddingLeft = 14
                segFrame.paddingRight = 14
                segFrame.paddingTop = 8
                segFrame.paddingBottom = 8
              } else {
                segFrame.paddingLeft = 16
                segFrame.paddingRight = 16
                segFrame.paddingTop = 8
                segFrame.paddingBottom = 8
              }

              if (seg.selected) {
                segFrame.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }]
                segFrame.strokes = [{ type: 'SOLID', color: parseFigmaColor('#e4e4e7') }]
                segFrame.strokeWeight = 1
                segFrame.effects = [
                  {
                    type: 'DROP_SHADOW',
                    color: { r: 0, g: 0, b: 0, a: 0.08 },
                    offset: { x: 0, y: 1 },
                    radius: 2,
                    spread: 0,
                    visible: true,
                    blendMode: 'NORMAL',
                  },
                ]
              } else {
                segFrame.fills = []
                segFrame.strokes = []
                segFrame.effects = []
              }

              // Add icon if present
              if (seg.iconKey && LUCIDE_SVGS[seg.iconKey] && typeof figma.createNodeFromSvg === 'function') {
                try {
                  const iconSvg = figma.createNodeFromSvg(LUCIDE_SVGS[seg.iconKey]!)
                  iconSvg.name = 'Icon'
                  const strokeColor = seg.selected ? { r: 0.1, g: 0.1, b: 0.1 } : parseFigmaColor('#71717a')
                  const vChildren = iconSvg.findAllWithCriteria({ types: ['VECTOR'] })
                  for (const vc of vChildren) {
                    vc.strokes = [{ type: 'SOLID', color: strokeColor }]
                    vc.strokeWeight = 1.8
                  }
                  iconSvg.resize(14, 14)
                  segFrame.appendChild(iconSvg)
                } catch {}
              }

              // Add text label if present
              if (seg.label) {
                const textNode = figma.createText()
                textNode.name = 'Label'
                textNode.characters = seg.label
                textNode.fontSize = 13
                textNode.fontName = { family: 'Inter', style: seg.selected ? 'Semi Bold' : 'Regular' }
                textNode.fills = [
                  {
                    type: 'SOLID',
                    color: seg.selected ? { r: 0.1, g: 0.1, b: 0.1 } : parseFigmaColor('#71717a'),
                  },
                ]
                segFrame.appendChild(textNode)
              }

              compNode.appendChild(segFrame)
            }

            createdVariantNodes.push(compNode)
            generatedComponentsCount++
            continue
          }

          // ── Dedicated High-Fidelity Generator: Checkbox ──
          if (setSpec.name.toLowerCase() === 'checkbox') {
            compNode.layoutMode = 'HORIZONTAL'
            compNode.primaryAxisAlignItems = 'MIN'
            compNode.counterAxisAlignItems = 'CENTER'
            compNode.primaryAxisSizingMode = 'AUTO'
            compNode.counterAxisSizingMode = 'AUTO'
            compNode.paddingLeft = 12
            compNode.paddingRight = 12
            compNode.paddingTop = 8
            compNode.paddingBottom = 8
            compNode.itemSpacing = 10
            compNode.cornerRadius = 4
            compNode.fills = []
            compNode.strokes = []

            const variantKey = (vSpec.variantProperties?.['Variant'] || (vSpec.name || '')).toLowerCase()
            const isChecked = variantKey.includes('check') || variantKey.includes('true') || variantKey.includes('selected')

            let strokeColor = { r: 0.388, g: 0.357, b: 1 } // default primary
            if (vSpec.children && vSpec.children[0] && vSpec.children[0].fills && vSpec.children[0].fills[0]) {
              strokeColor = parseFigmaColor(vSpec.children[0].fills[0].color)
            }

            // Box: 18x18px with cornerRadius 4 and strokeWeight 1.5
            const boxFrame = figma.createFrame()
            boxFrame.name = 'Box'
            boxFrame.resize(18, 18)
            boxFrame.cornerRadius = 4
            boxFrame.layoutMode = 'HORIZONTAL'
            boxFrame.primaryAxisAlignItems = 'CENTER'
            boxFrame.counterAxisAlignItems = 'CENTER'
            boxFrame.paddingLeft = 0
            boxFrame.paddingRight = 0
            boxFrame.paddingTop = 0
            boxFrame.paddingBottom = 0

            if (isChecked) {
              // Checked: Box with border & primary fill, crisp white checkmark
              boxFrame.fills = [{ type: 'SOLID', color: strokeColor }]
              boxFrame.strokes = [{ type: 'SOLID', color: strokeColor }]
              boxFrame.strokeWeight = 1.5

              if (typeof figma.createNodeFromSvg === 'function') {
                try {
                  const checkSvg = figma.createNodeFromSvg(
                    `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
                  )
                  checkSvg.name = 'Checkmark'
                  checkSvg.resize(12, 12)
                  boxFrame.appendChild(checkSvg)
                } catch {}
              }
            } else {
              // Unchecked: Empty square with 1.5px border
              boxFrame.fills = []
              boxFrame.strokes = [{ type: 'SOLID', color: parseFigmaColor('#71717a') }]
              boxFrame.strokeWeight = 1.5
            }

            compNode.appendChild(boxFrame)

            // Label
            const textNode = figma.createText()
            textNode.name = 'Label'
            try {
              textNode.fontName = { family: 'Inter', style: 'Medium' }
            } catch {
              try { textNode.fontName = { family: 'Roboto', style: 'Medium' } } catch {}
            }
            textNode.characters = 'Option'
            textNode.fontSize = 14
            textNode.fills = [{ type: 'SOLID', color: parseFigmaColor('#09090b') }]
            compNode.appendChild(textNode)

            createdVariantNodes.push(compNode)
            generatedComponentsCount++
            continue
          }

          // ── Dedicated High-Fidelity Generator: Switch ──
          if (setSpec.name.toLowerCase() === 'switch' || setSpec.name.toLowerCase() === 'toggle') {
            compNode.layoutMode = 'HORIZONTAL'
            compNode.primaryAxisAlignItems = 'MIN'
            compNode.counterAxisAlignItems = 'CENTER'
            compNode.primaryAxisSizingMode = 'AUTO'
            compNode.counterAxisSizingMode = 'AUTO'
            compNode.paddingLeft = 12
            compNode.paddingRight = 12
            compNode.paddingTop = 8
            compNode.paddingBottom = 8
            compNode.itemSpacing = 12
            compNode.cornerRadius = 4
            compNode.fills = []
            compNode.strokes = []

            const variantKey = (vSpec.variantProperties?.['Variant'] || (vSpec.name || '')).toLowerCase()
            const isEnabled = variantKey.includes('enable') || variantKey.includes('check') || variantKey.includes('true') || variantKey.includes('on')

            let strokeColor = { r: 0.388, g: 0.357, b: 1 } // default primary
            if (vSpec.children && vSpec.children[0] && vSpec.children[0].fills && vSpec.children[0].fills[0]) {
              strokeColor = parseFigmaColor(vSpec.children[0].fills[0].color)
            }

            // Track: 36x20px pill (rx: 10)
            const switchTrack = figma.createFrame()
            switchTrack.name = 'Switch'
            switchTrack.resize(36, 20)
            switchTrack.cornerRadius = 10
            switchTrack.layoutMode = 'HORIZONTAL'
            switchTrack.counterAxisAlignItems = 'CENTER'
            switchTrack.paddingTop = 3
            switchTrack.paddingBottom = 3
            switchTrack.paddingLeft = 3
            switchTrack.paddingRight = 3

            // Thumb: 14x14px circular circle
            const thumb = figma.createEllipse()
            thumb.name = 'Thumb'
            thumb.resize(14, 14)
            thumb.strokes = []

            if (isEnabled) {
              // Enabled: primary track, white circle on right
              switchTrack.primaryAxisAlignItems = 'MAX'
              switchTrack.fills = [{ type: 'SOLID', color: strokeColor }]
              switchTrack.strokes = []
              thumb.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }]
            } else {
              // Disabled: neutral track (#e4e4e7, border #d4d4d8), gray circle on left (#71717a)
              switchTrack.primaryAxisAlignItems = 'MIN'
              switchTrack.fills = [{ type: 'SOLID', color: parseFigmaColor('#e4e4e7') }]
              switchTrack.strokes = [{ type: 'SOLID', color: parseFigmaColor('#d4d4d8') }]
              switchTrack.strokeWeight = 1
              thumb.fills = [{ type: 'SOLID', color: parseFigmaColor('#71717a') }]
            }
            switchTrack.appendChild(thumb)
            compNode.appendChild(switchTrack)

            // Label
            const textNode = figma.createText()
            textNode.name = 'Label'
            try {
              textNode.fontName = { family: 'Inter', style: 'Medium' }
            } catch {
              try { textNode.fontName = { family: 'Roboto', style: 'Medium' } } catch {}
            }
            textNode.characters = isEnabled ? 'Enabled' : 'Disabled'
            textNode.fontSize = 14
            textNode.fills = [{ type: 'SOLID', color: parseFigmaColor('#09090b') }]
            compNode.appendChild(textNode)

            createdVariantNodes.push(compNode)
            generatedComponentsCount++
            continue
          }

          // ── Dedicated High-Fidelity Generator: Progress ──
          if (setSpec.name.toLowerCase() === 'progress') {
            const variantKey = (vSpec.variantProperties?.['Variant'] || (vSpec.name || '')).toLowerCase()
            const isCircular = variantKey.includes('circ')

            let strokeColor = { r: 0.388, g: 0.357, b: 1 } // default primary
            if (vSpec.children && vSpec.children[0] && vSpec.children[0].fills && vSpec.children[0].fills[0]) {
              strokeColor = parseFigmaColor(vSpec.children[0].fills[0].color)
            }
            const strokeColorHex = figmaColorToHex(strokeColor)

            if (isCircular) {
              compNode.layoutMode = 'HORIZONTAL'
              compNode.primaryAxisAlignItems = 'CENTER'
              compNode.counterAxisAlignItems = 'CENTER'
              compNode.primaryAxisSizingMode = 'FIXED'
              compNode.counterAxisSizingMode = 'FIXED'
              compNode.paddingLeft = 0
              compNode.paddingRight = 0
              compNode.paddingTop = 0
              compNode.paddingBottom = 0
              compNode.resize(40, 40)
              compNode.cornerRadius = 20
              compNode.fills = []
              compNode.strokes = []

              if (typeof figma.createNodeFromSvg === 'function') {
                try {
                  const circularSvg = figma.createNodeFromSvg(
                    `<svg width="40" height="40" viewBox="0 0 40 40" fill="none"><circle cx="20" cy="20" r="16" stroke="#e4e4e7" stroke-width="4"/><circle cx="20" cy="20" r="16" stroke="${strokeColorHex}" stroke-width="4" stroke-dasharray="100.5" stroke-dashoffset="35" stroke-linecap="round"/></svg>`
                  )
                  circularSvg.name = 'CircularProgress'
                  circularSvg.resize(40, 40)
                  compNode.appendChild(circularSvg)
                } catch {}
              }
            } else {
              // Linear: 240x10px (rx: 5) neutral track with 60% completion bar (144x10px, rx: 5)
              compNode.layoutMode = 'HORIZONTAL'
              compNode.primaryAxisAlignItems = 'MIN'
              compNode.counterAxisAlignItems = 'CENTER'
              compNode.primaryAxisSizingMode = 'FIXED'
              compNode.counterAxisSizingMode = 'FIXED'
              compNode.paddingLeft = 0
              compNode.paddingRight = 0
              compNode.paddingTop = 0
              compNode.paddingBottom = 0
              compNode.resize(240, 10)
              compNode.cornerRadius = 5
              compNode.fills = [{ type: 'SOLID', color: parseFigmaColor('#e4e4e7') }]
              compNode.strokes = []
              compNode.clipsContent = true

              const bar = figma.createRectangle()
              bar.name = 'ProgressBar'
              bar.resize(144, 10)
              bar.cornerRadius = 5
              bar.fills = [{ type: 'SOLID', color: strokeColor }]
              bar.strokes = []
              compNode.appendChild(bar)
            }

            createdVariantNodes.push(compNode)
            generatedComponentsCount++
            continue
          }

          // Render children: native Lucide SVG vectors or text nodes
          if (vSpec.children && vSpec.children.length > 0) {
            for (const child of vSpec.children) {
              const childName = child.name || 'Child'
              const char = (child as any).characters || ''

              // Check if child is an icon and render via Lucide SVG vector
              let iconKey: string | null = null
              if ((child as any).iconName && LUCIDE_SVGS[(child as any).iconName]) {
                iconKey = (child as any).iconName
              } else if (childName.toLowerCase().includes('icon') || childName.toLowerCase().includes('menu') || childName.toLowerCase().includes('dismiss') || childName.toLowerCase().includes('spinner') || childName.toLowerCase().includes('box') || childName.toLowerCase().includes('toggle') || childName.toLowerCase().includes('bar')) {
                if (char.includes('✦')) iconKey = 'sparkles'
                else if (char.includes('🔍')) iconKey = 'search'
                else if (char.includes('ℹ')) iconKey = 'info'
                else if (char.includes('✓')) iconKey = 'check'
                else if (char.includes('☑')) iconKey = 'check-square'
                else if (char.includes('toggle-right')) iconKey = 'switch-on'
                else if (char.includes('toggle-left')) iconKey = 'switch-off'
                else if (char.includes('linear-progress')) iconKey = 'progress-linear'
                else if (char.includes('circular-progress')) iconKey = 'progress-circular'
                else if (char.includes('⚠')) iconKey = 'alert-triangle'
                else if (char.includes('ⓧ')) iconKey = 'alert-circle'
                else if (char.includes('🗑')) iconKey = 'trash'
                else if (char.includes('📅')) iconKey = 'calendar'
                else if (char.includes('⋮')) iconKey = 'more-vertical'
                else if (char.includes('✕')) iconKey = 'x'
                else if (char.includes('—') || char.includes('－')) iconKey = 'minus'
                else if (char.includes('◌')) iconKey = 'loader'
                else if (char.includes('▢')) iconKey = 'square'
                else if (char.includes('⊞')) iconKey = 'layout-grid'
                else if (char.includes('≡')) iconKey = 'list'
              }

              if (iconKey && LUCIDE_SVGS[iconKey] && typeof figma.createNodeFromSvg === 'function') {
                try {
                  const svgNode = figma.createNodeFromSvg(LUCIDE_SVGS[iconKey]!)
                  svgNode.name = childName

                  let strokeColor = { r: 0.1, g: 0.1, b: 0.1 }
                  if (child.fills && child.fills.length > 0 && child.fills[0]) {
                    strokeColor = parseFigmaColor(child.fills[0].color)
                  }

                  const vectorChildren = svgNode.findAllWithCriteria({ types: ['VECTOR'] })

                  if (iconKey === 'check-square') {
                    // Checkbox checked: Box with border & primary fill, white checkmark
                    if (vectorChildren[0]) {
                      vectorChildren[0].fills = [{ type: 'SOLID', color: strokeColor }]
                      vectorChildren[0].strokes = [{ type: 'SOLID', color: strokeColor }]
                      vectorChildren[0].strokeWeight = 1.5
                      vectorChildren[0].cornerRadius = 4
                    }
                    if (vectorChildren[1]) {
                      vectorChildren[1].fills = []
                      vectorChildren[1].strokes = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }]
                      vectorChildren[1].strokeWeight = 2.2
                    }
                    svgNode.resize(18, 18)
                    compNode.appendChild(svgNode)
                    continue
                  }

                  if (iconKey === 'switch-on') {
                    // Switch Enabled: primary track, white circle
                    if (vectorChildren[0]) {
                      vectorChildren[0].fills = [{ type: 'SOLID', color: strokeColor }]
                      vectorChildren[0].strokes = []
                    }
                    if (vectorChildren[1]) {
                      vectorChildren[1].fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }]
                      vectorChildren[1].strokes = []
                    }
                    svgNode.resize(36, 20)
                    compNode.appendChild(svgNode)
                    continue
                  }

                  if (iconKey === 'switch-off') {
                    // Switch Disabled: neutral track, gray circle on left
                    if (vectorChildren[0]) {
                      vectorChildren[0].fills = [{ type: 'SOLID', color: parseFigmaColor('#e4e4e7') }]
                      vectorChildren[0].strokes = [{ type: 'SOLID', color: parseFigmaColor('#d4d4d8') }]
                      vectorChildren[0].strokeWeight = 1
                    }
                    if (vectorChildren[1]) {
                      vectorChildren[1].fills = [{ type: 'SOLID', color: parseFigmaColor('#71717a') }]
                      vectorChildren[1].strokes = []
                    }
                    svgNode.resize(36, 20)
                    compNode.appendChild(svgNode)
                    continue
                  }

                  if (iconKey === 'progress-linear') {
                    // Progress Linear: neutral track with primary fill bar (60%)
                    if (vectorChildren[0]) {
                      vectorChildren[0].fills = [{ type: 'SOLID', color: parseFigmaColor('#e4e4e7') }]
                      vectorChildren[0].strokes = []
                    }
                    if (vectorChildren[1]) {
                      vectorChildren[1].fills = [{ type: 'SOLID', color: strokeColor }]
                      vectorChildren[1].strokes = []
                    }
                    svgNode.resize(240, 10)
                    compNode.paddingLeft = 0
                    compNode.paddingRight = 0
                    compNode.paddingTop = 0
                    compNode.paddingBottom = 0
                    compNode.resize(240, 10)
                    compNode.appendChild(svgNode)
                    continue
                  }

                  if (iconKey === 'progress-circular') {
                    // Progress Circular: track arc in gray, progress arc in primary
                    if (vectorChildren[0]) {
                      vectorChildren[0].strokes = [{ type: 'SOLID', color: parseFigmaColor('#e4e4e7') }]
                      vectorChildren[0].strokeWeight = 4
                      vectorChildren[0].fills = []
                    }
                    if (vectorChildren[1]) {
                      vectorChildren[1].strokes = [{ type: 'SOLID', color: strokeColor }]
                      vectorChildren[1].strokeWeight = 4
                      vectorChildren[1].fills = []
                    }
                    svgNode.resize(40, 40)
                    compNode.paddingLeft = 0
                    compNode.paddingRight = 0
                    compNode.paddingTop = 0
                    compNode.paddingBottom = 0
                    compNode.resize(40, 40)
                    compNode.appendChild(svgNode)
                    continue
                  }

                  const targetSize = child.fontSize ? Math.max(14, Math.min(20, child.fontSize + 2)) : 16
                  svgNode.resize(targetSize, targetSize)

                  for (const v of vectorChildren) {
                    v.strokes = [{ type: 'SOLID', color: strokeColor }]
                    v.strokeWeight = 1.5
                  }
                  compNode.appendChild(svgNode)
                  continue // Rendered cleanly as native vector!
                } catch (svgErr) {
                  console.warn(`[DS-OS] Lucide SVG creation failed for ${iconKey}, falling back to text:`, svgErr)
                }
              }

              if (child.type === 'TEXT') {
                const textNode = figma.createText()
                textNode.name = child.name || 'Label'
                try {
                  textNode.fontName = { family: 'Inter', style: 'Regular' }
                } catch {
                  try {
                    textNode.fontName = { family: 'Roboto', style: 'Regular' }
                  } catch {}
                }
                try {
                  // Clean text: strip any bracketed content like (content) or (primary)
                  const cleanText = (child.characters || setSpec.name || 'Label')
                    .replace(/\s*\([^)]*\)\s*/g, '')
                    .trim()
                  textNode.characters = cleanText || setSpec.name
                  if (child.fontSize) {
                    textNode.fontSize = child.fontSize
                    try {
                      textNode.lineHeight = { value: Math.round(child.fontSize * 1.5), unit: 'PIXELS' }
                    } catch {}
                  }
                  if (child.fills && child.fills.length > 0 && child.fills[0]) {
                    const fill = child.fills[0]
                    textNode.fills = [
                      {
                        type: 'SOLID',
                        color: parseFigmaColor(fill.color),
                        opacity: fill.opacity ?? 1,
                      },
                    ]
                  }
                } catch (err) {
                  console.warn('[DS-OS] Failed to configure text node:', err)
                }
                compNode.appendChild(textNode)
              }
            }
          } else {
            const textNode = figma.createText()
            textNode.name = 'Label'
            try {
              textNode.fontName = { family: 'Inter', style: 'Regular' }
            } catch {}
            try {
              textNode.characters = setSpec.name
              textNode.fontSize = 14
            } catch {}
            compNode.appendChild(textNode)
          }

          createdVariantNodes.push(compNode)
          generatedComponentsCount++
        } catch (variantErr) {
          console.warn(`[DS-OS] Error creating variant ${vIndex} for ${setSpec.name}:`, variantErr)
        }
      }

      // Arrange variants ONE BY ONE VERTICALLY in a single column
      const VERTICAL_GAP = 32
      let currentY = 0

      for (let i = 0; i < createdVariantNodes.length; i++) {
        const node = createdVariantNodes[i]!
        node.x = 0
        node.y = currentY
        currentY += node.height + VERTICAL_GAP
      }

      if (createdVariantNodes.length > 0) {
        let combined = false
        // Group variants into a Figma Component Set (purple dashed box)
        try {
          const componentSet = figma.combineAsVariants(createdVariantNodes, figma.currentPage)
          componentSet.name = setSpec.name
          componentSet.description = setSpec.description || `${setSpec.name} Component Set`

          // Apply vertical Auto Layout to Component Set container
          try {
            componentSet.layoutMode = 'VERTICAL'
            componentSet.primaryAxisSizingMode = 'AUTO'
            componentSet.counterAxisSizingMode = 'AUTO'
            componentSet.paddingLeft = 32
            componentSet.paddingRight = 32
            componentSet.paddingTop = 32
            componentSet.paddingBottom = 32
            componentSet.itemSpacing = 32
          } catch {
            // Layout mode fallback: manual coordinates node.x = 0, node.y = currentY above already stacked them vertically
          }

          componentSet.x = canvasX
          componentSet.y = canvasY
          createdSets.push(componentSet)
          canvasX += componentSet.width + 120
          maxRowHeight = Math.max(maxRowHeight, componentSet.height)
          combined = true
        } catch (combineErr) {
          console.warn(`[DS-OS] Could not combine variants for ${setSpec.name}, grouping as Frame:`, combineErr)
        }

        if (!combined) {
          // Fallback: Group inside a vertical Auto Layout Frame on canvas with dashed purple border
          const groupFrame = figma.createFrame()
          groupFrame.name = `${setSpec.name}`
          groupFrame.layoutMode = 'VERTICAL'
          groupFrame.itemSpacing = 32
          groupFrame.paddingLeft = 32
          groupFrame.paddingRight = 32
          groupFrame.paddingTop = 32
          groupFrame.paddingBottom = 32
          groupFrame.primaryAxisSizingMode = 'AUTO'
          groupFrame.counterAxisSizingMode = 'AUTO'
          groupFrame.fills = []
          groupFrame.strokes = [{ type: 'SOLID', color: { r: 0.48, g: 0.38, b: 0.94 } }]
          groupFrame.dashPattern = [6, 6]
          groupFrame.cornerRadius = 8
          groupFrame.x = canvasX
          groupFrame.y = canvasY
          for (const vNode of createdVariantNodes) {
            groupFrame.appendChild(vNode)
          }
          canvasX += groupFrame.width + 120
          maxRowHeight = Math.max(maxRowHeight, groupFrame.height)
          createdSets.push(groupFrame)
        }
      }

      generatedSetsCount++

      // Wrap to new row if canvas is too wide (wrap at 3200px)
      if (canvasX > 3200) {
        canvasX = 100
        canvasY += (maxRowHeight > 0 ? maxRowHeight : 600) + 120
        maxRowHeight = 0
      }
    } catch (setErr) {
      console.warn(`[DS-OS] Error generating component set ${setSpec.name}:`, setErr)
    }
  }

  // Scroll viewport to show created components
  if (createdSets.length > 0 && createdSets[0]) {
    figma.viewport.scrollAndZoomIntoView(createdSets)
  }

  figma.notify(`Generated ${generatedSetsCount} component sets (${generatedComponentsCount} variants)!`, {
    timeout: 3500,
  })

  figma.ui.postMessage({
    type: 'GENERATE_COMPONENTS_SUCCESS',
    data: {
      setsCount: generatedSetsCount,
      variantsCount: generatedComponentsCount,
    },
  })
}

/**
 * Export local Figma variables
 */
async function exportFigmaVariables() {
  const localCollections = await figma.variables.getLocalVariableCollectionsAsync()
  const localVariables = await figma.variables.getLocalVariablesAsync()

  const payload: FigmaCollectionPayload[] = []

  for (const col of localCollections) {
    const modes = col.modes.map((m) => m.name)
    const variables: FigmaVariablePayload[] = []

    const colVars = localVariables.filter((v) => v.variableCollectionId === col.id)
    for (const v of colVars) {
      const valuesByMode: Record<string, any> = {}
      for (const m of col.modes) {
        valuesByMode[m.name] = v.valuesByMode[m.modeId]
      }

      variables.push({
        name: v.name,
        collectionName: col.name,
        resolvedType: v.resolvedType as any,
        value: v.valuesByMode[col.defaultModeId] as any,
        valuesByMode,
        description: v.description,
      })
    }

    payload.push({
      name: col.name,
      modes,
      variables,
    })
  }

  figma.ui.postMessage({
    type: 'EXPORT_VARIABLES_SUCCESS',
    payload,
  })
}

/**
 * Full 11-page publication pipeline
 */
async function publishFullDesignSystem(manifest: any) {
  figma.notify('Publishing Complete Design System (11 Pages)...', { timeout: 3500 })

  // 1. Setup 11 Canonical Pages
  const existingPages = figma.root.children
  const pageMap: Record<string, PageNode> = {}

  for (const pDef of manifest.pages || []) {
    let page = existingPages.find((p) => p.name === pDef.name)
    if (!page) {
      page = figma.createPage()
      page.name = pDef.name
    }
    pageMap[pDef.pageNumber] = page
  }

  // 2. Publish Variable Collections
  if (manifest.collections && manifest.collections.length > 0) {
    await syncVariablesToFigma(manifest.collections)
  }

  // 3. Populate Page 07 — Components with Category Sections
  const compPage = pageMap['07'] || figma.currentPage
  await figma.setCurrentPageAsync(compPage)

  for (const catSection of manifest.componentsByCategory || []) {
    if (catSection.componentSets && catSection.componentSets.length > 0) {
      await generateComponentsInFigma(catSection.componentSets)
    }
  }

  // 4. Populate Page 09 — Component Showcase
  const showcasePage = pageMap['09']
  if (showcasePage) {
    await figma.setCurrentPageAsync(showcasePage)
    const showcaseFrame = figma.createFrame()
    showcaseFrame.name = 'Showcase — Dashboard & Templates'
    showcaseFrame.layoutMode = 'VERTICAL'
    showcaseFrame.itemSpacing = 32
    showcaseFrame.paddingLeft = 48
    showcaseFrame.paddingRight = 48
    showcaseFrame.paddingTop = 48
    showcaseFrame.paddingBottom = 48
    showcaseFrame.primaryAxisSizingMode = 'AUTO'
    showcaseFrame.counterAxisSizingMode = 'AUTO'
    showcaseFrame.fills = [{ type: 'SOLID', color: { r: 0.98, g: 0.98, b: 0.99 } }]
    showcaseFrame.cornerRadius = 16
    showcaseFrame.x = 100
    showcaseFrame.y = 100
  }

  // 5. Populate Page 01 — Overview Cover
  const overviewPage = pageMap['01']
  if (overviewPage) {
    await figma.setCurrentPageAsync(overviewPage)
    const coverFrame = figma.createFrame()
    coverFrame.name = 'Cover Frame'
    coverFrame.resize(1600, 960)
    coverFrame.fills = [{ type: 'SOLID', color: { r: 0.07, g: 0.07, b: 0.07 } }]
    coverFrame.x = 100
    coverFrame.y = 100

    const titleNode = figma.createText()
    try {
      titleNode.fontName = { family: 'Inter', style: 'Bold' }
    } catch {}
    titleNode.characters = manifest.designSystemName || 'ADS'
    titleNode.fontSize = 64
    titleNode.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }]
    titleNode.x = 120
    titleNode.y = 160
    coverFrame.appendChild(titleNode)
  }

  figma.notify('Complete Design System Published across 11 Pages!', { timeout: 4500 })

  figma.ui.postMessage({
    type: 'PUBLISH_FULL_SYSTEM_SUCCESS',
    data: {
      totalPages: (manifest.pages || []).length,
      totalComponents: manifest.totalComponents,
      totalVariants: manifest.totalVariants,
    },
  })
}

// Plugin UI message routing
figma.ui.onmessage = async (msg: { type: string; payload?: any }) => {
  try {
    switch (msg.type) {
      case 'PUBLISH_FULL_SYSTEM':
        await publishFullDesignSystem(msg.payload)
        break

      case 'SYNC_VARIABLES':
        await syncVariablesToFigma(msg.payload?.collections || [])
        break

      case 'GENERATE_COMPONENTS':
        await generateComponentsInFigma(msg.payload?.componentSets || [])
        break

      case 'EXPORT_FIGMA_VARIABLES':
        await exportFigmaVariables()
        break

      case 'EXTRACT_NODE_TREE': {
        const selection = figma.currentPage.selection
        if (selection.length === 0) {
          figma.notify('Please select a Frame on canvas to extract.', { error: true })
          figma.ui.postMessage({ type: 'EXTRACT_NODE_TREE_ERROR', error: 'No frame selected' })
          break
        }
        const tree = extractNodeTree(selection[0])
        figma.ui.postMessage({
          type: 'EXTRACT_NODE_TREE_SUCCESS',
          payload: { nodeTree: tree },
        })
        figma.notify(`Extracted node tree: "${tree.name}"`)
        break
      }

      case 'CLOSE_PLUGIN':
        figma.closePlugin()
        break

      default:
        console.warn(`[DS-OS] Unknown message type: ${msg.type}`)
    }
  } catch (error: any) {
    console.error(`[DS-OS] Error handling message ${msg.type}:`, error)
    figma.notify(`Error: ${error.message || 'Operation failed'}`, { error: true })
    figma.ui.postMessage({
      type: 'ERROR',
      message: error.message || 'Operation failed in Figma sandbox',
    })
  }
}
