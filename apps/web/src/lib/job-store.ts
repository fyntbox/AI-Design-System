import {
  CANONICAL_COMPONENTS,
  type ComponentSpecification,
  type MotionFoundations,
  type MotionSpecification,
  type DesignSystemSpecification,
} from '@ds-os/design-core'
import {
  generateMotionFoundations,
  generateSpacingScale,
  generateRadiusScale,
  generateGridTokens,
} from '@ds-os/design-tokens'
import {
  saveSpecToDisk,
  loadSpecFromDisk,
  saveComponentsToDisk,
  loadComponentsFromDisk,
  saveMotionToDisk,
  loadMotionFromDisk,
} from './storage-file'

export interface JobState {
  id: string
  projectId: string
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED'
  progress: number
  stage: string
  message: string
  output?: any
  model?: string
  usage?: any
  latencyMs?: number
  createdAt: string
  completedAt?: string
  error?: string
}

// Global active jobs registry for the application
const globalForJobs = globalThis as unknown as {
  activeJobs: Map<string, JobState> | undefined
  projectComponents: Map<string, ComponentSpecification[]> | undefined
  projectMotion: Map<string, MotionFoundations> | undefined
  projectSpecs: Map<string, DesignSystemSpecification> | undefined
}

export const activeJobs = globalForJobs.activeJobs ?? new Map<string, JobState>()
export const projectComponentsStore =
  globalForJobs.projectComponents ?? new Map<string, ComponentSpecification[]>()
export const projectMotionStore =
  globalForJobs.projectMotion ?? new Map<string, MotionFoundations>()
export const projectSpecsStore =
  globalForJobs.projectSpecs ?? new Map<string, DesignSystemSpecification>()

if (process.env.NODE_ENV !== 'production') {
  globalForJobs.activeJobs = activeJobs
  globalForJobs.projectComponents = projectComponentsStore
  globalForJobs.projectMotion = projectMotionStore
  globalForJobs.projectSpecs = projectSpecsStore
}

export function getProjectComponents(projectId: string): ComponentSpecification[] {
  let list = projectComponentsStore.get(projectId)
  if (!list || list.length === 0) {
    const diskComponents = loadComponentsFromDisk(projectId)
    if (diskComponents && diskComponents.length > 0) {
      list = diskComponents
      projectComponentsStore.set(projectId, list)
    }
  }

  if (!list || list.length === 0) {
    // Check if any completed job has components for this project
    for (const job of activeJobs.values()) {
      if (job.projectId === projectId && job.output?.components?.length) {
        list = job.output.components
        break
      }
    }
  }

  if (!list || list.length === 0) {
    // Initialize with deep copy of canonical components
    list = JSON.parse(JSON.stringify(CANONICAL_COMPONENTS))
    projectComponentsStore.set(projectId, list!)
    saveComponentsToDisk(projectId, list!)
  } else {
    let hasUpdates = false
    // Reconcile/sync with canonical specifications to ensure all latest canonical components and variants exist
    for (const canonical of CANONICAL_COMPONENTS) {
      const existing = list.find(
        (c) => c.name.toLowerCase() === canonical.name.toLowerCase()
      )
      if (!existing) {
        list.push(JSON.parse(JSON.stringify(canonical)))
        hasUpdates = true
      } else {
        // Enforce canonical variants as single source of truth for canonical components
        existing.variants = [...canonical.variants]
        existing.category = canonical.category
        if (canonical.codeOutput) existing.codeOutput = canonical.codeOutput
        if (canonical.states) existing.states = canonical.states
      }
    }
    if (hasUpdates) {
      projectComponentsStore.set(projectId, list!)
      saveComponentsToDisk(projectId, list!)
    }
  }
  return list!
}

export function getProjectComponent(projectId: string, name: string): ComponentSpecification | undefined {
  const components = getProjectComponents(projectId)
  const norm = name.toLowerCase().trim()
  return components.find((c) => c.name.toLowerCase() === norm)
}

export function updateProjectComponent(
  projectId: string,
  name: string,
  updates: Partial<ComponentSpecification>
): ComponentSpecification {
  const components = getProjectComponents(projectId)
  const norm = name.toLowerCase().trim()
  const idx = components.findIndex((c) => c.name.toLowerCase() === norm)

  if (idx === -1) {
    const newComp: ComponentSpecification = {
      name,
      category: updates.category || 'actions',
      variants: updates.variants || ['default'],
      sizes: updates.sizes || ['md'],
      states: updates.states || ['default'],
      ...updates,
    } as ComponentSpecification
    components.push(newComp)
    projectComponentsStore.set(projectId, components)
    saveComponentsToDisk(projectId, components)
    return newComp
  }

  const existing = components[idx]!
  const merged: ComponentSpecification = {
    ...existing,
    ...updates,
    dimensions: {
      ...existing.dimensions,
      ...updates.dimensions,
    },
    tokens: {
      ...existing.tokens,
      ...updates.tokens,
    },
    anatomy: {
      ...existing.anatomy,
      ...updates.anatomy,
    },
    accessibility: {
      ...existing.accessibility,
      ...updates.accessibility,
    },
  }

  components[idx] = merged
  projectComponentsStore.set(projectId, components)
  saveComponentsToDisk(projectId, components)
  return merged
}

export function getProjectMotion(projectId: string): MotionFoundations {
  let motion = projectMotionStore.get(projectId)
  if (!motion) {
    const diskMotion = loadMotionFromDisk(projectId)
    if (diskMotion) {
      motion = diskMotion
      projectMotionStore.set(projectId, motion)
    }
  }
  if (!motion) {
    for (const job of activeJobs.values()) {
      if (job.projectId === projectId && job.output?.motion) {
        motion = job.output.motion
        break
      }
    }
  }
  const defaultMotion = generateMotionFoundations()
  if (!motion) {
    motion = defaultMotion
    projectMotionStore.set(projectId, motion)
  } else if (!motion.specifications || motion.specifications.length === 0) {
    motion = {
      ...defaultMotion,
      ...motion,
      specifications: defaultMotion.specifications,
    }
    projectMotionStore.set(projectId, motion)
  }
  return motion
}

export function updateProjectMotion(
  projectId: string,
  updates: Partial<MotionFoundations>
): MotionFoundations {
  const current = getProjectMotion(projectId)
  const merged: MotionFoundations = {
    ...current,
    ...updates,
    durations: { ...current.durations, ...updates.durations },
    easings: { ...current.easings, ...updates.easings },
    springs: { ...current.springs, ...updates.springs },
  }
  projectMotionStore.set(projectId, merged)
  saveMotionToDisk(projectId, merged)
  return merged
}

export function updateProjectMotionSpec(
  projectId: string,
  specName: string,
  updates: Partial<MotionSpecification>
): MotionSpecification {
  const current = getProjectMotion(projectId)
  const specs = [...(current.specifications || [])]
  const idx = specs.findIndex((s) => s.name === specName)

  if (idx === -1) {
    const newSpec = {
      name: specName,
      trigger: 'hover',
      duration: '150ms',
      ...updates,
    } as MotionSpecification
    specs.push(newSpec)
    current.specifications = specs
    projectMotionStore.set(projectId, current)
    return newSpec
  }

  const existing = specs[idx]!
  const merged: MotionSpecification = {
    ...existing,
    ...updates,
    initial: { ...existing.initial, ...updates.initial },
    animate: { ...existing.animate, ...updates.animate },
    exit: { ...existing.exit, ...updates.exit },
    spring: updates.spring || existing.spring,
    reducedMotion: {
      disabled: updates.reducedMotion?.disabled ?? existing.reducedMotion?.disabled ?? false,
      fallbackAnimation:
        updates.reducedMotion?.fallbackAnimation || existing.reducedMotion?.fallbackAnimation,
    },
  }
  specs[idx] = merged
  current.specifications = specs
  projectMotionStore.set(projectId, current)
  return merged
}

export function saveProjectDesignSystemSpec(projectId: string, spec: DesignSystemSpecification): void {
  projectSpecsStore.set(projectId, spec)
  saveSpecToDisk(projectId, spec)
}

export function getProjectDesignSystemSpec(projectId: string): DesignSystemSpecification {
  const components = getProjectComponents(projectId)
  let existingCustom = projectSpecsStore.get(projectId)
  if (!existingCustom) {
    const diskSpec = loadSpecFromDisk(projectId)
    if (diskSpec) {
      existingCustom = {
        ...diskSpec,
        components,
      }
      projectSpecsStore.set(projectId, existingCustom)
      return existingCustom
    }
  } else {
    existingCustom.components = components
    return existingCustom
  }

  let baseSpec: Partial<DesignSystemSpecification> | undefined

  for (const job of activeJobs.values()) {
    if (job.projectId === projectId && job.output?.foundations) {
      baseSpec = job.output
      break
    }
  }

  const motion = getProjectMotion(projectId)

  if (baseSpec && baseSpec.foundations && baseSpec.themes) {
    return {
      name: baseSpec.name || `Design System ${projectId}`,
      version: baseSpec.version || '1.0.0',
      description: baseSpec.description || 'Production Design System',
      framework: baseSpec.framework || 'react',
      platform: baseSpec.platform || 'web',
      mode: ['light', 'dark'],
      foundations: baseSpec.foundations,
      themes: baseSpec.themes,
      components,
      motion,
      metadata: baseSpec.metadata,
    } as DesignSystemSpecification
  }

  // Fallback canonical system
  const defaultSpacing = generateSpacingScale()
  const defaultGrid = generateGridTokens()

  return {
    name: `Design System ${projectId}`,
    version: '1.0.0',
    description: 'Canonical AI-native design system with tokens, dual themes, and React components',
    framework: 'react',
    platform: 'web',
    mode: ['light', 'dark'],
    foundations: {
      colors: {
        brand: {
          primary: {
            '50': '#f5f3ff',
            '100': '#ede9fe',
            '200': '#ddd6fe',
            '300': '#c4b5fd',
            '400': '#a78bfa',
            '500': '#8b5cf6',
            '600': '#4f46e5',
            '700': '#4338ca',
            '800': '#3730a3',
            '900': '#312e81',
            '950': '#1e1b4b',
          },
        },
        neutral: {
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
        },
        status: {
          success: { '50': '#ecfdf5', '500': '#10b981', '600': '#059669', '900': '#064e3b' },
          warning: { '50': '#fffbeb', '500': '#f59e0b', '600': '#d97706', '900': '#78350f' },
          danger: { '50': '#fef2f2', '500': '#ef4444', '600': '#dc2626', '900': '#7f1d1d' },
          info: { '50': '#eff6ff', '500': '#3b82f6', '600': '#2563eb', '900': '#1e3a8a' },
        },
      },
      typography: {
        fontFamilies: {
          primary: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          mono: 'ui-monospace, SFMono-Regular, Menlo, monospace',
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
        background: { default: '#ffffff', canvas: '#ffffff' },
        surface: { primary: '#ffffff', secondary: '#f8fafc', tertiary: '#f1f5f9' },
        text: { primary: '#0f172a', secondary: '#475569', tertiary: '#94a3b8', inverse: '#ffffff' },
        border: { default: '#e2e8f0', strong: '#cbd5e1' },
        action: { primary: '#121212', primaryHover: '#333333', primaryForeground: '#ffffff' },
        status: { success: '#10b981', warning: '#f59e0b', danger: '#ef4444', info: '#3b82f6' },
        focus: { ring: '#121212' },
      },
      dark: {
        background: { default: '#020617', canvas: '#0f172a' },
        surface: { primary: '#0f172a', secondary: '#1e293b', tertiary: '#334155' },
        text: { primary: '#f8fafc', secondary: '#94a3b8', tertiary: '#64748b', inverse: '#0f172a' },
        border: { default: '#1e293b', strong: '#334155' },
        action: { primary: '#ffffff', primaryHover: '#e2e8f0', primaryForeground: '#020617' },
        status: { success: '#34d399', warning: '#fbbf24', danger: '#f87171', info: '#60a5fa' },
        focus: { ring: '#ffffff' },
      },
    },
    components,
    motion,
  }
}

