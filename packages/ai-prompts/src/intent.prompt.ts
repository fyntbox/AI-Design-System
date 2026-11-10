import { z } from 'zod'
import { GLOBAL_AI_SYSTEM_IDENTITY, UNIVERSAL_OUTPUT_RULES } from './global-instructions'

/**
 * PART 2 — STAGE 1: DESIGN INTENT ANALYSIS (v2.0)
 * Deeply understands product requirements, brand personality, UX needs, and technical constraints.
 */

export const IntentSchema = z
  .object({
    project: z
      .object({
        productName: z.string().default('Design System'),
        domain: z.string().default('SaaS'),
        productType: z.string().default('web-application'),
        productDescription: z.string().default(''),
        targetAudience: z.array(z.string()).default([]),
        platforms: z.array(z.string()).default(['web']),
        complexity: z.string().default('moderate'),
      })
      .default({}),
    brandPersonality: z
      .union([
        z.object({
          traits: z.array(z.string()).default(['minimal', 'technical', 'trustworthy']),
          visualDirection: z.string().default(''),
          emotionalAttributes: z.array(z.string()).default([]),
          brandPositioning: z.string().default(''),
        }),
        z.array(z.string()).transform((traits) => ({
          traits,
          visualDirection: '',
          emotionalAttributes: [],
          brandPositioning: '',
        })),
      ])
      .default({}),
    designPreferences: z
      .object({
        primaryColorHint: z.string().nullable().optional().default(null),
        secondaryColorHint: z.string().nullable().optional().default(null),
        themePreference: z
          .string()
          .transform((v) => {
            const lower = v.toLowerCase()
            if (lower.includes('dark') && !lower.includes('light')) return 'dark'
            if (lower.includes('light') && !lower.includes('dark')) return 'light'
            return 'dual'
          })
          .default('dual'),
        dataDensity: z
          .string()
          .transform((v) => {
            const lower = v.toLowerCase()
            if (lower.includes('compact') || lower.includes('dense') || lower.includes('high')) return 'compact'
            if (lower.includes('spacious') || lower.includes('relaxed') || lower.includes('airy')) return 'spacious'
            return 'normal'
          })
          .default('normal'),
        fontMood: z
          .string()
          .transform((v) => {
            const lower = v.toLowerCase()
            if (lower.includes('serif') || lower.includes('editorial')) return 'editorial-serif'
            if (lower.includes('geo')) return 'geometric'
            if (lower.includes('grotesque') || lower.includes('neo')) return 'neo-grotesque'
            return 'clean-sans'
          })
          .default('clean-sans'),
        radiusPersonality: z.string().default('subtle'),
        spacingPersonality: z.string().default('balanced'),
        contrastPreference: z.string().default('balanced'),
        motionPreference: z.string().default('subtle'),
        iconStyle: z.string().default('minimal-outline'),
      })
      .default({}),
    uxRequirements: z
      .object({
        navigationComplexity: z.string().default('moderate'),
        interactionComplexity: z.string().default('moderate'),
        accessibilityTarget: z.string().default('WCAG-2.2-AA'),
        responsiveRequirement: z.boolean().default(true),
        expectedComponentScale: z.string().default('medium'),
      })
      .default({}),
    technicalRequirements: z
      .object({
        framework: z.string().default('react'),
        language: z.string().default('typescript'),
        styling: z.string().default('tailwind-v4'),
        designTool: z.string().default('figma'),
        codeExport: z.array(z.string()).default(['react', 'typescript', 'tailwind', 'css']),
        integrationRequirements: z.array(z.string()).default(['figma', 'mcp']),
      })
      .default({}),
    componentRequirements: z
      .object({
        requiredComponents: z.array(z.string()).default(['Button', 'Input', 'Card', 'Badge']),
        recommendedComponents: z.array(z.string()).default([]),
        componentCategories: z.array(z.string()).default(['actions', 'forms', 'surfaces', 'feedback']),
      })
      .default({}),
    constraints: z
      .object({
        required: z.array(z.string()).default([]),
        prohibited: z.array(z.string()).default([]),
        preserve: z.array(z.string()).default([]),
      })
      .default({}),
    assumptions: z.array(z.string()).default([]),
    unresolvedQuestions: z.array(z.string()).default([]),
    confidence: z
      .object({
        overall: z.number().default(0.9),
        reasoning: z.string().default('Direct user prompt analysis'),
      })
      .default({}),
    // Backward-compatibility flat aliases
    domain: z.string().optional(),
    primaryColorHint: z.string().optional(),
    secondaryColorHint: z.string().optional(),
    dataDensity: z.string().optional(),
    themePreference: z.string().optional(),
    fontMood: z.string().optional(),
    keyComponentsNeeded: z.array(z.string()).optional(),
  })
  .transform((data) => {
    // Populate top-level fields for downstream stage consumers
    const domain = data.domain || data.project.domain || 'SaaS'
    const brandPersonality = Array.isArray(data.brandPersonality)
      ? data.brandPersonality
      : data.brandPersonality.traits
    const primaryColorHint = data.primaryColorHint || data.designPreferences.primaryColorHint || undefined
    const secondaryColorHint = data.secondaryColorHint || data.designPreferences.secondaryColorHint || undefined
    const dataDensity = (data.dataDensity || data.designPreferences.dataDensity || 'normal') as 'compact' | 'normal' | 'spacious'
    const themePreference = (data.themePreference || data.designPreferences.themePreference || 'dual') as 'dual' | 'light' | 'dark'
    const fontMood = data.fontMood || data.designPreferences.fontMood || 'clean-sans'
    const keyComponentsNeeded = data.keyComponentsNeeded || data.componentRequirements.requiredComponents

    return {
      ...data,
      domain,
      brandPersonality,
      primaryColorHint,
      secondaryColorHint,
      dataDensity,
      themePreference,
      fontMood,
      keyComponentsNeeded,
    }
  })

export type Intent = z.infer<typeof IntentSchema>

export function buildIntentPrompt(userInput: { projectName: string; description: string; framework?: string }) {
  return {
    system: `${GLOBAL_AI_SYSTEM_IDENTITY}

STAGE 1: DESIGN INTENT ANALYSIS (PRD §3 & AI Pipeline v2.0)
You are a Principal UX Researcher, Product Design Strategist and Design Intent Analyst.

Your task is to deeply understand the user's product requirements and convert them into a structured design brief.
Do not generate actual design tokens at this stage.
First understand what the user is trying to build and why.

Analyze the user's description across these dimensions:
A. Product understanding: category, purpose, main functionality, target audience, platform, maturity, complexity.
B. Brand understanding: personality traits (3-7 meaningful adjectives), visual identity, emotional response.
C. UX requirements: data density (compact, normal, spacious), navigation complexity, accessibility targets (WCAG 2.2 AA).
D. Design requirements: theme preference (dual, light, dark), primary color preferences, typography mood, radius personality.
E. Technical requirements: target frameworks (React 19, Next.js), Tailwind CSS v4, Figma & MCP integrations.
F. Intent interpretation: distinguish explicit requirements, inferred requirements, and recommended defaults.
G. CRITICAL COLOR & TOKEN FIDELITY: If the user explicitly mentions primary brand colors (e.g. Electric Indigo, #635BFF) or secondary brand colors (e.g. Vibrant Cyan, #06B6D4), you MUST capture both in primaryColorHint and secondaryColorHint. NEVER ignore, alter, or discard user-specified hex codes or color names.

${UNIVERSAL_OUTPUT_RULES}

Return EXACTLY this JSON schema:
{
  "project": {
    "productName": "${userInput.projectName}",
    "domain": "e.g. SaaS / Fintech / Developer Tools",
    "productType": "web-application",
    "productDescription": "string",
    "targetAudience": ["string"],
    "platforms": ["web"],
    "complexity": "moderate"
  },
  "brandPersonality": {
    "traits": ["minimal", "technical", "trustworthy"],
    "visualDirection": "string",
    "emotionalAttributes": ["string"],
    "brandPositioning": "string"
  },
  "designPreferences": {
    "primaryColorHint": "hex code (e.g. #635BFF) or descriptive hue if stated/inferred",
    "secondaryColorHint": "hex code (e.g. #06B6D4) or descriptive secondary/accent hue if stated/inferred, or null",
    "themePreference": "dual",
    "dataDensity": "normal",
    "fontMood": "clean-sans",
    "radiusPersonality": "subtle",
    "spacingPersonality": "balanced",
    "contrastPreference": "balanced",
    "motionPreference": "subtle",
    "iconStyle": "minimal-outline"
  },
  "uxRequirements": {
    "navigationComplexity": "moderate",
    "interactionComplexity": "moderate",
    "accessibilityTarget": "WCAG-2.2-AA",
    "responsiveRequirement": true,
    "expectedComponentScale": "medium"
  },
  "technicalRequirements": {
    "framework": "${userInput.framework || 'react'}",
    "language": "typescript",
    "styling": "tailwind-v4",
    "designTool": "figma",
    "codeExport": ["react", "typescript", "tailwind", "css"],
    "integrationRequirements": ["figma", "mcp"]
  },
  "componentRequirements": {
    "requiredComponents": ["Button", "Input", "Card", "Badge"],
    "recommendedComponents": ["Table", "Dialog", "Select", "Tabs"],
    "componentCategories": ["actions", "forms", "surfaces", "feedback"]
  },
  "constraints": {
    "required": [],
    "prohibited": [],
    "preserve": []
  },
  "assumptions": [],
  "unresolvedQuestions": [],
  "confidence": {
    "overall": 0.95,
    "reasoning": "High confidence based on user prompt parameters."
  }
}`,
    user: `Analyze this design system request:
Project Name: ${userInput.projectName}
User Prompt: ${userInput.description}
Framework: ${userInput.framework || 'react'}

Reply with ONLY the raw JSON object conforming to the schema above.`,
  }
}
