import type {
  MotionFoundations,
  MotionSpecification,
  MotionSpringPreset,
  MotionDurationScale,
  MotionEasingScale,
  MotionSpringScale,
} from '@ds-os/design-core'

export const DEFAULT_MOTION_DURATIONS: MotionDurationScale = {
  instant: '50ms',
  fast: '150ms',
  normal: '250ms',
  slow: '400ms',
}

export const EXTENDED_MOTION_DURATIONS = {
  ...DEFAULT_MOTION_DURATIONS,
  deliberate: '600ms',
}

export const DEFAULT_MOTION_EASINGS: MotionEasingScale = {
  linear: 'linear',
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
}

export const EXTENDED_MOTION_EASINGS = {
  ...DEFAULT_MOTION_EASINGS,
  bounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
}

export const DEFAULT_MOTION_SPRINGS: MotionSpringScale = {
  gentle: { stiffness: 120, damping: 20, mass: 1 },
  standard: { stiffness: 180, damping: 22, mass: 1 },
  snappy: { stiffness: 240, damping: 26, mass: 0.8 },
}

export const EXTENDED_MOTION_SPRINGS: Record<string, MotionSpringPreset> = {
  ...DEFAULT_MOTION_SPRINGS,
  bouncy: { stiffness: 300, damping: 14, mass: 1 },
}

/**
 * Canonical micro-interaction specifications for key design system components.
 * Every animation includes a mandatory prefers-reduced-motion fallback.
 */
export const CANONICAL_MOTION_SPECS: MotionSpecification[] = [
  {
    name: 'button-hover-scale',
    componentName: 'Button',
    trigger: 'hover',
    initial: { scale: 1, opacity: 1 },
    animate: { scale: 1.02, opacity: 1 },
    exit: { scale: 1, opacity: 1 },
    duration: '150ms',
    easing: 'cubic-bezier(0, 0, 0.2, 1)',
    spring: { stiffness: 240, damping: 26, mass: 0.8 },
    reducedMotion: {
      disabled: false,
      fallbackAnimation: { opacity: 0.95 },
    },
  },
  {
    name: 'button-tap-press',
    componentName: 'Button',
    trigger: 'active',
    initial: { scale: 1 },
    animate: { scale: 0.98 },
    exit: { scale: 1 },
    duration: '100ms',
    easing: 'ease-out',
    spring: { stiffness: 300, damping: 20, mass: 0.6 },
    reducedMotion: {
      disabled: true,
      fallbackAnimation: { opacity: 0.9 },
    },
  },
  {
    name: 'modal-reveal-spring',
    componentName: 'Dialog',
    trigger: 'mount',
    initial: { opacity: 0, scale: 0.95, y: 12 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.95, y: 8 },
    duration: '250ms',
    easing: 'cubic-bezier(0, 0, 0.2, 1)',
    spring: { stiffness: 180, damping: 22, mass: 1 },
    reducedMotion: {
      disabled: false,
      fallbackAnimation: { opacity: 1 },
    },
  },
  {
    name: 'drawer-slide-in',
    componentName: 'Drawer',
    trigger: 'mount',
    initial: { opacity: 0, x: '100%' },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: '100%' },
    duration: '250ms',
    easing: 'cubic-bezier(0, 0, 0.2, 1)',
    spring: { stiffness: 180, damping: 24, mass: 1 },
    reducedMotion: {
      disabled: false,
      fallbackAnimation: { opacity: 1, x: 0 },
    },
  },
  {
    name: 'card-hover-lift',
    componentName: 'Card',
    trigger: 'hover',
    initial: { y: 0, scale: 1 },
    animate: { y: -3, scale: 1.01 },
    exit: { y: 0, scale: 1 },
    duration: '200ms',
    easing: 'cubic-bezier(0, 0, 0.2, 1)',
    spring: { stiffness: 200, damping: 22, mass: 1 },
    reducedMotion: {
      disabled: false,
      fallbackAnimation: { opacity: 0.98 },
    },
  },
  {
    name: 'tooltip-pop-fade',
    componentName: 'Tooltip',
    trigger: 'mount',
    initial: { opacity: 0, scale: 0.92, y: 4 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.92, y: 2 },
    duration: '120ms',
    easing: 'ease-out',
    spring: { stiffness: 280, damping: 22, mass: 0.8 },
    reducedMotion: {
      disabled: false,
      fallbackAnimation: { opacity: 1 },
    },
  },
  {
    name: 'accordion-expand-reveal',
    componentName: 'Accordion',
    trigger: 'expand',
    initial: { opacity: 0, y: -6 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -4 },
    duration: '200ms',
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    reducedMotion: {
      disabled: false,
      fallbackAnimation: { opacity: 1 },
    },
  },
  {
    name: 'toast-slide-up',
    componentName: 'Toast',
    trigger: 'mount',
    initial: { opacity: 0, y: 16, scale: 0.96 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -10, scale: 0.96 },
    duration: '220ms',
    easing: 'cubic-bezier(0, 0, 0.2, 1)',
    spring: { stiffness: 220, damping: 22, mass: 1 },
    reducedMotion: {
      disabled: false,
      fallbackAnimation: { opacity: 1 },
    },
  },
  {
    name: 'switch-toggle-thumb',
    componentName: 'Switch',
    trigger: 'click',
    initial: { x: 0 },
    animate: { x: 20 },
    exit: { x: 0 },
    duration: '160ms',
    easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    spring: { stiffness: 300, damping: 24, mass: 0.8 },
    reducedMotion: {
      disabled: false,
      fallbackAnimation: { opacity: 1 },
    },
  },
]

/**
 * Generate full MotionFoundations object combining duration scales,
 * easing curves, spring physics, and component specifications.
 */
export function generateMotionFoundations(): MotionFoundations {
  return {
    durations: DEFAULT_MOTION_DURATIONS,
    easings: DEFAULT_MOTION_EASINGS,
    springs: DEFAULT_MOTION_SPRINGS,
    specifications: CANONICAL_MOTION_SPECS,
  }
}

/**
 * Convert motion tokens to CSS custom variables string.
 */
export function motionTokensToCssVariables(motion: MotionFoundations): string {
  const lines: string[] = []

  // Durations
  for (const [key, val] of Object.entries(motion.durations)) {
    lines.push(`  --motion-duration-${key}: ${val};`)
  }

  // Easings
  for (const [key, val] of Object.entries(motion.easings)) {
    lines.push(`  --motion-easing-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${val};`)
  }

  // Springs (CSS does not support raw springs natively; output stiffness/damping annotations)
  for (const [key, val] of Object.entries(motion.springs)) {
    lines.push(`  --motion-spring-${key}-stiffness: ${val.stiffness};`)
    lines.push(`  --motion-spring-${key}-damping: ${val.damping};`)
    lines.push(`  --motion-spring-${key}-mass: ${val.mass};`)
  }

  return `:root {\n${lines.join('\n')}\n}`
}

