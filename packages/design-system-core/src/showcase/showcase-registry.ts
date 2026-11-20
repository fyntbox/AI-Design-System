import type { ComponentCategory } from '@dso/schemas'
import type { ComponentShowcase, ShowcaseVariant, ShowcaseState, HelperPrimitiveMapping } from './showcase.types'

export const COMPONENT_SHOWCASES: Record<string, ComponentShowcase> = {
  Button: {
    componentId: 'component.button',
    canonicalName: 'Button',
    category: 'actions' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'Button' },
    variants: [
      { id: 'primary', label: 'Primary', props: { variant: 'primary' } },
      { id: 'secondary', label: 'Secondary', props: { variant: 'secondary' } },
      { id: 'outline', label: 'Outline', props: { variant: 'outline' } },
      { id: 'ghost', label: 'Ghost', props: { variant: 'ghost' } },
      { id: 'danger', label: 'Danger', props: { variant: 'danger' } },
      { id: 'focus', label: 'Focus', props: { variant: 'focus' } },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'hover', label: 'Hover', props: {"state":"hover"}, interaction: { type: 'hover' } },
      { id: 'pressed', label: 'Pressed', props: {"state":"pressed"}, interaction: { type: 'press' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
      { id: 'loading', label: 'Loading', props: {"state":"loading","isLoading":true}, interaction: { type: 'loading' } },
    ],
  },

  IconButton: {
    componentId: 'component.icon-button',
    canonicalName: 'IconButton',
    category: 'actions' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'IconButton' },
    variants: [
      { id: 'primary', label: 'Primary', props: { variant: 'primary' } },
      { id: 'secondary', label: 'Secondary', props: { variant: 'secondary' } },
      { id: 'outline', label: 'Outline', props: { variant: 'outline' } },
      { id: 'ghost', label: 'Ghost', props: { variant: 'ghost' } },
      { id: 'danger', label: 'Danger', props: { variant: 'danger' } },
      { id: 'focus', label: 'Focus', props: { variant: 'focus' } },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'hover', label: 'Hover', props: {"state":"hover"}, interaction: { type: 'hover' } },
      { id: 'pressed', label: 'Pressed', props: {"state":"pressed"}, interaction: { type: 'press' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
      { id: 'loading', label: 'Loading', props: {"state":"loading","isLoading":true}, interaction: { type: 'loading' } },
    ],
  },

  ButtonGroup: {
    componentId: 'component.button-group',
    canonicalName: 'ButtonGroup',
    category: 'actions' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'ButtonGroup' },
    variants: [
      { id: 'horizontal', label: 'Horizontal', props: {"variant":"horizontal"} },
      { id: 'vertical', label: 'Vertical', props: {"variant":"vertical"} },
      { id: 'segmented', label: 'Segmented', props: {"variant":"segmented"} },
      { id: 'attached', label: 'Attached', props: {"variant":"attached"} },
      { id: 'spaced', label: 'Spaced', props: {"variant":"spaced"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'item-hover', label: 'Item Hover', props: {"state":"item-hover"}, interaction: { type: 'hover' } },
      { id: 'item-pressed', label: 'Item Pressed', props: {"state":"item-pressed"}, interaction: { type: 'press' } },
      { id: 'item-focused', label: 'Item Focused', props: {"state":"item-focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'item-disabled', label: 'Item Disabled', props: {"state":"item-disabled","disabled":true}, interaction: { type: 'static' } },
      { id: 'item-selected', label: 'Item Selected', props: {"state":"item-selected"}, interaction: { type: 'select' } },
    ],
  },

  Link: {
    componentId: 'component.link',
    canonicalName: 'Link',
    category: 'actions' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'Link' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'underline', label: 'Underline', props: {"variant":"underline"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'hover', label: 'Hover', props: {"state":"hover"}, interaction: { type: 'hover' } },
    ],
  },

  Input: {
    componentId: 'component.input',
    canonicalName: 'Input',
    category: 'forms' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'validation',
    defaultPlaygroundProps: { label: 'Input' },
    variants: [
      { id: 'default', label: 'Default', props: { variant: 'default' } },
      { id: 'filled', label: 'Filled', props: { variant: 'filled' } },
      { id: 'underline', label: 'Underline', props: { variant: 'underline' } },
      { id: 'focus', label: 'Focus', props: { variant: 'focus' } },
      { id: 'error', label: 'Error', props: { variant: 'error', error: true } },
      { id: 'read-only', label: 'Read-only', props: { variant: 'read-only', readOnly: true } },
    ],
    states: [
      { id: 'default', label: 'Default', props: { state: 'default' }, interaction: { type: 'static' } },
      { id: 'hover', label: 'Hover', props: { state: 'hover' }, interaction: { type: 'hover' } },
      { id: 'focused', label: 'Focused', props: { state: 'focused', autoFocus: true }, interaction: { type: 'focus' } },
      { id: 'disabled', label: 'Disabled', props: { state: 'disabled', disabled: true }, interaction: { type: 'static' } },
      { id: 'error', label: 'Error', props: { state: 'error', error: true }, interaction: { type: 'error' } },
    ],
  },

  Textarea: {
    componentId: 'component.textarea',
    canonicalName: 'Textarea',
    category: 'forms' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'validation',
    defaultPlaygroundProps: { label: 'Textarea' },
    variants: [
      { id: 'default', label: 'Default', props: { variant: 'default' } },
      { id: 'filled', label: 'Filled', props: { variant: 'filled' } },
      { id: 'focus', label: 'Focus', props: { variant: 'focus' } },
      { id: 'error', label: 'Error', props: { variant: 'error', error: true } },
      { id: 'read-only', label: 'Read-only', props: { variant: 'read-only', readOnly: true } },
    ],
    states: [
      { id: 'default', label: 'Default', props: { state: 'default' }, interaction: { type: 'static' } },
    ],
  },

  Select: {
    componentId: 'component.select',
    canonicalName: 'Select',
    category: 'forms' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'Select' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'grouped', label: 'Grouped', props: {"variant":"grouped"} },
      { id: 'with-icon', label: 'With Icon', props: {"variant":"with-icon","hasIcon":true} },
    ],
    states: [
      { id: 'closed', label: 'Closed', props: {"state":"closed"}, interaction: { type: 'static' } },
      { id: 'open', label: 'Open', props: {"state":"open"}, interaction: { type: 'static' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'selected', label: 'Selected', props: {"state":"selected"}, interaction: { type: 'select' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  Checkbox: {
    componentId: 'component.checkbox',
    canonicalName: 'Checkbox',
    category: 'selection' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'selection',
    defaultPlaygroundProps: { label: 'Checkbox' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'checked', label: 'Checked', props: {"variant":"checked"} },
    ],
    states: [
      { id: 'unchecked', label: 'Unchecked', props: {"state":"unchecked","checked":false}, interaction: { type: 'select' } },
      { id: 'checked', label: 'Checked', props: {"state":"checked","checked":true}, interaction: { type: 'select' } },
      { id: 'indeterminate', label: 'Indeterminate', props: {"state":"indeterminate","indeterminate":true}, interaction: { type: 'select' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
    ],
  },

  RadioGroup: {
    componentId: 'component.radio-group',
    canonicalName: 'RadioGroup',
    category: 'selection' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'RadioGroup' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'selected', label: 'Selected', props: {"variant":"selected"} },
    ],
    states: [
      { id: 'unselected', label: 'Unselected', props: {"state":"unselected"}, interaction: { type: 'select' } },
      { id: 'selected', label: 'Selected', props: {"state":"selected"}, interaction: { type: 'select' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
    ],
  },

  Switch: {
    componentId: 'component.switch',
    canonicalName: 'Switch',
    category: 'selection' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'Switch' },
    variants: [
      { id: 'disabled', label: 'Disabled', props: {"variant":"disabled"} },
      { id: 'enabled', label: 'Enabled', props: {"variant":"enabled"} },
    ],
    states: [
      { id: 'off', label: 'Off', props: {"state":"off"}, interaction: { type: 'static' } },
      { id: 'on', label: 'On', props: {"state":"on","checked":true}, interaction: { type: 'select' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
      { id: 'loading', label: 'Loading', props: {"state":"loading","isLoading":true}, interaction: { type: 'loading' } },
    ],
  },

  Slider: {
    componentId: 'component.slider',
    canonicalName: 'Slider',
    category: 'selection' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'Slider' },
    variants: [
      { id: 'single-value', label: 'Single Value', props: {"variant":"single-value"} },
      { id: 'range', label: 'Range', props: {"variant":"range"} },
      { id: 'with-min-max-labels', label: 'With Min/Max Labels', props: {"variant":"with-min-max-labels"} },
      { id: 'with-value-label', label: 'With Value Label', props: {"variant":"with-value-label"} },
      { id: 'with-steps', label: 'With Steps', props: {"variant":"with-steps"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'hover', label: 'Hover', props: {"state":"hover"}, interaction: { type: 'hover' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'dragging', label: 'Dragging', props: {"state":"dragging"}, interaction: { type: 'drag' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  SearchInput: {
    componentId: 'component.search-input',
    canonicalName: 'SearchInput',
    category: 'forms' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'SearchInput' },
    variants: [
      { id: 'default', label: 'Default', props: { variant: 'default' } },
      { id: 'filled', label: 'Filled', props: { variant: 'filled' } },
      { id: 'with-shortcut', label: 'With Shortcut (⌘K)', props: { variant: 'with-shortcut' } },
      { id: 'focus', label: 'Focus', props: { variant: 'focus' } },
      { id: 'error', label: 'Error', props: { variant: 'error', error: true } },
      { id: 'read-only', label: 'Read-only', props: { variant: 'read-only', readOnly: true } },
    ],
    states: [
      { id: 'default', label: 'Default', props: { state: 'default' }, interaction: { type: 'static' } },
    ],
  },

  NumberInput: {
    componentId: 'component.number-input',
    canonicalName: 'NumberInput',
    category: 'forms' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'NumberInput' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'with-steppers', label: 'With Steppers', props: {"variant":"with-steppers"} },
      { id: 'compact', label: 'Compact', props: {"variant":"compact","size":"sm"} },
      { id: 'with-unit', label: 'With Unit', props: {"variant":"with-unit"} },
      { id: 'without-steppers', label: 'Without Steppers', props: {"variant":"without-steppers"} },
    ],
    states: [
      { id: 'empty', label: 'Empty', props: {"state":"empty"}, interaction: { type: 'static' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'value-entered', label: 'Value Entered', props: {"state":"value-entered"}, interaction: { type: 'static' } },
      { id: 'minimum-maximum-reached', label: 'Minimum/Maximum Reached', props: {"state":"minimum-maximum-reached"}, interaction: { type: 'static' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  PasswordInput: {
    componentId: 'component.password-input',
    canonicalName: 'PasswordInput',
    category: 'forms' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'PasswordInput' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'with-visibility-toggle', label: 'With Visibility Toggle', props: {"variant":"with-visibility-toggle"} },
      { id: 'with-strength-indicator', label: 'With Strength Indicator', props: {"variant":"with-strength-indicator"} },
      { id: 'with-requirements', label: 'With Requirements', props: {"variant":"with-requirements"} },
      { id: 'compact', label: 'Compact', props: {"variant":"compact","size":"sm"} },
    ],
    states: [
      { id: 'empty', label: 'Empty', props: {"state":"empty"}, interaction: { type: 'static' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'hidden-password', label: 'Hidden Password', props: {"state":"hidden-password"}, interaction: { type: 'static' } },
      { id: 'visible-password', label: 'Visible Password', props: {"state":"visible-password"}, interaction: { type: 'static' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  FileUpload: {
    componentId: 'component.file-upload',
    canonicalName: 'FileUpload',
    category: 'forms' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'FileUpload' },
    variants: [
      { id: 'dropzone', label: 'Dropzone', props: {"variant":"dropzone"} },
      { id: 'button-trigger', label: 'Button Trigger', props: {"variant":"button-trigger"} },
      { id: 'compact', label: 'Compact', props: {"variant":"compact","size":"sm"} },
      { id: 'single-file', label: 'Single File', props: {"variant":"single-file"} },
      { id: 'multiple-files', label: 'Multiple Files', props: {"variant":"multiple-files"} },
    ],
    states: [
      { id: 'empty', label: 'Empty', props: {"state":"empty"}, interaction: { type: 'static' } },
      { id: 'drag-over', label: 'Drag Over', props: {"state":"drag-over"}, interaction: { type: 'drag' } },
      { id: 'uploading', label: 'Uploading', props: {"state":"uploading","isLoading":true}, interaction: { type: 'loading' } },
      { id: 'uploaded', label: 'Uploaded', props: {"state":"uploaded"}, interaction: { type: 'static' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },



  MultiSelect: {
    componentId: 'component.multi-select',
    canonicalName: 'MultiSelect',
    category: 'advanced' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'MultiSelect' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'with-search', label: 'With Search', props: {"variant":"with-search"} },
      { id: 'chip-based', label: 'Chip-based', props: {"variant":"chip-based"} },
      { id: 'grouped-options', label: 'Grouped Options', props: {"variant":"grouped-options"} },
      { id: 'compact', label: 'Compact', props: {"variant":"compact","size":"sm"} },
    ],
    states: [
      { id: 'empty', label: 'Empty', props: {"state":"empty"}, interaction: { type: 'static' } },
      { id: 'open', label: 'Open', props: {"state":"open"}, interaction: { type: 'static' } },
      { id: 'selected', label: 'Selected', props: {"state":"selected"}, interaction: { type: 'select' } },
      { id: 'maximum-selections-reached', label: 'Maximum Selections Reached', props: {"state":"maximum-selections-reached"}, interaction: { type: 'select' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  Combobox: {
    componentId: 'component.combobox',
    canonicalName: 'Combobox',
    category: 'advanced' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Combobox' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'searchable', label: 'Searchable', props: {"variant":"searchable"} },
      { id: 'async', label: 'Async', props: {"variant":"async"} },
      { id: 'creatable', label: 'Creatable', props: {"variant":"creatable"} },
      { id: 'grouped-options', label: 'Grouped Options', props: {"variant":"grouped-options"} },
    ],
    states: [
      { id: 'empty', label: 'Empty', props: {"state":"empty"}, interaction: { type: 'static' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'open', label: 'Open', props: {"state":"open"}, interaction: { type: 'static' } },
      { id: 'option-selected', label: 'Option Selected', props: {"state":"option-selected"}, interaction: { type: 'select' } },
      { id: 'no-results', label: 'No Results', props: {"state":"no-results"}, interaction: { type: 'static' } },
      { id: 'loading', label: 'Loading', props: {"state":"loading","isLoading":true}, interaction: { type: 'loading' } },
    ],
  },

  TagInput: {
    componentId: 'component.tag-input',
    canonicalName: 'TagInput',
    category: 'advanced' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'TagInput' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'with-suggestions', label: 'With Suggestions', props: {"variant":"with-suggestions"} },
      { id: 'compact', label: 'Compact', props: {"variant":"compact","size":"sm"} },
      { id: 'with-leading-icon', label: 'With Leading Icon', props: {"variant":"with-leading-icon","hasIcon":true} },
      { id: 'chip-based', label: 'Chip-based', props: {"variant":"chip-based"} },
    ],
    states: [
      { id: 'empty', label: 'Empty', props: {"state":"empty"}, interaction: { type: 'static' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'typing', label: 'Typing', props: {"state":"typing"}, interaction: { type: 'type' } },
      { id: 'tag-added', label: 'Tag Added', props: {"state":"tag-added"}, interaction: { type: 'static' } },
      { id: 'validation-error', label: 'Validation Error', props: {"state":"validation-error","error":true}, interaction: { type: 'select' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  SegmentedControl: {
    componentId: 'component.segmented-control',
    canonicalName: 'SegmentedControl',
    category: 'actions' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'SegmentedControl' },
    variants: [
      { id: 'both', label: 'Icon + Label', props: {"variant":"both"} },
      { id: 'label', label: 'Label', props: {"variant":"label"} },
      { id: 'icons', label: 'Icons', props: {"variant":"icons"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'selected', label: 'Selected', props: {"state":"selected"}, interaction: { type: 'select' } },
      { id: 'hover', label: 'Hover', props: {"state":"hover"}, interaction: { type: 'hover' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  Badge: {
    componentId: 'component.badge',
    canonicalName: 'Badge',
    category: 'feedback' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'Badge' },
    variants: [
      { id: 'solid', label: 'Solid', props: {"variant":"solid"} },
      { id: 'outline', label: 'Outline', props: {"variant":"outline"} },
      { id: 'with-icon', label: 'With Icon', props: {"variant":"with-icon","hasIcon":true} },
      { id: 'without-icon', label: 'Without Icon', props: {"variant":"without-icon","hasIcon":false} },
      { id: 'hover', label: 'Hover', props: {"variant":"hover"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'hover', label: 'Hover', props: {"state":"hover"}, interaction: { type: 'hover' } },
    ],
  },

  Alert: {
    componentId: 'component.alert',
    canonicalName: 'Alert',
    category: 'feedback' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'Alert' },
    variants: [
      { id: 'success', label: 'Success', props: {"variant":"success"} },
      { id: 'error', label: 'Error', props: {"variant":"error"} },
      { id: 'warning', label: 'Warning', props: {"variant":"warning"} },
      { id: 'info', label: 'Info', props: {"variant":"info"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
    ],
  },

  Toast: {
    componentId: 'component.toast',
    canonicalName: 'Toast',
    category: 'feedback' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Toast' },
    variants: [
      { id: 'success', label: 'Success', props: {"variant":"success"} },
      { id: 'error', label: 'Error', props: {"variant":"error"} },
      { id: 'warning', label: 'Warning', props: {"variant":"warning"} },
      { id: 'info', label: 'Info', props: {"variant":"info"} },
    ],
    states: [
      { id: 'visible', label: 'Visible', props: {"state":"visible"}, interaction: { type: 'static' } },
      { id: 'dismissing', label: 'Dismissing', props: {"state":"dismissing"}, interaction: { type: 'static' } },
    ],
  },

  Progress: {
    componentId: 'component.progress',
    canonicalName: 'Progress',
    category: 'feedback' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Progress' },
    variants: [
      { id: 'linear', label: 'Linear', props: {"variant":"linear"} },
      { id: 'circular', label: 'Circular', props: {"variant":"circular"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
    ],
  },

  Spinner: {
    componentId: 'component.spinner',
    canonicalName: 'Spinner',
    category: 'feedback' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Spinner' },
    variants: [
      { id: 'small', label: 'Small', props: {"variant":"small"} },
      { id: 'medium', label: 'Medium', props: {"variant":"medium"} },
      { id: 'large', label: 'Large', props: {"variant":"large"} },
    ],
    states: [
      { id: 'spinning', label: 'Spinning', props: {"state":"spinning"}, interaction: { type: 'static' } },
      { id: 'reduced-motion', label: 'Reduced Motion', props: {"state":"reduced-motion"}, interaction: { type: 'select' } },
    ],
  },

  Skeleton: {
    componentId: 'component.skeleton',
    canonicalName: 'Skeleton',
    category: 'feedback' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Skeleton' },
    variants: [
      { id: 'text', label: 'Text', props: {"variant":"text"} },
      { id: 'circle', label: 'Circle', props: {"variant":"circle"} },
      { id: 'rectangle', label: 'Rectangle', props: {"variant":"rectangle"} },
      { id: 'card', label: 'Card', props: {"variant":"card"} },
      { id: 'avatar', label: 'Avatar', props: {"variant":"avatar"} },
      { id: 'list', label: 'List', props: {"variant":"list"} },
    ],
    states: [
      { id: 'loading', label: 'Loading', props: {"state":"loading","isLoading":true}, interaction: { type: 'loading' } },
      { id: 'loaded-replaced', label: 'Loaded / Replaced', props: {"state":"loaded-replaced"}, interaction: { type: 'static' } },
    ],
  },



  Card: {
    componentId: 'component.card',
    canonicalName: 'Card',
    category: 'surfaces' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'Card' },
    variants: [
      { id: 'elevated', label: 'Elevated', props: {"variant":"elevated"} },
      { id: 'filled', label: 'Filled', props: {"variant":"filled"} },
      { id: 'outlined', label: 'Outlined', props: {"variant":"outlined"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'hover', label: 'Hover', props: {"state":"hover"}, interaction: { type: 'hover' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'selected', label: 'Selected', props: {"state":"selected"}, interaction: { type: 'select' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  Dialog: {
    componentId: 'component.dialog',
    canonicalName: 'Dialog',
    category: 'overlays' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Dialog' },
    variants: [
      { id: 'small', label: 'Small', props: {"variant":"small"} },
      { id: 'medium', label: 'Medium', props: {"variant":"medium"} },
      { id: 'large', label: 'Large', props: {"variant":"large"} },
      { id: 'full-screen', label: 'Full-screen', props: {"variant":"full-screen"} },
      { id: 'form-dialog', label: 'Form Dialog', props: {"variant":"form-dialog"} },
    ],
    states: [
      { id: 'closed', label: 'Closed', props: {"state":"closed"}, interaction: { type: 'static' } },
      { id: 'opening', label: 'Opening', props: {"state":"opening"}, interaction: { type: 'static' } },
      { id: 'open', label: 'Open', props: {"state":"open"}, interaction: { type: 'static' } },
      { id: 'closing', label: 'Closing', props: {"state":"closing"}, interaction: { type: 'static' } },
      { id: 'submitting', label: 'Submitting', props: {"state":"submitting"}, interaction: { type: 'static' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
    ],
  },

  Drawer: {
    componentId: 'component.drawer',
    canonicalName: 'Drawer',
    category: 'overlays' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Drawer' },
    variants: [
      { id: 'left', label: 'Left', props: {"variant":"left"} },
      { id: 'right', label: 'Right', props: {"variant":"right"} },
      { id: 'top', label: 'Top', props: {"variant":"top"} },
      { id: 'bottom', label: 'Bottom', props: {"variant":"bottom"} },
      { id: 'full-height', label: 'Full-height', props: {"variant":"full-height"} },
    ],
    states: [
      { id: 'closed', label: 'Closed', props: {"state":"closed"}, interaction: { type: 'static' } },
      { id: 'opening', label: 'Opening', props: {"state":"opening"}, interaction: { type: 'static' } },
      { id: 'open', label: 'Open', props: {"state":"open"}, interaction: { type: 'static' } },
      { id: 'closing', label: 'Closing', props: {"state":"closing"}, interaction: { type: 'static' } },
      { id: 'dragging', label: 'Dragging', props: {"state":"dragging"}, interaction: { type: 'drag' } },
    ],
  },

  Tooltip: {
    componentId: 'component.tooltip',
    canonicalName: 'Tooltip',
    category: 'surfaces' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Tooltip' },
    variants: [
      { id: 'top', label: 'Top', props: {"variant":"top"} },
      { id: 'bottom', label: 'Bottom', props: {"variant":"bottom"} },
      { id: 'left', label: 'Left', props: {"variant":"left"} },
      { id: 'right', label: 'Right', props: {"variant":"right"} },
      { id: 'with-arrow', label: 'With Arrow', props: {"variant":"with-arrow"} },
      { id: 'rich-content', label: 'Rich Content', props: {"variant":"rich-content"} },
    ],
    states: [
      { id: 'hidden', label: 'Hidden', props: {"state":"hidden"}, interaction: { type: 'static' } },
      { id: 'visible', label: 'Visible', props: {"state":"visible"}, interaction: { type: 'static' } },
      { id: 'focus-triggered', label: 'Focus Triggered', props: {"state":"focus-triggered"}, interaction: { type: 'focus' } },
    ],
  },

  Popover: {
    componentId: 'component.popover',
    canonicalName: 'Popover',
    category: 'overlays' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Popover' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'with-header', label: 'With Header', props: {"variant":"with-header"} },
      { id: 'with-footer', label: 'With Footer', props: {"variant":"with-footer"} },
      { id: 'rich-content', label: 'Rich Content', props: {"variant":"rich-content"} },
      { id: 'interactive-form', label: 'Interactive Form', props: {"variant":"interactive-form"} },
    ],
    states: [
      { id: 'closed', label: 'Closed', props: {"state":"closed"}, interaction: { type: 'static' } },
      { id: 'opening', label: 'Opening', props: {"state":"opening"}, interaction: { type: 'static' } },
      { id: 'open', label: 'Open', props: {"state":"open"}, interaction: { type: 'static' } },
      { id: 'closing', label: 'Closing', props: {"state":"closing"}, interaction: { type: 'static' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
    ],
  },

  AlertDialog: {
    componentId: 'component.alert-dialog',
    canonicalName: 'AlertDialog',
    category: 'overlays' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'AlertDialog' },
    variants: [
      { id: 'confirmation', label: 'Confirmation', props: {"variant":"confirmation"} },
      { id: 'destructive-confirmation', label: 'Destructive Confirmation', props: {"variant":"destructive-confirmation"} },
      { id: 'information', label: 'Information', props: {"variant":"information"} },
      { id: 'warning', label: 'Warning', props: {"variant":"warning"} },
      { id: 'custom-actions', label: 'Custom Actions', props: {"variant":"custom-actions"} },
    ],
    states: [
      { id: 'closed', label: 'Closed', props: {"state":"closed"}, interaction: { type: 'static' } },
      { id: 'open', label: 'Open', props: {"state":"open"}, interaction: { type: 'static' } },
      { id: 'confirming', label: 'Confirming', props: {"state":"confirming"}, interaction: { type: 'select' } },
      { id: 'confirmed', label: 'Confirmed', props: {"state":"confirmed"}, interaction: { type: 'select' } },
      { id: 'cancelled', label: 'Cancelled', props: {"state":"cancelled"}, interaction: { type: 'static' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
    ],
  },

  Tabs: {
    componentId: 'component.tabs',
    canonicalName: 'Tabs',
    category: 'navigation' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'Tabs' },
    variants: [
      { id: 'underline', label: 'Underline', props: {"variant":"underline"} },
      { id: 'enclosed', label: 'Enclosed', props: {"variant":"enclosed"} },
      { id: 'pills', label: 'Pills', props: {"variant":"pills"} },
      { id: 'vertical', label: 'Vertical', props: {"variant":"vertical"} },
      { id: 'icon-label', label: 'Icon + Label', props: {"variant":"icon-label","hasIcon":true} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'active', label: 'Active', props: {"state":"active"}, interaction: { type: 'press' } },
      { id: 'hover', label: 'Hover', props: {"state":"hover"}, interaction: { type: 'hover' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  Breadcrumb: {
    componentId: 'component.breadcrumb',
    canonicalName: 'Breadcrumb',
    category: 'navigation' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Breadcrumb' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'with-icons', label: 'With Icons', props: {"variant":"with-icons","hasIcon":true} },
      { id: 'compact', label: 'Compact', props: {"variant":"compact","size":"sm"} },
      { id: 'collapsed', label: 'Collapsed', props: {"variant":"collapsed"} },
      { id: 'with-dropdown', label: 'With Dropdown', props: {"variant":"with-dropdown"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'hover', label: 'Hover', props: {"state":"hover"}, interaction: { type: 'hover' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'current-page', label: 'Current Page', props: {"state":"current-page"}, interaction: { type: 'static' } },
    ],
  },

  Pagination: {
    componentId: 'component.pagination',
    canonicalName: 'Pagination',
    category: 'navigation' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Pagination' },
    variants: [
      { id: 'numbered', label: 'Numbered', props: {"variant":"numbered"} },
      { id: 'previous-next', label: 'Previous / Next', props: {"variant":"previous-next"} },
      { id: 'compact', label: 'Compact', props: {"variant":"compact","size":"sm"} },
      { id: 'with-page-size', label: 'With Page Size', props: {"variant":"with-page-size"} },
      { id: 'cursor-based', label: 'Cursor-based', props: {"variant":"cursor-based"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'first-page', label: 'First Page', props: {"state":"first-page"}, interaction: { type: 'static' } },
      { id: 'middle-page', label: 'Middle Page', props: {"state":"middle-page"}, interaction: { type: 'static' } },
      { id: 'last-page', label: 'Last Page', props: {"state":"last-page"}, interaction: { type: 'static' } },
      { id: 'loading', label: 'Loading', props: {"state":"loading","isLoading":true}, interaction: { type: 'loading' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  Accordion: {
    componentId: 'component.accordion',
    canonicalName: 'Accordion',
    category: 'navigation' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Accordion' },
    variants: [
      { id: 'single-expand', label: 'Single Expand', props: {"variant":"single-expand"} },
      { id: 'multiple-expand', label: 'Multiple Expand', props: {"variant":"multiple-expand"} },
      { id: 'bordered', label: 'Bordered', props: {"variant":"bordered"} },
      { id: 'separated', label: 'Separated', props: {"variant":"separated"} },
      { id: 'flush', label: 'Flush', props: {"variant":"flush"} },
    ],
    states: [
      { id: 'collapsed', label: 'Collapsed', props: {"state":"collapsed"}, interaction: { type: 'static' } },
      { id: 'expanded', label: 'Expanded', props: {"state":"expanded"}, interaction: { type: 'static' } },
      { id: 'hover', label: 'Hover', props: {"state":"hover"}, interaction: { type: 'hover' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  Sidebar: {
    componentId: 'component.sidebar',
    canonicalName: 'Sidebar',
    category: 'navigation' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Sidebar' },
    variants: [
      { id: 'expanded', label: 'Expanded', props: {"variant":"expanded","size":"lg"} },
      { id: 'collapsed', label: 'Collapsed', props: {"variant":"collapsed"} },
      { id: 'icon-only', label: 'Icon-only', props: {"variant":"icon-only","hasIcon":true} },
      { id: 'with-groups', label: 'With Groups', props: {"variant":"with-groups"} },
      { id: 'with-nested-navigation', label: 'With Nested Navigation', props: {"variant":"with-nested-navigation"} },
      { id: 'with-footer', label: 'With Footer', props: {"variant":"with-footer"} },
    ],
    states: [
      { id: 'expanded', label: 'Expanded', props: {"state":"expanded"}, interaction: { type: 'static' } },
      { id: 'collapsed', label: 'Collapsed', props: {"state":"collapsed"}, interaction: { type: 'static' } },
      { id: 'item-active', label: 'Item Active', props: {"state":"item-active"}, interaction: { type: 'press' } },
      { id: 'item-hover', label: 'Item Hover', props: {"state":"item-hover"}, interaction: { type: 'hover' } },
      { id: 'item-focused', label: 'Item Focused', props: {"state":"item-focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'item-disabled', label: 'Item Disabled', props: {"state":"item-disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  Navbar: {
    componentId: 'component.navbar',
    canonicalName: 'Navbar',
    category: 'navigation' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Navbar' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'with-logo', label: 'With Logo', props: {"variant":"with-logo"} },
      { id: 'with-search', label: 'With Search', props: {"variant":"with-search"} },
      { id: 'with-actions', label: 'With Actions', props: {"variant":"with-actions"} },
      { id: 'transparent', label: 'Transparent', props: {"variant":"transparent"} },
      { id: 'sticky', label: 'Sticky', props: {"variant":"sticky"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'scrolled', label: 'Scrolled', props: {"state":"scrolled"}, interaction: { type: 'static' } },
      { id: 'menu-open', label: 'Menu Open', props: {"state":"menu-open"}, interaction: { type: 'static' } },
      { id: 'search-open', label: 'Search Open', props: {"state":"search-open"}, interaction: { type: 'static' } },
      { id: 'mobile-expanded', label: 'Mobile Expanded', props: {"state":"mobile-expanded"}, interaction: { type: 'static' } },
    ],
  },


  DropdownMenu: {
    componentId: 'component.dropdown-menu',
    canonicalName: 'DropdownMenu',
    category: 'navigation' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'DropdownMenu' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'with-icons', label: 'With Icons', props: {"variant":"with-icons","hasIcon":true} },
      { id: 'with-separators', label: 'With Separators', props: {"variant":"with-separators"} },
      { id: 'with-descriptions', label: 'With Descriptions', props: {"variant":"with-descriptions"} },
      { id: 'nested', label: 'Nested', props: {"variant":"nested"} },
      { id: 'destructive-actions', label: 'Destructive Actions', props: {"variant":"destructive-actions"} },
    ],
    states: [
      { id: 'closed', label: 'Closed', props: {"state":"closed"}, interaction: { type: 'static' } },
      { id: 'open', label: 'Open', props: {"state":"open"}, interaction: { type: 'static' } },
      { id: 'item-hover', label: 'Item Hover', props: {"state":"item-hover"}, interaction: { type: 'hover' } },
      { id: 'item-focused', label: 'Item Focused', props: {"state":"item-focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'item-disabled', label: 'Item Disabled', props: {"state":"item-disabled","disabled":true}, interaction: { type: 'static' } },
      { id: 'submenu-open', label: 'Submenu Open', props: {"state":"submenu-open"}, interaction: { type: 'static' } },
    ],
  },

  CommandPalette: {
    componentId: 'component.command-palette',
    canonicalName: 'CommandPalette',
    category: 'overlays' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'CommandPalette' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'with-categories', label: 'With Categories', props: {"variant":"with-categories"} },
      { id: 'with-recent-commands', label: 'With Recent Commands', props: {"variant":"with-recent-commands"} },
      { id: 'with-keyboard-shortcuts', label: 'With Keyboard Shortcuts', props: {"variant":"with-keyboard-shortcuts"} },
      { id: 'with-descriptions', label: 'With Descriptions', props: {"variant":"with-descriptions"} },
    ],
    states: [
      { id: 'closed', label: 'Closed', props: {"state":"closed"}, interaction: { type: 'static' } },
      { id: 'open', label: 'Open', props: {"state":"open"}, interaction: { type: 'static' } },
      { id: 'searching', label: 'Searching', props: {"state":"searching"}, interaction: { type: 'type' } },
      { id: 'results-available', label: 'Results Available', props: {"state":"results-available"}, interaction: { type: 'static' } },
      { id: 'no-results', label: 'No Results', props: {"state":"no-results"}, interaction: { type: 'static' } },
      { id: 'command-executing', label: 'Command Executing', props: {"state":"command-executing"}, interaction: { type: 'static' } },
    ],
  },

  Table: {
    componentId: 'component.table',
    canonicalName: 'Table',
    category: 'data' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'Table' },
    variants: [
      { id: 'basic', label: 'Basic', props: {"variant":"basic"} },
      { id: 'striped', label: 'Striped', props: {"variant":"striped"} },
      { id: 'bordered', label: 'Bordered', props: {"variant":"bordered"} },
      { id: 'compact', label: 'Compact', props: {"variant":"compact","size":"sm"} },
      { id: 'with-selection', label: 'With Selection', props: {"variant":"with-selection"} },
      { id: 'with-expandable-rows', label: 'With Expandable Rows', props: {"variant":"with-expandable-rows"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'row-hover', label: 'Row Hover', props: {"state":"row-hover"}, interaction: { type: 'hover' } },
      { id: 'row-selected', label: 'Row Selected', props: {"state":"row-selected"}, interaction: { type: 'select' } },
      { id: 'loading', label: 'Loading', props: {"state":"loading","isLoading":true}, interaction: { type: 'loading' } },
      { id: 'empty', label: 'Empty', props: {"state":"empty"}, interaction: { type: 'static' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
    ],
  },

  Avatar: {
    componentId: 'component.avatar',
    canonicalName: 'Avatar',
    category: 'data' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Avatar' },
    variants: [
      { id: 'image', label: 'Image', props: {"variant":"image"} },
      { id: 'initials', label: 'Initials', props: {"variant":"initials"} },
      { id: 'icon', label: 'Icon', props: {"variant":"icon","hasIcon":true} },
      { id: 'placeholder', label: 'Placeholder', props: {"variant":"placeholder"} },
      { id: 'avatar-group', label: 'Avatar Group', props: {"variant":"avatar-group"} },
      { id: 'with-status-indicator', label: 'With Status Indicator', props: {"variant":"with-status-indicator"} },
    ],
    states: [
      { id: 'loaded', label: 'Loaded', props: {"state":"loaded"}, interaction: { type: 'static' } },
      { id: 'fallback', label: 'Fallback', props: {"state":"fallback"}, interaction: { type: 'static' } },
      { id: 'loading', label: 'Loading', props: {"state":"loading","isLoading":true}, interaction: { type: 'loading' } },
      { id: 'online', label: 'Online', props: {"state":"online"}, interaction: { type: 'select' } },
      { id: 'offline', label: 'Offline', props: {"state":"offline"}, interaction: { type: 'static' } },
    ],
  },

  Tag: {
    componentId: 'component.tag',
    canonicalName: 'Tag',
    category: 'actions' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'Tag' },
    variants: [
      { id: 'assist', label: 'Assist', props: {"variant":"assist"} },
      { id: 'filter', label: 'Filter', props: {"variant":"filter"} },
      { id: 'input', label: 'Input', props: {"variant":"input"} },
      { id: 'suggestion', label: 'Suggestion', props: {"variant":"suggestion"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'hover', label: 'Hover', props: {"state":"hover"}, interaction: { type: 'hover' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  Chip: {
    componentId: 'component.chip',
    canonicalName: 'Chip',
    category: 'actions' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: true,
    matrixComparisonDimension: 'state',
    defaultPlaygroundProps: { label: 'Chip' },
    variants: [
      { id: 'assist', label: 'Assist', props: {"variant":"assist"} },
      { id: 'filter', label: 'Filter', props: {"variant":"filter"} },
      { id: 'input', label: 'Input', props: {"variant":"input"} },
      { id: 'suggestion', label: 'Suggestion', props: {"variant":"suggestion"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'hover', label: 'Hover', props: {"state":"hover"}, interaction: { type: 'hover' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  StatCard: {
    componentId: 'component.stat-card',
    canonicalName: 'StatCard',
    category: 'data' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'StatCard' },
    variants: [
      { id: 'basic-metric', label: 'Basic Metric', props: {"variant":"basic-metric"} },
      { id: 'with-trend', label: 'With Trend', props: {"variant":"with-trend"} },
      { id: 'with-icon', label: 'With Icon', props: {"variant":"with-icon","hasIcon":true} },
      { id: 'with-chart', label: 'With Chart', props: {"variant":"with-chart"} },
      { id: 'comparative', label: 'Comparative', props: {"variant":"comparative"} },
      { id: 'compact', label: 'Compact', props: {"variant":"compact","size":"sm"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'loading', label: 'Loading', props: {"state":"loading","isLoading":true}, interaction: { type: 'loading' } },
      { id: 'positive-trend', label: 'Positive Trend', props: {"state":"positive-trend"}, interaction: { type: 'static' } },
      { id: 'negative-trend', label: 'Negative Trend', props: {"state":"negative-trend"}, interaction: { type: 'static' } },
      { id: 'no-data', label: 'No Data', props: {"state":"no-data"}, interaction: { type: 'static' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
    ],
  },

  List: {
    componentId: 'component.list',
    canonicalName: 'List',
    category: 'data' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'List' },
    variants: [
      { id: 'basic', label: 'Basic', props: {"variant":"basic"} },
      { id: 'with-icons', label: 'With Icons', props: {"variant":"with-icons","hasIcon":true} },
      { id: 'with-avatars', label: 'With Avatars', props: {"variant":"with-avatars"} },
      { id: 'with-descriptions', label: 'With Descriptions', props: {"variant":"with-descriptions"} },
      { id: 'interactive', label: 'Interactive', props: {"variant":"interactive"} },
      { id: 'divided', label: 'Divided', props: {"variant":"divided"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'item-hover', label: 'Item Hover', props: {"state":"item-hover"}, interaction: { type: 'hover' } },
      { id: 'item-selected', label: 'Item Selected', props: {"state":"item-selected"}, interaction: { type: 'select' } },
      { id: 'item-focused', label: 'Item Focused', props: {"state":"item-focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'loading', label: 'Loading', props: {"state":"loading","isLoading":true}, interaction: { type: 'loading' } },
      { id: 'empty', label: 'Empty', props: {"state":"empty"}, interaction: { type: 'static' } },
    ],
  },

  Timeline: {
    componentId: 'component.timeline',
    canonicalName: 'Timeline',
    category: 'data' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Timeline' },
    variants: [
      { id: 'vertical', label: 'Vertical', props: {"variant":"vertical"} },
      { id: 'horizontal', label: 'Horizontal', props: {"variant":"horizontal"} },
      { id: 'alternating', label: 'Alternating', props: {"variant":"alternating"} },
      { id: 'with-icons', label: 'With Icons', props: {"variant":"with-icons","hasIcon":true} },
      { id: 'with-timestamps', label: 'With Timestamps', props: {"variant":"with-timestamps"} },
      { id: 'compact', label: 'Compact', props: {"variant":"compact","size":"sm"} },
    ],
    states: [
      { id: 'upcoming', label: 'Upcoming', props: {"state":"upcoming"}, interaction: { type: 'static' } },
      { id: 'current', label: 'Current', props: {"state":"current"}, interaction: { type: 'static' } },
      { id: 'completed', label: 'Completed', props: {"state":"completed"}, interaction: { type: 'static' } },
      { id: 'failed', label: 'Failed', props: {"state":"failed"}, interaction: { type: 'error' } },
      { id: 'paused', label: 'Paused', props: {"state":"paused"}, interaction: { type: 'static' } },
    ],
  },

  Calendar: {
    componentId: 'component.calendar',
    canonicalName: 'Calendar',
    category: 'data' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Calendar' },
    variants: [
      { id: 'month', label: 'Month', props: {"variant":"month"} },
      { id: 'week', label: 'Week', props: {"variant":"week"} },
      { id: 'day', label: 'Day', props: {"variant":"day"} },
      { id: 'date-range', label: 'Date Range', props: {"variant":"date-range"} },
      { id: 'multi-month', label: 'Multi-month', props: {"variant":"multi-month"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'selected', label: 'Selected', props: {"state":"selected"}, interaction: { type: 'select' } },
      { id: 'today', label: 'Today', props: {"state":"today"}, interaction: { type: 'static' } },
      { id: 'disabled-date', label: 'Disabled Date', props: {"state":"disabled-date","disabled":true}, interaction: { type: 'static' } },
      { id: 'range-start-end', label: 'Range Start / End', props: {"state":"range-start-end"}, interaction: { type: 'static' } },
      { id: 'range-in-between', label: 'Range In-between', props: {"state":"range-in-between"}, interaction: { type: 'static' } },
    ],
  },

  ChartContainer: {
    componentId: 'component.chart-container',
    canonicalName: 'ChartContainer',
    category: 'data' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'ChartContainer' },
    variants: [
      { id: 'line-chart', label: 'Line Chart', props: {"variant":"line-chart"} },
      { id: 'bar-chart', label: 'Bar Chart', props: {"variant":"bar-chart"} },
      { id: 'area-chart', label: 'Area Chart', props: {"variant":"area-chart"} },
      { id: 'pie-donut-chart', label: 'Pie / Donut Chart', props: {"variant":"pie-donut-chart"} },
      { id: 'mixed-chart', label: 'Mixed Chart', props: {"variant":"mixed-chart"} },
      { id: 'compact-chart', label: 'Compact Chart', props: {"variant":"compact-chart","size":"sm"} },
    ],
    states: [
      { id: 'loaded', label: 'Loaded', props: {"state":"loaded"}, interaction: { type: 'static' } },
      { id: 'loading', label: 'Loading', props: {"state":"loading","isLoading":true}, interaction: { type: 'loading' } },
      { id: 'empty', label: 'Empty', props: {"state":"empty"}, interaction: { type: 'static' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
      { id: 'interactive-hovered-data-point', label: 'Interactive / Hovered Data Point', props: {"state":"interactive-hovered-data-point"}, interaction: { type: 'hover' } },
    ],
  },

  Rating: {
    componentId: 'component.rating',
    canonicalName: 'Rating',
    category: 'advanced' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Rating' },
    variants: [
      { id: 'stars', label: 'Stars', props: {"variant":"stars"} },
      { id: 'numeric', label: 'Numeric', props: {"variant":"numeric"} },
      { id: 'hearts', label: 'Hearts', props: {"variant":"hearts"} },
      { id: 'thumbs', label: 'Thumbs', props: {"variant":"thumbs"} },
      { id: 'read-only', label: 'Read-only', props: {"variant":"read-only"} },
    ],
    states: [
      { id: 'empty', label: 'Empty', props: {"state":"empty"}, interaction: { type: 'static' } },
      { id: 'hover-preview', label: 'Hover Preview', props: {"state":"hover-preview"}, interaction: { type: 'hover' } },
      { id: 'selected', label: 'Selected', props: {"state":"selected"}, interaction: { type: 'select' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },








  ScrollArea: {
    componentId: 'component.scroll-area',
    canonicalName: 'ScrollArea',
    category: 'layout' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'ScrollArea' },
    variants: [
      { id: 'vertical', label: 'Vertical', props: {"variant":"vertical"} },
      { id: 'horizontal', label: 'Horizontal', props: {"variant":"horizontal"} },
      { id: 'both-directions', label: 'Both Directions', props: {"variant":"both-directions"} },
      { id: 'hidden-scrollbar', label: 'Hidden Scrollbar', props: {"variant":"hidden-scrollbar"} },
      { id: 'custom-scrollbar', label: 'Custom Scrollbar', props: {"variant":"custom-scrollbar"} },
    ],
    states: [
      { id: 'idle', label: 'Idle', props: {"state":"idle"}, interaction: { type: 'static' } },
      { id: 'scrolling', label: 'Scrolling', props: {"state":"scrolling"}, interaction: { type: 'static' } },
      { id: 'at-start', label: 'At Start', props: {"state":"at-start"}, interaction: { type: 'static' } },
      { id: 'at-end', label: 'At End', props: {"state":"at-end"}, interaction: { type: 'static' } },
    ],
  },

  Separator: {
    componentId: 'component.separator',
    canonicalName: 'Separator',
    category: 'surfaces' as ComponentCategory,
    supportsInteraction: false,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Separator' },
    variants: [
      { id: 'horizontal', label: 'Horizontal', props: {"variant":"horizontal"} },
      { id: 'vertical', label: 'Vertical', props: {"variant":"vertical"} },
      { id: 'solid', label: 'Solid', props: {"variant":"solid"} },
      { id: 'dashed', label: 'Dashed', props: {"variant":"dashed"} },
      { id: 'with-label', label: 'With Label', props: {"variant":"with-label"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
    ],
  },


  Stepper: {
    componentId: 'component.stepper',
    canonicalName: 'Stepper',
    category: 'advanced' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'Stepper' },
    variants: [
      { id: 'horizontal', label: 'Horizontal', props: {"variant":"horizontal"} },
      { id: 'vertical', label: 'Vertical', props: {"variant":"vertical"} },
      { id: 'numbered', label: 'Numbered', props: {"variant":"numbered"} },
      { id: 'icon-based', label: 'Icon-based', props: {"variant":"icon-based","hasIcon":true} },
      { id: 'compact', label: 'Compact', props: {"variant":"compact","size":"sm"} },
    ],
    states: [
      { id: 'upcoming', label: 'Upcoming', props: {"state":"upcoming"}, interaction: { type: 'static' } },
      { id: 'current', label: 'Current', props: {"state":"current"}, interaction: { type: 'static' } },
      { id: 'completed', label: 'Completed', props: {"state":"completed"}, interaction: { type: 'static' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

  CopyButton: {
    componentId: 'component.copy-button',
    canonicalName: 'CopyButton',
    category: 'advanced' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'CopyButton' },
    variants: [
      { id: 'icon-only', label: 'Icon Only', props: {"variant":"icon-only","hasIcon":true} },
      { id: 'text-only', label: 'Text Only', props: {"variant":"text-only"} },
      { id: 'icon-text', label: 'Icon + Text', props: {"variant":"icon-text","hasIcon":true} },
      { id: 'subtle', label: 'Subtle', props: {"variant":"subtle"} },
      { id: 'outline', label: 'Outline', props: {"variant":"outline"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'hover', label: 'Hover', props: {"state":"hover"}, interaction: { type: 'hover' } },
      { id: 'focused', label: 'Focused', props: {"state":"focused","autoFocus":true}, interaction: { type: 'focus' } },
      { id: 'copying', label: 'Copying', props: {"state":"copying"}, interaction: { type: 'static' } },
      { id: 'copied', label: 'Copied', props: {"state":"copied"}, interaction: { type: 'static' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
    ],
  },

  CodeBlock: {
    componentId: 'component.code-block',
    canonicalName: 'CodeBlock',
    category: 'advanced' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'CodeBlock' },
    variants: [
      { id: 'default', label: 'Default', props: {"variant":"default"} },
      { id: 'with-line-numbers', label: 'With Line Numbers', props: {"variant":"with-line-numbers"} },
      { id: 'with-header', label: 'With Header', props: {"variant":"with-header"} },
      { id: 'with-language-label', label: 'With Language Label', props: {"variant":"with-language-label"} },
      { id: 'terminal', label: 'Terminal', props: {"variant":"terminal"} },
      { id: 'diff', label: 'Diff', props: {"variant":"diff"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'loading', label: 'Loading', props: {"state":"loading","isLoading":true}, interaction: { type: 'loading' } },
      { id: 'copied', label: 'Copied', props: {"state":"copied"}, interaction: { type: 'static' } },
      { id: 'expanded', label: 'Expanded', props: {"state":"expanded"}, interaction: { type: 'static' } },
      { id: 'error', label: 'Error', props: {"state":"error","error":true}, interaction: { type: 'error' } },
    ],
  },

  CommandShortcut: {
    componentId: 'component.command-shortcut',
    canonicalName: 'CommandShortcut',
    category: 'advanced' as ComponentCategory,
    supportsInteraction: true,
    matrixSupported: false,
    defaultPlaygroundProps: { label: 'CommandShortcut' },
    variants: [
      { id: 'single-key', label: 'Single Key', props: {"variant":"single-key"} },
      { id: 'key-combination', label: 'Key Combination', props: {"variant":"key-combination"} },
      { id: 'platform-specific', label: 'Platform-specific', props: {"variant":"platform-specific"} },
      { id: 'inline', label: 'Inline', props: {"variant":"inline"} },
      { id: 'compact', label: 'Compact', props: {"variant":"compact","size":"sm"} },
    ],
    states: [
      { id: 'default', label: 'Default', props: {"state":"default"}, interaction: { type: 'static' } },
      { id: 'active-pressed', label: 'Active / Pressed', props: {"state":"active-pressed"}, interaction: { type: 'press' } },
      { id: 'disabled', label: 'Disabled', props: {"state":"disabled","disabled":true}, interaction: { type: 'static' } },
    ],
  },

}

export const HELPER_PRIMITIVE_MAPPINGS: Record<string, HelperPrimitiveMapping> = {
  ConfirmationDialog: {
    name: 'ConfirmationDialog',
    role: 'Reusable confirmation dialog foundation.',
    canonicalTarget: 'Dialog',
    variants: [
      { id: 'standard-confirmation', label: 'Standard Confirmation', props: { variant: 'standard-confirmation' } },
      { id: 'destructive-confirmation', label: 'Destructive Confirmation', props: { variant: 'destructive-confirmation' } },
      { id: 'warning', label: 'Warning', props: { variant: 'warning' } },
      { id: 'custom-actions', label: 'Custom Actions', props: { variant: 'custom-actions' } },
    ],
    states: [
      { id: 'closed', label: 'Closed', props: { state: 'closed' } },
      { id: 'open', label: 'Open', props: { state: 'open' } },
      { id: 'confirming', label: 'Confirming', props: { state: 'confirming' } },
      { id: 'confirmed', label: 'Confirmed', props: { state: 'confirmed' } },
      { id: 'cancelled', label: 'Cancelled', props: { state: 'cancelled' } },
      { id: 'error', label: 'Error', props: { state: 'error' } },
    ],
  },
  Label: {
    name: 'Label',
    role: 'Accessible form label primitive.',
    canonicalTarget: 'Input',
    variants: [
      { id: 'default', label: 'Default', props: { variant: 'default' } },
      { id: 'required', label: 'Required', props: { variant: 'required' } },
      { id: 'with-description', label: 'With Description', props: { variant: 'with-description' } },
      { id: 'with-tooltip', label: 'With Tooltip', props: { variant: 'with-tooltip' } },
      { id: 'inline', label: 'Inline', props: { variant: 'inline' } },
    ],
    states: [
      { id: 'default', label: 'Default', props: { state: 'default' } },
      { id: 'disabled', label: 'Disabled', props: { state: 'disabled' } },
      { id: 'error-associated', label: 'Error-associated', props: { state: 'error-associated' } },
    ],
  },
  AlertBanner: {
    name: 'AlertBanner',
    role: 'Page-level alert composition.',
    canonicalTarget: 'Alert',
    variants: [
      { id: 'information', label: 'Information', props: { variant: 'information' } },
      { id: 'success', label: 'Success', props: { variant: 'success' } },
      { id: 'warning', label: 'Warning', props: { variant: 'warning' } },
      { id: 'error', label: 'Error', props: { variant: 'error' } },
      { id: 'with-action', label: 'With Action', props: { variant: 'with-action' } },
    ],
    states: [
      { id: 'visible', label: 'Visible', props: { state: 'visible' } },
      { id: 'dismissed', label: 'Dismissed', props: { state: 'dismissed' } },
      { id: 'action-triggered', label: 'Action Triggered', props: { state: 'action-triggered' } },
    ],
  },
}

export function getComponentShowcase(nameOrId: string): ComponentShowcase | undefined {
  if (COMPONENT_SHOWCASES[nameOrId]) return COMPONENT_SHOWCASES[nameOrId]
  const targetName = nameOrId.toLowerCase().split('.').pop()?.replace(/-/g, '') || ''
  return Object.values(COMPONENT_SHOWCASES).find(
    (s) =>
      s.componentId === nameOrId ||
      s.componentId.toLowerCase() === nameOrId.toLowerCase() ||
      s.canonicalName.toLowerCase() === nameOrId.toLowerCase() ||
      s.canonicalName.toLowerCase().replace(/-/g, '') === targetName
  )
}

export function getAllComponentShowcases(): ComponentShowcase[] {
  return Object.values(COMPONENT_SHOWCASES)
}

export function isMatrixSupported(nameOrId: string): boolean {
  const s = getComponentShowcase(nameOrId)
  return s ? s.matrixSupported : false
}

export function getHelperPrimitiveMapping(name: string): HelperPrimitiveMapping | undefined {
  return HELPER_PRIMITIVE_MAPPINGS[name]
}
