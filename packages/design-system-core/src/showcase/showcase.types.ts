import type { ComponentCategory } from '@dso/schemas'

export type InteractionType =
  | 'static'
  | 'hover'
  | 'focus'
  | 'press'
  | 'select'
  | 'type'
  | 'toggle'
  | 'drag'
  | 'loading'
  | 'error'

export interface ShowcaseVariant {
  id: string
  label: string
  description?: string
  props: Record<string, unknown>
}

export interface ShowcaseState {
  id: string
  label: string
  description?: string
  props: Record<string, unknown>
  interaction?: {
    type: InteractionType
    target?: string
  }
}

export interface ComponentShowcase {
  componentId: string
  canonicalName: string
  category: ComponentCategory
  variants: ShowcaseVariant[]
  states: ShowcaseState[]
  supportsInteraction: boolean
  matrixSupported: boolean
  matrixComparisonDimension?: 'state' | 'validation' | 'selection'
  defaultPlaygroundProps: Record<string, unknown>
}

export interface HelperPrimitiveMapping {
  name: string
  role: string
  canonicalTarget: string
  variants: ShowcaseVariant[]
  states: ShowcaseState[]
}

