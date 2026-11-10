import type {
  DesignToken,
  TokenCategory,
  TokenType,
  TokenGroup,
  ColorScale,
  ColorScaleStep,
  ColorValue,
  ColorDefinition,
  ColorFoundations,
  TextStyle,
  TypographyFoundations,
  SpacingScale,
  RadiusScale,
  RadiusPersonality,
  SpacingFoundations,
  GridBreakpointConfig,
  GridLayoutFoundations,
  SemanticColors,
  ThemeMap,
  ThemesFoundations,
  ComponentCategory,
  LayoutSizingMode,
  LayoutDirection,
  LayoutAlignment,
  ComponentPadding,
  ComponentDimensionItem,
  ComponentAnatomy,
  FigmaComponentMapping,
  ComponentAccessibility,
  ComponentSpecification,
  MotionDurationScale,
  MotionEasingScale,
  MotionSpringPreset,
  MotionSpringScale,
  MotionKeyframe,
  MotionSpecification,
  MotionFoundations,
  DesignSystemManifest,
  DesignSystemFoundations,
  DesignSystemSpecification,
} from '@dso/schemas'

export type {
  DesignToken,
  TokenCategory,
  TokenType,
  TokenGroup,
  ColorScale,
  ColorScaleStep,
  ColorValue,
  ColorDefinition,
  ColorFoundations,
  TextStyle,
  TypographyFoundations,
  SpacingScale,
  RadiusScale,
  RadiusPersonality,
  SpacingFoundations,
  GridBreakpointConfig,
  GridLayoutFoundations,
  SemanticColors,
  ThemeMap,
  ThemesFoundations,
  ComponentCategory,
  LayoutSizingMode,
  LayoutDirection,
  LayoutAlignment,
  ComponentPadding,
  ComponentDimensionItem,
  ComponentAnatomy,
  FigmaComponentMapping,
  ComponentAccessibility,
  ComponentSpecification,
  MotionDurationScale,
  MotionEasingScale,
  MotionSpringPreset,
  MotionSpringScale,
  MotionKeyframe,
  MotionSpecification,
  MotionFoundations,
  DesignSystemManifest,
  DesignSystemFoundations,
  DesignSystemSpecification,
}

/**
 * Ambient interfaces for design system tokens & exports
 */
export interface ResolvedTokenMap {
  [path: string]: string | number
}

export interface DesignSystemExportPackage {
  manifest: DesignSystemManifest
  specification: DesignSystemSpecification
  cssVariables: string
  tailwindConfig: string
  dtcgTokens: Record<string, any>
  reactCode: Record<string, string>
  documentation: string
}

