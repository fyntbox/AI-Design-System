import type { ComponentSpecification } from '@dso/schemas'
import { normalizeComponentPadding } from '@dso/design-system-core'

/**
 * Deterministically generates a scalable SVG anatomy diagram with exact dimensions,
 * 4-directional padding markers, icon size, and icon-to-label gap annotations.
 */
export function generateComponentAnatomySvg(
  comp: ComponentSpecification,
  sizeKey = 'md'
): string {
  const dim = comp.dimensions?.[sizeKey] || comp.dimensions?.['md'] || Object.values(comp.dimensions || {})[0]
  const padding = normalizeComponentPadding(dim)
  
  // Extract or default numerical dimensions
  const heightRaw = typeof dim?.height === 'number' ? dim.height : parseFloat(String(dim?.height || '40')) || 40
  const iconGapRaw = typeof dim?.iconGap === 'number' ? dim.iconGap : parseFloat(String(dim?.iconGap || '8')) || 8
  const iconSizeRaw = typeof (dim as any)?.iconSize === 'number' 
    ? (dim as any).iconSize 
    : typeof comp.icon?.size === 'number'
      ? comp.icon.size
      : 16

  const topPad = padding.top || 10
  const rightPad = padding.right || 16
  const bottomPad = padding.bottom || 10
  const leftPad = padding.left || 16

  const hasLeadingIcon = comp.anatomy?.leadingElement || comp.anatomy?.icon || comp.icon?.leading !== false
  const labelWidth = 80
  const totalContentWidth = (hasLeadingIcon ? iconSizeRaw + iconGapRaw : 0) + labelWidth
  const totalWidth = Math.max(leftPad + totalContentWidth + rightPad, 200)
  const totalHeight = Math.max(heightRaw, 40)

  // Layout coordinates for SVG
  const svgWidth = totalWidth + 140
  const svgHeight = totalHeight + 110
  const startX = 70
  const startY = 45

  const iconX = startX + leftPad
  const iconY = startY + (totalHeight - iconSizeRaw) / 2

  const labelX = hasLeadingIcon ? iconX + iconSizeRaw + iconGapRaw : startX + leftPad
  const labelY = startY + totalHeight / 2 + 4

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgWidth} ${svgHeight}" width="100%" height="${svgHeight}" style="max-width: 600px; font-family: Inter, system-ui, sans-serif;">
  <defs>
    <!-- Grid Pattern -->
    <pattern id="dot-grid" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="#e2e8f0" />
    </pattern>
    <!-- Arrowhead markers -->
    <marker id="arrow-start" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 5 L 10 1.5 L 10 8.5 z" fill="#64748b" />
    </marker>
    <marker id="arrow-end" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#64748b" />
    </marker>
    <marker id="arrow-blue" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
      <path d="M 0 2 L 8 5 L 0 8 z" fill="#2563eb" />
    </marker>
  </defs>

  <!-- Background Canvas -->
  <rect width="${svgWidth}" height="${svgHeight}" rx="8" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1" />
  <rect width="${svgWidth}" height="${svgHeight}" rx="8" fill="url(#dot-grid)" />

  <!-- Component Container (Bounding Box) -->
  <rect 
    x="${startX}" 
    y="${startY}" 
    width="${totalWidth}" 
    height="${totalHeight}" 
    rx="6" 
    fill="#ffffff" 
    stroke="#0f172a" 
    stroke-width="1.5" 
  />

  <!-- Padding Zone Overlays (semi-transparent purple/blue) -->
  <!-- Top Padding -->
  <rect x="${startX}" y="${startY}" width="${totalWidth}" height="${topPad}" fill="rgba(99, 102, 241, 0.12)" stroke="rgba(99, 102, 241, 0.3)" stroke-width="0.5" stroke-dasharray="2 2" />
  <!-- Bottom Padding -->
  <rect x="${startX}" y="${startY + totalHeight - bottomPad}" width="${totalWidth}" height="${bottomPad}" fill="rgba(99, 102, 241, 0.12)" stroke="rgba(99, 102, 241, 0.3)" stroke-width="0.5" stroke-dasharray="2 2" />
  <!-- Left Padding -->
  <rect x="${startX}" y="${startY + topPad}" width="${leftPad}" height="${totalHeight - topPad - bottomPad}" fill="rgba(99, 102, 241, 0.12)" stroke="rgba(99, 102, 241, 0.3)" stroke-width="0.5" stroke-dasharray="2 2" />
  <!-- Right Padding -->
  <rect x="${startX + totalWidth - rightPad}" y="${startY + topPad}" width="${rightPad}" height="${totalHeight - topPad - bottomPad}" fill="rgba(99, 102, 241, 0.12)" stroke="rgba(99, 102, 241, 0.3)" stroke-width="0.5" stroke-dasharray="2 2" />

  ${hasLeadingIcon ? `
  <!-- Leading Icon Bounding Box -->
  <rect 
    x="${iconX}" 
    y="${iconY}" 
    width="${iconSizeRaw}" 
    height="${iconSizeRaw}" 
    rx="2" 
    fill="rgba(37, 99, 235, 0.08)" 
    stroke="#2563eb" 
    stroke-width="1" 
    stroke-dasharray="2 2"
  />
  <circle cx="${iconX + iconSizeRaw / 2}" cy="${iconY + iconSizeRaw / 2}" r="${iconSizeRaw / 3}" fill="#2563eb" opacity="0.6" />

  <!-- Icon-to-Label Gap Marker -->
  <rect 
    x="${iconX + iconSizeRaw}" 
    y="${startY + topPad}" 
    width="${iconGapRaw}" 
    height="${totalHeight - topPad - bottomPad}" 
    fill="rgba(245, 158, 11, 0.15)" 
    stroke="rgba(245, 158, 11, 0.4)" 
    stroke-width="0.5"
  />
  <text x="${iconX + iconSizeRaw + iconGapRaw / 2}" y="${startY + totalHeight + 15}" font-size="9" fill="#d97706" text-anchor="middle" font-weight="600">${iconGapRaw}px gap</text>
  ` : ''}

  <!-- Label Placeholder -->
  <text x="${labelX}" y="${labelY}" font-size="13" font-weight="600" fill="#0f172a">${comp.name} Label</text>

  <!-- Dimension Lines & Callouts -->
  <!-- Total Width (Top) -->
  <line x1="${startX}" y1="${startY - 16}" x2="${startX + totalWidth}" y2="${startY - 16}" stroke="#64748b" stroke-width="1" marker-start="url(#arrow-start)" marker-end="url(#arrow-end)" />
  <text x="${startX + totalWidth / 2}" y="${startY - 22}" font-size="11" fill="#475569" text-anchor="middle" font-weight="600">Total Width: ${totalWidth}px</text>

  <!-- Total Height (Left) -->
  <line x1="${startX - 20}" y1="${startY}" x2="${startX - 20}" y2="${startY + totalHeight}" stroke="#64748b" stroke-width="1" marker-start="url(#arrow-start)" marker-end="url(#arrow-end)" />
  <text x="${startX - 26}" y="${startY + totalHeight / 2 + 4}" font-size="11" fill="#475569" text-anchor="end" font-weight="600">${totalHeight}px</text>

  <!-- Left & Right Padding Labels -->
  <text x="${startX + leftPad / 2}" y="${startY + totalHeight + 15}" font-size="9" fill="#4338ca" text-anchor="middle" font-weight="600">${leftPad}px L</text>
  <text x="${startX + totalWidth - rightPad / 2}" y="${startY + totalHeight + 15}" font-size="9" fill="#4338ca" text-anchor="middle" font-weight="600">${rightPad}px R</text>

  <!-- Top & Bottom Padding Labels (Right side) -->
  <text x="${startX + totalWidth + 12}" y="${startY + topPad / 2 + 3}" font-size="9" fill="#4338ca" text-anchor="start" font-weight="600">${topPad}px Top</text>
  <text x="${startX + totalWidth + 12}" y="${startY + totalHeight - bottomPad / 2 + 3}" font-size="9" fill="#4338ca" text-anchor="start" font-weight="600">${bottomPad}px Bottom</text>
</svg>`
}

