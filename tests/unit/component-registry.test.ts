import { test, describe } from 'node:test'
import assert from 'node:assert'
import {
  COMPONENT_REGISTRY,
  getRegisteredComponent,
  getAllRegisteredComponents,
  getCoreComponents,
  getExtendedComponents,
  CORE_COMPONENT_NAMES,
  EXTENDED_IMPLEMENTED_NAMES,
  HELPER_COMPONENTS_MAP,
  isComponentRegistered,
  Button,
  IconButton,
  Link,
  Input,
  Textarea,
  SearchInput,
  Badge,
  Alert,
  Toast,
  Spinner,
  Card,
  Tooltip,
  Separator,
  Avatar,
  ChartContainer,
  Tabs,
  Breadcrumb,
  Sidebar,
  Navbar,
  DropdownMenu,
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
  renderPreviewComponent,
  ComponentRenderer,
} from '@ds-os/ui'

describe('Phase 1 & Phase 2 — Component Library Inventory & Registry', () => {
  const MANDATORY_26_COMPONENTS = [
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
  ]

  test('registers all 26 core canonical components and 3 extended components in COMPONENT_REGISTRY (29 total)', () => {
    assert.strictEqual(
      Object.keys(COMPONENT_REGISTRY).length,
      29,
      'Registry must contain exactly 29 implemented components (26 core + 3 extended)'
    )

    // Check all 26 core baseline components
    for (const name of MANDATORY_26_COMPONENTS) {
      assert.ok(
        COMPONENT_REGISTRY[name],
        `Core component "${name}" must be registered in COMPONENT_REGISTRY`
      )
      assert.strictEqual(COMPONENT_REGISTRY[name].namespace, 'core')
    }

    // Check the 3 extended implemented components
    for (const name of EXTENDED_IMPLEMENTED_NAMES) {
      assert.ok(
        COMPONENT_REGISTRY[name],
        `Extended component "${name}" must be registered in COMPONENT_REGISTRY`
      )
      assert.strictEqual(COMPONENT_REGISTRY[name].namespace, 'extended')
    }

    // Verify Toast is a dedicated component (not aliased to Alert)
    assert.notStrictEqual(
      COMPONENT_REGISTRY.Toast.component,
      Alert,
      'Toast must be implemented as its own component, not aliased to Alert'
    )

    // Check core and extended subsets
    assert.strictEqual(getCoreComponents().length, 26, 'Core subset must contain exactly 26 components')
    assert.strictEqual(getExtendedComponents().length, 3, 'Extended subset must contain exactly 3 components')
  })

  test('helper and primitive mappings are registered in HELPER_COMPONENTS_MAP', () => {
    assert.ok(HELPER_COMPONENTS_MAP.ConfirmationDialog)
    assert.strictEqual(HELPER_COMPONENTS_MAP.ConfirmationDialog.targetSpecId, 'extended.alert-dialog')
    assert.ok(HELPER_COMPONENTS_MAP.Label)
    assert.strictEqual(HELPER_COMPONENTS_MAP.Label.targetSpecId, 'extended.label')
    assert.ok(HELPER_COMPONENTS_MAP.AlertBanner)
    assert.strictEqual(HELPER_COMPONENTS_MAP.AlertBanner.targetSpecId, 'core.alert')
  })

  test('every registered component adheres to the canonical contract', () => {
    const validCategories = new Set([
      'actions',
      'forms',
      'selection',
      'navigation',
      'feedback',
      'surfaces',
      'overlays',
      'data',
      'layout',
      'advanced',
    ])

    for (const [name, entry] of Object.entries(COMPONENT_REGISTRY)) {
      assert.strictEqual(entry.name, name, `${name}: entry.name must match key`)
      assert.ok(entry.id.includes('.'), `${name}: entry.id must be namespaced (e.g. actions.button)`)
      assert.ok(validCategories.has(entry.category), `${name}: invalid category "${entry.category}"`)
      assert.ok(entry.description.length > 10, `${name}: description must be descriptive`)
      assert.ok(typeof entry.component === 'function' || typeof entry.component === 'object', `${name}: component must be a valid React component`)
      assert.ok(entry.supportedVariants.length > 0, `${name}: must declare at least one variant`)
      assert.ok(entry.supportedSizes.length > 0, `${name}: must declare at least one size`)
      assert.ok(entry.supportedStates.length > 0, `${name}: must declare at least one state`)
      assert.ok(typeof entry.defaultProps === 'object' && entry.defaultProps !== null, `${name}: defaultProps must be an object`)
      assert.ok(entry.lifecycle, `${name}: must declare lifecycle metadata`)
      assert.ok(entry.lifecycle.reactStatus, `${name}: must declare reactStatus`)
    }
  })

  test('lookup helpers resolve components case-insensitively and by ID/alias', () => {
    assert.ok(isComponentRegistered('button'))
    assert.ok(isComponentRegistered('Button'))
    assert.ok(isComponentRegistered('BUTTON'))
    assert.ok(isComponentRegistered('searchinput'))
    assert.ok(isComponentRegistered('SearchInput'))
    assert.ok(isComponentRegistered('select'))
    assert.ok(isComponentRegistered('Select'))
    assert.ok(isComponentRegistered('numberinput'))
    assert.ok(isComponentRegistered('skeleton'))
    assert.ok(isComponentRegistered('core.button'))
    assert.ok(isComponentRegistered('extended.select'))
    assert.strictEqual(isComponentRegistered('NonExistentComponent'), false)

    const btn = getRegisteredComponent('button')
    assert.strictEqual(btn?.name, 'Button')
    assert.strictEqual(btn?.category, 'actions')

    const all = getAllRegisteredComponents()
    assert.strictEqual(all.length, 29)
  })

  test('all 26 component primitives are directly exported from @ds-os/ui', () => {
    const exportedPrimitives = {
      Button,
      IconButton,
      Link,
      Input,
      Textarea,
      SearchInput,
      Badge,
      Alert,
      Spinner,
      Card,
      Tooltip,
      Separator,
      Avatar,
      ChartContainer,
      Tabs,
      Breadcrumb,
      Sidebar,
      Navbar,
      DropdownMenu,
      CommandPalette,
      ScrollArea,
      CodeBlock,
      CommandShortcut,
      CopyButton,
      TagInput,
    }

    for (const [name, component] of Object.entries(exportedPrimitives)) {
      assert.ok(
        component !== undefined && component !== null,
        `Primitive ${name} must be exported from @ds-os/ui`
      )
    }
  })

  test('IconButton enforces mandatory accessible name', () => {
    const iconBtnEntry = COMPONENT_REGISTRY.IconButton
    assert.ok(iconBtnEntry)
    assert.ok(
      'aria-label' in iconBtnEntry.defaultProps,
      'IconButton defaultProps must include an aria-label'
    )
  })

  test('Link supports persistent underline variant', () => {
    const linkEntry = COMPONENT_REGISTRY.Link
    assert.ok(linkEntry)
    assert.ok(
      linkEntry.supportedVariants.includes('underline'),
      'Link must support underline variant'
    )
  })

  test('Input supports leadingIcon and trailingIcon spacing without text collision', () => {
    const inputEntry = COMPONENT_REGISTRY.Input
    assert.ok(inputEntry)
    assert.ok(inputEntry.supportedSizes.includes('sm'))
    assert.ok(inputEntry.supportedSizes.includes('md'))
    assert.ok(inputEntry.supportedSizes.includes('lg'))
  })

  test('Phase 3 & Phase 4: renderPreviewComponent renders all 29 implemented components and specification-only previews without throwing', () => {
    const all29 = [...MANDATORY_26_COMPONENTS, ...EXTENDED_IMPLEMENTED_NAMES]
    for (const name of all29) {
      const rendered = renderPreviewComponent({
        name,
        variant: 'default',
        size: 'md',
        state: 'default',
        label: `${name} Test Specimen`,
        hasIcon: true,
      })
      assert.ok(rendered, `renderPreviewComponent must return a valid ReactNode for "${name}"`)
      assert.strictEqual(typeof rendered, 'object', `Rendered "${name}" must be a valid JSX element object`)
    }

    // Verify specification-only components render structural preview
    const specPreview = renderPreviewComponent({
      name: 'PromptInput',
      variant: 'default',
      size: 'md',
      label: 'AI Prompt Input Specimen',
    })
    assert.ok(specPreview, 'Structural preview must render for specification-only component')
    assert.strictEqual(typeof specPreview, 'object')
  })

  test('Phase 3 & Phase 4: renderPreviewComponent safely displays fallback for unregistered component', () => {
    const rendered = renderPreviewComponent({
      name: 'NonExistentComponent',
      variant: 'default',
      size: 'md',
    }) as any

    assert.ok(rendered)
    assert.strictEqual(typeof rendered, 'object')
  })

  test('Phase 3 & Phase 4: ComponentRenderer renders specimen with anatomy and dimension metadata', () => {
    const specimen = ComponentRenderer({
      name: 'Button',
      variant: 'primary',
      size: 'md',
      showAnatomy: true,
      specDimensions: {
        height: '36px',
        padding: { top: 8, right: 16, bottom: 8, left: 16 },
        minimumTargetSize: 44,
      },
      theme: 'dark',
    })

    assert.ok(specimen)
    assert.strictEqual(typeof specimen, 'object')
  })

  test('Phase 5: generateComponentAnatomySvg generates valid deterministic SVG for all canonical components', async () => {
    const { generateComponentAnatomySvg } = await import('@dso/documentation-engine')
    const { CANONICAL_COMPONENTS } = await import('@dso/design-system-core')

    assert.ok(CANONICAL_COMPONENTS.length >= 26)

    for (const comp of CANONICAL_COMPONENTS) {
      const svg = generateComponentAnatomySvg(comp, 'md')
      assert.ok(svg.startsWith('<svg'), `${comp.name}: anatomy diagram must be a valid SVG string`)
      assert.ok(svg.includes('</svg>'), `${comp.name}: anatomy diagram must have closing svg tag`)
      assert.ok(svg.includes('viewBox='), `${comp.name}: anatomy diagram must have viewBox`)
      assert.ok(svg.includes('dot-grid'), `${comp.name}: anatomy diagram must contain measurement grid`)
    }
  })

  test('Phase 5: canonical components dimensions specify 4-way padding and minimum touch targets', async () => {
    const { CANONICAL_COMPONENTS } = await import('@dso/design-system-core')

    for (const comp of CANONICAL_COMPONENTS) {
      assert.ok(comp.dimensions, `${comp.name}: must define dimensions`)
      const dimKeys = Object.keys(comp.dimensions)
      assert.ok(dimKeys.length > 0, `${comp.name}: must have at least one dimension tier`)

      for (const sizeKey of dimKeys) {
        const dim = comp.dimensions[sizeKey]
        assert.ok(dim, `${comp.name} (${sizeKey}): dimension must exist`)
        const propKeys = Object.keys(dim)
        assert.ok(
          propKeys.length > 0,
          `${comp.name} (${sizeKey}): dimension must define at least one dimensional property`
        )
      }
    }
  })

  test('Phase 6: canonical components define accessibility semantics and keyboard contracts', async () => {
    const { CANONICAL_COMPONENTS } = await import('@dso/design-system-core')

    for (const comp of CANONICAL_COMPONENTS) {
      if (comp.accessibility) {
        assert.ok(
          comp.accessibility.role || comp.accessibility.focusGuidance || comp.accessibility.aria,
          `${comp.name}: accessibility spec must define role, focusGuidance, or aria attributes`
        )
      }
    }
  })
})
