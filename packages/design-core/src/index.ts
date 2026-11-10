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
export * from './utilities/stable-ids'

// Canonical Phase 4 Additions & Showcase Registry
export {
  createCanonicalSpecification,
  createCanonicalDesignSystemSpec,
  validateSpecification,
  COMPONENT_SHOWCASES,
  HELPER_PRIMITIVE_MAPPINGS,
  getComponentShowcase,
  getAllComponentShowcases,
  isMatrixSupported,
  getHelperPrimitiveMapping,
  type ComponentShowcase,
  type ShowcaseVariant,
  type ShowcaseState,
  type InteractionType,
  type HelperPrimitiveMapping,
} from '@dso/design-system-core'
