import { z } from 'zod'

export const TextStyleSchema = z.object({
  fontSize: z.string(), // e.g. "16px" or "1rem"
  lineHeight: z.union([z.string(), z.number()]), // e.g. "1.5" or "24px"
  fontWeight: z.union([z.string(), z.number()]), // e.g. "400" or 500
  letterSpacing: z.string().optional(), // e.g. "-0.01em"
  fontFamily: z.string().optional(),
})
export type TextStyle = z.infer<typeof TextStyleSchema>

export const TypographyFoundationsSchema = z.object({
  fontFamilies: z.object({
    primary: z.string(),
    secondary: z.string().optional(),
    mono: z.string().optional(),
  }),
  scale: z.object({
    displayXl: TextStyleSchema.optional(),
    displayLg: TextStyleSchema.optional(),
    headingXl: TextStyleSchema,
    headingLg: TextStyleSchema,
    headingMd: TextStyleSchema,
    headingSm: TextStyleSchema.optional(),
    bodyLg: TextStyleSchema.optional(),
    bodyMd: TextStyleSchema,
    bodySm: TextStyleSchema,
    caption: TextStyleSchema.optional(),
  }),
})
export type TypographyFoundations = z.infer<typeof TypographyFoundationsSchema>

