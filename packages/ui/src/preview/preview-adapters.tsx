'use client'

import * as React from 'react'
import {
  Sparkles,
  Search,
  ChevronDown,
  AlertCircle,
  User,
  Layers,
  Palette,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  MoreVertical,
  Calendar as CalendarIcon,
  Check,
  X,
  Minus,
  LayoutGrid,
  List as ListIcon,
} from 'lucide-react'

import { cn } from '../utils'
import { Button } from '../button'
import { IconButton } from '../icon-button'
import { Link } from '../link'
import { Input } from '../input'
import { Textarea } from '../textarea'
import { SearchInput } from '../search-input'
import { Badge } from '../badge'
import { Alert, AlertTitle, AlertDescription } from '../alert'
import { Toast } from '../toast'
import { Spinner } from '../spinner'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../card'
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '../tooltip'
import { Separator } from '../separator'
import { Avatar } from '../avatar'
import { ChartContainer } from '../chart-container'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../tabs'
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../breadcrumb'
import { Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarItem } from '../sidebar'
import { Navbar, NavbarBrand, NavbarNav, NavbarActions } from '../navbar'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '../dropdown-menu'
import { CommandPalette } from '../command-palette'
import { ScrollArea } from '../scroll-area'
import { CodeBlock } from '../code-block'
import { CommandShortcut } from '../command-shortcut'
import { CopyButton } from '../copy-button'
import { TagInput } from '../tag-input'
import { Select } from '../select'
import { NumberInput } from '../number-input'
import { Skeleton } from '../skeleton'
import { Checkbox } from '../checkbox'
import { Switch } from '../switch'
import { RadioGroup, RadioGroupItem } from '../radio-group'
import { Slider } from '../slider'
import { Progress } from '../progress'
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../dialog'
import { Drawer, DrawerTrigger, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from '../drawer'
import { Popover, PopoverTrigger, PopoverContent } from '../popover'
import { PasswordInput } from '../password-input'
import { FileUpload } from '../file-upload'
import { Container } from '../container'
import { Stack } from '../stack'
import { Grid, GridItem } from '../grid'
import { Pagination } from '../pagination'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '../accordion'
import { Menu, MenuItem, MenuDivider, MenuGroup } from '../menu'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../table'
import { Tag } from '../tag'
import { Chip } from '../chip'
import { StatCard } from '../stat-card'
import { List, ListItem, ListItemText } from '../list'
import { Timeline, TimelineItem } from '../timeline'
import { Calendar } from '../calendar'
import { ButtonGroup } from '../button-group'
import { MultiSelect } from '../multi-select'
import { Combobox } from '../combobox'
import { Stepper } from '../stepper'
import { SegmentedControl } from '../segmented-control'
import { Rating } from '../rating'
import { ChatInterface } from '../chat-interface'
import { PromptInput } from '../prompt-input'
import { AgentStatus } from '../agent-status'
import { StreamingResponse } from '../streaming-response'
import { GenerationProgress } from '../generation-progress'
import { AiPreviewCard } from '../ai-preview-card'
import { RecommendationCard } from '../recommendation-card'
import { ModelSelector } from '../model-selector'
import { AlertDialog } from '../alert-dialog'

export interface ComponentPreviewContext {
  name: string
  variant?: string
  size?: string
  state?: string
  label?: string
  hasIcon?: boolean
  disabled?: boolean
  isLoading?: boolean
  theme?: 'light' | 'dark'
  style?: React.CSSProperties
}

/**
 * Authoritative preview adapters mapping each of the 26 canonical components
 * to typed props and live rendered JSX specimens.
 */
export function renderPreviewComponent(ctx: ComponentPreviewContext): React.ReactNode {
  const {
    name,
    variant = 'default',
    size = 'md',
    state = 'default',
    label,
    hasIcon = false,
    disabled = false,
    isLoading = false,
    theme = 'dark',
    style,
  } = ctx

  const isDisabled = disabled || state === 'disabled'
  const isStateLoading = isLoading || state === 'loading'
  const isError = state === 'error'

  switch (name) {
    case 'Button': {
      // Per user directive: Button is strictly pure text without icons
      const isLinkStyle = variant === 'link-style-with-icon' || variant === 'link-style'
      return (
        <Button
          variant={isLinkStyle ? 'link' : (variant as any)}
          size={size as any}
          disabled={isDisabled}
          loading={isStateLoading}
          style={style}
        >
          <span>{label || 'Button'}</span>
        </Button>
      )
    }

    case 'IconButton': {
      // Per user directive: IconButton is icon with label [icon + label]
      // Danger variant: Destructive action button with red styling
      const isFocused = state === 'focused' || state === 'focus' || variant === 'focus'
      const isDanger = variant === 'danger'
      return (
        <IconButton
          variant={isDanger ? 'danger' : isFocused ? 'primary' : (variant as any)}
          size={size as any}
          disabled={isDisabled}
          isLoading={isStateLoading}
          icon={<Sparkles className="size-4 shrink-0" />}
          label={label || (isDanger ? 'Delete Item' : 'Generate System')}
          style={style}
          className={cn(
            isFocused && 'ring-2 ring-[var(--action-primary)] ring-offset-2 ring-offset-neutral-950',
            isDanger && 'bg-red-600 hover:bg-red-700 text-white'
          )}
        />
      )
    }

    case 'Link':
      return (
        <Link
          variant="default"
          size={size as any}
          href="#"
          showExternalIcon={hasIcon}
          style={style}
          className={cn(
            variant === 'underline' && 'underline underline-offset-4 decoration-solid font-semibold text-[var(--action-primary)]'
          )}
        >
          {label || 'Explore documentation'}
        </Link>
      )

    case 'Input': {
      // Per user directive: Input is pure text input without icons, width >= 350px
      // Underline variant: no border-radius (0px), focus indicator strictly on bottom underline
      // Error, focus, and read-only states represented directly in variants
      const v = (variant || '').toLowerCase().trim()
      const isFocused = state === 'focused' || state === 'focus' || v === 'focus' || v === 'focused'
      const isFilled = state === 'filled'
      const isErrorState = isError || state === 'error' || v === 'error'
      const isReadOnly = state === 'read-only' || state === 'readonly' || v.includes('read-only') || v.includes('readonly')
      const isUnderline = v.includes('underline')
      const isFilledVariant = v.includes('fill')
      const inputSize = (size as any) || 'md'
      const displayVal = isReadOnly
        ? 'Read-only input value'
        : isFilled || isStateLoading
        ? 'design system'
        : isErrorState
        ? 'invalid input'
        : ''
      const displayPlaceholder = isFocused ? '' : (label || 'Enter input value...')

      return (
        <div className="w-full min-w-[350px] max-w-md relative flex items-center justify-center">
          <Input
            inputSize={inputSize}
            placeholder={displayPlaceholder}
            value={displayVal}
            readOnly={isReadOnly || Boolean(displayVal)}
            onChange={() => {}}
            disabled={isDisabled}
            error={isErrorState}
            style={{
              minWidth: '350px',
              ...style,
              borderRadius: isUnderline ? '0px' : style?.borderRadius,
            }}
            className={cn(
              isUnderline
                ? cn(
                    '!rounded-none border-b-2 border-t-0 border-l-0 border-r-0 bg-transparent shadow-none px-0 outline-none ring-0',
                    isFocused
                      ? '!border-b-[var(--action-primary,#635bff)] !border-t-0 !border-l-0 !border-r-0 !ring-0 !shadow-none !outline-none'
                      : isErrorState
                      ? 'border-b-red-500'
                      : 'border-b-[var(--border-strong,#64748b)] hover:border-b-[var(--text-primary)]'
                  )
                : cn(
                    isFilledVariant && 'bg-[var(--surface-secondary)] border-transparent',
                    isFocused && 'border-purple-500 ring-2 ring-purple-500/40 shadow-xs',
                    isReadOnly && 'bg-[var(--surface-secondary)]/60 text-neutral-400 cursor-default border-dashed',
                    state === 'hover' && 'border-neutral-500'
                  )
            )}
          />
          {isFocused && !displayVal && (
            <span
              className={cn(
                'pointer-events-none absolute top-1/2 -translate-y-1/2 font-mono text-sm text-neutral-400',
                isUnderline ? 'left-0' : 'left-3'
              )}
            >
              |
            </span>
          )}
        </div>
      )
    }

    case 'Textarea': {
      // Per user directive: Textarea width >= 350px, rows: 4
      const v = (variant || '').toLowerCase().trim()
      const isFocused = state === 'focused' || state === 'focus' || v === 'focus' || v === 'focused'
      const isFilled = state === 'filled'
      const isErrorState = isError || state === 'error' || v === 'error'
      const isReadOnly = state === 'read-only' || state === 'readonly' || v.includes('read-only') || v.includes('readonly')
      const isFilledVariant = v.includes('fill')
      const displayVal = isReadOnly
        ? 'Read-only multi-line container. Form modifications are restricted in this configuration.'
        : isFilled
        ? 'Design system token mapping configured.'
        : isErrorState
        ? 'Character limit exceeded.'
        : ''

      return (
        <div className="w-full min-w-[350px] max-w-md relative">
          <Textarea
            rows={4}
            placeholder={isFocused ? '' : (label || 'Enter detailed description...')}
            value={displayVal}
            readOnly={isReadOnly || Boolean(displayVal)}
            onChange={() => {}}
            disabled={isDisabled}
            style={{ minWidth: '350px', ...style }}
            className={cn(
              isFilledVariant && 'bg-[var(--surface-secondary)] border-transparent',
              isErrorState && 'border-red-500 focus-visible:border-red-500 bg-red-500/5',
              isFocused && 'border-purple-500 ring-2 ring-purple-500/40',
              isReadOnly && 'bg-[var(--surface-secondary)]/60 text-neutral-400 cursor-default border-dashed',
              state === 'hover' && 'border-neutral-500'
            )}
          />
          {isFocused && !displayVal && (
            <span className="absolute left-3 top-3 text-neutral-400 font-mono text-sm pointer-events-none">
              |
            </span>
          )}
        </div>
      )
    }

    case 'SearchInput': {
      // Per user directive: SearchInput is [icon + Label], width >= 350px
      // Ensure icon and placeholder text never overlap
      const v = (variant || '').toLowerCase().trim()
      const isFocused = state === 'focused' || state === 'focus' || v === 'focus' || v === 'focused'
      const isFilled = state === 'filled'
      const isErrorState = isError || state === 'error' || v === 'error'
      const isReadOnly = state === 'read-only' || state === 'readonly' || v.includes('read-only') || v.includes('readonly')
      const isExpand = v === 'expand' || v === 'expanded'
      const isShortcut = v === 'with-shortcut' || v.includes('shortcut')
      const isFilledVariant = v === 'filled' || v.includes('fill')
      const inputSize = (size as any) || 'md'
      const displayVal = isReadOnly ? 'Search input (read-only)' : (isFilled || isStateLoading ? 'design system' : isErrorState ? 'invalid query' : '')
      const displayPlaceholder = isFocused ? '' : (label && label !== 'SearchInput' ? label : 'Search components, tokens...')
      const { paddingLeft, paddingRight, ...cleanStyle } = style || {}

      return (
        <div className={cn("w-full min-w-[350px] transition-all relative flex items-center justify-center", isExpand ? "max-w-lg" : "max-w-md")}>
          <SearchInput
            inputSize={inputSize}
            placeholder={displayPlaceholder}
            value={displayVal}
            readOnly={isReadOnly || Boolean(displayVal)}
            onChange={() => {}}
            disabled={isDisabled}
            isLoading={isStateLoading}
            error={isErrorState}
            style={{ minWidth: '350px', ...cleanStyle }}
            className={cn(
              isFilledVariant && 'bg-[var(--surface-secondary)] border-transparent',
              isFocused && 'border-purple-500 ring-2 ring-purple-500/40 shadow-xs',
              isReadOnly && 'bg-[var(--surface-secondary)]/60 text-neutral-400 cursor-default border-dashed',
              state === 'hover' && 'border-neutral-500',
              isErrorState && 'border-red-500 text-red-500 bg-red-500/5'
            )}
          />
          {isShortcut && (
            <kbd className="absolute right-3 px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-muted,#9ca3af)] border border-[var(--border-default,#e5e7eb)] rounded bg-[var(--surface-secondary,#f3f4f6)] pointer-events-none">
              ⌘K
            </kbd>
          )}
          {isFocused && !displayVal && (
            <span className="absolute left-10 top-1/2 -translate-y-1/2 text-neutral-400 font-mono text-sm pointer-events-none">
              |
            </span>
          )}
        </div>
      )
    }

    case 'Badge': {
      const showIcon = hasIcon || variant === 'with-icon'
      return (
        <Badge
          variant={variant === 'outline' ? 'outline' : 'default'}
          style={style}
          className={cn(variant === 'hover' && 'hover:brightness-110 shadow-xs cursor-pointer')}
        >
          {showIcon && variant !== 'without-icon' && <Sparkles className="size-3 mr-1 inline" />}
          {label || 'Production Status'}
        </Badge>
      )
    }

    case 'Alert': {
      // Per user directive: Alert with 4 distinct variants (info, success, warning, error), width >= 350px
      // Dynamic height (auto) so bottom border never slices through text
      const alertVariant =
        variant === 'info'
          ? 'info'
          : variant === 'error' || variant === 'danger'
          ? 'error'
          : variant === 'warning'
          ? 'warning'
          : variant === 'success'
          ? 'success'
          : 'default'

      const defaultAlert = {
        title: 'Notification',
        message: 'Adheres strictly to the 4px baseline scale and automated WCAG AAA compliance.',
      }

      const alertMap: Record<string, { title: string; message: string }> = {
        info: {
          title: 'Information',
          message: 'System update scheduled for 02:00 UTC tonight.',
        },
        success: {
          title: 'Success',
          message: 'Changes saved successfully to production environment.',
        },
        warning: {
          title: 'Warning',
          message: 'Please review your configuration settings before proceeding.',
        },
        error: {
          title: 'Error',
          message: 'Action failed: Unable to connect to canonical server.',
        },
      }

      const activeAlert = alertMap[alertVariant] || defaultAlert
      const titleText =
        label && label !== 'Alert'
          ? label
          : activeAlert.title
      const descText = activeAlert.message

      return (
        <div className="w-full min-w-[350px] max-w-md">
          <Alert
            variant={alertVariant as any}
            style={{
              minWidth: '350px',
              ...style,
              height: 'auto',
              minHeight: 'fit-content',
            }}
          >
            <AlertTitle className="text-sm font-semibold tracking-tight">{titleText}</AlertTitle>
            <AlertDescription className="text-xs mt-1 text-inherit opacity-90 leading-relaxed">
              {descText}
            </AlertDescription>
          </Alert>
        </div>
      )
    }

    case 'Toast':
      return (
        <div className="w-full max-w-sm" style={style}>
          <Toast
            variant={variant as any}
            size={size as any}
            title={label || `${variant ? variant.charAt(0).toUpperCase() + variant.slice(1) : 'Success'} Toast`}
            description="Design system tokens updated successfully"
            onClose={() => {}}
          />
        </div>
      )

    case 'Spinner':
      return (
        <Spinner
          variant="primary"
          size={variant === 'small' ? 'sm' : variant === 'large' ? 'lg' : 'md'}
          label={label || 'Loading system resources...'}
          style={style}
        />
      )

    case 'Card': {
      const v = (variant || '').toLowerCase()
      const cardVariant = v.includes('fill') ? 'filled' : v.includes('outline') ? 'outlined' : 'elevated'
      const sampleText = label || (cardVariant === 'filled' ? 'Filled' : cardVariant === 'outlined' ? 'Outlined' : 'Elevated')
      const cardHeight = style?.height && style.height !== '36px' ? style.height : '144px'

      return (
        <Card
          variant={cardVariant}
          className="w-64 min-w-[240px] max-w-xs p-4 flex flex-col justify-between rounded-xl transition-all"
          style={{
            ...style,
            height: cardHeight,
            minHeight: '144px',
          }}
        >
          <div className="flex justify-end w-full">
            <button
              type="button"
              aria-label="More options"
              className="p-1 rounded-full text-[var(--text-secondary)] hover:bg-[var(--surface-tertiary)] transition-colors cursor-pointer"
            >
              <MoreVertical className="size-4.5" />
            </button>
          </div>
          <div
            className={`text-sm font-medium leading-tight ${
              cardVariant === 'filled'
                ? 'text-neutral-900 dark:text-neutral-100'
                : 'text-neutral-900'
            }`}
          >
            {sampleText}
          </div>
        </Card>
      )
    }

    case 'Tooltip':
      return (
        <TooltipProvider>
          <Tooltip defaultOpen>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="px-3 py-1.5 rounded-[var(--radius-md)] text-xs font-medium border border-[var(--border-default)] bg-[var(--surface-secondary)] text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)] transition-colors cursor-pointer"
              >
                Hover or Focus Trigger
              </button>
            </TooltipTrigger>
            <TooltipContent>
              {label || 'Canonical component documentation tooltip'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )

    case 'Separator':
      return (
        <div className="w-full max-w-xs space-y-2" style={style}>
          <div className="text-xs text-[var(--text-secondary)]">Section 1: Foundations</div>
          <Separator orientation="horizontal" />
          <div className="text-xs text-[var(--text-secondary)]">Section 2: Components</div>
        </div>
      )

    case 'Avatar': {
      const v = (variant || '').toLowerCase().trim()
      if (v.includes('image')) {
        return (
          <div className="relative inline-flex items-center justify-center">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&crop=face"
              alt="User Avatar"
              className="size-10 rounded-full object-cover border border-[var(--border-default)] shadow-xs"
            />
          </div>
        )
      }

      if (v.includes('icon')) {
        return (
          <div className="size-10 rounded-full bg-[var(--surface-secondary)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-secondary)] shadow-xs">
            <User className="size-5" />
          </div>
        )
      }

      if (v.includes('placeholder')) {
        return (
          <div className="size-10 rounded-full border-2 border-dashed border-[var(--border-strong)] bg-[var(--surface-secondary)]/50 flex items-center justify-center text-[var(--text-tertiary)]">
            <User className="size-5 opacity-40" />
          </div>
        )
      }

      if (v.includes('group')) {
        return (
          <div className="flex items-center -space-x-2">
            <div className="size-8 rounded-full bg-indigo-600 border-2 border-[var(--surface-primary)] flex items-center justify-center text-white text-[11px] font-bold">
              JD
            </div>
            <div className="size-8 rounded-full bg-emerald-600 border-2 border-[var(--surface-primary)] flex items-center justify-center text-white text-[11px] font-bold">
              AM
            </div>
            <div className="size-8 rounded-full bg-cyan-600 border-2 border-[var(--surface-primary)] flex items-center justify-center text-white text-[11px] font-bold">
              KL
            </div>
            <div className="size-8 rounded-full bg-[var(--surface-secondary)] border-2 border-[var(--surface-primary)] flex items-center justify-center text-[var(--text-secondary)] text-[10px] font-bold">
              +3
            </div>
          </div>
        )
      }

      if (v.includes('status')) {
        return (
          <div className="relative inline-flex">
            <Avatar
              initials={label ? label.slice(0, 2).toUpperCase() : 'DS'}
              size={size as any}
              variant="circle"
              status="online"
              style={style}
            />
            <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-[var(--surface-primary)]" />
          </div>
        )
      }

      return (
        <Avatar
          initials={label ? label.slice(0, 2).toUpperCase() : 'AV'}
          size={size as any}
          variant="circle"
          style={style}
        />
      )
    }

    case 'ChartContainer': {
      const v = (variant || '').toLowerCase().trim()
      if (v.includes('line')) {
        return (
          <div className="w-full max-w-sm rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-[var(--text-primary)]">Line Chart</span>
              <span className="text-emerald-500 font-mono font-medium">+12.4%</span>
            </div>
            <svg viewBox="0 0 120 40" className="w-full h-12 text-[var(--action-primary)]">
              <path
                d="M 5 35 Q 30 10 60 25 T 115 8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="115" cy="8" r="3" fill="currentColor" />
            </svg>
          </div>
        )
      }

      if (v.includes('bar')) {
        return (
          <div className="w-full max-w-sm rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-[var(--text-primary)]">Bar Chart</span>
              <span className="text-[var(--text-secondary)] font-mono">99.4%</span>
            </div>
            <div className="flex items-end justify-between h-12 gap-1.5 pt-2 px-1">
              {[35, 60, 45, 90, 75, 100, 55, 80].map((h, i) => (
                <div
                  key={i}
                  style={{ height: `${h}%` }}
                  className="w-full rounded-t-[2px] bg-[var(--action-primary)] opacity-85 hover:opacity-100 transition-opacity"
                />
              ))}
            </div>
          </div>
        )
      }

      if (v.includes('area')) {
        return (
          <div className="w-full max-w-sm rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-[var(--text-primary)]">Area Chart</span>
              <span className="text-indigo-400 font-mono font-medium">Vol 2.4M</span>
            </div>
            <svg viewBox="0 0 120 40" className="w-full h-12 text-[var(--action-primary)]">
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M 5 35 Q 30 12 60 22 T 115 10 L 115 38 L 5 38 Z"
                fill="url(#areaGrad)"
              />
              <path
                d="M 5 35 Q 30 12 60 22 T 115 10"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          </div>
        )
      }

      if (v.includes('pie') || v.includes('donut')) {
        return (
          <div className="w-full max-w-sm rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3 flex items-center justify-between gap-4">
            <svg viewBox="0 0 42 42" className="size-14 -rotate-90">
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="currentColor" strokeWidth="5" className="text-[var(--surface-secondary)]" />
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#10b981" strokeWidth="5" strokeDasharray="40 60" strokeDashoffset="0" />
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="var(--action-primary)" strokeWidth="5" strokeDasharray="35 65" strokeDashoffset="-40" />
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f59e0b" strokeWidth="5" strokeDasharray="25 75" strokeDashoffset="-75" />
            </svg>
            <div className="space-y-1 text-[11px] flex-1">
              <div className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-emerald-500" /><span>Active (40%)</span></div>
              <div className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-[var(--action-primary)]" /><span>Pending (35%)</span></div>
              <div className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-amber-500" /><span>Archived (25%)</span></div>
            </div>
          </div>
        )
      }

      if (v.includes('mixed')) {
        return (
          <div className="w-full max-w-sm rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-[var(--text-primary)]">Mixed Chart</span>
              <span className="text-[var(--text-secondary)] text-[10px]">Bars + Trend</span>
            </div>
            <div className="relative h-12">
              <div className="absolute inset-0 flex items-end justify-between gap-1.5 pt-2">
                {[40, 70, 50, 85, 65, 95].map((h, i) => (
                  <div key={i} style={{ height: `${h}%` }} className="w-full rounded-t-[2px] bg-[var(--surface-tertiary)]" />
                ))}
              </div>
              <svg viewBox="0 0 120 40" className="absolute inset-0 w-full h-full text-[var(--action-primary)]">
                <path d="M 5 30 Q 30 15 60 25 T 115 10" fill="none" stroke="currentColor" strokeWidth="2.5" />
              </svg>
            </div>
          </div>
        )
      }

      return (
        <div className="w-full max-w-sm rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] p-3 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-[var(--text-secondary)] font-medium">Compact KPI</div>
            <div className="text-base font-bold text-[var(--text-primary)] leading-tight">99.4%</div>
            <div className="text-[10px] text-emerald-500 font-medium">+4.2% today</div>
          </div>
          <svg viewBox="0 0 60 25" className="w-16 h-8 text-emerald-500">
            <path d="M 2 20 L 15 15 L 25 18 L 40 8 L 58 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      )
    }

    case 'Tabs': {
      const v = (variant || '').toLowerCase().trim()
      if (v.includes('vertical')) {
        return (
          <div className="flex w-full max-w-md border border-[var(--border-default)] rounded-[var(--radius-md)] overflow-hidden text-xs bg-[var(--surface-primary)]">
            <div className="w-36 border-r border-[var(--border-default)] p-2 space-y-1 bg-[var(--surface-secondary)]">
              <button
                type="button"
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-[var(--radius-sm)] font-semibold text-[var(--action-primary-foreground)] bg-[var(--action-primary)]"
              >
                <span>Overview</span>
                <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded-full">3</span>
              </button>
              <button
                type="button"
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-[var(--radius-sm)] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)]"
              >
                <span>Tokens</span>
              </button>
              <button
                type="button"
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-[var(--radius-sm)] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)]"
              >
                <span>Anatomy</span>
              </button>
            </div>
            <div className="flex-1 p-3 text-xs text-[var(--text-secondary)]">
              Vertical tab navigation layout.
            </div>
          </div>
        )
      }

      if (v.includes('pill')) {
        return (
          <div className="w-full max-w-md space-y-2">
            <div className="inline-flex gap-1.5 p-1 rounded-full bg-[var(--surface-secondary)] border border-[var(--border-default)] text-xs">
              <button
                type="button"
                className="px-3.5 py-1 rounded-full font-semibold text-[var(--action-primary-foreground)] bg-[var(--action-primary)] shadow-2xs"
              >
                Overview
              </button>
              <button
                type="button"
                className="px-3.5 py-1 rounded-full font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Tokens
              </button>
              <button
                type="button"
                className="px-3.5 py-1 rounded-full font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Anatomy
              </button>
            </div>
            <div className="p-3 rounded-lg border border-[var(--border-default)] bg-[var(--surface-primary)] text-xs text-[var(--text-secondary)]">
              Pills tab panel adhering to 4px baseline.
            </div>
          </div>
        )
      }

      if (v.includes('enclosed')) {
        return (
          <div className="w-full max-w-md">
            <div className="flex border-b border-[var(--border-default)] text-xs">
              <div className="px-4 py-2 border-t-2 border-t-[var(--action-primary)] border-l border-r border-b-0 border-[var(--border-default)] font-semibold rounded-t-md -mb-px bg-[var(--surface-primary)] text-[var(--text-primary)]">
                Overview
              </div>
              <div className="px-4 py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
                Tokens
              </div>
              <div className="px-4 py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
                Anatomy
              </div>
            </div>
            <div className="p-3 border-b border-l border-r border-[var(--border-default)] rounded-b-md bg-[var(--surface-primary)] text-xs text-[var(--text-secondary)]">
              Enclosed tab panel with framed borders.
            </div>
          </div>
        )
      }

      if (v.includes('icon')) {
        return (
          <div className="w-full max-w-md">
            <div className="flex gap-4 border-b border-[var(--border-default)] text-xs">
              <div className="flex items-center gap-1.5 pb-2 border-b-2 border-[var(--action-primary)] text-[var(--action-primary)] font-semibold -mb-px cursor-pointer">
                <Sparkles className="size-3.5" />
                <span>Overview</span>
              </div>
              <div className="flex items-center gap-1.5 pb-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
                <Palette className="size-3.5" />
                <span>Tokens</span>
              </div>
              <div className="flex items-center gap-1.5 pb-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
                <Layers className="size-3.5" />
                <span>Anatomy</span>
              </div>
            </div>
            <div className="p-3 text-xs text-[var(--text-secondary)]">
              Icon + Label segmented tab triggers.
            </div>
          </div>
        )
      }

      // Default: Underline
      return (
        <div className="w-full max-w-md">
          <div className="flex gap-6 border-b border-[var(--border-default)] text-xs">
            <div className="pb-2 border-b-2 border-[var(--action-primary)] font-semibold text-[var(--action-primary)] -mb-px cursor-pointer">
              Overview
            </div>
            <div className="pb-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
              Tokens
            </div>
            <div className="pb-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
              Anatomy
            </div>
          </div>
          <div className="p-3 text-xs text-[var(--text-secondary)]">
            Underline tab view with bottom active accent.
          </div>
        </div>
      )
    }

    case 'Breadcrumb':
      return (
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Design System</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{label || 'Components'}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      )

    case 'Sidebar':
      return (
        <div className="h-56 w-56 border border-[var(--border-default)] rounded-[var(--radius-md)] overflow-hidden flex bg-[var(--surface-primary)]">
          <Sidebar className="h-full w-full">
            <SidebarHeader>
              <span className="text-xs font-bold text-[var(--text-primary)]">Design OS</span>
            </SidebarHeader>
            <SidebarContent>
              <SidebarItem active>Foundations</SidebarItem>
              <SidebarItem>Components</SidebarItem>
              <SidebarItem>Themes</SidebarItem>
            </SidebarContent>
            <SidebarFooter>
              <span className="text-[10px] text-[var(--text-tertiary)]">v1.0.0</span>
            </SidebarFooter>
          </Sidebar>
        </div>
      )

    case 'Navbar':
      return (
        <div className="w-full max-w-md border border-[var(--border-default)] rounded-[var(--radius-md)] overflow-hidden">
          <Navbar>
            <NavbarBrand>
              <span className="font-bold text-xs text-[var(--text-primary)]">Design System OS</span>
            </NavbarBrand>
            <NavbarNav>
              <span className="text-xs text-[var(--text-secondary)]">Docs</span>
            </NavbarNav>
            <NavbarActions>
              <button
                type="button"
                className="px-2 py-0.5 text-[11px] font-medium rounded-[var(--radius-sm)] bg-[var(--action-primary)] text-[var(--action-primary-foreground)] cursor-pointer"
              >
                Publish
              </button>
            </NavbarActions>
          </Navbar>
        </div>
      )

    case 'DropdownMenu':
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)] text-[var(--text-primary)] hover:bg-[var(--surface-tertiary)] transition-colors cursor-pointer"
            >
              <span>{label || 'Actions'}</span>
              <ChevronDown className="size-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Edit Properties</DropdownMenuItem>
            <DropdownMenuItem>Duplicate Component</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-500">Delete Component</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )

    case 'CommandPalette':
      return (
        <div className="w-full max-w-sm">
          <CommandPalette
            open={true}
            placeholder="Search commands..."
            items={[
              { id: '1', label: 'Go to Tokens', shortcut: '⌘T', category: 'Navigation' },
              { id: '2', label: 'Export Code Suite', shortcut: '⌘E', category: 'Actions' },
              { id: '3', label: 'Run Accessibility Audit', shortcut: '⌘A', category: 'Quality' },
            ]}
          />
        </div>
      )

    case 'ScrollArea':
      return (
        <ScrollArea
          style={{ maxHeight: 140 }}
          className="w-full max-w-xs border border-[var(--border-default)] rounded-[var(--radius-md)] p-2"
        >
          <div className="space-y-1.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="p-2 text-xs rounded-[var(--radius-sm)] bg-[var(--surface-secondary)] text-[var(--text-secondary)]"
              >
                Scrollable Item {i + 1}
              </div>
            ))}
          </div>
        </ScrollArea>
      )

    case 'CodeBlock':
      return (
        <div className="w-full max-w-sm">
          <CodeBlock
            code={`import { Button } from '@ds-os/ui'\n\nexport function Specimen() {\n  return <Button variant="primary">Click</Button>\n}`}
            language="tsx"
            title="Component.tsx"
          />
        </div>
      )

    case 'CommandShortcut': {
      const shortcutContent = (() => {
        if (variant === 'single-key') {
          return <CommandShortcut>⌘</CommandShortcut>
        }
        if (variant === 'key-combination') {
          return (
            <div className="flex items-center gap-1">
              <CommandShortcut>⌘</CommandShortcut>
              <CommandShortcut>K</CommandShortcut>
            </div>
          )
        }
        if (variant === 'platform-specific') {
          return (
            <div className="flex items-center gap-1">
              <CommandShortcut>Ctrl</CommandShortcut>
              <CommandShortcut>Shift</CommandShortcut>
              <CommandShortcut>P</CommandShortcut>
            </div>
          )
        }
        if (variant === 'inline') {
          return (
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <span>Press</span>
              <CommandShortcut>Esc</CommandShortcut>
              <span>to exit</span>
            </div>
          )
        }
        if (variant === 'compact') {
          return <CommandShortcut className="text-[9px] h-4 px-1">↵</CommandShortcut>
        }
        return (
          <div className="flex items-center gap-1">
            <CommandShortcut>⌘</CommandShortcut>
            <CommandShortcut>K</CommandShortcut>
          </div>
        )
      })()

      return (
        <div className="flex items-center justify-center p-2" style={style}>
          {shortcutContent}
        </div>
      )
    }

    case 'CopyButton':
      return (
        <div className="flex items-center gap-2 p-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-secondary)]">
          <code className="text-xs font-mono text-[var(--text-primary)]">
            {label || 'npx @ds-os/cli init'}
          </code>
          <CopyButton value={label || 'npx @ds-os/cli init'} />
        </div>
      )

    case 'TagInput':
      return (
        <div className="w-full max-w-xs">
          <TagInput
            tags={['Design', 'Tokens', 'Accessible']}
            placeholder="Add tag..."
          />
        </div>
      )

    case 'Select': {
      const isFocused = state === 'focused' || state === 'focus'
      const isGrouped = variant === 'grouped'
      const hasIconVariant = hasIcon || variant === 'with-icon'
      const selectSize = (size as any) || 'md'
      return (
        <div className="w-full max-w-sm relative" style={style}>
          {hasIconVariant && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none z-10">
              <Sparkles className="size-4" />
            </span>
          )}
          <Select
            size={selectSize}
            disabled={isDisabled}
            defaultValue="system"
            className={cn(
              hasIconVariant && 'pl-9',
              isFocused && 'border-purple-500 ring-2 ring-purple-500/40',
              state === 'hover' && 'border-neutral-500',
              isError && 'border-red-500 text-red-500'
            )}
          >
            {isGrouped ? (
              <>
                <optgroup label="System Palettes">
                  <option value="system">System Default</option>
                  <option value="high-contrast">High Contrast</option>
                </optgroup>
                <optgroup label="Custom Themes">
                  <option value="light">Light Palette</option>
                  <option value="dark">Dark Palette</option>
                </optgroup>
              </>
            ) : (
              <>
                <option value="system">System Default</option>
                <option value="light">Light Palette</option>
                <option value="dark">Dark Palette</option>
                <option value="high-contrast">High Contrast</option>
              </>
            )}
          </Select>
        </div>
      )
    }

    case 'NumberInput':
      return (
        <div className="w-full max-w-[240px]" style={style}>
          <NumberInput
            size={size as any}
            disabled={isDisabled}
            value={16}
            unit="px"
            onChange={() => {}}
          />
        </div>
      )

    case 'Skeleton':
      return (
        <div className="w-full max-w-xs space-y-2" style={style}>
          <Skeleton
            variant={variant as any}
            className={variant === 'circle' ? 'size-12' : 'h-8 w-full'}
          />
          {variant !== 'circle' && <Skeleton variant="text" className="w-3/4" />}
        </div>
      )

    case 'Checkbox': {
      const v = (variant || '').toLowerCase()
      const isChecked = v === 'checked'
      const checkboxLabel = label || 'Checkbox'

      return (
        <div style={style} className="flex items-center gap-3">
          <label className="inline-flex items-center gap-3 cursor-pointer select-none">
            <div
              className={`size-5 rounded-[4px] flex items-center justify-center transition-colors border-2 ${
                isChecked
                  ? 'bg-[var(--action-primary,#6750a4)] border-[var(--action-primary,#6750a4)] text-[var(--action-primary-foreground,#ffffff)]'
                  : 'border-[var(--border-strong,#49454f)] bg-transparent'
              } ${isDisabled ? 'opacity-50' : ''}`}
            >
              {isChecked && <Check className="size-3.5 stroke-[3] text-white" />}
            </div>
            <span className="text-sm font-medium leading-tight text-neutral-900">{checkboxLabel}</span>
          </label>
        </div>
      )
    }

    case 'Switch': {
      const v = (variant || '').toLowerCase()
      const isEnabled = v === 'enabled' || v === 'checked'
      const switchLabel = label || (isEnabled ? 'Enabled' : 'Disabled')

      return (
        <div style={style} className="flex items-center gap-3">
          <label className="inline-flex items-center gap-3 cursor-pointer select-none">
            <div
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                isEnabled
                  ? 'bg-[var(--action-primary,#6750a4)]'
                  : 'bg-neutral-200 dark:bg-neutral-700 border border-neutral-300 dark:border-neutral-600'
              } ${isDisabled ? 'opacity-50' : ''}`}
            >
              <span
                className={`inline-block size-4 transform rounded-full transition-all duration-200 ease-in-out ${
                  isEnabled ? 'translate-x-6 bg-white shadow-md' : 'translate-x-1 bg-neutral-400 dark:bg-neutral-400'
                }`}
              />
            </div>
            <span className="text-sm font-medium leading-tight text-neutral-900">{switchLabel}</span>
          </label>
        </div>
      )
    }

    case 'Radio':
    case 'RadioGroup': {
      const v = (variant || '').toLowerCase()
      const isSelected = v === 'selected'
      const radioLabel = label || (isSelected ? 'Selected Radio' : 'Default Radio')

      return (
        <div style={style} className="flex items-center gap-3">
          <label className="inline-flex items-center gap-3 cursor-pointer select-none">
            <div
              className={`size-5 rounded-full flex items-center justify-center border-2 transition-colors ${
                isSelected
                  ? 'border-[var(--action-primary,#6750a4)]'
                  : 'border-neutral-400 bg-transparent'
              } ${isDisabled ? 'opacity-50' : ''}`}
            >
              {isSelected && <span className="size-2.5 rounded-full bg-[var(--action-primary,#6750a4)]" />}
            </div>
            <span className="text-sm font-medium leading-tight text-neutral-900">
              {radioLabel}
            </span>
          </label>
        </div>
      )
    }

    case 'Slider':
      return (
        <div className="w-full max-w-[240px]" style={style}>
          <Slider
            size={size as any}
            disabled={isDisabled}
            defaultValue={60}
            label={label || 'Volume Level'}
          />
        </div>
      )

    case 'Progress': {
      const v = (variant || '').toLowerCase()
      const isCircular = v.includes('circ')
      const progressValue = 65

      if (isCircular) {
        const diameter = 48
        const strokeWidth = 4
        const radius = (diameter - strokeWidth) / 2
        const circumference = 2 * Math.PI * radius
        const offset = circumference - (progressValue / 100) * circumference

        return (
          <div style={style} className="inline-flex items-center justify-center select-none">
            <div
              role="progressbar"
              aria-valuenow={progressValue}
              aria-valuemin={0}
              aria-valuemax={100}
              className="inline-flex items-center justify-center relative"
              style={{ width: diameter, height: diameter }}
            >
              <svg width={diameter} height={diameter} className="transform -rotate-90">
                <circle
                  cx={diameter / 2}
                  cy={diameter / 2}
                  r={radius}
                  stroke="var(--border-default, #e5e7eb)"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                />
                <circle
                  cx={diameter / 2}
                  cy={diameter / 2}
                  r={radius}
                  stroke="var(--action-primary, #6750a4)"
                  strokeWidth={strokeWidth}
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        )
      }

      return (
        <div className="w-full max-w-[280px] space-y-1.5" style={style}>
          <div
            role="progressbar"
            aria-valuenow={progressValue}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-2 rounded-full bg-[var(--surface-secondary,#e5e7eb)] overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-[var(--action-primary,#6750a4)]"
              style={{ width: `${progressValue}%` }}
            />
          </div>
        </div>
      )
    }

    case 'Dialog':
      return (
        <div style={style}>
          <div className="p-4 rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-sm max-w-sm space-y-3">
            <div className="text-sm font-semibold text-[var(--text-primary)]">Edit Profile</div>
            <p className="text-xs text-[var(--text-secondary)]">Make changes to your profile details here.</p>
            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-default)]">
              <Button variant="outline" size="sm">Cancel</Button>
              <Button variant="primary" size="sm">Save Changes</Button>
            </div>
          </div>
        </div>
      )

    case 'AlertDialog':
      return (
        <div style={style}>
          <div className="p-4 rounded-[var(--radius-lg,10px)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-sm max-w-sm space-y-3">
            <div className="text-sm font-semibold text-red-600 dark:text-red-400">Delete Project</div>
            <p className="text-xs text-[var(--text-secondary)]">This action cannot be undone. Are you sure you want to proceed?</p>
            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-default)]">
              <Button variant="outline" size="sm">Cancel</Button>
              <Button variant="danger" size="sm">Delete</Button>
            </div>
          </div>
        </div>
      )

    case 'Drawer':
      return (
        <div style={style}>
          <div className="p-4 rounded-[var(--radius-lg,10px)] border-l-4 border-l-[var(--action-primary)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-sm max-w-sm space-y-2">
            <div className="text-sm font-semibold text-[var(--text-primary)]">Side Panel Drawer</div>
            <p className="text-xs text-[var(--text-secondary)]">Navigation and secondary settings panel layout.</p>
          </div>
        </div>
      )

    case 'Popover':
      return (
        <div style={style}>
          <div className="p-3.5 rounded-[var(--radius-md,8px)] border border-[var(--border-default)] bg-[var(--surface-primary)] shadow-md text-xs space-y-2 max-w-xs">
            <div className="font-semibold text-[var(--text-primary)]">Context Popover</div>
            <p className="text-[var(--text-secondary)]">Contextual details and quick inline settings.</p>
          </div>
        </div>
      )

    case 'PasswordInput':
      return (
        <div className="w-full max-w-[240px]" style={style}>
          <PasswordInput
            inputSize={size as any}
            disabled={isDisabled}
            placeholder={label || 'Enter secure password...'}
          />
        </div>
      )

    case 'FileUpload':
      return (
        <div className="w-full max-w-sm" style={style}>
          <FileUpload
            disabled={isDisabled}
            label={label || 'Click to upload files'}
            files={[
              { id: '1', name: 'design-tokens.dtcg.json', size: 14200, status: 'completed' },
            ]}
          />
        </div>
      )

    case 'Container':
      return (
        <div className="w-full max-w-md p-4 rounded-[var(--radius-md,8px)] border border-dashed border-[var(--border-default)] bg-[var(--surface-secondary)]/30 text-xs text-center text-[var(--text-secondary)]" style={style}>
          <Container size="sm" centered>
            <span className="font-semibold text-[var(--text-primary)]">Container Boundary</span> — Max-width constraints respecting 4px grid gutters
          </Container>
        </div>
      )

    case 'Stack':
      return (
        <div style={style}>
          <Stack direction="row" gap={2} align="center">
            <Badge variant="default">Stack Item 1</Badge>
            <Badge variant="outline">Stack Item 2</Badge>
            <Badge variant="primary">Stack Item 3</Badge>
          </Stack>
        </div>
      )

    case 'Grid':
      return (
        <div className="w-full max-w-sm" style={style}>
          <Grid cols={3} gap={2}>
            <div className="p-2 rounded bg-[var(--surface-secondary)] border border-[var(--border-default)] text-center text-xs">Col 1</div>
            <div className="p-2 rounded bg-[var(--surface-secondary)] border border-[var(--border-default)] text-center text-xs">Col 2</div>
            <div className="p-2 rounded bg-[var(--surface-secondary)] border border-[var(--border-default)] text-center text-xs">Col 3</div>
          </Grid>
        </div>
      )

    case 'Pagination':
      return (
        <div style={style}>
          <Pagination currentPage={2} totalPages={5} />
        </div>
      )

    case 'Accordion':
      return (
        <div className="w-full max-w-sm" style={style}>
          <Accordion type="single" defaultValue="item-1">
            <AccordionItem value="item-1">
              <AccordionTrigger>What is Design System OS?</AccordionTrigger>
              <AccordionContent>A multi-agent design-to-code operating system connecting Figma and React.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger>Are tokens bound to semantic CSS?</AccordionTrigger>
              <AccordionContent>Yes, 100% of components are bound to semantic tokens.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      )

    case 'Menu':
      return (
        <div className="w-full max-w-[200px]" style={style}>
          <Menu>
            <MenuItem active>Dashboard Overview</MenuItem>
            <MenuItem>Component Library</MenuItem>
            <MenuDivider />
            <MenuItem destructive>Archive Project</MenuItem>
          </Menu>
        </div>
      )

    case 'Table':
      return (
        <div className="w-full max-w-md" style={style}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Component</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Target</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium">Button</TableCell>
                <TableCell><Badge variant="success">Verified</Badge></TableCell>
                <TableCell>Production</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Input</TableCell>
                <TableCell><Badge variant="success">Verified</Badge></TableCell>
                <TableCell>Production</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      )

    case 'Chip':
    case 'Tag': {
      const v = (variant || '').toLowerCase()
      const chipVariant: 'assist' | 'filter' | 'input' | 'suggestion' =
        v.includes('filter') ? 'filter' :
        v.includes('input') ? 'input' :
        v.includes('suggest') ? 'suggestion' :
        'assist'

      return (
        <div style={style}>
          <Chip
            variant={chipVariant}
            label={label}
            onDismiss={() => {}}
          />
        </div>
      )
    }

    case 'StatCard':
      return (
        <div className="w-full max-w-[240px]" style={style}>
          <StatCard
            title={label || 'Token Parity'}
            value="100%"
            trend={{ value: '+4.2%', direction: 'up', label: 'vs last release' }}
          />
        </div>
      )

    case 'List':
      return (
        <div className="w-full max-w-[240px]" style={style}>
          <List divided>
            <ListItem>
              <ListItemText primary="Typography Scales" secondary="6 hierarchical font steps" />
            </ListItem>
            <ListItem>
              <ListItemText primary="4px Baseline Grid" secondary="Deterministic layout alignment" />
            </ListItem>
          </List>
        </div>
      )

    case 'Timeline':
      return (
        <div className="w-full max-w-[240px]" style={style}>
          <Timeline>
            <TimelineItem
              date="Just now"
              title="Catalog Reconciled"
              description="67 unique specifications validated."
              status="completed"
            />
            <TimelineItem
              date="2m ago"
              title="Registry Updated"
              description="Full React components verified."
              status="active"
            />
          </Timeline>
        </div>
      )

    case 'Calendar':
      return (
        <div style={style}>
          <Calendar />
        </div>
      )

    case 'ButtonGroup':
      return (
        <div style={style}>
          <ButtonGroup>
            <Button variant="secondary" size={size as any}>Left</Button>
            <Button variant="secondary" size={size as any}>Center</Button>
            <Button variant="secondary" size={size as any}>Right</Button>
          </ButtonGroup>
        </div>
      )

    case 'MultiSelect':
      return (
        <div className="w-full max-w-[240px]" style={style}>
          <MultiSelect
            options={[
              { label: 'React', value: 'react' },
              { label: 'Figma', value: 'figma' },
              { label: 'Tailwind', value: 'tailwind' },
            ]}
            selected={['react', 'tailwind']}
            onChange={() => {}}
          />
        </div>
      )

    case 'Combobox':
      return (
        <div className="w-full max-w-[240px]" style={style}>
          <Combobox
            options={[
              { label: 'Primary Brand Token', value: 'primary' },
              { label: 'Neutral Surface Token', value: 'surface' },
              { label: 'Feedback Success Token', value: 'success' },
            ]}
            value="primary"
            onChange={() => {}}
          />
        </div>
      )

    case 'Stepper':
      return (
        <div className="w-full max-w-md" style={style}>
          <Stepper
            steps={[
              { id: 1, title: 'Tokens' },
              { id: 2, title: 'Components' },
              { id: 3, title: 'Publish' },
            ]}
            currentStep={1}
          />
        </div>
      )

    case 'SegmentedButton':
    case 'SegmentedControl': {
      const v = (variant || '').toLowerCase()
      const segVariant: 'both' | 'label' | 'icons' =
        v === 'icons' || v === 'icon' || v === 'icon-only' ? 'icons' :
        v === 'label' || v === 'text' ? 'label' :
        'both'

      return (
        <div style={style}>
          <SegmentedControl
            variant={segVariant}
            value="opt1"
            onChange={() => {}}
          />
        </div>
      )
    }

    case 'Rating':
      return (
        <div style={style}>
          <Rating defaultValue={4} size={size as any} />
        </div>
      )

    case 'ChatInterface':
      return (
        <div className="w-full max-w-md h-64" style={style}>
          <ChatInterface
            messages={[
              { id: '1', role: 'user', content: 'Generate a button with primary tokens.' },
              { id: '2', role: 'assistant', content: 'Generated Button bound to --action-primary.' },
            ]}
          />
        </div>
      )

    case 'PromptInput': {
      const isFocused = state === 'focused' || state === 'focus'
      const isFilled = state === 'filled'
      const isCompact = variant === 'compact'
      const isExpanded = variant === 'expanded'
      const val = isFilled ? 'Analyze component tokens for WCAG AAA contrast ratio.' : undefined

      return (
        <div className="w-full max-w-md relative" style={style}>
          <PromptInput
            placeholder={isFocused ? '' : (label || 'Ask AI agent...')}
            value={val}
            disabled={isDisabled}
            className={cn(
              isFocused && 'border-purple-500 ring-2 ring-purple-500/40',
              state === 'hover' && 'border-neutral-500',
              isError && 'border-red-500',
              isCompact && 'min-h-[72px]',
              isExpanded && 'min-h-[140px]'
            )}
          />
          {isFocused && !val && (
            <span className="absolute left-3 top-3 text-neutral-400 font-mono text-sm pointer-events-none">
              |
            </span>
          )}
        </div>
      )
    }

    case 'AgentStatus':
      return (
        <div className="w-full max-w-[240px]" style={style}>
          <AgentStatus
            agentName="Design System Architect"
            state="completed"
            currentTask="Canonical component compilation"
            stepCount={{ current: 67, total: 67 }}
          />
        </div>
      )

    case 'StreamingResponse':
      return (
        <div className="w-full max-w-md" style={style}>
          <StreamingResponse
            content="export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(...)"
            isStreaming={false}
          />
        </div>
      )

    case 'GenerationProgress':
      return (
        <div className="w-full max-w-[240px]" style={style}>
          <GenerationProgress
            stages={[
              { id: '1', label: 'Intent Analysis', status: 'completed' },
              { id: '2', label: 'Token Calibration', status: 'completed' },
              { id: '3', label: 'Component Scaffolding', status: 'active' },
            ]}
          />
        </div>
      )

    case 'AiPreviewCard':
      return (
        <div className="w-full max-w-[240px]" style={style}>
          <AiPreviewCard
            componentName={label || 'Button'}
            version="v1.0.0"
            confidenceScore={99}
            specimenSlot={<Button size="sm">Live Button</Button>}
          />
        </div>
      )

    case 'RecommendationCard':
      return (
        <div className="w-full max-w-[240px]" style={style}>
          <RecommendationCard
            title="Calibrate Border Radius"
            reasoning="Align interactive radius to 6px minimum for WCAG touch compliance."
            confidence={96}
            impact="medium"
          />
        </div>
      )

    case 'ModelSelector': {
      const isFocused = state === 'focused' || state === 'focus'
      const isFilled = state === 'filled'

      return (
        <div style={style} className={cn(
          isFocused && 'ring-2 ring-purple-500/40 rounded-lg',
          state === 'hover' && 'border-neutral-500',
          isError && 'border-red-500 rounded-lg'
        )}>
          <ModelSelector
            selectedModelId={isFilled ? 'gpt-4o' : 'gemini-2.5-pro'}
            onSelectModel={() => {}}
            disabled={isDisabled}
          />
        </div>
      )
    }

    default:
      return (
        <div
          className="w-full max-w-md rounded-[var(--radius-lg,8px)] border border-dashed border-[var(--border-strong,var(--border-default))] p-4 bg-[var(--surface-secondary)]"
          style={style}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-xs text-[var(--text-primary)]">{name}</span>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[var(--surface-tertiary)] text-[var(--text-secondary)]">
                Specification Preview
              </span>
            </div>
            <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
              React: Not Implemented
            </span>
          </div>
          <div className="p-4 rounded-[var(--radius-md,6px)] bg-[var(--surface-primary)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] flex flex-col gap-2">
            <div className="flex items-center gap-2 text-[var(--text-tertiary)]">
              <div className="size-2 rounded-full bg-amber-500 animate-pulse" />
              <span>Canonical Specification Target</span>
            </div>
            <div className="font-medium text-[var(--text-primary)]">
              {label || `${name} Component Structure`}
            </div>
            <div className="text-[11px] text-[var(--text-tertiary)]">
              Declared Variants: {variant || 'default'} | Size: {size || 'md'} | State: {state || 'default'}
            </div>
          </div>
        </div>
      )
  }
}
