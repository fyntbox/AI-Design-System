import type { Metadata } from 'next'
import { ComponentStudio } from './component-studio'
import { getProjectComponents, getProjectDesignSystemSpec } from '@/lib/job-store'
import { CANONICAL_COMPONENTS } from '@ds-os/design-core'

export const metadata: Metadata = {
  title: 'Component Studio & Playground',
}
export const dynamic = 'force-dynamic'

export default async function ComponentsPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  const allComponents = getProjectComponents(projectId)
  // Authoritative production components in the front-end studio
  const CANONICAL_NAMES = [
    'Button',
    'IconButton',
    'Input',
    'SearchInput',
    'Textarea',
    'Alert',
    'SegmentedControl',
    'Card',
    'Checkbox',
    'Switch',
    'RadioGroup',
    'Chip',
    'Progress',
  ]
  const canonicalMap = new Map(CANONICAL_COMPONENTS.map((c) => [c.name.toLowerCase(), c]))
  const initialComponents: typeof CANONICAL_COMPONENTS = []

  for (const name of CANONICAL_NAMES) {
    const fromProject = allComponents.find((c) => c.name.toLowerCase() === name.toLowerCase())
    const fromCanonical = canonicalMap.get(name.toLowerCase())
    if (fromCanonical) {
      initialComponents.push({
        ...fromCanonical,
        ...(fromProject
          ? {
              ...fromProject,
              variants: fromCanonical.variants,
              codeOutput: fromCanonical.codeOutput || fromProject.codeOutput,
            }
          : {}),
      })
    } else if (fromProject) {
      initialComponents.push(fromProject)
    }
  }
  const spec = getProjectDesignSystemSpec(projectId)

  // Extract brand colors from spec to pass into component previews
  const primaryColor = spec?.themes?.light?.action?.primary
    || spec?.foundations?.colors?.brand?.primary?.['600']
    || '#635bff'
  const secondaryColor = spec?.themes?.light?.action?.secondary
    || spec?.foundations?.colors?.brand?.secondary?.['600']
    || '#06b6d4'

  return (
    <ComponentStudio
      projectId={projectId}
      initialComponents={initialComponents}
      primaryColor={primaryColor}
      secondaryColor={secondaryColor}
    />
  )
}
