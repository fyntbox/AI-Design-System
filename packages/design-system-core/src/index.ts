export const CORE_SPECIFICATION_VERSION = '1.0.0'

// Re-export canonical schemas & types from @dso/schemas & @dso/types
export * from '@dso/schemas'
export * from '@dso/types'

// Re-export domain logic & deterministic utilities
export * from './naming-utils'
export * from './stable-ids'
export * from './token-resolver'
export * from './color-utils'
export * from './canonical-components'
export * from './version-diff'
export * from './specification'
export * from './showcase'

