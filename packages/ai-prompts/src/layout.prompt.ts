import { z } from 'zod'
import type { Intent } from './intent.prompt'
import type { BrandDirection } from './brand.prompt'
import { GLOBAL_AI_SYSTEM_IDENTITY, UNIVERSAL_OUTPUT_RULES } from './global-instructions'

/**
 * PART 7 — STAGE 6: SPACING, GRID & LAYOUT ARCHITECTURE (v2.0)
 * Generates 4px baseline spatial rhythm, layout tokens, responsive grids, breakpoints, and elevation.
 */

export const ResponsiveGridSchema = z.object({
  columns: z.number(),
  gutter: z.string(),
  margin: z.string(),
  maxWidth: z.string().optional(),
})

export const LayoutFoundationsSchema = z.object({
  spacing: z.object({
    baseUnit: z.number().default(4),
    scale: z.record(z.string()).default({
      '0': '0px',
      '1': '4px',
      '2': '8px',
      '3': '12px',
      '4': '16px',
      '5': '20px',
      '6': '24px',
      '8': '32px',
      '10': '40px',
      '12': '48px',
      '16': '64px',
      '20': '80px',
      '24': '96px',
    }),
  }),
  componentSpacing: z.record(z.record(z.string())).default({
    button: { sm: '8px 12px', md: '10px 16px', lg: '12px 20px' },
    card: { sm: '16px', md: '24px', lg: '32px' },
    input: { paddingX: '12px', paddingY: '10px', gap: '8px' },
  }),
  grid: z.object({
    desktop: ResponsiveGridSchema.default({ columns: 12, gutter: '24px', margin: '80px', maxWidth: '1440px' }),
    tablet: ResponsiveGridSchema.default({ columns: 8, gutter: '16px', margin: '32px', maxWidth: '1024px' }),
    mobile: ResponsiveGridSchema.default({ columns: 4, gutter: '12px', margin: '16px', maxWidth: '100%' }),
  }),
  breakpoints: z.record(z.string()).default({
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  }),
  containers: z.record(z.string()).default({
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1440px',
  }),
  radius: z.record(z.string()).default({
    none: '0px',
    xs: '2px',
    sm: '4px',
    md: '6px',
    lg: '8px',
    xl: '12px',
    '2xl': '16px',
    full: '9999px',
  }),
  border: z.record(z.string()).default({
    width: '1px',
    focusRingWidth: '2px',
  }),
  elevation: z.record(z.string()).default({
    none: 'none',
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  }),
  responsiveRules: z.array(z.string()).default([]),
  layoutGuidelines: z.array(z.string()).default([]),
})

export type LayoutFoundations = z.infer<typeof LayoutFoundationsSchema>

export function buildLayoutPrompt(intent: Intent, brand: BrandDirection) {
  return {
    system: `${GLOBAL_AI_SYSTEM_IDENTITY}

STAGE 6: SPACING, GRID & LAYOUT ARCHITECTURE (PRD §4.3 & AI Pipeline v2.0)
You are a Senior Layout Systems Architect specializing in responsive product interfaces and scalable design systems.

Generate a complete spacing and layout system based on the product's information density (${intent.dataDensity}) and visual direction.
1. Spacing Foundation: 4px baseline unit with configurable scale.
2. Layout & Component Tokens: button padding, card padding, form gaps.
3. Responsive Grid: Desktop (12 cols), Tablet (8 cols), Mobile (4 cols).
4. Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px), 2xl (1536px).
5. Border Radius: none, xs, sm, md, lg, xl, 2xl, full (respecting baseline: ${brand.shapeStrategy.radiusBaseline}).
6. Borders & Elevation: respect ${brand.surfaceStrategy.elevationStrategy} elevation and flat/subtle preferences.

${UNIVERSAL_OUTPUT_RULES}

Return EXACTLY this JSON schema:
{
  "spacing": {
    "baseUnit": 4,
    "scale": {
      "0": "0px",
      "1": "4px",
      "2": "8px",
      "3": "12px",
      "4": "16px",
      "5": "20px",
      "6": "24px",
      "8": "32px",
      "10": "40px",
      "12": "48px",
      "16": "64px",
      "20": "80px",
      "24": "96px"
    }
  },
  "componentSpacing": {
    "button": { "sm": "8px 12px", "md": "10px 16px", "lg": "12px 20px" },
    "input": { "paddingX": "12px", "paddingY": "10px", "gap": "8px" },
    "card": { "sm": "16px", "md": "24px", "lg": "32px" },
    "form": { "rowGap": "16px", "columnGap": "16px" }
  },
  "grid": {
    "desktop": { "columns": 12, "gutter": "24px", "margin": "80px", "maxWidth": "1440px" },
    "tablet": { "columns": 8, "gutter": "16px", "margin": "32px", "maxWidth": "1024px" },
    "mobile": { "columns": 4, "gutter": "12px", "margin": "16px", "maxWidth": "100%" }
  },
  "breakpoints": {
    "sm": "640px",
    "md": "768px",
    "lg": "1024px",
    "xl": "1280px",
    "2xl": "1536px"
  },
  "containers": {
    "sm": "640px",
    "md": "768px",
    "lg": "1024px",
    "xl": "1280px",
    "2xl": "1440px"
  },
  "radius": {
    "none": "0px",
    "xs": "2px",
    "sm": "4px",
    "md": "6px",
    "lg": "8px",
    "xl": "12px",
    "2xl": "16px",
    "full": "9999px"
  },
  "border": {
    "width": "1px",
    "focusRingWidth": "2px"
  },
  "elevation": {
    "none": "none",
    "sm": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
    "md": "0 4px 6px -1px rgb(0 0 0 / 0.1)",
    "lg": "0 10px 15px -3px rgb(0 0 0 / 0.1)"
  },
  "responsiveRules": [
    "Switch 12-col desktop grid to 4-col layout below 768px",
    "Collapse sidebar navigation to mobile drawer under md breakpoint"
  ],
  "layoutGuidelines": [
    "Always use multi-factor spacing (e.g. space/4 = 16px) for layout margins and gaps"
  ]
}`,
    user: `Domain: ${intent.domain}
Density: ${intent.dataDensity}
Radius Baseline: ${brand.shapeStrategy.radiusBaseline}
Surface Style: ${brand.surfaceStrategy.surfaceStyle}

Reply with ONLY the raw JSON object conforming to the schema above.`,
  }
}

