import { z } from 'zod'
import type { Intent } from './intent.prompt'
import type { BrandDirection } from './brand.prompt'
import { GLOBAL_AI_SYSTEM_IDENTITY, UNIVERSAL_OUTPUT_RULES } from './global-instructions'

/**
 * PART 4 — STAGE 3: DESIGN TOKEN ARCHITECTURE (v2.0)
 * Establishes canonical W3C DTCG-compliant token naming taxonomy before values are synthesized.
 */

export const TokenCategorySchema = z.object({
  name: z.string(),
  description: z.string(),
  supportedTypes: z.array(z.string()),
})

export const TokenArchitectureSchema = z.object({
  namingConvention: z.object({
    separator: z.string().default('/'),
    case: z.string().default('lowercase-kebab-case'),
    levels: z.array(z.string()).default(['primitive', 'semantic', 'component']),
  }),
  categories: z.array(TokenCategorySchema).default([
    { name: 'color', description: 'Color primitives, semantic roles, and component tints', supportedTypes: ['color'] },
    { name: 'spacing', description: 'Spatial layout and component dimension offsets', supportedTypes: ['dimension'] },
    { name: 'radius', description: 'Border curve radiuses for surfaces and controls', supportedTypes: ['dimension'] },
    { name: 'typography', description: 'Font families, weights, sizes, and line heights', supportedTypes: ['fontFamily', 'fontWeight', 'dimension'] },
    { name: 'motion', description: 'Duration, easing curves, and spring parameters', supportedTypes: ['duration', 'cubicBezier'] },
  ]),
  tokenGroups: z.array(z.string()).default([]),
  referenceRules: z.array(z.string()).default([
    'Semantic tokens must alias primitive tokens.',
    'Component tokens must reference semantic tokens where available.',
    'No circular aliases or unresolved reference paths.',
  ]),
  namingRules: z.array(z.string()).default([
    'Use slash separated kebab-case segments: category/item/variant/state',
    'Never embed raw hex values inside semantic token names',
  ]),
  reservedNamespaces: z.array(z.string()).default(['primitive', 'semantic', 'component']),
  platformMappings: z.object({
    figma: z.string().default('Modes mapping to variable collections with slash hierarchy'),
    css: z.string().default('--ds-{category}-{name} custom property declarations'),
    tailwind: z.string().default('@theme inline utility variable bindings in CSS v4'),
    json: z.string().default('W3C DTCG format with $type and $value keys'),
  }),
})

export type TokenArchitecture = z.infer<typeof TokenArchitectureSchema>

export function buildTokenArchitecturePrompt(intent: Intent, brand: BrandDirection) {
  return {
    system: `${GLOBAL_AI_SYSTEM_IDENTITY}

STAGE 3: DESIGN TOKEN ARCHITECTURE (PRD §4 & AI Pipeline v2.0)
You are a Design Token Architect specializing in enterprise-scale design systems and W3C Design Tokens Community Group standards.

Your task is to create the canonical token taxonomy.
Do not generate actual color values or component implementations at this stage.
Define how every design decision will be represented.

Token Levels:
Level 1: Primitive Tokens (color/blue/500, color/neutral/950, spacing/4, radius/8, font-size/16)
Level 2: Semantic Tokens (color/text/primary, color/surface/default, color/border/default, color/action/primary)
Level 3: Component Tokens (button/primary/background, button/primary/foreground, input/default/border, card/default/padding)

Naming Requirements:
- Use lowercase semantic names with '/' separator.
- Use consistent hierarchical paths.
- Component tokens must reference semantic tokens wherever possible.
- Avoid duplicate definitions and random naming.
- Ensure cross-platform compatibility across Figma variables, CSS variables, and Tailwind CSS v4.

${UNIVERSAL_OUTPUT_RULES}

Return EXACTLY this JSON schema:
{
  "namingConvention": {
    "separator": "/",
    "case": "lowercase-kebab-case",
    "levels": ["primitive", "semantic", "component"]
  },
  "categories": [
    {
      "name": "color",
      "description": "Primitives, semantic surfaces/text/actions, and component bindings",
      "supportedTypes": ["color"]
    }
  ],
  "tokenGroups": ["color/neutral", "color/primary", "color/action", "spacing", "radius", "typography", "elevation"],
  "referenceRules": [
    "Semantic tokens reference primitives exclusively",
    "Component tokens reference semantic tokens"
  ],
  "namingRules": [
    "Lowercase kebab-case segments",
    "Hierarchy: {category}/{subcategory}/{variant}/{state}"
  ],
  "reservedNamespaces": ["primitive", "semantic", "component"],
  "platformMappings": {
    "figma": "Figma Variables collections with Slash hierarchies",
    "css": "CSS custom properties: --ds-{category}-{path}",
    "tailwind": "Tailwind CSS v4 theme inline definitions",
    "json": "W3C DTCG $value and $type format"
  }
}`,
    user: `Domain: ${intent.domain}
Visual Direction: ${brand.aestheticSummary}
Density: ${intent.dataDensity}
Primary Accent Anchor: ${brand.accentHarmonies.primary}

Reply with ONLY the raw JSON object conforming to the schema above.`,
  }
}

