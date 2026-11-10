import type {
  SpacingScale,
  RadiusScale,
  RadiusPersonality,
  SpacingFoundations,
  GridLayoutFoundations,
} from '@dso/schemas'

/**
 * Generates an 11-step 4px-base spatial scale.
 */
export function generateSpacingScale(baseUnit: number = 4): SpacingScale {
  const steps = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32]
  const scale: SpacingScale = {}

  for (const step of steps) {
    scale[step.toString()] = `${step * baseUnit}px`
  }

  return scale
}

/**
 * Generates a radius scale conforming to the design personality.
 */
export function generateRadiusScale(personality: RadiusPersonality = 'minimal'): RadiusScale {
  switch (personality) {
    case 'sharp':
      return { none: '0px', xs: '0px', sm: '2px', md: '4px', lg: '6px', xl: '8px', '2xl': '12px', full: '9999px' }
    case 'soft':
      return { none: '0px', xs: '4px', sm: '8px', md: '12px', lg: '16px', xl: '20px', '2xl': '28px', full: '9999px' }
    case 'rounded':
      return { none: '0px', xs: '6px', sm: '10px', md: '16px', lg: '24px', xl: '32px', '2xl': '40px', full: '9999px' }
    case 'fully-rounded':
      return { none: '0px', xs: '8px', sm: '16px', md: '24px', lg: '32px', xl: '48px', '2xl': '64px', full: '9999px' }
    case 'minimal':
    default:
      return { none: '0px', xs: '2px', sm: '6px', md: '8px', lg: '12px', xl: '16px', '2xl': '24px', full: '9999px' }
  }
}

/**
 * Generates responsive grid breakpoint foundations.
 */
export function generateGridLayout(): GridLayoutFoundations {
  return {
    breakpoints: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
    desktop: { breakpoint: '1280px', columns: 12, gutter: '24px', margin: '48px', maxWidth: '1440px' },
    tablet: { breakpoint: '768px', columns: 8, gutter: '16px', margin: '24px', maxWidth: '100%' },
    mobile: { breakpoint: '390px', columns: 4, gutter: '12px', margin: '16px', maxWidth: '100%' },
  }
}

export function generateSpacingFoundations(
  baseUnit: number = 4,
  personality: RadiusPersonality = 'minimal'
): SpacingFoundations {
  return {
    base: baseUnit,
    scale: generateSpacingScale(baseUnit),
    radius: generateRadiusScale(personality),
    radiusPersonality: personality,
  }
}

