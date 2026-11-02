import { z } from 'zod'

export const IntentSchema = z.object({
  domain: z.string().describe('Product domain or industry (e.g. SaaS, Fintech, DevTools, E-commerce)'),
  brandPersonality: z.array(z.string()).describe('Core brand adjectives (e.g. minimal, technical, trustworthy, friendly)'),
  primaryColorHint: z.string().optional().describe('Inferred or stated primary accent hue (e.g. deep indigo, neutral emerald, crisp cyan)'),
  dataDensity: z.enum(['compact', 'normal', 'spacious']).default('normal'),
  themePreference: z.enum(['dual', 'light', 'dark']).default('dual'),
  fontMood: z.enum(['clean-sans', 'geometric', 'neo-grotesque', 'editorial-serif']).default('clean-sans'),
  keyComponentsNeeded: z.array(z.string()).default(['Button', 'Input', 'Card', 'Badge']),
})

export type Intent = z.infer<typeof IntentSchema>

export function buildIntentPrompt(userInput: { projectName: string; description: string; framework?: string }) {
  return {
    system: `You are a rapid design intent analyzer.
Extract the structured design parameters, brand mood, and UI requirements from the user's project name and prompt.
Return pure valid JSON matching the IntentSchema. No markdown fences, no explanatory text.`,
    user: `Analyze this design system request:
Project Name: ${userInput.projectName}
User Prompt: ${userInput.description}
Framework: ${userInput.framework || 'react'}`,
  }
}

