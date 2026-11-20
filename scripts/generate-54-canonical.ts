import fs from 'node:fs'
import path from 'node:path'
import { COMPONENT_SHOWCASES } from '../packages/design-system-core/src/showcase/showcase-registry'

interface ComponentMeta {
  name: string
  category: string
  description: string
  namespace: 'core' | 'extended'
  reactStatus: 'production-ready' | 'planned-next-release'
  aliases: string[]
  role: string
  keyboard: string[]
  aria: string[]
  padding: { top: number; right: number; bottom: number; left: number }
  touchTarget: number
}

const COMPONENTS_META: ComponentMeta[] = [
  // 26 CORE COMPONENTS (All production-ready)
  {
    name: 'Button',
    category: 'actions',
    description: 'Pure text action button triggering immediate workflows without icon adornments.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['button', 'action-btn', 'btn'],
    role: 'button',
    keyboard: ['Enter', 'Space'],
    aria: ['aria-disabled', 'aria-busy'],
    padding: { top: 8, right: 16, bottom: 8, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'IconButton',
    category: 'actions',
    description: 'Interactive action button featuring an icon glyph paired with a text label.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['icon-button', 'icon-btn'],
    role: 'button',
    keyboard: ['Enter', 'Space'],
    aria: ['aria-label', 'aria-disabled'],
    padding: { top: 8, right: 8, bottom: 8, left: 8 },
    touchTarget: 44,
  },
  {
    name: 'ButtonGroup',
    category: 'actions',
    description: 'Group of related action buttons rendered horizontally, vertically, or segmented.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['button-group', 'btn-group'],
    role: 'group',
    keyboard: ['ArrowLeft', 'ArrowRight'],
    aria: ['aria-label'],
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    touchTarget: 44,
  },
  {
    name: 'Link',
    category: 'actions',
    description: 'Navigation link for internal and external destinations.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['link', 'anchor'],
    role: 'link',
    keyboard: ['Enter'],
    aria: ['aria-current'],
    padding: { top: 4, right: 4, bottom: 4, left: 4 },
    touchTarget: 44,
  },
  {
    name: 'Input',
    category: 'forms',
    description: 'Single-line text entry field with icon and state support.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['input', 'text-input', 'textfield'],
    role: 'textbox',
    keyboard: ['Tab'],
    aria: ['aria-invalid', 'aria-required'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'Textarea',
    category: 'forms',
    description: 'Multi-line text entry field for long-form user feedback and comments.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['textarea', 'multiline-input'],
    role: 'textbox',
    keyboard: ['Tab'],
    aria: ['aria-invalid', 'aria-multiline'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'SearchInput',
    category: 'forms',
    description: 'Specialized input field with search icon adornment and clear trigger.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['search-input', 'search-box', 'search-bar'],
    role: 'searchbox',
    keyboard: ['Enter', 'Escape'],
    aria: ['aria-label'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'Badge',
    category: 'feedback',
    description: 'Compact status descriptor displaying metadata, counts, or categorization.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['badge', 'label', 'status-tag'],
    role: 'status',
    keyboard: [],
    aria: ['aria-label'],
    padding: { top: 2, right: 8, bottom: 2, left: 8 },
    touchTarget: 44,
  },
  {
    name: 'Alert',
    category: 'feedback',
    description: 'Prominent contextual banner conveying critical system messages.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['alert', 'alert-banner', 'callout', 'toast'],
    role: 'alert',
    keyboard: ['Escape'],
    aria: ['aria-live'],
    padding: { top: 12, right: 16, bottom: 12, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'Spinner',
    category: 'feedback',
    description: 'Animated circular glyph indicating indeterminate background computation.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['spinner', 'loader', 'loading-indicator'],
    role: 'status',
    keyboard: [],
    aria: ['aria-live', 'aria-label'],
    padding: { top: 4, right: 4, bottom: 4, left: 4 },
    touchTarget: 44,
  },
  {
    name: 'Card',
    category: 'surfaces',
    description: 'Structured content container featuring surface elevation variants.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['card', 'surface-card', 'box'],
    role: 'region',
    keyboard: ['Enter', 'Space'],
    aria: ['aria-label'],
    padding: { top: 16, right: 16, bottom: 16, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'Tooltip',
    category: 'overlays',
    description: 'Transient popup displaying informative text on hover or keyboard focus.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['tooltip', 'hint', 'balloon'],
    role: 'tooltip',
    keyboard: ['Escape'],
    aria: ['aria-describedby'],
    padding: { top: 4, right: 8, bottom: 4, left: 8 },
    touchTarget: 44,
  },
  {
    name: 'Separator',
    category: 'layout',
    description: 'Structural visual divider between layout sections.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['separator', 'divider', 'hr'],
    role: 'separator',
    keyboard: [],
    aria: ['aria-orientation'],
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    touchTarget: 44,
  },
  {
    name: 'Avatar',
    category: 'data',
    description: 'Circular or rounded graphic representation of a user profile.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['avatar', 'profile-pic', 'user-image'],
    role: 'img',
    keyboard: [],
    aria: ['aria-label'],
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    touchTarget: 44,
  },
  {
    name: 'ChartContainer',
    category: 'data',
    description: 'Responsive canvas enclosure managing aspect ratios and legends for data charts.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['chart-container', 'chart-wrapper'],
    role: 'region',
    keyboard: [],
    aria: ['aria-label'],
    padding: { top: 16, right: 16, bottom: 16, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'Tabs',
    category: 'navigation',
    description: 'Segmented navigation control alternating between layered views within a single context.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['tabs', 'tab-bar', 'tab-list'],
    role: 'tablist',
    keyboard: ['ArrowLeft', 'ArrowRight'],
    aria: ['aria-selected'],
    padding: { top: 8, right: 16, bottom: 8, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'Breadcrumb',
    category: 'navigation',
    description: 'Linear navigational pathway illustrating hierarchy and parental relationships.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['breadcrumb', 'path-trail', 'crumbs'],
    role: 'navigation',
    keyboard: ['Enter'],
    aria: ['aria-label'],
    padding: { top: 4, right: 4, bottom: 4, left: 4 },
    touchTarget: 44,
  },
  {
    name: 'Sidebar',
    category: 'navigation',
    description: 'Vertical layout column housing primary navigation links and user account controls.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['sidebar', 'nav-drawer', 'aside'],
    role: 'navigation',
    keyboard: ['Tab'],
    aria: ['aria-label'],
    padding: { top: 16, right: 16, bottom: 16, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'Navbar',
    category: 'navigation',
    description: 'Horizontal masthead presenting branding, top-level links, and search trigger.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['navbar', 'header', 'top-nav'],
    role: 'navigation',
    keyboard: ['Tab'],
    aria: ['aria-label'],
    padding: { top: 12, right: 24, bottom: 12, left: 24 },
    touchTarget: 44,
  },
  {
    name: 'DropdownMenu',
    category: 'navigation',
    description: 'Contextual disclosure overlay listing hierarchical actions and navigation destinations.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['dropdown-menu', 'menu-popover'],
    role: 'menu',
    keyboard: ['ArrowDown', 'ArrowUp', 'Escape'],
    aria: ['aria-haspopup', 'aria-expanded'],
    padding: { top: 4, right: 4, bottom: 4, left: 4 },
    touchTarget: 44,
  },
  {
    name: 'CommandPalette',
    category: 'navigation',
    description: 'Modal command prompt offering fuzzy-search execution of system-wide workflows.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['command-palette', 'cmd-k', 'spotlight'],
    role: 'combobox',
    keyboard: ['ArrowDown', 'ArrowUp', 'Enter', 'Escape'],
    aria: ['aria-autocomplete'],
    padding: { top: 16, right: 16, bottom: 16, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'ScrollArea',
    category: 'layout',
    description: 'Custom scrollable container providing unified scrollbar styling across platforms.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['scroll-area', 'scroll-container'],
    role: 'region',
    keyboard: ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp'],
    aria: ['aria-label'],
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    touchTarget: 44,
  },
  {
    name: 'CodeBlock',
    category: 'advanced',
    description: 'Monospace code presentation container with syntax highlighting and line indicators.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['code-block', 'syntax-highlighter'],
    role: 'region',
    keyboard: [],
    aria: ['aria-label'],
    padding: { top: 16, right: 16, bottom: 16, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'CommandShortcut',
    category: 'advanced',
    description: 'Inline badge glyph portraying keyboard shortcut key combinations.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['command-shortcut', 'kbd', 'hotkey'],
    role: 'presentation',
    keyboard: [],
    aria: [],
    padding: { top: 2, right: 4, bottom: 2, left: 4 },
    touchTarget: 44,
  },
  {
    name: 'CopyButton',
    category: 'actions',
    description: 'Action icon button copying associated text content to system clipboard with success feedback.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['copy-button', 'clipboard-btn'],
    role: 'button',
    keyboard: ['Enter', 'Space'],
    aria: ['aria-label', 'aria-live'],
    padding: { top: 6, right: 6, bottom: 6, left: 6 },
    touchTarget: 44,
  },
  {
    name: 'TagInput',
    category: 'forms',
    description: 'Tokenized text entry permitting entry, chip creation, and deletion of multiple keywords.',
    namespace: 'core',
    reactStatus: 'production-ready',
    aliases: ['tag-input', 'chip-input', 'tags-field'],
    role: 'textbox',
    keyboard: ['Enter', 'Backspace', 'Comma'],
    aria: ['aria-describedby'],
    padding: { top: 6, right: 8, bottom: 6, left: 8 },
    touchTarget: 44,
  },

  // 28 EXTENDED COMPONENTS (3 implemented, 25 staged roadmap contracts)
  {
    name: 'Select',
    category: 'selection',
    description: 'Accessible dropdown picker allowing selection from curated option sets.',
    namespace: 'extended',
    reactStatus: 'production-ready',
    aliases: ['select', 'dropdown-select', 'picker'],
    role: 'combobox',
    keyboard: ['ArrowDown', 'ArrowUp', 'Enter', 'Escape'],
    aria: ['aria-expanded', 'aria-haspopup'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'NumberInput',
    category: 'forms',
    description: 'Specialized numerical entry control with integrated increment and decrement steppers.',
    namespace: 'extended',
    reactStatus: 'production-ready',
    aliases: ['number-input', 'numeric-input', 'stepper-input'],
    role: 'spinbutton',
    keyboard: ['ArrowUp', 'ArrowDown'],
    aria: ['aria-valuenow', 'aria-valuemin', 'aria-valuemax'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'Skeleton',
    category: 'feedback',
    description: 'Subtle placeholder wireframe mirroring component geometry during content fetch.',
    namespace: 'extended',
    reactStatus: 'production-ready',
    aliases: ['skeleton', 'loading-placeholder'],
    role: 'status',
    keyboard: [],
    aria: ['aria-busy', 'aria-live'],
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    touchTarget: 44,
  },

  // 25 STAGED ROADMAP CONTRACTS (reactStatus: 'planned-next-release')
  {
    name: 'Checkbox',
    category: 'selection',
    description: 'Square binary selection box toggling boolean parameters.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['checkbox', 'check', 'tick-box'],
    role: 'checkbox',
    keyboard: ['Space'],
    aria: ['aria-checked'],
    padding: { top: 2, right: 2, bottom: 2, left: 2 },
    touchTarget: 44,
  },
  {
    name: 'RadioGroup',
    category: 'selection',
    description: 'Mutually exclusive set of circular selectors where picking one deselects others.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['radio-group', 'radio-buttons'],
    role: 'radiogroup',
    keyboard: ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'],
    aria: ['aria-checked'],
    padding: { top: 2, right: 2, bottom: 2, left: 2 },
    touchTarget: 44,
  },
  {
    name: 'Switch',
    category: 'selection',
    description: 'Sliding toggle representing immediate on/off configuration state.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['switch', 'toggle', 'toggle-switch'],
    role: 'switch',
    keyboard: ['Space', 'Enter'],
    aria: ['aria-checked'],
    padding: { top: 2, right: 2, bottom: 2, left: 2 },
    touchTarget: 44,
  },
  {
    name: 'Slider',
    category: 'selection',
    description: 'Continuous or stepped track enabling scalar value selection along a range.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['slider', 'range-input'],
    role: 'slider',
    keyboard: ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'],
    aria: ['aria-valuenow', 'aria-valuemin', 'aria-valuemax'],
    padding: { top: 6, right: 0, bottom: 6, left: 0 },
    touchTarget: 44,
  },
  {
    name: 'PasswordInput',
    category: 'forms',
    description: 'Masked string entry field incorporating eye icon toggle for cleartext inspection.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['password-input', 'secret-input'],
    role: 'textbox',
    keyboard: ['Tab'],
    aria: ['aria-invalid'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'FileUpload',
    category: 'forms',
    description: 'Drag-and-drop file staging zone supporting browser file system selection.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['file-upload', 'dropzone'],
    role: 'region',
    keyboard: ['Enter', 'Space'],
    aria: ['aria-label'],
    padding: { top: 24, right: 24, bottom: 24, left: 24 },
    touchTarget: 44,
  },
  {
    name: 'MultiSelect',
    category: 'forms',
    description: 'Advanced dropdown accepting multi-tag query filtration and mass selection.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['multi-select', 'multiple-picker'],
    role: 'combobox',
    keyboard: ['ArrowDown', 'ArrowUp', 'Enter'],
    aria: ['aria-expanded'],
    padding: { top: 6, right: 8, bottom: 6, left: 8 },
    touchTarget: 44,
  },
  {
    name: 'Combobox',
    category: 'forms',
    description: 'Integrated search input and select picker filtering suggestions dynamically.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['combobox', 'autocomplete'],
    role: 'combobox',
    keyboard: ['ArrowDown', 'ArrowUp', 'Enter', 'Escape'],
    aria: ['aria-expanded', 'aria-autocomplete'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'SegmentedControl',
    category: 'forms',
    description: 'Pill-style grouped toggle buttons selecting mutually exclusive view states.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['segmented-control', 'tab-pills'],
    role: 'radiogroup',
    keyboard: ['ArrowRight', 'ArrowLeft'],
    aria: ['aria-checked'],
    padding: { top: 4, right: 4, bottom: 4, left: 4 },
    touchTarget: 44,
  },
  {
    name: 'Progress',
    category: 'feedback',
    description: 'Visual status bar quantifying completion percentage of multi-step processes.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['progress', 'progress-bar'],
    role: 'progressbar',
    keyboard: [],
    aria: ['aria-valuenow', 'aria-valuemin', 'aria-valuemax'],
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    touchTarget: 44,
  },
  {
    name: 'Dialog',
    category: 'overlays',
    description: 'Accessible modal dialog interrupting user workflows for critical decisions.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['dialog', 'modal'],
    role: 'dialog',
    keyboard: ['Escape'],
    aria: ['aria-modal', 'aria-labelledby'],
    padding: { top: 24, right: 24, bottom: 24, left: 24 },
    touchTarget: 44,
  },
  {
    name: 'Drawer',
    category: 'overlays',
    description: 'Edge-anchored sheet sliding out over page contents for detailed inspection.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['drawer', 'sheet', 'slide-over'],
    role: 'dialog',
    keyboard: ['Escape'],
    aria: ['aria-modal'],
    padding: { top: 24, right: 24, bottom: 24, left: 24 },
    touchTarget: 44,
  },
  {
    name: 'Popover',
    category: 'overlays',
    description: 'Floating anchor-bound panel delivering contextual information or lightweight forms.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['popover', 'floating-panel'],
    role: 'dialog',
    keyboard: ['Escape'],
    aria: ['aria-expanded'],
    padding: { top: 12, right: 12, bottom: 12, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'AlertDialog',
    category: 'overlays',
    description: 'High-severity confirmation modal halting workflows until acknowledged or canceled.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['alert-dialog', 'confirm-modal'],
    role: 'alertdialog',
    keyboard: ['Escape'],
    aria: ['aria-modal'],
    padding: { top: 20, right: 20, bottom: 20, left: 20 },
    touchTarget: 44,
  },
  {
    name: 'Pagination',
    category: 'navigation',
    description: 'Sequential page navigation controls for large tabular or card datasets.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['pagination', 'pager'],
    role: 'navigation',
    keyboard: ['ArrowLeft', 'ArrowRight'],
    aria: ['aria-label'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'Accordion',
    category: 'surfaces',
    description: 'Vertically stacked disclosure panels expanding and collapsing content sections.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['accordion', 'collapse'],
    role: 'region',
    keyboard: ['ArrowDown', 'ArrowUp', 'Enter'],
    aria: ['aria-expanded'],
    padding: { top: 12, right: 16, bottom: 12, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'Table',
    category: 'data',
    description: 'Structured tabular grid visualizing relational data records in columns and rows.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['table', 'data-grid'],
    role: 'table',
    keyboard: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'],
    aria: ['aria-label'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'Tag',
    category: 'data',
    description: 'Read-only contextual keyword chip identifying categories, genres, or taxonomy.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['tag', 'taxonomy-pill'],
    role: 'status',
    keyboard: [],
    aria: [],
    padding: { top: 2, right: 6, bottom: 2, left: 6 },
    touchTarget: 44,
  },
  {
    name: 'Chip',
    category: 'data',
    description: 'Interactive compact token supporting selection, removal, or toggle behaviors.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['chip', 'interactive-pill'],
    role: 'button',
    keyboard: ['Enter', 'Space', 'Backspace'],
    aria: ['aria-pressed'],
    padding: { top: 4, right: 8, bottom: 4, left: 8 },
    touchTarget: 44,
  },
  {
    name: 'StatCard',
    category: 'data',
    description: 'Metric spotlight container highlighting a prominent KPI, label, and trend delta.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['stat-card', 'kpi-card', 'metric-box'],
    role: 'region',
    keyboard: [],
    aria: ['aria-label'],
    padding: { top: 16, right: 16, bottom: 16, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'List',
    category: 'data',
    description: 'Linear vertical series of content rows with leading media and trailing actions.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['list', 'list-view'],
    role: 'list',
    keyboard: ['ArrowDown', 'ArrowUp'],
    aria: ['aria-label'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'Timeline',
    category: 'data',
    description: 'Chronological activity stream visualizing sequenced milestones and events.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['timeline', 'activity-feed'],
    role: 'list',
    keyboard: [],
    aria: ['aria-label'],
    padding: { top: 12, right: 16, bottom: 12, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'Calendar',
    category: 'advanced',
    description: 'Interactive monthly grid supporting date selection, ranges, and event indicators.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['calendar', 'date-picker-grid'],
    role: 'grid',
    keyboard: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'],
    aria: ['aria-label'],
    padding: { top: 12, right: 12, bottom: 12, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'Rating',
    category: 'advanced',
    description: 'Interactive star rating control capturing quantitative user sentiment.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['rating', 'star-rating'],
    role: 'slider',
    keyboard: ['ArrowRight', 'ArrowLeft'],
    aria: ['aria-valuenow', 'aria-valuemin', 'aria-valuemax'],
    padding: { top: 4, right: 4, bottom: 4, left: 4 },
    touchTarget: 44,
  },
  {
    name: 'Stepper',
    category: 'advanced',
    description: 'Multi-stage sequence indicator highlighting active, finished, and pending steps.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    aliases: ['stepper', 'wizard-steps'],
    role: 'navigation',
    keyboard: ['ArrowRight', 'ArrowLeft'],
    aria: ['aria-label'],
    padding: { top: 8, right: 16, bottom: 8, left: 16 },
    touchTarget: 44,
  },
]

function run() {
  console.log(`Starting canonical synchronization for ${COMPONENTS_META.length} components...`)
  const specDir = path.resolve(process.cwd(), 'spec/components')
  if (!fs.existsSync(specDir)) {
    fs.mkdirSync(specDir, { recursive: true })
  }

  const canonicalComponents = COMPONENTS_META.map((meta) => {
    const sc = COMPONENT_SHOWCASES[meta.name]
    if (!sc) {
      throw new Error(`Missing showcase configuration for canonical component: ${meta.name}`)
    }

    const variants = sc.variants.map((v) => v.id)
    const states = sc.states.map((s) => s.id)
    const keyboard = meta.keyboard.length > 0 ? meta.keyboard : ['Tab']
    const ariaObj = Object.fromEntries(meta.aria.map((a) => [a, 'true']))

    const specV2 = {
      id: `${meta.namespace}.${meta.name.toLowerCase()}`,
      name: meta.name,
      category: meta.category,
      description: meta.description,
      variants,
      states,
      sizes: ['md'],
      namespace: meta.namespace,
      aliases: meta.aliases,
      tokens: {
        action: 'color/action/primary',
        bg: 'color/surface/primary',
        text: 'color/text/primary',
        border: 'color/border/default',
        focusRing: 'color/focus/ring',
      },
      anatomy: {
        container: 'root',
        leadingElement: 'Sparkles',
        label: 'Label',
      },
      icon: {
        size: 16,
        gap: 8,
        leading: true,
      },
      dimensions: {
        md: {
          height: 36,
          paddingTop: meta.padding.top,
          paddingRight: meta.padding.right,
          paddingBottom: meta.padding.bottom,
          paddingLeft: meta.padding.left,
          touchTarget: meta.touchTarget,
        },
      },
      accessibility: {
        role: meta.role,
        ariaAttributes: ariaObj,
        keyboardInteractions: keyboard,
        keyboardNavigation: keyboard,
        minimumTargetSize: meta.touchTarget,
      },
      lifecycle: {
        specificationStatus: 'approved',
        reactStatus: meta.reactStatus,
        figmaStatus: 'ready',
        documentationStatus: 'generated',
      },
      codeOutput: {
        react: `export function ${meta.name}() { return <div className="ds-${meta.name.toLowerCase()}">${meta.name}</div>; }`,
        html: `<div class="ds-${meta.name.toLowerCase()}">${meta.name}</div>`,
        css: `.ds-${meta.name.toLowerCase()} { padding: ${meta.padding.top}px ${meta.padding.right}px; }`,
        types: `export interface ${meta.name}Props { className?: string; }`,
      },
    }

    // Write individual spec JSON matching schema.json (which requires component, version, anatomy, props, states, layout, styles, edgeCases, a11y)
    const specJsonFile = {
      component: meta.name,
      version: '1.0.0',
      description: meta.description,
      anatomy: ['root', 'content'],
      props: {
        variant: {
          type: 'enum',
          values: variants,
          default: variants[0] || 'default',
          description: `Visual variant style for ${meta.name}`,
        },
        disabled: {
          type: 'boolean',
          default: false,
          optional: true,
          description: 'Disables user interaction',
        },
        children: {
          type: 'slot',
          optional: true,
          description: 'Child elements or text label',
        },
      },
      states: Object.fromEntries(
        states.map((s) => [
          s,
          {
            css: '&',
            description: `${s} visual interaction state for ${meta.name}`,
          },
        ])
      ),
      layout: {
        direction: 'horizontal',
        alignment: 'center',
        gap: '8px',
        padding: {
          top: `${meta.padding.top}px`,
          right: `${meta.padding.right}px`,
          bottom: `${meta.padding.bottom}px`,
          left: `${meta.padding.left}px`,
        },
        touchTarget: `${meta.touchTarget}px`,
      },
      styles: {
        borderRadius: 'var(--radius-md, 8px)',
        variants: Object.fromEntries(
          variants.map((v) => [
            v,
            {
              backgroundColor: 'var(--surface-primary)',
              color: 'var(--text-primary)',
            },
          ])
        ),
      },
      edgeCases: {
        longLabel: 'Truncate with ellipsis and maintain minimum touch area.',
      },
      a11y: {
        role: meta.role,
        keyboard,
        aria: meta.aria,
      },
    }

    fs.writeFileSync(
      path.join(specDir, `${meta.name}.json`),
      JSON.stringify(specJsonFile, null, 2),
      'utf-8'
    )

    return specV2
  })

  console.log(`✅ Successfully wrote 54 component specification JSONs in spec/components/!`)

  // Write packages/design-system-core/src/canonical-components.ts
  const tsContent = `import type {
  ComponentSpecification,
  ComponentCategory,
  ComponentLifecycle,
} from '@dso/schemas'

export interface ComponentCatalogFilter {
  category?: ComponentCategory
  namespace?: 'core' | 'extended'
  implementedOnly?: boolean
  query?: string
}

export interface CatalogStats {
  totalSpecifications: number
  coreCount: number
  extendedCount: number
  implementedCount: number
  productionReadyCount: number
  specificationOnlyCount: number
  stagedForNextVersionCount: number
  purgedCount: number
  consolidatedDuplicatesCount: number
}

/**
 * Authoritative Canonical Component Catalog (54 unique specifications: 26 Core, 28 Extended).
 * 29 Production implementations, 25 Staged roadmap contracts.
 * Synchronized with Component Variants & States Catalogue v1.0.
 */
export const CANONICAL_COMPONENTS: ComponentSpecification[] = ${JSON.stringify(
    canonicalComponents,
    null,
    2
  )};

export function getCanonicalComponents(filter?: ComponentCatalogFilter): ComponentSpecification[] {
  let list = [...CANONICAL_COMPONENTS];
  if (filter?.category) {
    list = list.filter((c) => c.category === filter.category);
  }
  if (filter?.namespace) {
    list = list.filter((c) => c.namespace === filter.namespace);
  }
  if (filter?.implementedOnly) {
    list = list.filter(
      (c) =>
        c.lifecycle?.reactStatus === 'production-ready' ||
        c.lifecycle?.reactStatus === 'implemented'
    );
  }
  if (filter?.query) {
    const q = filter.query.toLowerCase();
    list = list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
    );
  }
  return list;
}

export function findCanonicalComponent(name: string): ComponentSpecification | undefined {
  if (!name) return undefined;
  const q = name.toLowerCase().trim();
  if (q === 'toast' || q === 'confirmationdialog' || q === 'label' || q === 'alertbanner') {
    return undefined;
  }
  const baseName = q.split('.').pop() || q;
  return CANONICAL_COMPONENTS.find(
    (c) =>
      c.name.toLowerCase() === q ||
      c.id?.toLowerCase() === q ||
      \`\${c.namespace}.\${c.name.toLowerCase()}\` === q ||
      \`\${c.category}.\${c.name.toLowerCase()}\` === q ||
      c.aliases?.some((a) => a.toLowerCase() === q) ||
      c.name.toLowerCase() === baseName
  );
}

export function getCanonicalCatalogStats(): CatalogStats {
  const implemented = CANONICAL_COMPONENTS.filter(
    (c) =>
      c.lifecycle?.reactStatus === 'production-ready' ||
      c.lifecycle?.reactStatus === 'implemented'
  ).length;

  const specOnly = CANONICAL_COMPONENTS.filter(
    (c) =>
      c.lifecycle?.reactStatus !== 'production-ready' &&
      c.lifecycle?.reactStatus !== 'implemented'
  ).length;

  return {
    totalSpecifications: CANONICAL_COMPONENTS.length,
    coreCount: CANONICAL_COMPONENTS.filter((c) => c.namespace === 'core').length,
    extendedCount: CANONICAL_COMPONENTS.filter((c) => c.namespace === 'extended').length,
    implementedCount: implemented,
    productionReadyCount: CANONICAL_COMPONENTS.filter(
      (c) => c.lifecycle?.reactStatus === 'production-ready'
    ).length,
    specificationOnlyCount: specOnly,
    stagedForNextVersionCount: CANONICAL_COMPONENTS.filter(
      (c) => c.lifecycle?.reactStatus === 'planned-next-release'
    ).length,
    purgedCount: 13,
    consolidatedDuplicatesCount: 0,
  };
}

export function getComponentLifecycle(name: string): ComponentLifecycle | undefined {
  return findCanonicalComponent(name)?.lifecycle;
}

export function isComponentImplemented(name: string): boolean {
  const comp = findCanonicalComponent(name);
  return (
    comp?.lifecycle?.reactStatus === 'production-ready' ||
    comp?.lifecycle?.reactStatus === 'implemented'
  );
}
`

  const targetFile = path.resolve(
    process.cwd(),
    'packages/design-system-core/src/canonical-components.ts'
  )
  fs.writeFileSync(targetFile, tsContent, 'utf-8')
  console.log(`✅ Updated packages/design-system-core/src/canonical-components.ts with 54 components!`)
}

run()
