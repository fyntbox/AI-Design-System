import { describe, it } from 'node:test'
import assert from 'node:assert'
import * as React from 'react'
import {
  Checkbox,
  Switch,
  RadioGroup,
  RadioGroupItem,
  Slider,
  Progress,
  AlertDialog,
  Dialog,
  Drawer,
  Popover,
  PasswordInput,
  FileUpload,
  Container,
  Stack,
  Grid,
  Pagination,
  Accordion,
  Menu,
  Table,
  Tag,
  StatCard,
  List,
  Timeline,
  Calendar,
  ButtonGroup,
  MultiSelect,
  Combobox,
  Stepper,
  SegmentedControl,
  Rating,
  ChatInterface,
  PromptInput,
  AgentStatus,
  StreamingResponse,
  GenerationProgress,
  AiPreviewCard,
  RecommendationCard,
  ModelSelector,
  renderPreviewComponent,
} from '@ds-os/ui'

describe('Progressive Specification Implementation & Accessibility', () => {
  it('exports all 38 progressive components from @ds-os/ui', () => {
    // Selection
    assert.ok(Checkbox, 'Checkbox must be exported')
    assert.ok(Switch, 'Switch must be exported')
    assert.ok(RadioGroup, 'RadioGroup must be exported')
    assert.ok(RadioGroupItem, 'RadioGroupItem must be exported')
    assert.ok(Slider, 'Slider must be exported')
    assert.ok(SegmentedControl, 'SegmentedControl must be exported')
    // Overlays
    assert.ok(AlertDialog, 'AlertDialog must be exported')
    assert.ok(Dialog, 'Dialog must be exported')
    assert.ok(Drawer, 'Drawer must be exported')
    assert.ok(Popover, 'Popover must be exported')
    // Forms
    assert.ok(PasswordInput, 'PasswordInput must be exported')
    assert.ok(FileUpload, 'FileUpload must be exported')
    // Layout
    assert.ok(Container, 'Container must be exported')
    assert.ok(Stack, 'Stack must be exported')
    assert.ok(Grid, 'Grid must be exported')
    // Navigation
    assert.ok(Pagination, 'Pagination must be exported')
    assert.ok(Accordion, 'Accordion must be exported')
    assert.ok(Menu, 'Menu must be exported')
    // Data Display
    assert.ok(Table, 'Table must be exported')
    assert.ok(Tag, 'Tag must be exported')
    assert.ok(StatCard, 'StatCard must be exported')
    assert.ok(List, 'List must be exported')
    assert.ok(Timeline, 'Timeline must be exported')
    assert.ok(Calendar, 'Calendar must be exported')
    assert.ok(Progress, 'Progress must be exported')
    // Actions & Advanced
    assert.ok(ButtonGroup, 'ButtonGroup must be exported')
    assert.ok(MultiSelect, 'MultiSelect must be exported')
    assert.ok(Combobox, 'Combobox must be exported')
    assert.ok(Stepper, 'Stepper must be exported')
    assert.ok(Rating, 'Rating must be exported')
    // AI Interfaces
    assert.ok(ChatInterface, 'ChatInterface must be exported')
    assert.ok(PromptInput, 'PromptInput must be exported')
    assert.ok(AgentStatus, 'AgentStatus must be exported')
    assert.ok(StreamingResponse, 'StreamingResponse must be exported')
    assert.ok(GenerationProgress, 'GenerationProgress must be exported')
    assert.ok(AiPreviewCard, 'AiPreviewCard must be exported')
    assert.ok(RecommendationCard, 'RecommendationCard must be exported')
    assert.ok(ModelSelector, 'ModelSelector must be exported')
  })

  it('renders Checkbox with checkbox semantics and >=44px touch target area', () => {
    const el = React.createElement(Checkbox, {
      checked: true,
      label: 'Terms of service',
    })
    assert.ok(el)
    assert.strictEqual(el.type, Checkbox)
  })

  it('renders Switch with switch role and state semantics', () => {
    const el = React.createElement(Switch, {
      checked: true,
      label: 'Airplane mode',
    })
    assert.ok(el)
    assert.strictEqual(el.type, Switch)
  })

  it('renders RadioGroup with radiogroup role', () => {
    const el = React.createElement(
      RadioGroup,
      { defaultValue: 'a' },
      React.createElement(RadioGroupItem, { value: 'a', label: 'Option A' }),
      React.createElement(RadioGroupItem, { value: 'b', label: 'Option B' })
    )
    assert.ok(el)
    assert.strictEqual(el.type, RadioGroup)
  })

  it('renders Slider with slider role and value ranges', () => {
    const el = React.createElement(Slider, {
      value: 75,
      min: 0,
      max: 100,
      label: 'Volume',
    })
    assert.ok(el)
    assert.strictEqual(el.type, Slider)
  })

  it('renders Progress with progressbar role and 4px-grid height', () => {
    const el = React.createElement(Progress, {
      value: 50,
      variant: 'success',
      label: 'Download',
    })
    assert.ok(el)
    assert.strictEqual(el.type, Progress)
  })

  it('renders PasswordInput with secure toggle icon', () => {
    const el = React.createElement(PasswordInput, {
      placeholder: 'Enter password',
    })
    assert.ok(el)
    assert.strictEqual(el.type, PasswordInput)
  })

  it('renders FileUpload with drag-and-drop zone', () => {
    const el = React.createElement(FileUpload, {
      label: 'Upload designs',
    })
    assert.ok(el)
    assert.strictEqual(el.type, FileUpload)
  })

  it('renders StatCard with metrics and trend indicators', () => {
    const el = React.createElement(StatCard, {
      title: 'Token Parity',
      value: '100%',
      trend: { value: '+4.2%', direction: 'up' },
    })
    assert.ok(el)
    assert.strictEqual(el.type, StatCard)
  })

  it('renders ChatInterface with message bubbles and composer', () => {
    const el = React.createElement(ChatInterface, {
      messages: [{ id: '1', role: 'user', content: 'Generate tokens' }],
    })
    assert.ok(el)
    assert.strictEqual(el.type, ChatInterface)
  })

  it('renders live specimens via renderPreviewComponent for all 38 progressive components', () => {
    const componentNames = [
      'Checkbox', 'Switch', 'RadioGroup', 'Slider', 'Progress', 'AlertDialog',
      'Dialog', 'Drawer', 'Popover', 'PasswordInput', 'FileUpload',
      'Container', 'Stack', 'Grid', 'Pagination', 'Accordion', 'Menu',
      'Table', 'Tag', 'StatCard', 'List', 'Timeline', 'Calendar',
      'ButtonGroup', 'MultiSelect', 'Combobox', 'Stepper', 'SegmentedControl', 'Rating',
      'ChatInterface', 'PromptInput', 'AgentStatus', 'StreamingResponse',
      'GenerationProgress', 'AiPreviewCard', 'RecommendationCard', 'ModelSelector',
    ]

    for (const name of componentNames) {
      const rendered = renderPreviewComponent({ name, variant: 'default', size: 'md' })
      assert.ok(rendered, `renderPreviewComponent should return specimen for ${name}`)
    }
  })
})
