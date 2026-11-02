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

// Show the plugin UI
figma.showUI(__html__, { width: 500, height: 640, title: 'Design System OS — Figma Studio' })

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

async function loadDefaultFonts() {
  const fonts = [
    { family: 'Inter', style: 'Regular' },
    { family: 'Inter', style: 'Medium' },
    { family: 'Inter', style: 'Semi Bold' },
    { family: 'Inter', style: 'Bold' },
  ]
  for (const font of fonts) {
    try {
      await figma.loadFontAsync(font)
    } catch {
      // Fallback font if Inter is not locally installed
      await figma.loadFontAsync({ family: 'Roboto', style: 'Regular' }).catch(() => {})
    }
  }
}

/**
 * Sync variable collections into Figma
 */
async function syncVariablesToFigma(collections: FigmaCollectionPayload[]) {
  let createdCount = 0
  let updatedCount = 0

  const localCollections = await figma.variables.getLocalVariableCollectionsAsync()
  const localVariables = await figma.variables.getLocalVariablesAsync()

  for (const colPayload of collections) {
    let collection = localCollections.find((c) => c.name === colPayload.name)
    if (!collection) {
      collection = figma.variables.createVariableCollection(colPayload.name)
    }

    // Set up collection modes
    const existingModes = collection.modes
    const modeMap: Record<string, string> = {}

    if (colPayload.modes && colPayload.modes.length > 0) {
      for (let i = 0; i < colPayload.modes.length; i++) {
        const modeName = colPayload.modes[i]!
        if (i < existingModes.length) {
          const currentMode = existingModes[i]!
          collection.renameMode(currentMode.modeId, modeName)
          modeMap[modeName] = currentMode.modeId
        } else {
          try {
            const newModeId = collection.addMode(modeName)
            modeMap[modeName] = newModeId
          } catch {
            // Plan limit might prevent adding more modes
            if (existingModes[0]) {
              modeMap[modeName] = existingModes[0].modeId
            }
          }
        }
      }
    }

    const defaultModeId = existingModes[0]?.modeId || collection.defaultModeId

    // Create or update variables
    for (const vPayload of colPayload.variables) {
      let variable = localVariables.find(
        (v) => v.name === vPayload.name && v.variableCollectionId === collection!.id
      )

      if (!variable) {
        variable = figma.variables.createVariable(
          vPayload.name,
          collection.id,
          vPayload.resolvedType
        )
        createdCount++
      } else {
        updatedCount++
      }

      if (vPayload.description) {
        variable.description = vPayload.description
      }

      // Apply values for modes
      if (vPayload.valuesByMode) {
        for (const [modeName, val] of Object.entries(vPayload.valuesByMode)) {
          const modeId = modeMap[modeName] || defaultModeId
          try {
            variable.setValueForMode(modeId, val as any)
          } catch (err) {
            console.warn(`[DS-OS] Failed to set mode value for ${vPayload.name}:`, err)
          }
        }
      } else if (vPayload.value !== undefined) {
        try {
          variable.setValueForMode(defaultModeId, vPayload.value as any)
        } catch (err) {
          console.warn(`[DS-OS] Failed to set default value for ${vPayload.name}:`, err)
        }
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

/**
 * Generate native Figma Auto Layout components on canvas
 */
async function generateComponentsInFigma(componentSets: ComponentSetSpec[]) {
  await loadDefaultFonts()
  let generatedComponentsCount = 0

  const createdSets: ComponentSetNode[] = []

  for (const setSpec of componentSets) {
    const createdVariantNodes: ComponentNode[] = []

    for (const vSpec of setSpec.variants) {
      const compNode = figma.createComponent()
      compNode.name = vSpec.name

      // Auto Layout settings
      compNode.layoutMode = vSpec.layoutMode === 'VERTICAL' ? 'VERTICAL' : 'HORIZONTAL'
      compNode.primaryAxisSizingMode = 'AUTO'
      compNode.counterAxisSizingMode = 'AUTO'
      compNode.primaryAxisAlignItems = 'CENTER'
      compNode.counterAxisAlignItems = 'CENTER'

      compNode.paddingLeft = vSpec.paddingLeft
      compNode.paddingRight = vSpec.paddingRight
      compNode.paddingTop = vSpec.paddingTop
      compNode.paddingBottom = vSpec.paddingBottom
      compNode.itemSpacing = vSpec.itemSpacing
      compNode.cornerRadius = vSpec.cornerRadius

      // Fills
      if (vSpec.fills && vSpec.fills.length > 0) {
        compNode.fills = vSpec.fills.map((f) => ({
          type: 'SOLID',
          color: { r: f.color.r, g: f.color.g, b: f.color.b },
          opacity: f.opacity ?? 1,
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
            color: { r: s.color.r, g: s.color.g, b: s.color.b },
          },
        ]
        compNode.strokeWeight = vSpec.strokeWeight || s.weight || 1
      }

      // Text children
      for (const child of vSpec.children) {
        if (child.type === 'TEXT') {
          const textNode = figma.createText()
          textNode.name = child.name || 'Label'
          try {
            textNode.characters = child.characters
            textNode.fontSize = child.fontSize
            if (child.fills && child.fills.length > 0 && child.fills[0]) {
              const fill = child.fills[0]
              textNode.fills = [
                {
                  type: 'SOLID',
                  color: { r: fill.color.r, g: fill.color.g, b: fill.color.b },
                  opacity: fill.opacity ?? 1,
                },
              ]
            }
          } catch {
            // Keep default text
          }
          compNode.appendChild(textNode)
        }
      }

      createdVariantNodes.push(compNode)
      generatedComponentsCount++
    }

    if (createdVariantNodes.length > 1) {
      // Group variants into a Figma Component Set
      try {
        const componentSet = figma.combineAsVariants(createdVariantNodes, figma.currentPage)
        componentSet.name = setSpec.name
        componentSet.description = setSpec.description
        if (setSpec.canvasPosition) {
          componentSet.x = setSpec.canvasPosition.x
          componentSet.y = setSpec.canvasPosition.y
        }
        createdSets.push(componentSet)
      } catch (err) {
        console.warn(`[DS-OS] Could not combine variants for ${setSpec.name}:`, err)
      }
    } else if (createdVariantNodes[0] && setSpec.canvasPosition) {
      createdVariantNodes[0].x = setSpec.canvasPosition.x
      createdVariantNodes[0].y = setSpec.canvasPosition.y
    }
  }

  // Scroll viewport to show created components
  if (createdSets.length > 0 && createdSets[0]) {
    figma.viewport.scrollAndZoomIntoView(createdSets)
  }

  figma.notify(`Generated ${componentSets.length} component sets (${generatedComponentsCount} variants)!`, {
    timeout: 3500,
  })

  figma.ui.postMessage({
    type: 'GENERATE_COMPONENTS_SUCCESS',
    data: {
      setsCount: componentSets.length,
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
        resolvedType: v.resolvedType,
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

// Plugin UI message routing
figma.ui.onmessage = async (msg: { type: string; payload?: any }) => {
  try {
    switch (msg.type) {
      case 'SYNC_VARIABLES':
        await syncVariablesToFigma(msg.payload?.collections || [])
        break

      case 'GENERATE_COMPONENTS':
        await generateComponentsInFigma(msg.payload?.componentSets || [])
        break

      case 'EXPORT_FIGMA_VARIABLES':
        await exportFigmaVariables()
        break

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
