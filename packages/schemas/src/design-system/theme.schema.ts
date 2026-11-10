import { z } from 'zod'

export const SemanticColorsSchema = z.object({
  background: z.object({
    default: z.string(),
    subtle: z.string().optional(),
    canvas: z.string().optional(),
  }),
  surface: z.object({
    primary: z.string(),
    secondary: z.string(),
    tertiary: z.string().optional(),
    raised: z.string().optional(),
  }),
  text: z.object({
    primary: z.string(),
    secondary: z.string(),
    tertiary: z.string().optional(),
    inverse: z.string().optional(),
  }),
  border: z.object({
    default: z.string(),
    strong: z.string().optional(),
    subtle: z.string().optional(),
  }),
  action: z.object({
    primary: z.string(),
    primaryHover: z.string(),
    primaryForeground: z.string(),
    secondary: z.string().optional(),
    secondaryHover: z.string().optional(),
  }),
  status: z.object({
    success: z.string(),
    warning: z.string(),
    danger: z.string(),
    info: z.string().optional(),
  }),
  focus: z.object({
    ring: z.string(),
  }),
})
export type SemanticColors = z.infer<typeof SemanticColorsSchema>

export const ThemeMapSchema = z.object({
  mode: z.enum(['light', 'dark']),
  colors: SemanticColorsSchema,
})
export type ThemeMap = z.infer<typeof ThemeMapSchema>

export const ThemesFoundationsSchema = z.object({
  light: ThemeMapSchema,
  dark: ThemeMapSchema,
  defaultMode: z.enum(['light', 'dark']).default('dark'),
})
export type ThemesFoundations = z.infer<typeof ThemesFoundationsSchema>

