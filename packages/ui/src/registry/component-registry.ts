import * as React from 'react'
import {
  Button,
  IconButton,
  Link,
  Input,
  Textarea,
  SearchInput,
  Badge,
  Alert,
  AlertTitle,
  AlertDescription,
  Toast,
  Spinner,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
  Separator,
  Avatar,
  ChartContainer,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarItem,
  Navbar,
  NavbarBrand,
  NavbarNav,
  NavbarActions,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  CommandPalette,
  ScrollArea,
  CodeBlock,
  CommandShortcut,
  CopyButton,
  TagInput,
  Select,
  NumberInput,
  Skeleton,
  ConfirmationDialog,
  Label,
  AlertBanner,
  Checkbox,
  Switch,
  RadioGroup,
  Chip,
  Progress,
  SegmentedControl,
} from '../index'

export type ComponentCategory =
  | 'actions'
  | 'forms'
  | 'selection'
  | 'navigation'
  | 'feedback'
  | 'surfaces'
  | 'overlays'
  | 'data'
  | 'layout'
  | 'advanced'

export interface ComponentLifecycle {
  specificationStatus: 'draft' | 'validated' | 'approved' | 'deprecated'
  reactStatus: 'not-implemented' | 'in-progress' | 'implemented' | 'tested' | 'production-ready' | 'planned-next-release'
  figmaStatus: 'not-supported' | 'ready' | 'publishing' | 'published' | 'out-of-sync' | 'failed'
  documentationStatus: 'not-generated' | 'generated' | 'validated' | 'out-of-sync'
}

export interface RegisteredComponent {
  id: string
  canonicalId?: string
  namespace?: 'core' | 'extended'
  name: string
  displayName: string
  category: ComponentCategory
  description: string
  component: React.ComponentType<any>
  defaultProps: Record<string, any>
  supportedVariants: string[]
  supportedSizes: string[]
  supportedStates: string[]
  aliases?: string[]
  lifecycle?: ComponentLifecycle
}

export const COMPONENT_REGISTRY: Record<string, RegisteredComponent> = {
  Button: {
    id: 'actions.button',
    name: 'Button',
    displayName: 'Button',
    category: 'actions',
    description: 'Primary interactive button triggering immediate actions or workflows.',
    component: Button,
    defaultProps: {
      children: 'Button',
      variant: 'primary',
      size: 'md',
    },
    supportedVariants: ['primary', 'secondary', 'outline', 'ghost', 'danger'],
    supportedSizes: ['sm', 'md', 'lg'],
    supportedStates: ['default', 'hover', 'focus', 'active', 'disabled', 'loading'],
  },

  IconButton: {
    id: 'actions.icon-button',
    name: 'IconButton',
    displayName: 'Icon Button',
    category: 'actions',
    description: 'Square compact button designed exclusively for icon-only interactions.',
    component: IconButton,
    defaultProps: {
      'aria-label': 'Icon action',
      variant: 'default',
      size: 'md',
    },
    supportedVariants: ['default', 'primary', 'secondary', 'outline', 'ghost', 'danger'],
    supportedSizes: ['sm', 'md', 'lg'],
    supportedStates: ['default', 'hover', 'focus', 'active', 'disabled'],
  },

  Link: {
    id: 'actions.link',
    name: 'Link',
    displayName: 'Link',
    category: 'actions',
    description: 'Navigation link for internal and external destinations.',
    component: Link,
    defaultProps: {
      href: '#',
      children: 'View documentation',
      variant: 'default',
      size: 'md',
    },
    supportedVariants: ['default', 'subtle', 'underline'],
    supportedSizes: ['sm', 'md', 'lg'],
    supportedStates: ['default', 'hover', 'focus', 'active'],
  },

  Input: {
    id: 'forms.input',
    name: 'Input',
    displayName: 'Text Input',
    category: 'forms',
    description: 'Single-line text entry field with icon and state support.',
    component: Input,
    defaultProps: {
      placeholder: 'Enter value...',
      inputSize: 'md',
    },
    supportedVariants: ['default', 'filled', 'flushed'],
    supportedSizes: ['sm', 'md', 'lg'],
    supportedStates: ['default', 'hover', 'focus', 'disabled', 'error'],
  },

  Textarea: {
    id: 'forms.textarea',
    name: 'Textarea',
    displayName: 'Textarea',
    category: 'forms',
    description: 'Multi-line text entry field for long-form user feedback and comments.',
    component: Textarea,
    defaultProps: {
      rows: 3,
      placeholder: 'Enter your message...',
    },
    supportedVariants: ['default', 'filled'],
    supportedSizes: ['sm', 'md', 'lg'],
    supportedStates: ['default', 'hover', 'focus', 'disabled', 'error'],
  },

  SearchInput: {
    id: 'forms.search-input',
    name: 'SearchInput',
    displayName: 'Search Input',
    category: 'forms',
    description: 'Search entry field with embedded search icon and clear action button.',
    component: SearchInput,
    defaultProps: {
      placeholder: 'Search resources...',
      inputSize: 'md',
    },
    supportedVariants: ['default', 'filled'],
    supportedSizes: ['sm', 'md', 'lg'],
    supportedStates: ['default', 'hover', 'focus', 'disabled', 'loading'],
  },

  Badge: {
    id: 'feedback.badge',
    name: 'Badge',
    displayName: 'Badge',
    category: 'feedback',
    description: 'Compact visual indicator for status, counts, tags, and categories.',
    component: Badge,
    defaultProps: {
      children: 'Badge',
      variant: 'default',
    },
    supportedVariants: ['default', 'primary', 'secondary', 'outline', 'success', 'warning', 'danger'],
    supportedSizes: ['sm', 'md'],
    supportedStates: ['default'],
  },

  Alert: {
    id: 'feedback.alert',
    name: 'Alert',
    displayName: 'Alert Banner',
    category: 'feedback',
    description: 'Prominent contextual message communicating status or important warnings.',
    component: Alert,
    defaultProps: {
      children: 'System notification: All telemetry services operational.',
      variant: 'default',
    },
    supportedVariants: ['default', 'info', 'success', 'warning', 'danger'],
    supportedSizes: ['md'],
    supportedStates: ['default'],
  },

  Toast: {
    id: 'feedback.toast',
    canonicalId: 'core.toast',
    namespace: 'core',
    name: 'Toast',
    displayName: 'Toast Notification',
    category: 'feedback',
    description: 'Temporary floating message communicating asynchronous completion or status.',
    component: Toast,
    defaultProps: {
      title: 'Success',
      description: 'Changes saved successfully to cloud storage.',
      variant: 'success',
    },
    supportedVariants: ['default', 'info', 'success', 'warning', 'danger'],
    supportedSizes: ['sm', 'md', 'lg'],
    supportedStates: ['default'],
    aliases: ['component.toast', 'toast'],
    lifecycle: {
      specificationStatus: 'approved',
      reactStatus: 'production-ready',
      figmaStatus: 'ready',
      documentationStatus: 'generated',
    },
  },

  Spinner: {
    id: 'feedback.spinner',
    name: 'Spinner',
    displayName: 'Loading Spinner',
    category: 'feedback',
    description: 'Animated circular loading indicator communicating indeterminate progress.',
    component: Spinner,
    defaultProps: {
      size: 'md',
      variant: 'primary',
      label: 'Loading...',
    },
    supportedVariants: ['primary', 'secondary', 'white'],
    supportedSizes: ['sm', 'md', 'lg'],
    supportedStates: ['default'],
  },

  Card: {
    id: 'surfaces.card',
    name: 'Card',
    displayName: 'Card Surface',
    category: 'surfaces',
    description: 'Elevated surface container grouping related information and actions.',
    component: Card,
    defaultProps: {
      children: 'Card content surface with structured typography and padding.',
    },
    supportedVariants: ['elevated', 'filled', 'outlined'],
    supportedSizes: ['md'],
    supportedStates: ['default', 'hover'],
  },

  Tooltip: {
    id: 'surfaces.tooltip',
    name: 'Tooltip',
    displayName: 'Tooltip',
    category: 'surfaces',
    description: 'Floating contextual helper text triggered on hover or keyboard focus.',
    component: Tooltip,
    defaultProps: {},
    supportedVariants: ['default'],
    supportedSizes: ['md'],
    supportedStates: ['default'],
  },

  Separator: {
    id: 'surfaces.separator',
    name: 'Separator',
    displayName: 'Separator',
    category: 'surfaces',
    description: 'Visual and semantic divider between content blocks or sections.',
    component: Separator,
    defaultProps: {
      orientation: 'horizontal',
    },
    supportedVariants: ['horizontal', 'vertical'],
    supportedSizes: ['md'],
    supportedStates: ['default'],
  },

  Avatar: {
    id: 'data.avatar',
    name: 'Avatar',
    displayName: 'Avatar',
    category: 'data',
    description: 'Visual representation of a user, contact, or agent with initials fallback.',
    component: Avatar,
    defaultProps: {
      initials: 'DS',
      size: 'md',
      variant: 'circle',
    },
    supportedVariants: ['circle', 'rounded'],
    supportedSizes: ['xs', 'sm', 'md', 'lg'],
    supportedStates: ['default'],
  },

  ChartContainer: {
    id: 'data.chart-container',
    name: 'ChartContainer',
    displayName: 'Chart Container',
    category: 'data',
    description: 'Structured layout container encapsulating data charts and sparklines.',
    component: ChartContainer,
    defaultProps: {
      title: 'Activity Telemetry',
      description: 'System response latency over the last 24 hours.',
      metric: '42ms avg',
      trend: '+12%',
    },
    supportedVariants: ['default'],
    supportedSizes: ['md'],
    supportedStates: ['default', 'loading', 'empty'],
  },

  Tabs: {
    id: 'navigation.tabs',
    name: 'Tabs',
    displayName: 'Tabs',
    category: 'navigation',
    description: 'Tabbed navigation dividing view content into switchable panes.',
    component: Tabs,
    defaultProps: {
      defaultValue: 'tab1',
    },
    supportedVariants: ['line', 'pill'],
    supportedSizes: ['sm', 'md'],
    supportedStates: ['default'],
  },

  Breadcrumb: {
    id: 'navigation.breadcrumb',
    name: 'Breadcrumb',
    displayName: 'Breadcrumb',
    category: 'navigation',
    description: 'Navigational hierarchy trail showing the location path.',
    component: Breadcrumb,
    defaultProps: {},
    supportedVariants: ['chevron', 'slash'],
    supportedSizes: ['sm', 'md'],
    supportedStates: ['default'],
  },

  Sidebar: {
    id: 'navigation.sidebar',
    name: 'Sidebar',
    displayName: 'Sidebar',
    category: 'navigation',
    description: 'Vertical application navigation spine supporting collapsible sections.',
    component: Sidebar,
    defaultProps: {
      collapsed: false,
    },
    supportedVariants: ['expanded', 'collapsed'],
    supportedSizes: ['md'],
    supportedStates: ['default'],
  },

  Navbar: {
    id: 'navigation.navbar',
    name: 'Navbar',
    displayName: 'Navbar Header',
    category: 'navigation',
    description: 'Top-level horizontal header container with branding and actions.',
    component: Navbar,
    defaultProps: {},
    supportedVariants: ['default'],
    supportedSizes: ['sm', 'md'],
    supportedStates: ['default'],
  },

  DropdownMenu: {
    id: 'navigation.dropdown-menu',
    name: 'DropdownMenu',
    displayName: 'Dropdown Menu',
    category: 'navigation',
    description: 'Anchored contextual menu presenting an action list on trigger click.',
    component: DropdownMenu,
    defaultProps: {},
    supportedVariants: ['default'],
    supportedSizes: ['md'],
    supportedStates: ['default'],
  },

  CommandPalette: {
    id: 'overlays.command-palette',
    name: 'CommandPalette',
    displayName: 'Command Palette',
    category: 'overlays',
    description: 'Spotlight modal interface for searching commands and fast keyboard navigation.',
    component: CommandPalette,
    defaultProps: {},
    supportedVariants: ['default'],
    supportedSizes: ['md'],
    supportedStates: ['default'],
  },

  ScrollArea: {
    id: 'layout.scroll-area',
    name: 'ScrollArea',
    displayName: 'Scroll Area',
    category: 'layout',
    description: 'Custom scrollable container with consistent cross-platform scrolling.',
    component: ScrollArea,
    defaultProps: {
      orientation: 'vertical',
    },
    supportedVariants: ['vertical', 'horizontal', 'both'],
    supportedSizes: ['md'],
    supportedStates: ['default'],
  },

  CodeBlock: {
    id: 'advanced.code-block',
    name: 'CodeBlock',
    displayName: 'Code Block',
    category: 'advanced',
    description: 'Syntax-highlighted code container with copy button and monospace font.',
    component: CodeBlock,
    defaultProps: {
      code: `export function Example() {\n  return <div>Design System OS</div>;\n}`,
      language: 'tsx',
    },
    supportedVariants: ['default'],
    supportedSizes: ['md'],
    supportedStates: ['default'],
  },

  CommandShortcut: {
    id: 'advanced.command-shortcut',
    name: 'CommandShortcut',
    displayName: 'Command Shortcut',
    category: 'advanced',
    description: 'Keyboard shortcut badge representing key bindings.',
    component: CommandShortcut,
    defaultProps: {
      children: '⌘K',
    },
    supportedVariants: ['default'],
    supportedSizes: ['sm', 'md'],
    supportedStates: ['default'],
  },

  CopyButton: {
    id: 'advanced.copy-button',
    name: 'CopyButton',
    displayName: 'Copy Button',
    category: 'advanced',
    description: 'Button utility for copying values to clipboard with success feedback.',
    component: CopyButton,
    defaultProps: {
      value: 'npx @ds-os/cli init',
      label: 'Copy CLI command',
    },
    supportedVariants: ['default'],
    supportedSizes: ['sm', 'md'],
    supportedStates: ['default'],
  },

  TagInput: {
    id: 'advanced.tag-input',
    canonicalId: 'core.tag-input',
    namespace: 'core',
    name: 'TagInput',
    displayName: 'Tag Input',
    category: 'advanced',
    description: 'Multi-tag chip input with delimiter recognition and tag removal.',
    component: TagInput,
    defaultProps: {
      tags: ['Healthcare', 'Tokens', 'WCAG AA'],
    },
    supportedVariants: ['default'],
    supportedSizes: ['md'],
    supportedStates: ['default'],
    aliases: ['component.tag-input', 'tag-input', 'taginput'],
    lifecycle: {
      specificationStatus: 'approved',
      reactStatus: 'production-ready',
      figmaStatus: 'ready',
      documentationStatus: 'generated',
    },
  },

  // ============================================================
  // EXTENDED IMPLEMENTED COMPONENTS (Reconciled from @ds-os/ui)
  // ============================================================

  Select: {
    id: 'forms.select',
    canonicalId: 'extended.select',
    namespace: 'extended',
    name: 'Select',
    displayName: 'Dropdown Select',
    category: 'forms',
    description: 'Accessible select dropdown control with custom option list, keyboard navigation, and sizing.',
    component: Select,
    defaultProps: {
      defaultValue: 'system',
      size: 'md',
    },
    supportedVariants: ['default'],
    supportedSizes: ['sm', 'md'],
    supportedStates: ['default', 'hover', 'focus', 'disabled'],
    aliases: ['component.select', 'select'],
    lifecycle: {
      specificationStatus: 'approved',
      reactStatus: 'implemented',
      figmaStatus: 'ready',
      documentationStatus: 'generated',
    },
  },

  NumberInput: {
    id: 'forms.number-input',
    canonicalId: 'extended.number-input',
    namespace: 'extended',
    name: 'NumberInput',
    displayName: 'Number Stepper Input',
    category: 'forms',
    description: 'Numeric input with increment/decrement steppers, keyboard arrow navigation, and unit parsing.',
    component: NumberInput,
    defaultProps: {
      value: 16,
      min: 0,
      max: 100,
      step: 1,
      unit: 'px',
    },
    supportedVariants: ['default'],
    supportedSizes: ['sm', 'md'],
    supportedStates: ['default', 'hover', 'focus', 'disabled'],
    aliases: ['component.number-input', 'number-input', 'numberinput'],
    lifecycle: {
      specificationStatus: 'approved',
      reactStatus: 'implemented',
      figmaStatus: 'ready',
      documentationStatus: 'generated',
    },
  },

  Skeleton: {
    id: 'feedback.skeleton',
    canonicalId: 'extended.skeleton',
    namespace: 'extended',
    name: 'Skeleton',
    displayName: 'Skeleton Loader',
    category: 'feedback',
    description: 'Animated pulse placeholder communicating content loading state with multiple geometry presets.',
    component: Skeleton,
    defaultProps: {
      className: 'h-10 w-full',
      variant: 'default',
    },
    supportedVariants: ['default', 'card', 'circle', 'text'],
    supportedSizes: ['md'],
    supportedStates: ['default'],
    aliases: ['component.skeleton', 'skeleton'],
    lifecycle: {
      specificationStatus: 'approved',
      reactStatus: 'implemented',
      figmaStatus: 'ready',
      documentationStatus: 'generated',
    },
  },

  Checkbox: {
    id: 'forms.checkbox',
    name: 'Checkbox',
    displayName: 'Checkbox',
    category: 'forms',
    description: 'Binary selection control paired with accessible connected label.',
    component: Checkbox,
    defaultProps: {
      label: 'Checkbox',
      variant: 'default',
    },
    supportedVariants: ['default', 'checked'],
    supportedSizes: ['md'],
    supportedStates: ['default', 'checked', 'focus', 'disabled'],
  },

  Switch: {
    id: 'forms.switch',
    name: 'Switch',
    displayName: 'Switch',
    category: 'forms',
    description: 'Interactive toggle switch allowing users to turn a single preference on or off.',
    component: Switch,
    defaultProps: {
      label: 'Switch',
      variant: 'disabled',
    },
    supportedVariants: ['disabled', 'enabled'],
    supportedSizes: ['md'],
    supportedStates: ['default', 'checked', 'focus', 'disabled'],
  },

  RadioGroup: {
    id: 'forms.radio-group',
    name: 'RadioGroup',
    displayName: 'Radio Group',
    category: 'forms',
    description: 'Single-selection radio control allowing users to select one option from a set.',
    component: RadioGroup,
    defaultProps: {
      label: 'Radio option',
      variant: 'default',
    },
    supportedVariants: ['default', 'selected'],
    supportedSizes: ['md'],
    supportedStates: ['default', 'selected', 'focus', 'disabled'],
  },

  Chip: {
    id: 'actions.chip',
    name: 'Chip',
    displayName: 'Chip',
    category: 'actions',
    description: 'Compact interactive elements representing input, attribute, or action.',
    component: Chip,
    defaultProps: {
      label: 'Chip',
      variant: 'assist',
    },
    supportedVariants: ['assist', 'filter', 'input', 'suggestion'],
    supportedSizes: ['md'],
    supportedStates: ['default', 'hover', 'focus', 'disabled'],
  },

  Progress: {
    id: 'feedback.progress',
    name: 'Progress',
    displayName: 'Progress',
    category: 'feedback',
    description: 'Progress indicator communicating activity completion.',
    component: Progress,
    defaultProps: {
      value: 65,
      variant: 'linear',
    },
    supportedVariants: ['linear', 'circular'],
    supportedSizes: ['md'],
    supportedStates: ['default'],
  },

  SegmentedControl: {
    id: 'actions.segmented-control',
    name: 'SegmentedControl',
    displayName: 'Segmented Control',
    category: 'actions',
    description: 'Linear set of segments offering mutually exclusive choices.',
    component: SegmentedControl,
    defaultProps: {
      variant: 'both',
    },
    supportedVariants: ['both', 'label', 'icons'],
    supportedSizes: ['md'],
    supportedStates: ['default'],
  },
}

export const CORE_COMPONENT_NAMES = [
  'Button',
  'IconButton',
  'Link',
  'Input',
  'Textarea',
  'SearchInput',
  'Badge',
  'Alert',
  'Toast',
  'Spinner',
  'Card',
  'Tooltip',
  'Separator',
  'Avatar',
  'ChartContainer',
  'Tabs',
  'Breadcrumb',
  'Sidebar',
  'Navbar',
  'DropdownMenu',
  'CommandPalette',
  'ScrollArea',
  'CodeBlock',
  'CommandShortcut',
  'CopyButton',
  'TagInput',
] as const

export const EXTENDED_IMPLEMENTED_NAMES = [
  'Select',
  'NumberInput',
  'Skeleton',
] as const

// Populate canonicalId, namespace, aliases, and lifecycle for all components
for (const [key, comp] of Object.entries(COMPONENT_REGISTRY)) {
  const kebab = comp.name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
  if (!comp.namespace) {
    comp.namespace = (EXTENDED_IMPLEMENTED_NAMES as readonly string[]).includes(comp.name)
      ? 'extended'
      : 'core'
  }
  if (!comp.canonicalId) {
    comp.canonicalId = `${comp.namespace}.${kebab}`
  }
  if (!comp.aliases) {
    comp.aliases = [
      `component.${kebab}`,
      comp.id,
      comp.name,
      comp.name.toLowerCase(),
    ]
  }
  if (!comp.lifecycle) {
    comp.lifecycle = {
      specificationStatus: 'approved',
      reactStatus: comp.namespace === 'core' ? 'production-ready' : 'implemented',
      figmaStatus: 'ready',
      documentationStatus: 'generated',
    }
  }
}

export const HELPER_COMPONENTS_MAP = {
  ConfirmationDialog: {
    name: 'ConfirmationDialog',
    component: ConfirmationDialog,
    targetSpecId: 'extended.alert-dialog',
    role: 'Specialized modal confirmation dialog wrapping Radix Dialog Primitive',
  },
  Label: {
    name: 'Label',
    component: Label,
    targetSpecId: 'extended.label',
    role: 'Accessible form field label primitive with peer-disabled styling',
  },
  AlertBanner: {
    name: 'AlertBanner',
    component: AlertBanner,
    targetSpecId: 'core.alert',
    role: 'Full-width top-level notification banner variant of Alert',
  },
} as const

export function getRegisteredComponent(nameOrId: string): RegisteredComponent | undefined {
  if (!nameOrId) return undefined
  const norm = nameOrId.trim().toLowerCase()
  return Object.values(COMPONENT_REGISTRY).find(
    (c) =>
      c.name.toLowerCase() === norm ||
      c.id.toLowerCase() === norm ||
      c.canonicalId?.toLowerCase() === norm ||
      c.aliases?.some((a) => a.toLowerCase() === norm)
  )
}

export function getAllRegisteredComponents(): RegisteredComponent[] {
  return Object.values(COMPONENT_REGISTRY)
}

export function getCoreComponents(): RegisteredComponent[] {
  return Object.values(COMPONENT_REGISTRY).filter((c) => c.namespace !== 'extended')
}

export function getExtendedComponents(): RegisteredComponent[] {
  return Object.values(COMPONENT_REGISTRY).filter((c) => c.namespace === 'extended')
}

export function isComponentRegistered(nameOrId: string): boolean {
  return getRegisteredComponent(nameOrId) !== undefined
}

