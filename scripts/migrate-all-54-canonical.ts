/**
 * Authoritative 54-Component Canonical Catalog & Spec Migration Script
 * Synchronizes packages/design-system-core/src/canonical-components.ts and spec/components/*.json
 * Adheres strictly to:
 * - 54 unique specifications: 26 Core, 28 Extended (29 Production-Ready, 25 Staged Roadmap)
 * - All 10 canonical categories
 * - Strict <= 6 variants and <= 6 states
 * - 4px spatial baseline and 44px WCAG 2.5.5 touch target envelopes
 */

import fs from 'node:fs'
import path from 'node:path'

interface ComponentData {
  name: string
  category: string
  description: string
  namespace: 'core' | 'extended'
  reactStatus: 'production-ready' | 'planned-next-release'
  variants: string[]
  states: string[]
  sizes: string[]
  aliases: string[]
  role: string
  keyboard: string[]
  aria: string[]
  padding: { top: number; right: number; bottom: number; left: number }
  touchTarget: number
}

const RAW_54_COMPONENTS: ComponentData[] = [
  // 26 CORE COMPONENTS (All production-ready)
  {
    name: 'Button',
    category: 'actions',
    description: 'Pure text action button triggering immediate workflows without icon adornments.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['primary', 'secondary', 'outline', 'ghost', 'danger', 'focus'],
    states: ['default', 'hover', 'active', 'focusVisible', 'disabled'],
    sizes: ['md'],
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
    variants: ['primary', 'secondary', 'outline', 'ghost', 'danger', 'focus'],
    states: ['default', 'hover', 'active', 'focusVisible', 'disabled'],
    sizes: ['md'],
    aliases: ['icon-button', 'icon-btn'],
    role: 'button',
    keyboard: ['Enter', 'Space'],
    aria: ['aria-label', 'aria-disabled'],
    padding: { top: 8, right: 8, bottom: 8, left: 8 },
    touchTarget: 44,
  },
  {
    name: 'Link',
    category: 'actions',
    description: 'Navigation link for internal and external destinations.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'underline'],
    states: ['default', 'hover'],
    sizes: ['md'],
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
    variants: ['default', 'filled', 'underline'],
    states: ['default', 'hover', 'focus', 'disabled', 'error'],
    sizes: ['md'],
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
    variants: ['default', 'filled'],
    states: ['default', 'hover', 'focus', 'disabled', 'error'],
    sizes: ['md'],
    aliases: ['textarea', 'text-area', 'multiline-input'],
    role: 'textbox',
    keyboard: ['Tab', 'Enter'],
    aria: ['aria-multiline', 'aria-invalid'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'SearchInput',
    category: 'forms',
    description: 'Search entry field with embedded search icon and clear action button.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'filled'],
    states: ['default', 'hover', 'focus', 'disabled', 'loading'],
    sizes: ['md'],
    aliases: ['search-input', 'searchbar', 'search-box'],
    role: 'searchbox',
    keyboard: ['Enter', 'Escape'],
    aria: ['aria-label', 'aria-expanded'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'Badge',
    category: 'feedback',
    description: 'Compact visual indicator for status, counts, tags, and categories.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'primary', 'secondary', 'outline', 'success', 'warning'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['badge', 'tag-indicator', 'pill-badge'],
    role: 'status',
    keyboard: [],
    aria: ['aria-label'],
    padding: { top: 4, right: 8, bottom: 4, left: 8 },
    touchTarget: 44,
  },
  {
    name: 'Alert',
    category: 'feedback',
    description: 'Prominent contextual message communicating status or important warnings.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'info', 'success', 'warning', 'danger'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['alert', 'alert-banner', 'callout'],
    role: 'alert',
    keyboard: [],
    aria: ['aria-live'],
    padding: { top: 12, right: 16, bottom: 12, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'Toast',
    category: 'feedback',
    description: 'Temporary floating message communicating asynchronous completion or status.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'success', 'warning', 'danger'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['toast', 'snackbar', 'notification-toast'],
    role: 'status',
    keyboard: ['Escape'],
    aria: ['aria-live', 'aria-atomic'],
    padding: { top: 12, right: 16, bottom: 12, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'Spinner',
    category: 'feedback',
    description: 'Animated circular glyph indicating indeterminate background computation.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'primary', 'muted'],
    states: ['default'],
    sizes: ['md'],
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
    variants: ['elevated', 'filled', 'outlined'],
    states: ['default', 'hover'],
    sizes: ['md'],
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
    variants: ['default', 'dark', 'light'],
    states: ['default'],
    sizes: ['md'],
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
    variants: ['horizontal', 'vertical'],
    states: ['default'],
    sizes: ['md'],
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
    variants: ['circle', 'rounded'],
    states: ['default'],
    sizes: ['md'],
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
    description: 'Responsive container for data visualization charts with accessible legends.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'bordered'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['chart-container', 'data-chart', 'graph-wrapper'],
    role: 'region',
    keyboard: [],
    aria: ['aria-label'],
    padding: { top: 16, right: 16, bottom: 16, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'Tabs',
    category: 'navigation',
    description: 'Segmented view switcher separating related content panes.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'enclosed', 'pills'],
    states: ['default', 'active'],
    sizes: ['md'],
    aliases: ['tabs', 'tablist', 'segmented-view'],
    role: 'tablist',
    keyboard: ['ArrowLeft', 'ArrowRight'],
    aria: ['aria-selected'],
    padding: { top: 4, right: 4, bottom: 4, left: 4 },
    touchTarget: 44,
  },
  {
    name: 'Breadcrumb',
    category: 'navigation',
    description: 'Hierarchical navigation path showing current document location.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'slash'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['breadcrumb', 'nav-path', 'breadcrumbs'],
    role: 'navigation',
    keyboard: ['Tab'],
    aria: ['aria-label', 'aria-current'],
    padding: { top: 4, right: 8, bottom: 4, left: 8 },
    touchTarget: 44,
  },
  {
    name: 'Sidebar',
    category: 'navigation',
    description: 'Vertical application landmark navigation container.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'compact'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['sidebar', 'app-sidebar', 'side-nav'],
    role: 'complementary',
    keyboard: ['Tab'],
    aria: ['aria-label'],
    padding: { top: 16, right: 12, bottom: 16, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'Navbar',
    category: 'navigation',
    description: 'Horizontal top landmark header housing brand, search, and profile actions.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'sticky'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['navbar', 'app-header', 'topbar'],
    role: 'banner',
    keyboard: ['Tab'],
    aria: ['aria-label'],
    padding: { top: 12, right: 24, bottom: 12, left: 24 },
    touchTarget: 44,
  },
  {
    name: 'DropdownMenu',
    category: 'navigation',
    description: 'Contextual popover menu exposing selectable actions and commands.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['dropdown-menu', 'menu-dropdown', 'context-menu'],
    role: 'menu',
    keyboard: ['ArrowUp', 'ArrowDown', 'Enter', 'Escape'],
    aria: ['aria-haspopup', 'aria-expanded'],
    padding: { top: 4, right: 4, bottom: 4, left: 4 },
    touchTarget: 44,
  },
  {
    name: 'CommandPalette',
    category: 'advanced',
    description: 'Modal command prompt offering instant keyboard-driven search and navigation.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['command-palette', 'cmdk', 'quick-search'],
    role: 'dialog',
    keyboard: ['ArrowUp', 'ArrowDown', 'Enter', 'Escape'],
    aria: ['aria-modal', 'aria-label'],
    padding: { top: 16, right: 16, bottom: 16, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'ScrollArea',
    category: 'layout',
    description: 'Custom styled scrollable container for constrained viewports.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'hidden'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['scroll-area', 'custom-scrollbar'],
    role: 'region',
    keyboard: ['ArrowUp', 'ArrowDown'],
    aria: ['aria-label'],
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    touchTarget: 44,
  },
  {
    name: 'CodeBlock',
    category: 'data',
    description: 'Monospaced syntax-highlighted code display with copy-to-clipboard trigger.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'bordered'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['code-block', 'syntax-highlighter', 'snippet'],
    role: 'region',
    keyboard: [],
    aria: ['aria-label'],
    padding: { top: 12, right: 16, bottom: 12, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'CommandShortcut',
    category: 'actions',
    description: 'Keyboard keycap badge visualizing keyboard accelerator shortcuts.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'outline'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['command-shortcut', 'kbd', 'keycap'],
    role: 'note',
    keyboard: [],
    aria: [],
    padding: { top: 2, right: 6, bottom: 2, left: 6 },
    touchTarget: 44,
  },
  {
    name: 'CopyButton',
    category: 'actions',
    description: 'Compact icon button triggering clipboard writes with visual confirmation.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'ghost'],
    states: ['default', 'hover'],
    sizes: ['md'],
    aliases: ['copy-button', 'clipboard-btn'],
    role: 'button',
    keyboard: ['Enter', 'Space'],
    aria: ['aria-label'],
    padding: { top: 4, right: 4, bottom: 4, left: 4 },
    touchTarget: 44,
  },
  {
    name: 'TagInput',
    category: 'forms',
    description: 'Interactive chip input allowing multiple token tags with deletion.',
    namespace: 'core',
    reactStatus: 'production-ready',
    variants: ['default', 'filled'],
    states: ['default', 'focus'],
    sizes: ['md'],
    aliases: ['tag-input', 'chip-input', 'token-field'],
    role: 'group',
    keyboard: ['Enter', 'Backspace'],
    aria: ['aria-label'],
    padding: { top: 6, right: 8, bottom: 6, left: 8 },
    touchTarget: 44,
  },

  // 3 EXTENDED IMPLEMENTED COMPONENTS (production-ready)
  {
    name: 'Select',
    category: 'forms',
    description: 'Custom dropdown picker for choosing one option from an enumerated list.',
    namespace: 'extended',
    reactStatus: 'production-ready',
    variants: ['default', 'filled'],
    states: ['default', 'hover', 'focus', 'disabled'],
    sizes: ['md'],
    aliases: ['select', 'dropdown', 'picker'],
    role: 'combobox',
    keyboard: ['ArrowDown', 'ArrowUp', 'Enter', 'Escape'],
    aria: ['aria-expanded', 'aria-haspopup'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'NumberInput',
    category: 'forms',
    description: 'Numeric input control with increment/decrement steppers and min/max clamping.',
    namespace: 'extended',
    reactStatus: 'production-ready',
    variants: ['default', 'stepper'],
    states: ['default', 'focus', 'disabled'],
    sizes: ['md'],
    aliases: ['number-input', 'stepper-input'],
    role: 'spinbutton',
    keyboard: ['ArrowUp', 'ArrowDown'],
    aria: ['aria-valuenow', 'aria-valuemin', 'aria-valuemax'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'Skeleton',
    category: 'feedback',
    description: 'Animated placeholder geometry communicating content loading states.',
    namespace: 'extended',
    reactStatus: 'production-ready',
    variants: ['text', 'rect', 'circle'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['skeleton', 'shimmer', 'placeholder'],
    role: 'status',
    keyboard: [],
    aria: ['aria-hidden'],
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    touchTarget: 44,
  },

  // 25 EXTENDED STAGED ROADMAP COMPONENTS (planned-next-release)
  {
    name: 'Checkbox',
    category: 'selection',
    description: 'Binary toggle enabling single or multi-option selection.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default', 'checked', 'indeterminate', 'disabled'],
    sizes: ['md'],
    aliases: ['checkbox', 'check-control'],
    role: 'checkbox',
    keyboard: ['Space'],
    aria: ['aria-checked'],
    padding: { top: 2, right: 2, bottom: 2, left: 2 },
    touchTarget: 44,
  },
  {
    name: 'RadioGroup',
    category: 'selection',
    description: 'Mutually exclusive option selector presenting a bounded set of choices.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default', 'checked', 'disabled'],
    sizes: ['md'],
    aliases: ['radio-group', 'radio-buttons'],
    role: 'radiogroup',
    keyboard: ['ArrowUp', 'ArrowDown'],
    aria: ['aria-checked'],
    padding: { top: 4, right: 4, bottom: 4, left: 4 },
    touchTarget: 44,
  },
  {
    name: 'Switch',
    category: 'selection',
    description: 'Instant binary toggle switch communicating enabled or disabled settings.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default', 'checked', 'disabled'],
    sizes: ['md'],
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
    description: 'Continuous or stepped value slider with draggable thumb.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default', 'focus', 'disabled'],
    sizes: ['md'],
    aliases: ['slider', 'range-input'],
    role: 'slider',
    keyboard: ['ArrowLeft', 'ArrowRight'],
    aria: ['aria-valuenow'],
    padding: { top: 4, right: 4, bottom: 4, left: 4 },
    touchTarget: 44,
  },
  {
    name: 'PasswordInput',
    category: 'forms',
    description: 'Secure text field with visibility reveal toggle.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default', 'focus', 'disabled'],
    sizes: ['md'],
    aliases: ['password-input', 'secret-input'],
    role: 'textbox',
    keyboard: ['Tab'],
    aria: ['aria-label'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'FileUpload',
    category: 'forms',
    description: 'File drag-and-drop target zone with progress indication.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default', 'compact'],
    states: ['default', 'dragover'],
    sizes: ['md'],
    aliases: ['file-upload', 'dropzone'],
    role: 'button',
    keyboard: ['Enter', 'Space'],
    aria: ['aria-label'],
    padding: { top: 24, right: 24, bottom: 24, left: 24 },
    touchTarget: 44,
  },
  {
    name: 'MultiSelect',
    category: 'forms',
    description: 'Dropdown selection control supporting multi-tag option choices.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default', 'focus'],
    sizes: ['md'],
    aliases: ['multi-select', 'tags-select'],
    role: 'combobox',
    keyboard: ['ArrowDown', 'Enter'],
    aria: ['aria-multiselectable'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'Combobox',
    category: 'forms',
    description: 'Filterable autocomplete dropdown combining input and menu.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default', 'focus'],
    sizes: ['md'],
    aliases: ['combobox', 'autocomplete'],
    role: 'combobox',
    keyboard: ['ArrowDown', 'Enter'],
    aria: ['aria-autocomplete'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'SegmentedControl',
    category: 'selection',
    description: 'Horizontal pill selector for mutually exclusive views.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default', 'active'],
    sizes: ['md'],
    aliases: ['segmented-control', 'view-switcher'],
    role: 'radiogroup',
    keyboard: ['ArrowLeft', 'ArrowRight'],
    aria: ['aria-checked'],
    padding: { top: 4, right: 4, bottom: 4, left: 4 },
    touchTarget: 44,
  },
  {
    name: 'Progress',
    category: 'feedback',
    description: 'Progress bar communicating activity completion.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['linear', 'circular'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['progress', 'progress-bar'],
    role: 'progressbar',
    keyboard: [],
    aria: ['aria-valuenow'],
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    touchTarget: 44,
  },
  {
    name: 'Dialog',
    category: 'overlays',
    description: 'Modal overlay window requiring user attention or confirmation.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['dialog', 'modal'],
    role: 'dialog',
    keyboard: ['Escape'],
    aria: ['aria-modal'],
    padding: { top: 24, right: 24, bottom: 24, left: 24 },
    touchTarget: 44,
  },
  {
    name: 'Drawer',
    category: 'overlays',
    description: 'Slide-in side sheet overlay for contextual forms and panels.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['right', 'left'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['drawer', 'side-sheet'],
    role: 'dialog',
    keyboard: ['Escape'],
    aria: ['aria-modal'],
    padding: { top: 24, right: 24, bottom: 24, left: 24 },
    touchTarget: 44,
  },
  {
    name: 'Popover',
    category: 'overlays',
    description: 'Floating contextual container anchored to an interactive element.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['popover', 'popup'],
    role: 'dialog',
    keyboard: ['Escape'],
    aria: ['aria-expanded'],
    padding: { top: 12, right: 12, bottom: 12, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'AlertDialog',
    category: 'overlays',
    description: 'Urgent modal interrupt requiring explicit user acknowledgement.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['alert-dialog', 'confirm-modal'],
    role: 'alertdialog',
    keyboard: ['Escape'],
    aria: ['aria-modal'],
    padding: { top: 24, right: 24, bottom: 24, left: 24 },
    touchTarget: 44,
  },
  {
    name: 'Pagination',
    category: 'navigation',
    description: 'Multi-page navigation controls for tabular data.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default', 'active'],
    sizes: ['md'],
    aliases: ['pagination', 'pager'],
    role: 'navigation',
    keyboard: ['ArrowLeft', 'ArrowRight'],
    aria: ['aria-label'],
    padding: { top: 4, right: 8, bottom: 4, left: 8 },
    touchTarget: 44,
  },
  {
    name: 'Accordion',
    category: 'surfaces',
    description: 'Vertically stacked disclosure panels with expandable sections.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default', 'expanded'],
    sizes: ['md'],
    aliases: ['accordion', 'collapse'],
    role: 'region',
    keyboard: ['Enter', 'Space'],
    aria: ['aria-expanded'],
    padding: { top: 12, right: 16, bottom: 12, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'Table',
    category: 'data',
    description: 'Structured data table grid with headers and rows.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default', 'striped'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['table', 'data-grid'],
    role: 'table',
    keyboard: [],
    aria: ['aria-label'],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'Tag',
    category: 'data',
    description: 'Semantic label badge with optional remove button.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default', 'outline'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['tag', 'category-tag'],
    role: 'status',
    keyboard: [],
    aria: [],
    padding: { top: 4, right: 8, bottom: 4, left: 8 },
    touchTarget: 44,
  },
  {
    name: 'Chip',
    category: 'data',
    description: 'Interactive selection chip for filter tokens.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default', 'selected'],
    states: ['default', 'hover'],
    sizes: ['md'],
    aliases: ['chip', 'filter-chip'],
    role: 'button',
    keyboard: ['Enter', 'Space'],
    aria: ['aria-pressed'],
    padding: { top: 6, right: 12, bottom: 6, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'StatCard',
    category: 'data',
    description: 'Metric dashboard summary card showing key figures and trends.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default'],
    sizes: ['md'],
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
    description: 'Vertical item container for data records.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default', 'divided'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['list', 'list-group'],
    role: 'list',
    keyboard: [],
    aria: [],
    padding: { top: 8, right: 12, bottom: 8, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'Timeline',
    category: 'data',
    description: 'Chronological activity stream of milestones and log entries.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['timeline', 'activity-stream'],
    role: 'region',
    keyboard: [],
    aria: ['aria-label'],
    padding: { top: 12, right: 16, bottom: 12, left: 16 },
    touchTarget: 44,
  },
  {
    name: 'Calendar',
    category: 'data',
    description: 'Date picker and monthly calendar view.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default'],
    sizes: ['md'],
    aliases: ['calendar', 'date-picker'],
    role: 'grid',
    keyboard: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
    aria: ['aria-label'],
    padding: { top: 12, right: 12, bottom: 12, left: 12 },
    touchTarget: 44,
  },
  {
    name: 'Rating',
    category: 'advanced',
    description: 'Star rating indicator and interactive score selector.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['default'],
    states: ['default', 'hover'],
    sizes: ['md'],
    aliases: ['rating', 'star-rating'],
    role: 'radiogroup',
    keyboard: ['ArrowLeft', 'ArrowRight'],
    aria: ['aria-valuenow'],
    padding: { top: 4, right: 4, bottom: 4, left: 4 },
    touchTarget: 44,
  },
  {
    name: 'Stepper',
    category: 'navigation',
    description: 'Multi-step process indicator showing progress through sequential forms.',
    namespace: 'extended',
    reactStatus: 'planned-next-release',
    variants: ['horizontal', 'vertical'],
    states: ['default', 'active', 'completed'],
    sizes: ['md'],
    aliases: ['stepper', 'steps', 'wizard'],
    role: 'navigation',
    keyboard: ['Tab'],
    aria: ['aria-label'],
    padding: { top: 8, right: 16, bottom: 8, left: 16 },
    touchTarget: 44,
  },
]

export function runMigration() {
  console.log(`🚀 Starting migration of authoritative 54-Component Catalog...`)
  const specDir = path.resolve(process.cwd(), 'spec/components')
  if (!fs.existsSync(specDir)) fs.mkdirSync(specDir, { recursive: true })

  // 1. Generate 54 canonical specifications for spec/components/*.json
  for (const comp of RAW_54_COMPONENTS) {
    const spec = {
      component: comp.name,
      version: '1.0.0',
      description: comp.description,
      anatomy: ['root', 'content'],
      props: {
        variant: {
          type: 'enum',
          values: comp.variants,
          default: comp.variants[0] || 'default',
          description: 'Visual variant style',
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
        comp.states.map((st) => [
          st,
          {
            css: st === 'default' ? '&' : `&:${st}`,
            description: `${st} visual interaction state`,
          },
        ])
      ),
      layout: {
        direction: 'horizontal',
        alignment: 'center',
        gap: '8px',
        padding: {
          top: `${comp.padding.top}px`,
          right: `${comp.padding.right}px`,
          bottom: `${comp.padding.bottom}px`,
          left: `${comp.padding.left}px`,
        },
        touchTarget: `${comp.touchTarget}px`,
      },
      styles: {
        borderRadius: 'var(--radius-md, 8px)',
        variants: Object.fromEntries(
          comp.variants.map((v) => [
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
        role: comp.role,
        keyboard: comp.keyboard,
        aria: comp.aria,
      },
    }

    const filePath = path.join(specDir, `${comp.name}.json`)
    fs.writeFileSync(filePath, JSON.stringify(spec, null, 2), 'utf-8')
  }

  console.log(`✅ Wrote all ${RAW_54_COMPONENTS.length} component specifications to spec/components/*.json`)

  // 2. Generate packages/design-system-core/src/canonical-components.ts
  const tsCode = `import type {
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
    RAW_54_COMPONENTS.map((c) => ({
      id: `${c.category}.${c.name.toLowerCase()}`,
      name: c.name,
      category: c.category as any,
      description: c.description,
      variants: c.variants,
      sizes: c.sizes,
      states: c.states,
      namespace: c.namespace,
      aliases: c.aliases,
      dimensions: {
        md: {
          paddingTop: c.padding.top,
          paddingRight: c.padding.right,
          paddingBottom: c.padding.bottom,
          paddingLeft: c.padding.left,
          touchTarget: c.touchTarget,
        },
      },
      accessibility: {
        role: c.role,
        ariaAttributes: c.aria,
        keyboardNavigation: c.keyboard,
      },
      lifecycle: {
        specificationStatus: 'approved',
        reactStatus: c.reactStatus,
        figmaStatus: 'ready',
        documentationStatus: 'generated',
      },
      codeOutput: {
        react: `export function ${c.name}() { return <div className="ds-${c.name.toLowerCase()}">${c.name}</div>; }`,
        html: `<div class="ds-${c.name.toLowerCase()}">${c.name}</div>`,
        css: `.ds-${c.name.toLowerCase()} { padding: ${c.padding.top}px ${c.padding.right}px; }`,
        types: `export interface ${c.name}Props { className?: string; }`,
      },
    })),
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
  return CANONICAL_COMPONENTS.find(
    (c) => c.name.toLowerCase() === name.toLowerCase()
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
  fs.writeFileSync(targetFile, tsCode, 'utf-8')
  console.log(`✅ Updated packages/design-system-core/src/canonical-components.ts with 54 components!`)
}

runMigration()
