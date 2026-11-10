import { z } from 'zod'
import type { Intent } from './intent.prompt'
import { GLOBAL_AI_SYSTEM_IDENTITY, UNIVERSAL_OUTPUT_RULES } from './global-instructions'

/**
 * PART 6 — STAGE 5: TYPOGRAPHY SYSTEM (v2.0)
 * Generates scalable proportional typography hierarchy, font families, and responsive style mappings.
 */

const TypographyStyleSchema = z.object({
  fontFamily: z.string().default('sans'),
  fontSize: z.string(),
  fontWeight: z.union([z.number(), z.string()]).default(400),
  lineHeight: z.string(),
  letterSpacing: z.string().optional(),
})

const ScaleTokenSchema = z.object({
  fontSize: z.string(),
  lineHeight: z.string(),
  letterSpacing: z.string().optional(),
})

export const TypographyFoundationsSchema = z
  .object({
    fontFamilies: z
      .object({
        sans: z.union([z.string(), z.object({ name: z.string(), stack: z.string() })]).default('ui-sans-serif, system-ui, sans-serif'),
        heading: z.union([z.string(), z.object({ name: z.string(), stack: z.string() })]).default('ui-sans-serif, system-ui, sans-serif'),
        mono: z.union([z.string(), z.object({ name: z.string(), stack: z.string() })]).default('ui-monospace, monospace'),
      })
      .optional(),
    styles: z.record(TypographyStyleSchema).optional(),
    // Backward-compatibility aliases
    fontFamily: z
      .object({
        sans: z.string().default('ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'),
        heading: z.string().default('ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'),
        mono: z.string().default('ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'),
      })
      .optional(),
    scale: z
      .object({
        xs: ScaleTokenSchema.default({ fontSize: '12px', lineHeight: '16px' }),
        sm: ScaleTokenSchema.default({ fontSize: '14px', lineHeight: '20px' }),
        md: ScaleTokenSchema.default({ fontSize: '16px', lineHeight: '24px' }),
        lg: ScaleTokenSchema.default({ fontSize: '18px', lineHeight: '28px' }),
        xl: ScaleTokenSchema.default({ fontSize: '20px', lineHeight: '28px' }),
        '2xl': ScaleTokenSchema.default({ fontSize: '24px', lineHeight: '32px' }),
        '3xl': ScaleTokenSchema.default({ fontSize: '30px', lineHeight: '36px' }),
      })
      .optional(),
    responsiveRules: z.array(z.string()).default([]),
    usageGuidelines: z.array(z.string()).default([]),
    numericTypography: z
      .object({
        tabularNumbers: z.boolean().default(true),
      })
      .default({}),
  })
  .transform((data) => {
    const extractStack = (val: string | { name: string; stack: string } | undefined, fallback: string) => {
      if (!val) return fallback
      if (typeof val === 'string') return val
      return val.stack || val.name || fallback
    }

    const sansStack = extractStack(
      data.fontFamilies?.sans,
      data.fontFamily?.sans || 'ui-sans-serif, system-ui, sans-serif'
    )
    const headingStack = extractStack(
      data.fontFamilies?.heading,
      data.fontFamily?.heading || sansStack
    )
    const monoStack = extractStack(
      data.fontFamilies?.mono,
      data.fontFamily?.mono || 'ui-monospace, SFMono-Regular, monospace'
    )

    const resolvedFontFamily = {
      sans: sansStack,
      heading: headingStack,
      mono: monoStack,
    }

    const resolvedScale = data.scale || {
      xs: { fontSize: data.styles?.['body-sm']?.fontSize || '12px', lineHeight: data.styles?.['body-sm']?.lineHeight || '16px' },
      sm: { fontSize: data.styles?.['label-sm']?.fontSize || '14px', lineHeight: data.styles?.['label-sm']?.lineHeight || '20px' },
      md: { fontSize: data.styles?.['body-md']?.fontSize || '16px', lineHeight: data.styles?.['body-md']?.lineHeight || '24px' },
      lg: { fontSize: data.styles?.['heading-sm']?.fontSize || '18px', lineHeight: data.styles?.['heading-sm']?.lineHeight || '28px' },
      xl: { fontSize: data.styles?.['heading-md']?.fontSize || '20px', lineHeight: data.styles?.['heading-md']?.lineHeight || '28px' },
      '2xl': { fontSize: data.styles?.['heading-lg']?.fontSize || '24px', lineHeight: data.styles?.['heading-lg']?.lineHeight || '32px' },
      '3xl': { fontSize: data.styles?.['display-xl']?.fontSize || '30px', lineHeight: data.styles?.['display-xl']?.lineHeight || '36px' },
    }

    return {
      ...data,
      fontFamily: resolvedFontFamily,
      fontFamilies: {
        sans: { name: 'Inter, system-ui', stack: sansStack },
        heading: { name: 'Inter, system-ui', stack: headingStack },
        mono: { name: 'JetBrains Mono', stack: monoStack },
      },
      scale: resolvedScale,
      styles: data.styles || {
        'display-xl': { fontFamily: 'heading', fontSize: '30px', fontWeight: 700, lineHeight: '36px', letterSpacing: '-0.02em' },
        'heading-lg': { fontFamily: 'heading', fontSize: '24px', fontWeight: 600, lineHeight: '32px', letterSpacing: '-0.01em' },
        'heading-md': { fontFamily: 'heading', fontSize: '20px', fontWeight: 600, lineHeight: '28px' },
        'body-md': { fontFamily: 'sans', fontSize: '16px', fontWeight: 400, lineHeight: '24px' },
        'body-sm': { fontFamily: 'sans', fontSize: '14px', fontWeight: 400, lineHeight: '20px' },
      },
    }
  })

export type TypographyFoundations = z.infer<typeof TypographyFoundationsSchema>

export function buildTypographyPrompt(intent: Intent, userPromptText?: string) {
  return {
    system: `${GLOBAL_AI_SYSTEM_IDENTITY}

STAGE 5: TYPOGRAPHY SYSTEM (PRD §4.2 & AI Pipeline v2.0)
You are a Principal Typography Designer and Design Systems Specialist.

Generate a proportional, accessible and reusable typography system.
Understand product category (${intent.domain}), brand personality, data density (${intent.dataDensity}), and font mood (${intent.fontMood}).

CRITICAL FONT SELECTION:
If the user specifies preferred font families (e.g. Inter, Geist, Roboto, etc.), you MUST configure them as the primary sans and heading font families.

1. Font Families: Primary sans-serif, Heading font, Monospace font with production fallback stacks.
2. Typography Scale: display-xl, heading-xl, heading-lg, heading-md, heading-sm, body-lg, body-md, body-sm, label-md, label-sm, caption, code.
3. Density Adaptation (${intent.dataDensity}):
   - Compact: efficient line heights, tighter spacing
   - Normal: balanced text sizing, standard readability
   - Spacious: generous hierarchy gaps and line heights
4. Numeric Typography: enable tabular numbers for data density.

${UNIVERSAL_OUTPUT_RULES}

Return EXACTLY this JSON schema:
{
  "fontFamilies": {
    "sans": { "name": "Inter", "stack": "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif" },
    "heading": { "name": "Inter", "stack": "Inter, ui-sans-serif, system-ui, -apple-system, sans-serif" },
    "mono": { "name": "JetBrains Mono", "stack": "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace" }
  },
  "styles": {
    "display-xl": { "fontFamily": "heading", "fontSize": "48px", "fontWeight": 700, "lineHeight": "56px", "letterSpacing": "-0.04em" },
    "heading-xl": { "fontFamily": "heading", "fontSize": "36px", "fontWeight": 600, "lineHeight": "44px", "letterSpacing": "-0.03em" },
    "heading-lg": { "fontFamily": "heading", "fontSize": "24px", "fontWeight": 600, "lineHeight": "32px", "letterSpacing": "-0.02em" },
    "heading-md": { "fontFamily": "heading", "fontSize": "20px", "fontWeight": 600, "lineHeight": "28px" },
    "heading-sm": { "fontFamily": "heading", "fontSize": "18px", "fontWeight": 600, "lineHeight": "28px" },
    "body-lg":    { "fontFamily": "sans", "fontSize": "18px", "fontWeight": 400, "lineHeight": "28px" },
    "body-md":    { "fontFamily": "sans", "fontSize": "16px", "fontWeight": 400, "lineHeight": "24px" },
    "body-sm":    { "fontFamily": "sans", "fontSize": "14px", "fontWeight": 400, "lineHeight": "20px" },
    "label-md":   { "fontFamily": "sans", "fontSize": "14px", "fontWeight": 500, "lineHeight": "20px" },
    "label-sm":   { "fontFamily": "sans", "fontSize": "12px", "fontWeight": 500, "lineHeight": "16px" },
    "caption":    { "fontFamily": "sans", "fontSize": "12px", "fontWeight": 400, "lineHeight": "16px" },
    "code":       { "fontFamily": "mono", "fontSize": "13px", "fontWeight": 400, "lineHeight": "20px" }
  },
  "responsiveRules": [
    "Scale display-xl from 36px on mobile to 48px on desktop",
    "Preserve body-md at 16px minimum across all devices"
  ],
  "usageGuidelines": [
    "Use heading-lg for primary card and section headings",
    "Use tabular numbers fontFeatureSettings for dashboards and data tables"
  ],
  "numericTypography": {
    "tabularNumbers": true
  }
}`,
    user: `Domain: ${intent.domain}
Mood: ${intent.fontMood}
Density: ${intent.dataDensity}
User Prompt / Font Notes: ${userPromptText || 'Contemporary clean typography'}

Reply with ONLY the raw JSON object conforming to the schema above.`,
  }
}
