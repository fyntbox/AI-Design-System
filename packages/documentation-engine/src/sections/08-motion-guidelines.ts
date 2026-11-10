import type { DesignSystemSpecification } from '@dso/schemas'

export function generateMotionGuidelinesSection(spec: DesignSystemSpecification): string {
  const lines: string[] = []
  const motion = (spec.motion as any) || {}
  const durations = motion.durations || {}
  const easings = motion.easings || {}

  lines.push(`# 08. Motion & Micro-Interaction Guidelines\n`)
  lines.push(`Motion provides visual continuity, functional feedback, and spatial orientation across ${spec.name}.\n`)

  lines.push(`## 8.1 Motion Duration Tokens\n`)
  lines.push('| Token | Value | Recommended Usage |')
  lines.push('|---|---|---|')
  lines.push(`| \`motion/duration/instant\` | \`${durations.instant || '50ms'}\` | Immediate hover color shifts |`)
  lines.push(`| \`motion/duration/fast\` | \`${durations.fast || '150ms'}\` | Tooltips, dropdown toggles, button presses |`)
  lines.push(`| \`motion/duration/normal\` | \`${durations.normal || '250ms'}\` | Modals, drawers, accordion expansions |`)
  lines.push(`| \`motion/duration/slow\` | \`${durations.slow || '400ms'}\` | Full-page transitions, layout reordering |\n`)

  lines.push(`## 8.2 Easing Curves\n`)
  lines.push('| Easing Token | Cubic-Bezier Formula | Physics Characteristic |')
  lines.push('|---|---|---|')
  lines.push(`| \`motion/easing/easeOut\` | \`${easings.easeOut || 'cubic-bezier(0, 0, 0.2, 1)'}\` | Fast initial acceleration, smooth deceleration (enter) |`)
  lines.push(`| \`motion/easing/easeIn\` | \`${easings.easeIn || 'cubic-bezier(0.4, 0, 1, 1)'}\` | Gentle start, quick exit (leave) |`)
  lines.push(`| \`motion/easing/easeInOut\` | \`${easings.easeInOut || 'cubic-bezier(0.4, 0, 0.2, 1)'}\` | Symmetrical transition for persistent elements |\n`)

  lines.push(`## 8.3 Accessible Reduced Motion\n`)
  lines.push('> [!IMPORTANT]')
  lines.push('> All animated components must strictly respect `prefers-reduced-motion: reduce`.')
  lines.push('')
  lines.push('```css')
  lines.push('@media (prefers-reduced-motion: reduce) {')
  lines.push('  *, ::before, ::after {')
  lines.push('    animation-duration: 0.01ms !important;')
  lines.push('    animation-iteration-count: 1 !important;')
  lines.push('    transition-duration: 0.01ms !important;')
  lines.push('  }')
  lines.push('}')
  lines.push('```\n')

  return lines.join('\n')
}
