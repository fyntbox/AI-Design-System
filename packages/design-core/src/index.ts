export const SCHEMA_VERSION = '1.0.0'

// Schemas & Types
export * from './schemas/token.schema'
export * from './schemas/color.schema'
export * from './schemas/typography.schema'
export * from './schemas/spacing.schema'
export * from './schemas/grid.schema'
export * from './schemas/theme.schema'
export * from './schemas/component.schema'
export * from './schemas/motion.schema'
export * from './schemas/design-system.schema'

// Utilities
export * from './utilities/color-utils'
export * from './utilities/naming-utils'
export * from './utilities/token-resolver'
export * from './utilities/canonical-components'
export * from './utilities/version-diff'
export {
  CANONICAL_COMPONENTS,
  findCanonicalComponent,
  getCanonicalComponents,
} from './utilities/canonical-components'
