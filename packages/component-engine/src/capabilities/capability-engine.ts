import type { ComponentSpecification } from '@dso/schemas'

export type TargetCapabilityStatus = 'supported' | 'prototype-only' | 'structural-only' | 'unsupported'

export interface CapabilitySupportMatrix {
  react: TargetCapabilityStatus
  figma: TargetCapabilityStatus
  documentation: TargetCapabilityStatus
}

export interface CapabilityDefinition {
  id: string
  name: string
  group: 'actions' | 'forms' | 'layout' | 'visual' | 'advanced'
  description: string
  support: CapabilitySupportMatrix
}

export const UNIVERSAL_CAPABILITIES: Record<string, CapabilityDefinition> = {
  // Actions
  'action.click': {
    id: 'action.click',
    name: 'Primary Click Activation',
    group: 'actions',
    description: 'Triggers action or workflow upon pointer click or keyboard Space/Enter',
    support: { react: 'supported', figma: 'prototype-only', documentation: 'supported' },
  },
  'action.toggle': {
    id: 'action.toggle',
    name: 'State Toggle',
    group: 'actions',
    description: 'Toggles between binary or multi-value states',
    support: { react: 'supported', figma: 'prototype-only', documentation: 'supported' },
  },
  'action.dismiss': {
    id: 'action.dismiss',
    name: 'Dismiss / Close',
    group: 'actions',
    description: 'Removes or closes an overlay, notification, or chip',
    support: { react: 'supported', figma: 'prototype-only', documentation: 'supported' },
  },
  'action.copy-clipboard': {
    id: 'action.copy-clipboard',
    name: 'Copy to Clipboard',
    group: 'actions',
    description: 'Transfers string value to system clipboard with success feedback',
    support: { react: 'supported', figma: 'unsupported', documentation: 'supported' },
  },

  // Forms
  'form.text-entry': {
    id: 'form.text-entry',
    name: 'Text Input Entry',
    group: 'forms',
    description: 'Single-line text input with typing states and keyboard handling',
    support: { react: 'supported', figma: 'prototype-only', documentation: 'supported' },
  },
  'form.multi-line': {
    id: 'form.multi-line',
    name: 'Multiline Textarea',
    group: 'forms',
    description: 'Multi-line editable textarea with vertical expansion',
    support: { react: 'supported', figma: 'prototype-only', documentation: 'supported' },
  },
  'form.numeric-stepper': {
    id: 'form.numeric-stepper',
    name: 'Numeric Stepper',
    group: 'forms',
    description: 'Increment and decrement numeric values with clamping and unit suffixes',
    support: { react: 'supported', figma: 'structural-only', documentation: 'supported' },
  },
  'form.selection': {
    id: 'form.selection',
    name: 'Option Selection',
    group: 'forms',
    description: 'Selection of discrete values from menus, dropdowns, or radio sets',
    support: { react: 'supported', figma: 'prototype-only', documentation: 'supported' },
  },

  // Layout
  'layout.horizontal-flow': {
    id: 'layout.horizontal-flow',
    name: 'Horizontal Auto Layout',
    group: 'layout',
    description: 'Row-direction auto layout with 4px gap and alignment',
    support: { react: 'supported', figma: 'supported', documentation: 'supported' },
  },
  'layout.vertical-flow': {
    id: 'layout.vertical-flow',
    name: 'Vertical Auto Layout',
    group: 'layout',
    description: 'Column-direction auto layout with structured vertical rhythm',
    support: { react: 'supported', figma: 'supported', documentation: 'supported' },
  },
  'layout.overlay-modal': {
    id: 'layout.overlay-modal',
    name: 'Modal Dialog Overlay',
    group: 'layout',
    description: 'Floating focused surface with backdrop dismiss and focus trap',
    support: { react: 'supported', figma: 'prototype-only', documentation: 'supported' },
  },
  'layout.scrollable': {
    id: 'layout.scrollable',
    name: 'Scroll Container',
    group: 'layout',
    description: 'Constrained overflow viewport with themed scrollbar tracks',
    support: { react: 'supported', figma: 'prototype-only', documentation: 'supported' },
  },

  // Visual
  'visual.icon-adornment': {
    id: 'visual.icon-adornment',
    name: 'Icon Adornment',
    group: 'visual',
    description: 'Embedded SVG icon with proportional sizing and token coloring',
    support: { react: 'supported', figma: 'supported', documentation: 'supported' },
  },
  'visual.data-chart': {
    id: 'visual.data-chart',
    name: 'Chart Visualization',
    group: 'visual',
    description: 'Responsive canvas or SVG chart representation',
    support: { react: 'supported', figma: 'structural-only', documentation: 'supported' },
  },
  'visual.indeterminate-spinner': {
    id: 'visual.indeterminate-spinner',
    name: 'Indeterminate Loading Spinner',
    group: 'visual',
    description: 'Animated circular progress communicating ongoing background work',
    support: { react: 'supported', figma: 'prototype-only', documentation: 'supported' },
  },

  // Advanced & AI
  'advanced.streaming-response': {
    id: 'advanced.streaming-response',
    name: 'Live Token Streaming',
    group: 'advanced',
    description: 'Real-time text streaming and chunk parsing for LLM output',
    support: { react: 'supported', figma: 'structural-only', documentation: 'supported' },
  },
  'advanced.keyboard-shortcut': {
    id: 'advanced.keyboard-shortcut',
    name: 'Global Keyboard Shortcut',
    group: 'advanced',
    description: 'Keyboard shortcut listening and inline shortcut cap display',
    support: { react: 'supported', figma: 'structural-only', documentation: 'supported' },
  },
}

export interface CapabilityReport {
  componentName: string
  declaredCapabilities: CapabilityDefinition[]
  reactFeasibility: 'ready' | 'requires-implementation'
  figmaFeasibility: 'fully-publishable' | 'structural-only'
  documentationFeasibility: 'fully-documentable'
}

/**
 * Resolves all required capabilities for a component specification and audits target compatibility.
 */
export function resolveComponentCapabilities(spec: ComponentSpecification): CapabilityReport {
  const matchedCaps: CapabilityDefinition[] = []

  const addCap = (id: string) => {
    const cap = UNIVERSAL_CAPABILITIES[id]
    if (cap) matchedCaps.push(cap)
  }

  // Check category and anatomy heuristics
  if (spec.category === 'actions') {
    addCap('action.click')
    if (spec.name === 'CopyButton') {
      addCap('action.copy-clipboard')
    }
  }

  if (spec.category === 'forms') {
    if (spec.name === 'Textarea') {
      addCap('form.multi-line')
    } else if (spec.name === 'NumberInput') {
      addCap('form.numeric-stepper')
    } else if (spec.name === 'Select') {
      addCap('form.selection')
    } else {
      addCap('form.text-entry')
    }
  }

  if (spec.category === 'selection') {
    addCap('action.toggle')
    addCap('form.selection')
  }

  if (spec.category === 'overlays') {
    addCap('layout.overlay-modal')
    addCap('action.dismiss')
  }

  if (spec.category === 'layout') {
    if (spec.name === 'ScrollArea') {
      addCap('layout.scrollable')
    } else {
      addCap('layout.vertical-flow')
    }
  }

  if (spec.anatomy?.leadingElement || spec.anatomy?.icon) {
    addCap('visual.icon-adornment')
  }

  if (spec.category === 'data' && (spec.name.includes('Chart') || spec.name.includes('Streaming'))) {
    if (spec.name.includes('Streaming')) {
      addCap('advanced.streaming-response')
    } else {
      addCap('visual.data-chart')
    }
  }

  if (spec.name === 'Spinner' || spec.states?.includes('loading')) {
    addCap('visual.indeterminate-spinner')
  }

  if (spec.name === 'CommandShortcut' || spec.accessibility?.keyboardInteractions?.length) {
    addCap('advanced.keyboard-shortcut')
  }

  const isImplemented =
    spec.lifecycle?.reactStatus === 'production-ready' ||
    spec.lifecycle?.reactStatus === 'implemented'

  return {
    componentName: spec.name,
    declaredCapabilities: matchedCaps,
    reactFeasibility: isImplemented ? 'ready' : 'requires-implementation',
    figmaFeasibility: 'fully-publishable',
    documentationFeasibility: 'fully-documentable',
  }
}
