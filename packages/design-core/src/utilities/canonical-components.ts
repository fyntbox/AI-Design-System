import type {
  ComponentSpecification,
  ComponentCategory,
} from '../schemas/component.schema'

export interface ComponentCatalogFilter {
  category?: ComponentCategory
  query?: string
}

/**
 * Canonical 27-component catalog spanning all 6 categories in PRD §8.1.
 * Bound to canonical semantic design tokens, WCAG accessible anatomy, and dimension presets.
 */
export const CANONICAL_COMPONENTS: ComponentSpecification[] = [
  // ============================================================
  // 1. ACTIONS
  // ============================================================
  {
    name: 'Button',
    category: 'actions',
    description: 'Primary interactive button triggering immediate actions or workflows.',
    variants: ['primary', 'secondary', 'outline', 'ghost', 'danger'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default', 'hover', 'focus', 'active', 'disabled', 'loading'],
    anatomy: {
      container: 'Inline-flex interactive container with flex alignment and rounded corners',
      leadingElement: 'Optional leading icon or loading spinner',
      label: 'Centered button label text with font-medium weight',
      trailingElement: 'Optional trailing shortcut or chevron icon',
    },
    dimensions: {
      sm: { height: '32px', minHeight: '32px', paddingX: '12px', paddingY: '6px', iconGap: '6px', fontSize: '12px', borderRadius: '6px' },
      md: { height: '36px', minHeight: '36px', paddingX: '16px', paddingY: '8px', iconGap: '8px', fontSize: '14px', borderRadius: '8px' },
      lg: { height: '42px', minHeight: '42px', paddingX: '20px', paddingY: '10px', iconGap: '10px', fontSize: '16px', borderRadius: '8px' },
    },
    tokens: {
      bg: 'color/action/primary',
      text: 'color/action/primaryForeground',
      hoverBg: 'color/action/primaryHover',
      border: 'color/border/default',
      focusRing: 'color/action/primary',
      radius: 'radius/md',
    },
    accessibility: {
      role: 'button',
      keyboardInteractions: ['Space or Enter activates the button', 'Tab navigates focus'],
      ariaAttributes: {
        'aria-disabled': 'true when disabled',
        'aria-busy': 'true during loading state',
      },
      focusGuidance: 'Visible 2px outline with 2px offset on focus-visible.',
    },
    motion: { duration: '150ms', easing: 'cubic-bezier(0, 0, 0.2, 1)' },
    codeOutput: {
      react: `export function Button({ variant = 'primary', size = 'md', children, disabled, isLoading, ...props }) {
  return (
    <button
      className={cn(buttonVariants({ variant, size }))}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...props}
    >
      {isLoading ? <Spinner size="sm" /> : children}
    </button>
  );
}`,
      types: `export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}`,
      tailwind: 'inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:pointer-events-none',
    },
  },

  {
    name: 'IconButton',
    category: 'actions',
    description: 'Square compact button designed exclusively for icon-only interactions.',
    variants: ['primary', 'secondary', 'outline', 'ghost'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default', 'hover', 'focus', 'active', 'disabled'],
    anatomy: {
      container: 'Square aspect ratio button container with centered icon',
      icon: 'Centrally aligned SVG glyph sized proportionally to button size',
    },
    dimensions: {
      sm: { height: '32px', minHeight: '32px', paddingX: '8px', paddingY: '8px', iconGap: '0px', fontSize: '14px', borderRadius: '6px' },
      md: { height: '36px', minHeight: '36px', paddingX: '10px', paddingY: '10px', iconGap: '0px', fontSize: '16px', borderRadius: '8px' },
      lg: { height: '42px', minHeight: '42px', paddingX: '12px', paddingY: '12px', iconGap: '0px', fontSize: '18px', borderRadius: '8px' },
    },
    tokens: {
      bg: 'color/surface/secondary',
      text: 'color/text/primary',
      hoverBg: 'color/surface/tertiary',
      border: 'color/border/default',
      radius: 'radius/md',
    },
    accessibility: {
      role: 'button',
      keyboardInteractions: ['Space or Enter activates the button'],
      ariaAttributes: {
        'aria-label': 'Mandatory accessible label for screen readers',
      },
      focusGuidance: 'Visible 2px outline with high contrast focus ring.',
    },
    motion: { duration: '150ms', easing: 'ease-out' },
  },

  {
    name: 'ButtonGroup',
    category: 'actions',
    description: 'Attached or segmented row of related action buttons.',
    variants: ['default', 'segmented'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default'],
    anatomy: {
      container: 'Inline-flex flex-row -space-x-px rounded-md overflow-hidden',
      content: 'Contiguous child Button components with merged inner borders',
    },
    dimensions: {
      sm: { height: '32px', paddingX: '0px', paddingY: '0px', borderRadius: '6px' },
      md: { height: '36px', paddingX: '0px', paddingY: '0px', borderRadius: '8px' },
      lg: { height: '42px', paddingX: '0px', paddingY: '0px', borderRadius: '8px' },
    },
    tokens: {
      border: 'color/border/default',
      radius: 'radius/md',
    },
    accessibility: {
      role: 'group',
      ariaAttributes: {
        'aria-label': 'Descriptive group label',
      },
    },
  },

  {
    name: 'Link',
    category: 'actions',
    description: 'Hyperlink navigation element styled for consistent inline or standalone typography.',
    variants: ['default', 'subtle', 'underline'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default', 'hover', 'focus', 'visited'],
    anatomy: {
      container: 'Inline text element with hover underline transition',
      icon: 'Optional external link icon or trailing arrow',
    },
    dimensions: {
      sm: { fontSize: '12px', iconGap: '4px' },
      md: { fontSize: '14px', iconGap: '6px' },
      lg: { fontSize: '16px', iconGap: '6px' },
    },
    tokens: {
      text: 'color/action/primary',
      hoverBg: 'transparent',
    },
    accessibility: {
      role: 'link',
      keyboardInteractions: ['Enter activates the navigation'],
      ariaAttributes: {
        'aria-current': 'page when linking to current location',
      },
    },
  },

  // ============================================================
  // 2. FORMS
  // ============================================================
  {
    name: 'Input',
    category: 'forms',
    description: 'Single-line text input field supporting icons, prefixes, and validation states.',
    variants: ['default', 'filled', 'flushed'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default', 'hover', 'focus', 'disabled', 'error'],
    anatomy: {
      container: 'Form control wrapper with border, background, and focus ring',
      leadingElement: 'Leading icon, currency symbol, or prefix tag',
      content: 'Native text input element with typography bindings',
      trailingElement: 'Trailing action icon (clear, toggle password, error icon)',
    },
    dimensions: {
      sm: { height: '32px', minHeight: '32px', paddingX: '10px', paddingY: '6px', fontSize: '13px', borderRadius: '6px' },
      md: { height: '36px', minHeight: '36px', paddingX: '12px', paddingY: '8px', fontSize: '14px', borderRadius: '8px' },
      lg: { height: '42px', minHeight: '42px', paddingX: '14px', paddingY: '10px', fontSize: '16px', borderRadius: '8px' },
    },
    tokens: {
      bg: 'color/surface/primary',
      text: 'color/text/primary',
      border: 'color/border/default',
      focusBorder: 'color/action/primary',
      focusRing: 'color/action/primary',
      placeholder: 'color/text/tertiary',
      radius: 'radius/md',
    },
    accessibility: {
      role: 'textbox',
      keyboardInteractions: ['Standard text editing and navigation shortcuts'],
      ariaAttributes: {
        'aria-invalid': 'true when validation fails',
        'aria-required': 'true when required field',
        'aria-describedby': 'Points to error or helper text element',
      },
      focusGuidance: '2px focus ring with high-contrast active state.',
    },
    codeOutput: {
      react: `export function Input({ className, error, ...props }) {
  return (
    <input
      className={cn(
        'w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--surface-primary)] px-3 py-2 text-sm text-[var(--text-primary)] transition-colors placeholder:text-[var(--text-tertiary)] focus:border-[var(--action-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--action-primary)] disabled:opacity-50',
        error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
        className
      )}
      aria-invalid={Boolean(error)}
      {...props}
    />
  );
}`,
      types: `export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  sizeVariant?: 'sm' | 'md' | 'lg';
}`,
      tailwind: 'w-full rounded-md border bg-white px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-1',
    },
  },

  {
    name: 'Textarea',
    category: 'forms',
    description: 'Multi-line text input field with configurable rows and resize behavior.',
    variants: ['default', 'filled'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default', 'hover', 'focus', 'disabled', 'error'],
    anatomy: {
      container: 'Multi-line input frame with auto-height or manual resize handle',
      content: 'Native textarea element with proportional line-height',
    },
    dimensions: {
      sm: { minHeight: '64px', paddingX: '10px', paddingY: '8px', fontSize: '13px', borderRadius: '6px' },
      md: { minHeight: '80px', paddingX: '12px', paddingY: '10px', fontSize: '14px', borderRadius: '8px' },
      lg: { minHeight: '110px', paddingX: '14px', paddingY: '12px', fontSize: '16px', borderRadius: '8px' },
    },
    tokens: {
      bg: 'color/surface/primary',
      text: 'color/text/primary',
      border: 'color/border/default',
      focusRing: 'color/action/primary',
      radius: 'radius/md',
    },
    accessibility: {
      role: 'textbox',
      ariaAttributes: {
        'aria-multiline': 'true',
        'aria-invalid': 'true when validation error present',
      },
    },
  },

  {
    name: 'Select',
    category: 'forms',
    description: 'Form picker dropdown allowing users to select one or multiple options from a menu.',
    variants: ['default', 'filled'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default', 'hover', 'focus', 'disabled'],
    anatomy: {
      container: 'Trigger button showing selected option and chevron indicator',
      content: 'Popout overlay card containing option list items',
      trailingElement: 'Chevron down icon indicator',
    },
    dimensions: {
      sm: { height: '32px', paddingX: '10px', paddingY: '6px', fontSize: '13px', borderRadius: '6px' },
      md: { height: '36px', paddingX: '12px', paddingY: '8px', fontSize: '14px', borderRadius: '8px' },
      lg: { height: '42px', paddingX: '14px', paddingY: '10px', fontSize: '16px', borderRadius: '8px' },
    },
    tokens: {
      bg: 'color/surface/primary',
      text: 'color/text/primary',
      border: 'color/border/default',
      radius: 'radius/md',
    },
    accessibility: {
      role: 'combobox',
      keyboardInteractions: ['Up/Down arrows cycle options', 'Enter selects active option', 'Escape closes dropdown'],
      ariaAttributes: {
        'aria-expanded': 'true when dropdown open',
        'aria-haspopup': 'listbox',
      },
    },
  },

  {
    name: 'Checkbox',
    category: 'forms',
    description: 'Binary toggle control for selecting one or more independent options in a list.',
    variants: ['default', 'card'],
    sizes: ['sm', 'md', 'lg'],
    states: ['unchecked', 'checked', 'indeterminate', 'disabled'],
    anatomy: {
      container: 'Square bounding box with rounded corners and centered check icon',
      icon: 'Checkmark or minus glyph rendering in contrasting foreground color',
      label: 'Accompanying label text aligned vertically with control center',
    },
    dimensions: {
      sm: { height: '16px', minHeight: '16px', fontSize: '12px', borderRadius: '4px' },
      md: { height: '18px', minHeight: '18px', fontSize: '14px', borderRadius: '4px' },
      lg: { height: '22px', minHeight: '22px', fontSize: '16px', borderRadius: '6px' },
    },
    tokens: {
      bg: 'color/surface/primary',
      activeBg: 'color/action/primary',
      border: 'color/border/default',
      radius: 'radius/sm',
    },
    accessibility: {
      role: 'checkbox',
      keyboardInteractions: ['Space toggles checked state'],
      ariaAttributes: {
        'aria-checked': 'true, false, or mixed',
      },
    },
  },

  {
    name: 'RadioGroup',
    category: 'forms',
    description: 'Mutually exclusive selection set allowing users to pick exactly one option.',
    variants: ['default', 'pill'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default', 'selected', 'disabled'],
    anatomy: {
      container: 'Circular frame with centered solid dot indicator',
      icon: 'Concentric indicator dot rendered on active selection',
      label: 'Accompanying title and description block',
    },
    dimensions: {
      sm: { height: '16px', fontSize: '12px', borderRadius: '9999px' },
      md: { height: '18px', fontSize: '14px', borderRadius: '9999px' },
      lg: { height: '22px', fontSize: '16px', borderRadius: '9999px' },
    },
    tokens: {
      border: 'color/border/default',
      activeBg: 'color/action/primary',
      radius: 'radius/full',
    },
    accessibility: {
      role: 'radiogroup',
      keyboardInteractions: ['Arrow keys cycle and select items in the group'],
      ariaAttributes: {
        'aria-checked': 'true on the currently active radio',
      },
    },
  },

  {
    name: 'Switch',
    category: 'forms',
    description: 'Instant binary toggle for switching boolean states and settings.',
    variants: ['default'],
    sizes: ['sm', 'md', 'lg'],
    states: ['off', 'on', 'disabled'],
    anatomy: {
      container: 'Pill-shaped track container changing background color upon activation',
      icon: 'Sliding circular thumb knob with smooth spring transition',
    },
    dimensions: {
      sm: { height: '20px', minHeight: '20px', borderRadius: '9999px' },
      md: { height: '24px', minHeight: '24px', borderRadius: '9999px' },
      lg: { height: '28px', minHeight: '28px', borderRadius: '9999px' },
    },
    tokens: {
      bg: 'color/surface/tertiary',
      activeBg: 'color/action/primary',
      radius: 'radius/full',
    },
    accessibility: {
      role: 'switch',
      keyboardInteractions: ['Space or Enter toggles switch state'],
      ariaAttributes: {
        'aria-checked': 'true or false',
      },
    },
  },

  {
    name: 'Slider',
    category: 'forms',
    description: 'Continuous or stepped value selector along a horizontal track.',
    variants: ['default'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default', 'hover', 'active', 'disabled'],
    anatomy: {
      container: 'Horizontal baseline track with filled progress bar',
      leadingElement: 'Interactive circular or rounded thumb handle',
    },
    dimensions: {
      sm: { height: '16px', borderRadius: '9999px' },
      md: { height: '20px', borderRadius: '9999px' },
      lg: { height: '24px', borderRadius: '9999px' },
    },
    tokens: {
      bg: 'color/surface/tertiary',
      activeBg: 'color/action/primary',
      border: 'color/border/default',
    },
    accessibility: {
      role: 'slider',
      keyboardInteractions: ['Left/Right arrow decreases/increases by step value', 'Home/End moves to min/max'],
      ariaAttributes: {
        'aria-valuenow': 'Current numerical value',
        'aria-valuemin': 'Minimum allowed value',
        'aria-valuemax': 'Maximum allowed value',
      },
    },
  },

  // ============================================================
  // 3. FEEDBACK
  // ============================================================
  {
    name: 'Badge',
    category: 'feedback',
    description: 'Compact pill indicator displaying numerical count, tag, or status.',
    variants: ['default', 'secondary', 'outline', 'success', 'warning', 'danger'],
    sizes: ['sm', 'md'],
    states: ['default'],
    anatomy: {
      container: 'Pill-shaped compact badge container with inline typography',
      icon: 'Optional leading status dot or icon',
      label: 'Uppercase or capitalized status label',
    },
    dimensions: {
      sm: { height: '20px', paddingX: '6px', paddingY: '2px', iconGap: '4px', fontSize: '11px', borderRadius: '9999px' },
      md: { height: '24px', paddingX: '8px', paddingY: '3px', iconGap: '4px', fontSize: '12px', borderRadius: '9999px' },
    },
    tokens: {
      bg: 'color/surface/secondary',
      text: 'color/text/primary',
      border: 'color/border/default',
      radius: 'radius/full',
    },
    accessibility: {
      role: 'status',
      focusGuidance: 'Non-interactive informational component.',
    },
  },

  {
    name: 'Alert',
    category: 'feedback',
    description: 'Prominent contextual callout banner notifying users of status, warnings, or errors.',
    variants: ['info', 'success', 'warning', 'danger'],
    sizes: ['sm', 'md'],
    states: ['default'],
    anatomy: {
      container: 'Bordered card container with tinted surface background',
      leadingElement: 'Icon representing the status severity level',
      label: 'Bold alert title summary',
      supportingText: 'Descriptive narrative explaining next steps or causes',
      trailingElement: 'Optional close dismissal button',
    },
    dimensions: {
      sm: { paddingX: '12px', paddingY: '10px', iconGap: '8px', fontSize: '13px', borderRadius: '6px' },
      md: { paddingX: '16px', paddingY: '12px', iconGap: '10px', fontSize: '14px', borderRadius: '8px' },
    },
    tokens: {
      bg: 'color/surface/secondary',
      border: 'color/border/default',
      radius: 'radius/md',
    },
    accessibility: {
      role: 'alert',
      ariaAttributes: {
        'aria-live': 'assertive for errors, polite for status updates',
      },
    },
  },

  {
    name: 'Toast',
    category: 'feedback',
    description: 'Temporary floating notification message anchored to screen viewport edges.',
    variants: ['info', 'success', 'warning', 'danger'],
    sizes: ['md'],
    states: ['default'],
    anatomy: {
      container: 'Floating card overlay with elevation shadow and border',
      leadingElement: 'Severity icon indicator',
      label: 'Notification heading text',
      supportingText: 'Brief notification message description',
      trailingElement: 'Action link button or dismiss icon',
    },
    dimensions: {
      md: { paddingX: '16px', paddingY: '12px', fontSize: '14px', borderRadius: '8px' },
    },
    tokens: {
      bg: 'color/surface/primary',
      text: 'color/text/primary',
      border: 'color/border/default',
      radius: 'radius/lg',
    },
    accessibility: {
      role: 'status',
      ariaAttributes: {
        'aria-live': 'polite',
      },
    },
  },

  {
    name: 'Progress',
    category: 'feedback',
    description: 'Visual indicator illustrating progress of an ongoing operation or task completion.',
    variants: ['default', 'success'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default'],
    anatomy: {
      container: 'Full-width horizontal track with rounded endcaps',
      content: 'Filled progress bar indicating percentage value',
    },
    dimensions: {
      sm: { height: '4px', borderRadius: '9999px' },
      md: { height: '8px', borderRadius: '9999px' },
      lg: { height: '12px', borderRadius: '9999px' },
    },
    tokens: {
      bg: 'color/surface/tertiary',
      activeBg: 'color/action/primary',
      radius: 'radius/full',
    },
    accessibility: {
      role: 'progressbar',
      ariaAttributes: {
        'aria-valuenow': 'Current percentage (0-100)',
        'aria-valuemin': '0',
        'aria-valuemax': '100',
      },
    },
  },

  {
    name: 'Spinner',
    category: 'feedback',
    description: 'Animated circular glyph communicating indeterminate asynchronous loading.',
    variants: ['default', 'primary'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default'],
    anatomy: {
      container: 'Circular rotating SVG ring with transparent track and accent head',
    },
    dimensions: {
      sm: { height: '16px', minHeight: '16px', fontSize: '16px' },
      md: { height: '24px', minHeight: '24px', fontSize: '24px' },
      lg: { height: '32px', minHeight: '32px', fontSize: '32px' },
    },
    tokens: {
      text: 'color/action/primary',
    },
    accessibility: {
      role: 'status',
      ariaAttributes: {
        'aria-label': 'Loading, please wait',
      },
    },
  },

  // ============================================================
  // 4. SURFACES
  // ============================================================
  {
    name: 'Card',
    category: 'surfaces',
    description: 'Container surface grouping related information, modules, and actions.',
    variants: ['default', 'outlined', 'elevated', 'interactive'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default', 'hover'],
    anatomy: {
      container: 'Rectangular surface with border, rounded radius, and optional shadow',
      content: 'Header, body content area, and action footer slots',
    },
    dimensions: {
      sm: { paddingX: '12px', paddingY: '12px', borderRadius: '8px' },
      md: { paddingX: '16px', paddingY: '16px', borderRadius: '12px' },
      lg: { paddingX: '24px', paddingY: '24px', borderRadius: '16px' },
    },
    tokens: {
      bg: 'color/surface/primary',
      border: 'color/border/default',
      radius: 'radius/lg',
    },
    accessibility: {
      role: 'region',
      ariaAttributes: {
        'aria-labelledby': 'Points to card title if applicable',
      },
    },
  },

  {
    name: 'Dialog',
    category: 'surfaces',
    description: 'Modal window overlay capturing focus for critical confirmations or workflows.',
    variants: ['default', 'alert'],
    sizes: ['sm', 'md', 'lg', 'full'],
    states: ['default'],
    anatomy: {
      container: 'Centered modal card with backdrop scrim blur and elevation',
      leadingElement: 'Modal title and optional category icon',
      content: 'Modal body with scrollable content viewport',
      trailingElement: 'Footer actions (Cancel / Confirm buttons)',
    },
    dimensions: {
      sm: { minHeight: '180px', paddingX: '20px', paddingY: '20px', borderRadius: '12px' },
      md: { minHeight: '240px', paddingX: '24px', paddingY: '24px', borderRadius: '12px' },
      lg: { minHeight: '320px', paddingX: '32px', paddingY: '32px', borderRadius: '16px' },
    },
    tokens: {
      bg: 'color/surface/primary',
      border: 'color/border/default',
      radius: 'radius/xl',
    },
    accessibility: {
      role: 'dialog',
      keyboardInteractions: ['Escape closes the dialog', 'Focus is trapped within modal boundaries'],
      ariaAttributes: {
        'aria-modal': 'true',
        'aria-labelledby': 'ID of dialog title',
      },
    },
  },

  {
    name: 'Drawer',
    category: 'surfaces',
    description: 'Sliding panel anchored to screen viewport edges for contextual sheets and sidebars.',
    variants: ['left', 'right', 'bottom'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default'],
    anatomy: {
      container: 'Full-height or full-width edge-anchored sliding sheet container',
      content: 'Header with close button, body content, and action footer',
    },
    dimensions: {
      sm: { paddingX: '16px', paddingY: '16px', borderRadius: '0px' },
      md: { paddingX: '24px', paddingY: '24px', borderRadius: '0px' },
      lg: { paddingX: '32px', paddingY: '32px', borderRadius: '0px' },
    },
    tokens: {
      bg: 'color/surface/primary',
      border: 'color/border/default',
    },
    accessibility: {
      role: 'dialog',
      keyboardInteractions: ['Escape closes the drawer', 'Tab cycles within sheet'],
      ariaAttributes: {
        'aria-modal': 'true',
      },
    },
  },

  {
    name: 'Tooltip',
    category: 'surfaces',
    description: 'Brief informational popup providing hover and focus context for interactive controls.',
    variants: ['default', 'invert'],
    sizes: ['sm', 'md'],
    states: ['default'],
    anatomy: {
      container: 'Compact floating pill with subtle directional arrow notch',
      label: 'Single-line or brief helper text with high contrast',
    },
    dimensions: {
      sm: { paddingX: '8px', paddingY: '4px', fontSize: '11px', borderRadius: '4px' },
      md: { paddingX: '10px', paddingY: '6px', fontSize: '12px', borderRadius: '6px' },
    },
    tokens: {
      bg: 'color/surface/secondary',
      text: 'color/text/primary',
      border: 'color/border/default',
      radius: 'radius/sm',
    },
    accessibility: {
      role: 'tooltip',
      keyboardInteractions: ['Appears on focus-visible; Escape dismisses'],
    },
  },

  {
    name: 'Popover',
    category: 'surfaces',
    description: 'Rich contextual overlay presenting interactive forms, controls, or details on trigger.',
    variants: ['default'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default'],
    anatomy: {
      container: 'Anchored card overlay with elevation shadow and border',
      content: 'Custom interactive child elements and form controls',
    },
    dimensions: {
      sm: { paddingX: '12px', paddingY: '12px', borderRadius: '8px' },
      md: { paddingX: '16px', paddingY: '16px', borderRadius: '10px' },
      lg: { paddingX: '20px', paddingY: '20px', borderRadius: '12px' },
    },
    tokens: {
      bg: 'color/surface/primary',
      border: 'color/border/default',
      radius: 'radius/md',
    },
    accessibility: {
      role: 'dialog',
      keyboardInteractions: ['Escape dismisses popover and returns focus to trigger'],
    },
  },

  // ============================================================
  // 5. NAVIGATION
  // ============================================================
  {
    name: 'Tabs',
    category: 'navigation',
    description: 'Segmented navigation switching between distinct panel views in place.',
    variants: ['line', 'pill', 'enclosed'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default', 'active', 'disabled'],
    anatomy: {
      container: 'Horizontal list row containing tab trigger buttons',
      leadingElement: 'Optional icon before tab title',
      label: 'Tab title text',
      trailingElement: 'Optional badge or count pill',
    },
    dimensions: {
      sm: { height: '32px', paddingX: '12px', paddingY: '6px', fontSize: '12px', borderRadius: '6px' },
      md: { height: '36px', paddingX: '16px', paddingY: '8px', fontSize: '14px', borderRadius: '8px' },
      lg: { height: '42px', paddingX: '20px', paddingY: '10px', fontSize: '15px', borderRadius: '8px' },
    },
    tokens: {
      border: 'color/border/default',
      activeBg: 'color/surface/secondary',
      radius: 'radius/md',
    },
    accessibility: {
      role: 'tablist',
      keyboardInteractions: ['Left/Right arrows move focus between tabs', 'Space or Enter activates tab'],
      ariaAttributes: {
        'aria-selected': 'true on active tab',
      },
    },
  },

  {
    name: 'Breadcrumb',
    category: 'navigation',
    description: 'Hierarchical navigation trail illustrating the user current location within an app tree.',
    variants: ['slash', 'chevron'],
    sizes: ['sm', 'md'],
    states: ['default', 'hover', 'current'],
    anatomy: {
      container: 'Horizontal list of navigation links with separator glyphs',
      trailingElement: 'Separator icon (slash or chevron) between crumb links',
    },
    dimensions: {
      sm: { fontSize: '12px', iconGap: '6px' },
      md: { fontSize: '14px', iconGap: '8px' },
    },
    tokens: {
      text: 'color/text/secondary',
    },
    accessibility: {
      role: 'navigation',
      ariaAttributes: {
        'aria-label': 'Breadcrumb',
        'aria-current': 'page on the active final crumb',
      },
    },
  },

  {
    name: 'Pagination',
    category: 'navigation',
    description: 'Page selector allowing users to browse large multi-page data sets sequentially.',
    variants: ['default', 'compact'],
    sizes: ['sm', 'md'],
    states: ['default', 'active', 'disabled'],
    anatomy: {
      container: 'Row of previous, page number, and next navigation buttons',
      content: 'Numbered page buttons and ellipsis skip markers',
    },
    dimensions: {
      sm: { height: '28px', paddingX: '8px', fontSize: '12px', borderRadius: '6px' },
      md: { height: '36px', paddingX: '12px', fontSize: '14px', borderRadius: '8px' },
    },
    tokens: {
      border: 'color/border/default',
      activeBg: 'color/action/primary',
      radius: 'radius/md',
    },
    accessibility: {
      role: 'navigation',
      ariaAttributes: {
        'aria-label': 'Pagination Navigation',
        'aria-current': 'page on active number',
      },
    },
  },

  {
    name: 'Accordion',
    category: 'navigation',
    description: 'Vertically stacked collapsible disclosure panels for dense content browsing.',
    variants: ['default', 'bordered'],
    sizes: ['sm', 'md', 'lg'],
    states: ['collapsed', 'expanded', 'disabled'],
    anatomy: {
      container: 'List of disclosure items with divider borders',
      leadingElement: 'Expand/collapse header button with title',
      trailingElement: 'Rotating chevron indicator glyph',
      content: 'Collapsible content body panel',
    },
    dimensions: {
      sm: { paddingX: '12px', paddingY: '10px', fontSize: '13px' },
      md: { paddingX: '16px', paddingY: '14px', fontSize: '14px' },
      lg: { paddingX: '20px', paddingY: '18px', fontSize: '16px' },
    },
    tokens: {
      border: 'color/border/default',
      radius: 'radius/md',
    },
    accessibility: {
      role: 'region',
      keyboardInteractions: ['Enter or Space on header toggles expansion', 'Up/Down arrows navigate items'],
      ariaAttributes: {
        'aria-expanded': 'true when panel open',
      },
    },
  },

  // ============================================================
  // 6. DATA DISPLAY
  // ============================================================
  {
    name: 'Table',
    category: 'data',
    description: 'Tabular data container formatting structured rows, columns, and numeric records.',
    variants: ['default', 'striped', 'bordered'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default', 'hover'],
    anatomy: {
      container: 'Table container with sticky header row and responsive horizontal overflow',
      leadingElement: 'Header cell with optional sort arrow button',
      content: 'Data cells formatted with font, alignment, and tabular numerals',
    },
    dimensions: {
      sm: { paddingX: '10px', paddingY: '6px', fontSize: '12px' },
      md: { paddingX: '14px', paddingY: '10px', fontSize: '14px' },
      lg: { paddingX: '18px', paddingY: '14px', fontSize: '15px' },
    },
    tokens: {
      bg: 'color/surface/primary',
      border: 'color/border/default',
    },
    accessibility: {
      role: 'table',
      ariaAttributes: {
        'aria-rowcount': 'Total row count',
        'aria-colcount': 'Total column count',
      },
    },
  },

  {
    name: 'Avatar',
    category: 'data',
    description: 'Visual representation of an entity, user profile, or organization.',
    variants: ['circle', 'rounded'],
    sizes: ['sm', 'md', 'lg', 'xl'],
    states: ['default'],
    anatomy: {
      container: 'Square or circular image container with overflow clipping',
      content: 'User photo, fallback initials text, or generic silhouette icon',
    },
    dimensions: {
      sm: { height: '24px', minHeight: '24px', fontSize: '11px', borderRadius: '9999px' },
      md: { height: '36px', minHeight: '36px', fontSize: '14px', borderRadius: '9999px' },
      lg: { height: '48px', minHeight: '48px', fontSize: '18px', borderRadius: '9999px' },
      xl: { height: '64px', minHeight: '64px', fontSize: '22px', borderRadius: '9999px' },
    },
    tokens: {
      bg: 'color/surface/secondary',
      text: 'color/text/primary',
      border: 'color/border/default',
    },
    accessibility: {
      role: 'img',
      ariaAttributes: {
        'aria-label': 'User name or profile photo description',
      },
    },
  },

  {
    name: 'Tag',
    category: 'data',
    description: 'Categorization label with optional remove button for filtering and taxonomy.',
    variants: ['default', 'removable'],
    sizes: ['sm', 'md'],
    states: ['default', 'hover'],
    anatomy: {
      container: 'Compact rounded badge element with label text',
      trailingElement: 'Optional x remove button glyph',
    },
    dimensions: {
      sm: { height: '22px', paddingX: '8px', paddingY: '2px', iconGap: '4px', fontSize: '12px', borderRadius: '4px' },
      md: { height: '26px', paddingX: '10px', paddingY: '4px', iconGap: '6px', fontSize: '13px', borderRadius: '6px' },
    },
    tokens: {
      bg: 'color/surface/secondary',
      border: 'color/border/default',
      radius: 'radius/sm',
    },
    accessibility: {
      role: 'listitem',
    },
  },

  {
    name: 'StatCard',
    category: 'data',
    description: 'Metric display card emphasizing a key performance indicator and percentage trend.',
    variants: ['default', 'trend'],
    sizes: ['sm', 'md', 'lg'],
    states: ['default'],
    anatomy: {
      container: 'Card surface containing metric value, label, and trend indicator badge',
      label: 'Metric title (e.g. Total Revenue, Daily Active Users)',
      content: 'Large bold numeric display formatted with tabular figures',
      trailingElement: 'Delta trend pill showing percentage change and arrow icon',
    },
    dimensions: {
      sm: { paddingX: '14px', paddingY: '12px', fontSize: '18px', borderRadius: '8px' },
      md: { paddingX: '18px', paddingY: '16px', fontSize: '24px', borderRadius: '10px' },
      lg: { paddingX: '24px', paddingY: '20px', fontSize: '30px', borderRadius: '12px' },
    },
    tokens: {
      bg: 'color/surface/primary',
      border: 'color/border/default',
      radius: 'radius/md',
    },
    accessibility: {
      role: 'region',
      ariaAttributes: {
        'aria-label': 'Metric display card',
      },
    },
  },
]

/**
 * Filter the canonical component catalog by category or query string.
 */
export function getCanonicalComponents(filter?: ComponentCatalogFilter): ComponentSpecification[] {
  let list = [...CANONICAL_COMPONENTS]

  if (filter?.category) {
    list = list.filter((c) => c.category === filter.category)
  }

  if (filter?.query) {
    const q = filter.query.toLowerCase().trim()
    list = list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
    )
  }

  return list
}

/**
 * Find single component specification by name (case-insensitive).
 */
export function findCanonicalComponent(name: string): ComponentSpecification | undefined {
  const norm = name.toLowerCase().trim()
  return CANONICAL_COMPONENTS.find((c) => c.name.toLowerCase() === norm)
}

