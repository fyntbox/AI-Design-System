import { z } from 'zod'
import type { Intent } from './intent.prompt'
import { GLOBAL_AI_SYSTEM_IDENTITY, UNIVERSAL_OUTPUT_RULES } from './global-instructions'

/**
 * PART 3 — STAGE 2: BRAND SYSTEMS ARCHITECTURE (v2.0)
 * Translates user intent into concrete brand aesthetic, color harmony, neutral temperature, surface & radius strategies.
 */

export const VisualPrincipleSchema = z.object({
  name: z.string(),
  description: z.string(),
  implementationRule: z.string(),
})

export const BrandDirectionSchema = z
  .object({
    aestheticSummary: z.string().default('Contemporary digital product with balanced contrast and refined hierarchy.'),
    designPhilosophy: z.string().default('Information clarity first with purpose-driven visual hierarchy.'),
    visualPrinciples: z.array(VisualPrincipleSchema).default([
      {
        name: 'Clarity First',
        description: 'Prioritize typography hierarchy and spacing over decorative elements.',
        implementationRule: 'Maintain strict contrast ratios and 4px baseline rhythm.',
      },
    ]),
    neutralTemperature: z
      .string()
      .transform((v) => {
        const lower = v.toLowerCase()
        if (lower.includes('slate')) return 'slate'
        if (lower.includes('stone')) return 'stone'
        if (lower.includes('neutral') || lower.includes('gray') || lower.includes('grey')) return 'neutral'
        if (lower.includes('warm') || lower.includes('amber') || lower.includes('orange')) return 'stone'
        if (lower.includes('cool') || lower.includes('cyan') || lower.includes('blue')) return 'slate'
        return 'zinc'
      })
      .default('zinc'),
    colorStrategy: z
      .object({
        primary: z
          .string()
          .transform((v) => {
            const match = v.match(/#([0-9a-fA-F]{6})\b/)
            if (match?.[1]) return `#${match[1].toLowerCase()}`
            const shortMatch = v.match(/#([0-9a-fA-F]{3})\b/)
            if (shortMatch?.[1]) {
              const s = shortMatch[1]
              const r = s[0] ?? '4', g = s[1] ?? 'f', b = s[2] ?? '4'
              return `#${r}${r}${g}${g}${b}${b}`
            }
            return '#4f46e5'
          })
          .default('#4f46e5'),
        secondary: z
          .string()
          .nullable()
          .optional()
          .transform((v) => {
            if (!v) return null
            const match = v.match(/#([0-9a-fA-F]{6})\b/)
            if (match?.[1]) return `#${match[1].toLowerCase()}`
            const shortMatch = v.match(/#([0-9a-fA-F]{3})\b/)
            if (shortMatch?.[1]) {
              const s = shortMatch[1]
              const r = s[0] ?? '0', g = s[1] ?? '6', b = s[2] ?? 'b'
              return `#${r}${r}${g}${g}${b}${b}`
            }
            return v
          })
          .default(null),
        accent: z.string().nullable().optional().default(null),
        accentVibe: z.string().default('indigo-blue'),
        contrastStrategy: z
          .string()
          .transform((v) => {
            const lower = v.toLowerCase()
            if (lower.includes('high') || lower.includes('aaa') || lower.includes('strong')) return 'high-contrast'
            if (lower.includes('soft') || lower.includes('subtle') || lower.includes('gentle')) return 'soft'
            return 'balanced'
          })
          .default('high-contrast'),
      })
      .default({}),
    surfaceStrategy: z
      .object({
        surfaceStyle: z.string().default('flat'),
        borderStrategy: z.string().default('subtle'),
        elevationStrategy: z.string().default('minimal'),
        depthStrategy: z.string().default('Tonal layering with border separation in dark mode.'),
      })
      .default({}),
    shapeStrategy: z
      .object({
        radiusBaseline: z
          .string()
          .transform((v) => {
            const lower = v.toLowerCase()
            if (lower.includes('sharp') || lower.includes('0px') || lower.includes('none')) return 'sharp'
            if (lower.includes('pill') || lower.includes('999') || lower.includes('full')) return 'pill'
            if (lower.includes('round') || lower.includes('12px') || lower.includes('16px')) return 'rounded'
            return 'subtle'
          })
          .default('subtle'),
        componentShape: z.string().default('consistent'),
      })
      .default({}),
    typographyStrategy: z
      .object({
        fontMood: z.string().default('clean-sans'),
        hierarchy: z.string().default('clear'),
        density: z.string().default('normal'),
      })
      .default({}),
    motionStrategy: z
      .object({
        personality: z.string().default('subtle'),
        intensity: z.string().default('low'),
        preferredBehavior: z.array(z.string()).default(['micro-interactions', 'reduced-motion-fallback']),
      })
      .default({}),
    designConstraints: z.array(z.string()).default([]),
    designRationale: z.array(z.string()).default([]),
    // Backward-compatibility alias
    accentHarmonies: z
      .object({
        primary: z.string().optional(),
        secondary: z.string().optional(),
        accentVibe: z.string().optional(),
      })
      .optional(),
  })
  .transform((data) => {
    const primary = data.accentHarmonies?.primary || data.colorStrategy.primary
    const secondary = data.accentHarmonies?.secondary || data.colorStrategy.secondary || undefined
    const accentVibe = data.accentHarmonies?.accentVibe || data.colorStrategy.accentVibe

    return {
      ...data,
      contrastStrategy: data.colorStrategy.contrastStrategy,
      radiusBaseline: data.shapeStrategy.radiusBaseline,
      accentHarmonies: {
        primary,
        secondary,
        accentVibe,
      },
    }
  })

export type BrandDirection = z.infer<typeof BrandDirectionSchema>

export function buildBrandPrompt(intent: Intent, projectName: string, userPromptText?: string) {
  return {
    system: `${GLOBAL_AI_SYSTEM_IDENTITY}

STAGE 2: BRAND SYSTEMS ARCHITECTURE (PRD §3.1 & AI Pipeline v2.0)
You are a Principal Brand Systems Architect and Visual Design Director.

Using the complete design intent, establish the brand's visual language.
You must create a visual direction that is:
- Appropriate for the product category.
- Relevant to the target audience.
- Consistent with the brand personality.
- Technically implementable.
- Scalable across multiple screens.
- Appropriate for both themes when requested.

CRITICAL USER COLOR & AESTHETIC DIRECTIVES:
If the user specifies explicit colors, hex codes, or color names (such as Electric Indigo #635BFF, Vibrant Cyan #06B6D4), you MUST respect them exactly in colorStrategy.primary and colorStrategy.secondary. Do NOT replace them with generic defaults.

Do not generate generic visual descriptions like "modern and clean" without concrete UI meanings.
Translate brand personality into concrete design decisions across:
1. Visual Direction (personality, surface treatment, border strategy, radius strategy).
2. Color Strategy (primary color hex anchored around user intent, secondary, neutral temperature [slate, zinc, neutral, stone, cool]).
3. Surface Strategy (hierarchy, elevation, dark mode depth).
4. Radius Strategy (sharp [0px], subtle [4-6px], rounded [8-12px], pill [9999px]).
5. Visual Principles (5-8 actionable principles with concrete implementation rules).

${UNIVERSAL_OUTPUT_RULES}

Return EXACTLY this JSON schema:
{
  "aestheticSummary": "Comprehensive description of visual direction",
  "designPhilosophy": "Overarching design philosophy",
  "visualPrinciples": [
    {
      "name": "Clarity First",
      "description": "Information clarity through typographic contrast",
      "implementationRule": "Maintain WCAG AA compliance and strict 4px grid rhythm"
    }
  ],
  "neutralTemperature": "slate",
  "colorStrategy": {
    "primary": "${intent.primaryColorHint || '#4f46e5'}",
    "secondary": ${intent.secondaryColorHint ? `"${intent.secondaryColorHint}"` : '"#06b6d4"'},
    "accent": "#f59e0b",
    "accentVibe": "indigo-cyan",
    "contrastStrategy": "high-contrast"
  },
  "surfaceStrategy": {
    "surfaceStyle": "flat",
    "borderStrategy": "subtle",
    "elevationStrategy": "minimal",
    "depthStrategy": "Subtle border distinction and surface tinting in dark mode"
  },
  "shapeStrategy": {
    "radiusBaseline": "subtle",
    "componentShape": "consistent"
  },
  "typographyStrategy": {
    "fontMood": "clean-sans",
    "hierarchy": "clear",
    "density": "normal"
  },
  "motionStrategy": {
    "personality": "subtle",
    "intensity": "low",
    "preferredBehavior": ["responsive micro-interactions", "mandatory reduced motion fallback"]
  },
  "designConstraints": [],
  "designRationale": []
}`,
    user: `Project: ${projectName}
Domain: ${intent.domain}
User Prompt: ${userPromptText || intent.project.productDescription || 'Enterprise design system'}
Personality: ${Array.isArray(intent.brandPersonality) ? intent.brandPersonality.join(', ') : 'minimal, technical'}
Density: ${intent.dataDensity}
Primary Hue Hint: ${intent.primaryColorHint || 'Neutral slate/blue'}
Secondary Hue Hint: ${intent.secondaryColorHint || 'None'}
Font Mood: ${intent.fontMood}

CRITICAL: If Primary Hue Hint (${intent.primaryColorHint || 'none'}) or Secondary Hue Hint (${intent.secondaryColorHint || 'none'}) specify hex colors, you MUST set "primary" and "secondary" to those exact values in colorStrategy.

Reply with ONLY the raw JSON object conforming to the schema above.`,
  }
}
