import { z } from 'zod'

export const TokenCategorySchema = z.enum(['PRIMITIVE', 'SEMANTIC', 'COMPONENT'])
export type TokenCategory = z.infer<typeof TokenCategorySchema>

export const TokenTypeSchema = z.enum([
  'color',
  'dimension',
  'fontFamily',
  'fontWeight',
  'fontSize',
  'lineHeight',
  'letterSpacing',
  'duration',
  'cubicBezier',
  'number',
  'string',
  'shadow',
  'border',
  'radius',
])
export type TokenType = z.infer<typeof TokenTypeSchema>

/**
 * W3C DTCG-compliant design token schema
 * Supports both raw literal values and alias references like "{primitive.color.blue.500}"
 */
export const DesignTokenSchema = z.object({
  $type: TokenTypeSchema,
  $value: z.union([z.string(), z.number(), z.record(z.unknown()), z.array(z.unknown())]),
  $description: z.string().optional(),
  $extensions: z
    .object({
      category: TokenCategorySchema.optional(),
      path: z.string().optional(),
      theme: z.enum(['light', 'dark']).nullable().optional(),
      isLocked: z.boolean().optional(),
      contrastRatio: z.number().optional(),
      wcagLevel: z.enum(['AA', 'AAA', 'FAIL']).optional(),
      resolvedValue: z.string().optional(),
    })
    .catchall(z.unknown())
    .optional(),
})

export type DesignToken = z.infer<typeof DesignTokenSchema>

/**
 * Nested token group map (DTCG standard)
 */
export type TokenGroup = {
  [key: string]: DesignToken | TokenGroup | string | number | undefined
}

