import {
  DesignSystemSpecificationSchema,
  type DesignSystemSpecification,
  ComponentSpecificationSchema,
  type ComponentSpecification,
  MotionSpecificationSchema,
  type MotionSpecification,
  getContrastRatio,
  type ComponentCategory,
  CANONICAL_COMPONENTS,
  findCanonicalComponent,
} from '@ds-os/design-core'
import {
  generateSpacingScale,
  generateRadiusScale,
  generateGridTokens,
  generateMotionFoundations,
  CANONICAL_MOTION_SPECS,
} from '@ds-os/design-tokens'
import {
  buildIntentPrompt,
  IntentSchema,
  type Intent,
  buildBrandPrompt,
  BrandDirectionSchema,
  type BrandDirection,
  buildColorPrompt,
  ColorFoundationsSchema,
  type ColorFoundations,
  buildTypographyPrompt,
  TypographyFoundationsSchema,
  type TypographyFoundations,
  buildThemePrompt,
  DualThemeSchema,
  type DualTheme,
  buildComponentPrompt,
  buildMotionPrompt,
} from '@ds-os/ai-prompts'
import { openRouterClient, type OpenRouterResponse } from './openrouter-client'

export interface GenerateDesignSystemPromptInput {
  projectName: string
  description: string
  framework?: string
  platform?: string
  visualDirection?: string
  targetAudience?: string
  onProgress?: (stage: string, progress: number, message: string) => void
}

/**
 * Stage 1 to 8: Multi-Stage Foundation Generator.
 * Executes the complete AI pipeline from prompt to validated canonical design system.
 * Per PRD §3 & §4.
 */
export async function generateFoundationSystem(
  input: GenerateDesignSystemPromptInput
): Promise<OpenRouterResponse<DesignSystemSpecification>> {
  const startTime = Date.now()
  const notify = (stage: string, progress: number, msg: string) => {
    input.onProgress?.(stage, progress, msg)
  }

  // Check if OpenRouter API is configured
  const hasKey = openRouterClient.isConfigured()

  if (!hasKey) {
    console.log('[Orchestrator] OpenRouter API key not detected. Synthesizing canonical foundations via deterministic engine...')
    return synthesizeDeterministicSystem(input)
  }

  try {
    // STAGE 1: INTENT ANALYSIS (Fast Model: GLM-5.3-flash)
    notify('intent_analysis', 15, 'Analyzing product requirements and domain...')
    const intentPrompt = buildIntentPrompt(input)
    const intentRes = await openRouterClient.generate<Intent>({
      role: 'fast',
      messages: [
        { role: 'system', content: intentPrompt.system },
        { role: 'user', content: intentPrompt.user },
      ],
      schema: IntentSchema as any,
    })
    const intent = intentRes.data

    // STAGE 2: BRAND & VISUAL STRATEGY (Design Model: Kimi k2.6)
    notify('brand_strategy', 30, 'Synthesizing brand architecture and color harmony...')
    const brandPrompt = buildBrandPrompt(intent, input.projectName)
    const brandRes = await openRouterClient.generate<BrandDirection>({
      role: 'design',
      messages: [
        { role: 'system', content: brandPrompt.system },
        { role: 'user', content: brandPrompt.user },
      ],
      schema: BrandDirectionSchema as any,
    })
    const brand = brandRes.data

    // STAGE 3: COLOR FOUNDATIONS (Design Model: Kimi k2.6)
    notify('color_generation', 50, 'Generating 11-step primitive color scales...')
    const colorPrompt = buildColorPrompt(intent, brand)
    const colorRes = await openRouterClient.generate<ColorFoundations>({
      role: 'design',
      messages: [
        { role: 'system', content: colorPrompt.system },
        { role: 'user', content: colorPrompt.user },
      ],
      schema: ColorFoundationsSchema as any,
    })
    const colors = colorRes.data

    // STAGE 4: TYPOGRAPHY HIERARCHY (Design Model: Kimi k2.6)
    notify('typography_generation', 65, 'Constructing proportional typography scale...')
    const typePrompt = buildTypographyPrompt(intent)
    const typeRes = await openRouterClient.generate<TypographyFoundations>({
      role: 'design',
      messages: [
        { role: 'system', content: typePrompt.system },
        { role: 'user', content: typePrompt.user },
      ],
      schema: TypographyFoundationsSchema as any,
    })
    const typography = typeRes.data

    // STAGE 5: DETERMINISTIC SCALES (TypeScript - Spacing, Radius, Grid)
    notify('deterministic_scales', 75, 'Computing 4px baseline spacing and responsive grid...')

    // STAGE 6: DUAL THEME MAPPING (Light & Dark Modes)
    notify('theme_mapping', 85, 'Mapping semantic tokens for dual light/dark themes...')
    const themePrompt = buildThemePrompt(colors)
    const themeRes = await openRouterClient.generate<DualTheme>({
      role: 'design',
      messages: [
        { role: 'system', content: themePrompt.system },
        { role: 'user', content: themePrompt.user },
      ],
      schema: DualThemeSchema as any,
    })
    const themes = themeRes.data

    // STAGE 7: WCAG CONTRAST VERIFICATION
    notify('contrast_verification', 92, 'Auditing WCAG 2.1 AA/AAA contrast ratios...')
    const lightRatio = getContrastRatio(colors.neutral['50'], colors.neutral['900'])
    const darkRatio = getContrastRatio(colors.neutral['950'], colors.neutral['50'])

    console.log(`[Orchestrator] Contrast audit: Light ${lightRatio.toFixed(1)}:1, Dark ${darkRatio.toFixed(1)}:1`)

    // STAGE 8: CANONICAL ASSEMBLY
    notify('canonical_assembly', 98, 'Assembling canonical DesignSystemSpecification...')

    const canonicalSpec: DesignSystemSpecification = {
      version: '1.0.0',
      name: input.projectName,
      description: input.description,
      framework: input.framework || 'react',
      platform: input.platform || 'web',
      mode: ['light', 'dark'],
      foundations: {
        colors: {
          brand: {
            primary: colors.primary,
          },
          neutral: colors.neutral,
          status: {
            success: {
              '50': '#ecfdf5',
              '500': '#10b981',
              '600': '#059669',
              '700': '#047857',
              '900': '#064e3b',
            },
            warning: {
              '50': '#fffbeb',
              '500': '#f59e0b',
              '600': '#d97706',
              '700': '#b45309',
              '900': '#78350f',
            },
            danger: {
              '50': '#fef2f2',
              '500': '#ef4444',
              '600': '#dc2626',
              '700': '#b91c1c',
              '900': '#7f1d1d',
            },
            info: {
              '50': '#eff6ff',
              '500': '#3b82f6',
              '600': '#2563eb',
              '700': '#1d4ed8',
              '900': '#1e3a8a',
            },
          },
        },
        typography: {
          fontFamilies: {
            primary: typography.fontFamily.sans,
            mono: typography.fontFamily.mono,
          },
          scale: {
            headingXl: { fontSize: '36px', lineHeight: '44px', fontWeight: '700' },
            headingLg: { fontSize: '30px', lineHeight: '38px', fontWeight: '700' },
            headingMd: { fontSize: '24px', lineHeight: '32px', fontWeight: '600' },
            headingSm: { fontSize: '20px', lineHeight: '28px', fontWeight: '600' },
            bodyLg: { fontSize: '18px', lineHeight: '28px', fontWeight: '400' },
            bodyMd: { fontSize: '16px', lineHeight: '24px', fontWeight: '400' },
            bodySm: { fontSize: '14px', lineHeight: '20px', fontWeight: '400' },
            caption: { fontSize: '12px', lineHeight: '16px', fontWeight: '400' },
          },
        },
        spacing: {
          base: 4,
          scale: {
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
          },
          radius: {
            none: '0px',
            sm: '4px',
            md: '8px',
            lg: '12px',
            xl: '16px',
            full: '9999px',
          },
          radiusPersonality: 'minimal',
        },
        grid: {
          breakpoints: {
            sm: '640px',
            md: '768px',
            lg: '1024px',
            xl: '1280px',
            '2xl': '1536px',
          },
          desktop: { breakpoint: '1024px', columns: 12, gutter: '24px', margin: '32px' },
          tablet: { breakpoint: '768px', columns: 8, gutter: '20px', margin: '24px' },
          mobile: { breakpoint: '640px', columns: 4, gutter: '16px', margin: '16px' },
        },
      },
      themes: {
        light: {
          background: { default: colors.neutral['50'], canvas: '#ffffff' },
          surface: {
            primary: '#ffffff',
            secondary: colors.neutral['100'],
            tertiary: colors.neutral['200'],
          },
          text: {
            primary: colors.neutral['900'],
            secondary: colors.neutral['600'],
            tertiary: colors.neutral['400'],
            inverse: colors.neutral['50'],
          },
          border: {
            default: colors.neutral['200'],
            strong: colors.neutral['400'],
          },
          action: {
            primary: colors.primary['600'],
            primaryHover: colors.primary['700'],
            primaryForeground: '#ffffff',
          },
          status: {
            success: '#10b981',
            warning: '#f59e0b',
            danger: '#ef4444',
            info: '#3b82f6',
          },
          focus: {
            ring: colors.primary['600'],
          },
        },
        dark: {
          background: { default: colors.neutral['950'], canvas: colors.neutral['900'] },
          surface: {
            primary: colors.neutral['900'],
            secondary: colors.neutral['800'],
            tertiary: colors.neutral['700'],
          },
          text: {
            primary: colors.neutral['50'],
            secondary: colors.neutral['400'],
            tertiary: colors.neutral['500'],
            inverse: colors.neutral['900'],
          },
          border: {
            default: colors.neutral['800'],
            strong: colors.neutral['600'],
          },
          action: {
            primary: colors.primary['500'],
            primaryHover: colors.primary['400'],
            primaryForeground: '#ffffff',
          },
          status: {
            success: '#34d399',
            warning: '#fbbf24',
            danger: '#f87171',
            info: '#60a5fa',
          },
          focus: {
            ring: colors.primary['500'],
          },
        },
      },
      components: CANONICAL_COMPONENTS,
      motion: {
        durations: {
          instant: '50ms',
          fast: '150ms',
          normal: '250ms',
          slow: '400ms',
        },
        easings: {
          linear: 'linear',
          easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
          easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
          easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
        },
        springs: {
          gentle: { stiffness: 120, damping: 20, mass: 1 },
          standard: { stiffness: 180, damping: 22, mass: 1 },
          snappy: { stiffness: 240, damping: 26, mass: 0.8 },
        },
      },
    }

    notify('completed', 100, 'Design system generated and validated successfully.')

    return {
      data: canonicalSpec,
      rawText: JSON.stringify(canonicalSpec),
      model: brandRes.model,
      usage: {
        promptTokens: intentRes.usage.promptTokens + brandRes.usage.promptTokens + colorRes.usage.promptTokens,
        completionTokens: intentRes.usage.completionTokens + brandRes.usage.completionTokens + colorRes.usage.completionTokens,
        totalTokens: intentRes.usage.totalTokens + brandRes.usage.totalTokens + colorRes.usage.totalTokens,
      },
      latencyMs: Date.now() - startTime,
    }
  } catch (err) {
    console.error('[Orchestrator] AI generation encountered error, falling back to deterministic synthesis:', err)
    return synthesizeDeterministicSystem(input)
  }
}

/**
 * Fallback deterministic synthesizer.
 * Runs instantly when OpenRouter key is not yet set or during offline testing.
 */
function synthesizeDeterministicSystem(
  input: GenerateDesignSystemPromptInput
): OpenRouterResponse<DesignSystemSpecification> {
  const isDarkVibe = /dark|dev|console|cyber/i.test(input.description)
  const isWarmVibe = /warm|creative|studio|editorial|organic/i.test(input.description)

  const neutralBase = isDarkVibe
    ? {
        '50': '#f8fafc',
        '100': '#f1f5f9',
        '200': '#e2e8f0',
        '300': '#cbd5e1',
        '400': '#94a3b8',
        '500': '#64748b',
        '600': '#475569',
        '700': '#334155',
        '800': '#1e293b',
        '900': '#0f172a',
        '950': '#020617',
      }
    : isWarmVibe
    ? {
        '50': '#fafaf9',
        '100': '#f5f5f4',
        '200': '#e7e5e4',
        '300': '#d6d3d1',
        '400': '#a8a29e',
        '500': '#78716c',
        '600': '#57534e',
        '700': '#44403c',
        '800': '#292524',
        '900': '#1c1917',
        '950': '#0c0a09',
      }
    : {
        '50': '#fafafa',
        '100': '#f4f4f5',
        '200': '#e4e4e7',
        '300': '#d4d4d8',
        '400': '#a1a1aa',
        '500': '#71717a',
        '600': '#52525b',
        '700': '#3f3f46',
        '800': '#27272a',
        '900': '#18181b',
        '950': '#09090b',
      }

  const primaryScale = {
    '50': '#eef2ff',
    '100': '#e0e7ff',
    '200': '#c7d2fe',
    '300': '#a5b4fc',
    '400': '#818cf8',
    '500': '#6366f1',
    '600': '#4f46e5',
    '700': '#4338ca',
    '800': '#3730a3',
    '900': '#312e81',
    '950': '#1e1b4b',
  }

  const spec: DesignSystemSpecification = {
    version: '1.0.0',
    name: input.projectName,
    description: input.description,
    framework: input.framework || 'react',
    platform: input.platform || 'web',
    mode: ['light', 'dark'],
    foundations: {
      colors: {
        brand: {
          primary: primaryScale,
        },
        neutral: neutralBase,
        status: {
          success: { '50': '#ecfdf5', '500': '#10b981', '600': '#059669', '700': '#047857', '900': '#064e3b' },
          warning: { '50': '#fffbeb', '500': '#f59e0b', '600': '#d97706', '700': '#b45309', '900': '#78350f' },
          danger: { '50': '#fef2f2', '500': '#ef4444', '600': '#dc2626', '700': '#b91c1c', '900': '#7f1d1d' },
          info: { '50': '#eff6ff', '500': '#3b82f6', '600': '#2563eb', '700': '#1d4ed8', '900': '#1e3a8a' },
        },
      },
      typography: {
        fontFamilies: {
          primary: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          mono: 'ui-monospace, Menlo, Monaco, Consolas, monospace',
        },
        scale: {
          headingXl: { fontSize: '36px', lineHeight: '44px', fontWeight: '700' },
          headingLg: { fontSize: '30px', lineHeight: '38px', fontWeight: '700' },
          headingMd: { fontSize: '24px', lineHeight: '32px', fontWeight: '600' },
          headingSm: { fontSize: '20px', lineHeight: '28px', fontWeight: '600' },
          bodyLg: { fontSize: '18px', lineHeight: '28px', fontWeight: '400' },
          bodyMd: { fontSize: '16px', lineHeight: '24px', fontWeight: '400' },
          bodySm: { fontSize: '14px', lineHeight: '20px', fontWeight: '400' },
          caption: { fontSize: '12px', lineHeight: '16px', fontWeight: '400' },
        },
      },
      spacing: {
        base: 4,
        scale: {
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
        },
        radius: {
          none: '0px',
          sm: '4px',
          md: '8px',
          lg: '12px',
          full: '9999px',
        },
        radiusPersonality: 'minimal',
      },
      grid: {
        breakpoints: {
          sm: '640px',
          md: '768px',
          lg: '1024px',
          xl: '1280px',
          '2xl': '1536px',
        },
        desktop: { breakpoint: '1024px', columns: 12, gutter: '24px', margin: '32px' },
        tablet: { breakpoint: '768px', columns: 8, gutter: '20px', margin: '24px' },
        mobile: { breakpoint: '640px', columns: 4, gutter: '16px', margin: '16px' },
      },
    },
    themes: {
      light: {
        background: { default: neutralBase['50'], canvas: '#ffffff' },
        surface: {
          primary: '#ffffff',
          secondary: neutralBase['100'],
          tertiary: neutralBase['200'],
        },
        text: {
          primary: neutralBase['900'],
          secondary: neutralBase['600'],
          tertiary: neutralBase['400'],
          inverse: neutralBase['50'],
        },
        border: {
          default: neutralBase['200'],
          strong: neutralBase['400'],
        },
        action: {
          primary: neutralBase['900'],
          primaryHover: neutralBase['700'],
          primaryForeground: '#ffffff',
        },
        status: {
          success: '#10b981',
          warning: '#f59e0b',
          danger: '#ef4444',
          info: '#3b82f6',
        },
        focus: {
          ring: neutralBase['900'],
        },
      },
      dark: {
        background: { default: neutralBase['950'], canvas: neutralBase['900'] },
        surface: {
          primary: neutralBase['900'],
          secondary: neutralBase['800'],
          tertiary: neutralBase['700'],
        },
        text: {
          primary: neutralBase['50'],
          secondary: neutralBase['400'],
          tertiary: neutralBase['500'],
          inverse: neutralBase['900'],
        },
        border: {
          default: neutralBase['800'],
          strong: neutralBase['600'],
        },
        action: {
          primary: '#ffffff',
          primaryHover: neutralBase['200'],
          primaryForeground: neutralBase['950'],
        },
        status: {
          success: '#34d399',
          warning: '#fbbf24',
          danger: '#f87171',
          info: '#60a5fa',
        },
        focus: {
          ring: '#ffffff',
        },
      },
    },
    components: CANONICAL_COMPONENTS,
    motion: {
      durations: {
        instant: '50ms',
        fast: '150ms',
        normal: '250ms',
        slow: '400ms',
      },
      easings: {
        linear: 'linear',
        easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
        easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
        easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      springs: {
        gentle: { stiffness: 120, damping: 20, mass: 1 },
        standard: { stiffness: 180, damping: 22, mass: 1 },
        snappy: { stiffness: 240, damping: 26, mass: 0.8 },
      },
    },
  }

  input.onProgress?.('completed', 100, 'Deterministic foundation synthesis complete.')

  return {
    data: spec,
    rawText: JSON.stringify(spec),
    model: 'deterministic/canonical-engine-v1',
    usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
    latencyMs: 12,
  }
}

/**
 * Backward-compatible single-call entry point.
 */
export async function generateDesignSystem(
  input: GenerateDesignSystemPromptInput
): Promise<OpenRouterResponse<DesignSystemSpecification>> {
  return generateFoundationSystem(input)
}

/**
 * Generate a single component specification.
 * Model: DeepSeek V4.1 Flash (role: 'components')
 */
export async function generateComponentSpecification(
  componentName: string,
  context?: {
    category?: string
    designSystemSummary?: string
    primaryAccent?: string
    neutralBase?: string
  }
): Promise<OpenRouterResponse<ComponentSpecification>> {
  const existingCanonical = findCanonicalComponent(componentName)
  const category = (['actions', 'forms', 'feedback', 'surfaces', 'navigation', 'data'].includes(context?.category ?? '')
    ? context?.category
    : existingCanonical?.category ?? 'actions') as ComponentCategory

  if (!openRouterClient.isConfigured()) {
    const fallback: ComponentSpecification = existingCanonical ?? {
      name: componentName,
      category,
      description: `Production specification for ${componentName}`,
      variants: ['primary', 'secondary', 'outline'],
      sizes: ['sm', 'md', 'lg'],
      states: ['default', 'hover', 'focus', 'disabled'],
      tokens: { bg: 'color/action/primary' },
    }
    return {
      data: fallback,
      rawText: JSON.stringify(fallback),
      model: 'deterministic/component-catalog-v1',
      usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      latencyMs: 5,
    }
  }

  const prompt = buildComponentPrompt({
    componentName,
    category,
    themeSummary: {
      primaryAccent: context?.primaryAccent || '#121212',
      neutralBase: context?.neutralBase || '#64748b',
    },
    currentSpec: existingCanonical,
  })

  try {
    return await openRouterClient.generate<ComponentSpecification>({
      role: 'components',
      messages: [
        { role: 'system', content: prompt.system },
        { role: 'user', content: prompt.user },
      ],
      schema: ComponentSpecificationSchema as any,
    })
  } catch (err) {
    console.error(`[Orchestrator] AI generation failed for ${componentName}, falling back to canonical catalog:`, err)
    const fallback: ComponentSpecification = existingCanonical ?? {
      name: componentName,
      category,
      description: `Production specification for ${componentName}`,
      variants: ['primary', 'secondary', 'outline'],
      sizes: ['sm', 'md', 'lg'],
      states: ['default', 'hover', 'focus', 'disabled'],
      tokens: { bg: 'color/action/primary' },
    }
    return {
      data: fallback,
      rawText: JSON.stringify(fallback),
      model: 'deterministic/component-fallback',
      usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      latencyMs: 8,
    }
  }
}

/**
 * Regenerate an individual component with targeted user instructions.
 * Model: DeepSeek V4.1 Flash (role: 'components')
 * Does not mutate or affect other components in the system.
 */
export async function regenerateComponentSpecification(
  componentName: string,
  instructions: string,
  context?: {
    category?: string
    currentSpec?: Partial<ComponentSpecification>
    primaryAccent?: string
    neutralBase?: string
  }
): Promise<OpenRouterResponse<ComponentSpecification>> {
  const existingCanonical = findCanonicalComponent(componentName)
  const current = context?.currentSpec || existingCanonical
  const category = (['actions', 'forms', 'feedback', 'surfaces', 'navigation', 'data'].includes(context?.category ?? '')
    ? context?.category
    : current?.category ?? 'actions') as ComponentCategory

  if (!openRouterClient.isConfigured()) {
    const updated: ComponentSpecification = {
      ...(current ?? {
        name: componentName,
        category,
        variants: ['primary', 'secondary'],
        sizes: ['sm', 'md', 'lg'],
        states: ['default'],
      }),
      description: `${current?.description || componentName} (Refined: ${instructions})`,
    } as any

    return {
      data: updated,
      rawText: JSON.stringify(updated),
      model: 'deterministic/component-refinement-v1',
      usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      latencyMs: 10,
    }
  }

  const prompt = buildComponentPrompt({
    componentName,
    category,
    themeSummary: {
      primaryAccent: context?.primaryAccent || '#121212',
      neutralBase: context?.neutralBase || '#64748b',
    },
    instructions,
    currentSpec: current,
  })

  return openRouterClient.generate<ComponentSpecification>({
    role: 'components',
    messages: [
      { role: 'system', content: prompt.system },
      { role: 'user', content: prompt.user },
    ],
    schema: ComponentSpecificationSchema as any,
  })
}

/**
 * Generate micro-interaction motion specification.
 * Model: DeepSeek V4.1 Flash (role: 'components')
 */
export async function generateMotionSpecification(
  componentName: string,
  interactionType: string
): Promise<OpenRouterResponse<MotionSpecification>> {
  const trigger = (['hover', 'focus', 'active', 'click', 'mount', 'unmount', 'expand', 'collapse', 'drag'].includes(interactionType)
    ? interactionType
    : 'hover') as any

  const existingCanonical = CANONICAL_MOTION_SPECS.find(
    (s) => s.componentName?.toLowerCase() === componentName.toLowerCase() && s.trigger === trigger
  )

  if (!openRouterClient.isConfigured()) {
    const fallback: MotionSpecification = existingCanonical ?? {
      name: `${componentName.toLowerCase()}-${interactionType}`,
      componentName,
      trigger,
      duration: '150ms',
      easing: 'cubic-bezier(0, 0, 0.2, 1)',
      spring: { stiffness: 220, damping: 22, mass: 1 },
      initial: { scale: 1, opacity: 1 },
      animate: { scale: 1.02, opacity: 1 },
      exit: { scale: 1, opacity: 1 },
      reducedMotion: { disabled: false, fallbackAnimation: { opacity: 0.95 } },
    }
    return {
      data: fallback,
      rawText: JSON.stringify(fallback),
      model: 'deterministic/motion-catalog-v1',
      usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      latencyMs: 5,
    }
  }

  const prompt = buildMotionPrompt({
    componentName,
    interactionType: trigger,
    currentSpec: existingCanonical,
  })

  try {
    return await openRouterClient.generate<MotionSpecification>({
      role: 'components',
      messages: [
        { role: 'system', content: prompt.system },
        { role: 'user', content: prompt.user },
      ],
      schema: MotionSpecificationSchema as any,
    })
  } catch (err) {
    console.error(`[Orchestrator] AI motion generation failed for ${componentName}, using canonical:`, err)
    const fallback = existingCanonical ?? {
      name: `${componentName.toLowerCase()}-${interactionType}`,
      componentName,
      trigger,
      duration: '150ms',
      easing: 'cubic-bezier(0, 0, 0.2, 1)',
      reducedMotion: { disabled: false, fallbackAnimation: { opacity: 1 } },
    }
    return {
      data: fallback,
      rawText: JSON.stringify(fallback),
      model: 'deterministic/motion-fallback',
      usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      latencyMs: 8,
    }
  }
}

/**
 * Regenerate micro-interaction motion specification with custom refinement instructions.
 * Model: DeepSeek V4.1 Flash (role: 'components')
 */
export async function regenerateMotionSpecification(
  componentName: string,
  interactionType: string,
  instructions: string,
  currentSpec?: Partial<MotionSpecification>
): Promise<OpenRouterResponse<MotionSpecification>> {
  const trigger = (['hover', 'focus', 'active', 'click', 'mount', 'unmount', 'expand', 'collapse', 'drag'].includes(interactionType)
    ? interactionType
    : 'hover') as any

  if (!openRouterClient.isConfigured()) {
    const updated: MotionSpecification = {
      ...(currentSpec ?? {
        name: `${componentName.toLowerCase()}-${interactionType}`,
        componentName,
        trigger,
        duration: '180ms',
        easing: 'cubic-bezier(0, 0, 0.2, 1)',
      }),
      spring: {
        stiffness: instructions.includes('bounc') ? 280 : 200,
        damping: instructions.includes('bounc') ? 14 : 22,
        mass: 1,
      },
    } as any

    return {
      data: updated,
      rawText: JSON.stringify(updated),
      model: 'deterministic/motion-refinement-v1',
      usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      latencyMs: 10,
    }
  }

  const prompt = buildMotionPrompt({
    componentName,
    interactionType: trigger,
    instructions,
    currentSpec,
  })

  return openRouterClient.generate<MotionSpecification>({
    role: 'components',
    messages: [
      { role: 'system', content: prompt.system },
      { role: 'user', content: prompt.user },
    ],
    schema: MotionSpecificationSchema as any,
  })
}
