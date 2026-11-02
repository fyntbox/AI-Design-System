import type { DesignSystemSpecification } from '@ds-os/design-core'

/**
 * Generates motion CSS stylesheet including keyframes, transitions, and reduced motion media query.
 * Per PRD §9.3 & §10.
 */
export function generateMotionCss(spec: DesignSystemSpecification): string {
  const lines: string[] = []

  lines.push('/* ============================================================ */')
  lines.push(`/* ${spec.name} — Motion & Animation Stylesheet                 */`)
  lines.push('/* ============================================================ */\n')

  // CSS variables for durations and easings
  lines.push(':root {')
  if (spec.motion?.durations) {
    for (const [k, v] of Object.entries(spec.motion.durations)) {
      lines.push(`  --motion-duration-${k}: ${v};`)
    }
  }
  if (spec.motion?.easings) {
    for (const [k, v] of Object.entries(spec.motion.easings)) {
      lines.push(`  --motion-easing-${k.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${v};`)
    }
  }
  lines.push('}\n')

  // Keyframes
  lines.push('/* --- Reusable Micro-Interaction Keyframes --- */')
  lines.push(`@keyframes ds-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes ds-scale-in {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes ds-slide-up {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes ds-slide-in-right {
  from { opacity: 0; transform: translateX(100%); }
  to { opacity: 1; transform: translateX(0); }
}
`)

  // Component specific specs
  if (spec.motion?.specifications) {
    for (const s of spec.motion.specifications) {
      lines.push(`/* ${s.name} (${s.componentName || 'UI'} • ${s.trigger}) */`)
      lines.push(`.ds-motion-${s.name} {`)
      lines.push(`  transition: transform ${s.duration} ${s.easing}, opacity ${s.duration} ${s.easing};`)
      lines.push('}\n')
    }
  }

  // Mandatory Reduced Motion
  lines.push('/* ============================================================ */')
  lines.push('/* Mandatory WCAG Accessibility — Prefers Reduced Motion        */')
  lines.push('/* ============================================================ */')
  lines.push(`@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
    transform: none !important;
  }
}
`)

  return lines.join('\n')
}

/**
 * Generates React Motion utility hooks and helper definitions.
 */
export function generateMotionReact(spec: DesignSystemSpecification): string {
  return `import { type Transition } from 'motion/react';

/**
 * Canonical Spring Presets for ${spec.name}
 */
export const springPresets = {
  gentle: { stiffness: 120, damping: 20, mass: 1 },
  standard: { stiffness: 180, damping: 22, mass: 1 },
  snappy: { stiffness: 240, damping: 26, mass: 0.8 },
  bouncy: { stiffness: 300, damping: 14, mass: 1 },
} as const;

export const defaultTransition: Transition = {
  type: 'spring',
  ...springPresets.standard,
};
`
}

