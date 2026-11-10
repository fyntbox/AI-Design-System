import {
  CANONICAL_COMPONENTS,
  findCanonicalComponent,
  type ComponentSpecification,
} from '@dso/design-system-core'

export interface ComponentSelectionInput {
  productType?: string
  domain?: string
  targetAudience?: string
  rawPrompt?: string
}

/**
 * Universal foundational components included in every digital product.
 */
const UNIVERSAL_CORE_COMPONENTS = [
  'Button',
  'IconButton',
  'Link',
  'Input',
  'Textarea',
  'Badge',
  'Alert',
  'Toast',
  'Spinner',
  'Tooltip',
  'Card',
  'Avatar',
  'Separator',
]

/**
 * Domain-specific component profiles.
 */
const DOMAIN_COMPONENT_PROFILES = {
  // B2B SaaS, Admin Dashboards, Cloud Consoles
  saas: [
    'Sidebar',
    'Navbar',
    'Tabs',
    'Breadcrumb',
    'Pagination',
    'DropdownMenu',
    'SearchInput',
    'Select',
    'Checkbox',
    'Switch',
    'Table',
    'StatCard',
    'Dialog',
    'CommandPalette',
    'EmptyState',
    'List',
    'ChartContainer',
    'CopyButton',
  ],

  // AI-first, Agentic Workspaces, Generative AI Platforms
  ai_agentic: [
    'Sidebar',
    'Navbar',
    'Tabs',
    'CommandPalette',
    'SearchInput',
    'Select',
    'Dialog',
    'StatCard',
    'Table',
    'EmptyState',
    'CopyButton',
    'CodeBlock',
    'CommandShortcut',
    // Specialized AI components
    'ChatInterface',
    'PromptInput',
    'AgentStatus',
    'StreamingResponse',
    'GenerationProgress',
    'AiPreviewCard',
    'RecommendationCard',
    'ModelSelector',
  ],

  // Fintech, Trading, Business Intelligence, Data Analytics
  fintech_analytics: [
    'Sidebar',
    'Navbar',
    'Table',
    'StatCard',
    'ChartContainer',
    'NumberInput',
    'Calendar',
    'Timeline',
    'Select',
    'Tabs',
    'SegmentedControl',
    'Slider',
    'AlertDialog',
    'DropdownMenu',
    'Pagination',
    'SearchInput',
  ],

  // E-Commerce, Consumer Marketplaces, Direct to Consumer
  ecommerce: [
    'Navbar',
    'SearchInput',
    'Select',
    'NumberInput',
    'Checkbox',
    'RadioGroup',
    'Rating',
    'Stepper',
    'Drawer',
    'FileUpload',
    'MultiSelect',
    'SegmentedControl',
    'EmptyState',
    'Accordion',
  ],

  // Developer Tools, Cloud Infrastructure, Technical Docs
  dev_tools: [
    'CodeBlock',
    'CommandPalette',
    'CommandShortcut',
    'CopyButton',
    'ScrollArea',
    'Tabs',
    'Breadcrumb',
    'SearchInput',
    'TagInput',
    'Sidebar',
    'Navbar',
    'DropdownMenu',
  ],

  // Marketing, Landing Pages, Content Publishing
  marketing: [
    'Navbar',
    'ButtonGroup',
    'Accordion',
    'Rating',
    'Container',
    'Stack',
    'Grid',
    'Drawer',
    'EmptyState',
  ],
} as const

/**
 * Keyword mapping for explicit user prompt detection.
 */
const PROMPT_KEYWORD_MAP: Array<{ keywords: string[]; componentName: string }> = [
  { keywords: ['chat', 'conversational', 'assistant', 'bot', 'prompt editor', 'dialogue'], componentName: 'ChatInterface' },
  { keywords: ['prompt input', 'composer', 'prompt editor'], componentName: 'PromptInput' },
  { keywords: ['agent activity', 'agent status', 'agent indicator'], componentName: 'AgentStatus' },
  { keywords: ['streaming', 'streaming response', 'typewriter'], componentName: 'StreamingResponse' },
  { keywords: ['generation progress', 'progress states'], componentName: 'GenerationProgress' },
  { keywords: ['preview', 'ai preview', 'artifact preview'], componentName: 'AiPreviewCard' },
  { keywords: ['recommendation', 'recommendation card'], componentName: 'RecommendationCard' },
  { keywords: ['model selector', 'model switch', 'llm selector'], componentName: 'ModelSelector' },
  { keywords: ['search', 'search input', 'filter bar'], componentName: 'SearchInput' },
  { keywords: ['number input', 'counter', 'stepper input'], componentName: 'NumberInput' },
  { keywords: ['password', 'password input', 'show hide password'], componentName: 'PasswordInput' },
  { keywords: ['upload', 'file upload', 'dropzone', 'attachments'], componentName: 'FileUpload' },
  { keywords: ['segmented', 'segment control', 'view switch'], componentName: 'SegmentedControl' },
  { keywords: ['sidebar', 'side nav', 'navigation rail'], componentName: 'Sidebar' },
  { keywords: ['navbar', 'topbar', 'header bar', 'app bar'], componentName: 'Navbar' },
  { keywords: ['menu', 'context menu', 'dropdown menu'], componentName: 'DropdownMenu' },
  { keywords: ['skeleton', 'shimmer', 'loading placeholder'], componentName: 'Skeleton' },
  { keywords: ['separator', 'divider'], componentName: 'Separator' },
  { keywords: ['empty state', 'no data', 'zero state'], componentName: 'EmptyState' },
  { keywords: ['command palette', 'spotlight', 'quick jump', 'cmd+k', 'ctrl+k'], componentName: 'CommandPalette' },
  { keywords: ['alert dialog', 'confirmation modal', 'destructive dialog'], componentName: 'AlertDialog' },
  { keywords: ['table', 'tabular', 'data table', 'datagrid'], componentName: 'Table' },
  { keywords: ['list', 'record list'], componentName: 'List' },
  { keywords: ['stat card', 'metric card', 'kpi card'], componentName: 'StatCard' },
  { keywords: ['timeline', 'milestones', 'activity feed', 'audit trail'], componentName: 'Timeline' },
  { keywords: ['calendar', 'date picker', 'date range'], componentName: 'Calendar' },
  { keywords: ['chart', 'chart container', 'graph', 'visualization'], componentName: 'ChartContainer' },
  { keywords: ['container', 'layout container', 'wrapper'], componentName: 'Container' },
  { keywords: ['stack', 'layout stack', 'flex stack'], componentName: 'Stack' },
  { keywords: ['grid', 'layout grid', 'columns'], componentName: 'Grid' },
  { keywords: ['scroll area', 'custom scrollbar'], componentName: 'ScrollArea' },
  { keywords: ['multi select', 'multiselect', 'tags select'], componentName: 'MultiSelect' },
  { keywords: ['combobox', 'autocomplete'], componentName: 'Combobox' },
  { keywords: ['tag input', 'chips input'], componentName: 'TagInput' },
  { keywords: ['stepper', 'wizard', 'multi-step', 'step progress'], componentName: 'Stepper' },
  { keywords: ['rating', 'star rating', 'review score'], componentName: 'Rating' },
  { keywords: ['copy button', 'clipboard'], componentName: 'CopyButton' },
  { keywords: ['code block', 'syntax highlighting', 'snippet'], componentName: 'CodeBlock' },
  { keywords: ['command shortcut', 'keyboard shortcut', 'kbd'], componentName: 'CommandShortcut' },
  { keywords: ['switch', 'toggle'], componentName: 'Switch' },
  { keywords: ['slider', 'range slider'], componentName: 'Slider' },
  { keywords: ['modal', 'dialog'], componentName: 'Dialog' },
  { keywords: ['drawer', 'sheet', 'slide over'], componentName: 'Drawer' },
  { keywords: ['accordion', 'collapse', 'faq'], componentName: 'Accordion' },
  { keywords: ['tabs', 'tabbed'], componentName: 'Tabs' },
  { keywords: ['pagination', 'pager'], componentName: 'Pagination' },
  { keywords: ['breadcrumb', 'breadcrumbs'], componentName: 'Breadcrumb' },
]

/**
 * Dynamically selects a relevant component inventory based on product domain & intent.
 * Enforces Rule 1 of the Component Engine Specification:
 * "Don't generate all 50 components for every project. Generate a component inventory based on product intent."
 */
export function selectComponentsForIntent(
  input: ComponentSelectionInput
): ComponentSpecification[] {
  const selectedNames = new Set<string>(UNIVERSAL_CORE_COMPONENTS)

  const promptText = (input.rawPrompt || '').toLowerCase()
  const domainText = (input.domain || '').toLowerCase()
  const productTypeText = (input.productType || '').toLowerCase()
  const audienceText = (input.targetAudience || '').toLowerCase()

  const combinedContext = `${promptText} ${domainText} ${productTypeText} ${audienceText}`

  // 1. Identify domain profile
  const isAiFirst =
    combinedContext.includes('ai') ||
    combinedContext.includes('agent') ||
    combinedContext.includes('llm') ||
    combinedContext.includes('generative') ||
    combinedContext.includes('prompt')

  const isFintech =
    combinedContext.includes('fintech') ||
    combinedContext.includes('finance') ||
    combinedContext.includes('trading') ||
    combinedContext.includes('crypto') ||
    combinedContext.includes('banking') ||
    combinedContext.includes('analytics') ||
    combinedContext.includes('kpi')

  const isEcommerce =
    combinedContext.includes('ecommerce') ||
    combinedContext.includes('e-commerce') ||
    combinedContext.includes('shop') ||
    combinedContext.includes('store') ||
    combinedContext.includes('cart') ||
    combinedContext.includes('marketplace')

  const isDevTools =
    combinedContext.includes('developer') ||
    combinedContext.includes('dev tool') ||
    combinedContext.includes('api') ||
    combinedContext.includes('cli') ||
    combinedContext.includes('code') ||
    combinedContext.includes('infrastructure')

  // Apply domain profiles
  if (isAiFirst) {
    DOMAIN_COMPONENT_PROFILES.ai_agentic.forEach((n) => selectedNames.add(n))
  } else if (isFintech) {
    DOMAIN_COMPONENT_PROFILES.fintech_analytics.forEach((n) => selectedNames.add(n))
  } else if (isEcommerce) {
    DOMAIN_COMPONENT_PROFILES.ecommerce.forEach((n) => selectedNames.add(n))
  } else if (isDevTools) {
    DOMAIN_COMPONENT_PROFILES.dev_tools.forEach((n) => selectedNames.add(n))
  } else {
    // Default to general SaaS platform profile
    DOMAIN_COMPONENT_PROFILES.saas.forEach((n) => selectedNames.add(n))
  }

  // 2. Scan prompt for explicitly requested components
  for (const mapping of PROMPT_KEYWORD_MAP) {
    if (mapping.keywords.some((kw) => promptText.includes(kw))) {
      selectedNames.add(mapping.componentName)
    }
  }

  // 3. Resolve to canonical component specifications
  const result: ComponentSpecification[] = []
  for (const name of selectedNames) {
    const comp = findCanonicalComponent(name)
    if (comp) {
      result.push(comp)
    }
  }

  // Ensure minimum coherent inventory (18–32 components)
  if (result.length < 16) {
    DOMAIN_COMPONENT_PROFILES.saas.forEach((n) => {
      const c = findCanonicalComponent(n)
      if (c && !result.some((r) => r.name === c.name)) {
        result.push(c)
      }
    })
  }

  return result
}
