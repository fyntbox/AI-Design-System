import type { DesignSystemSpecification } from '@dso/schemas'
import { generateOverviewSection } from '../sections/01-overview'
import { generateFoundationsSection } from '../sections/02-foundations'
import { generateThemesSection } from '../sections/03-themes'
import { generateLayoutSection } from '../sections/04-layout'
import { generateComponentLibrarySection } from '../sections/05-component-library'
import { generateComponentSpecificationsSection } from '../sections/06-component-specifications'
import { generateInteractionGuidelinesSection } from '../sections/07-interaction-guidelines'
import { generateMotionGuidelinesSection } from '../sections/08-motion-guidelines'
import { generateUsageGuidelinesSection } from '../sections/09-usage-guidelines'
import { generateDeveloperReferenceSection } from '../sections/10-developer-reference'
import { generateFigmaIntegrationSection } from '../sections/11-figma-integration'
import { generateMcpIntegrationSection } from '../sections/12-mcp-integration'

/**
 * Generates the complete, authoritative 12-section master documentation document (DESIGN-SYSTEM.md).
 * Covers every aspect of the design system deterministically.
 */
export function generateMasterDocs(spec: DesignSystemSpecification): string {
  const parts = [
    generateOverviewSection(spec),
    generateFoundationsSection(spec),
    generateThemesSection(spec),
    generateLayoutSection(spec),
    generateComponentLibrarySection(spec),
    generateComponentSpecificationsSection(spec),
    generateInteractionGuidelinesSection(spec),
    generateMotionGuidelinesSection(spec),
    generateUsageGuidelinesSection(spec),
    generateDeveloperReferenceSection(spec),
    generateFigmaIntegrationSection(spec),
    generateMcpIntegrationSection(spec),
    `\n---\n*Authored & Validated deterministically by Design System OS Documentation Engine.*`,
  ]

  return parts.join('\n\n')
}

