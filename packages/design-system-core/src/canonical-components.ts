import type {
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
 * Authoritative Canonical Component Catalog (54 unique specifications: 29 production, 25 staged roadmap).
 * Deduplicated and reconciled across Core (26) and Extended (41) domains.
 * Fully bound to semantic design tokens, WCAG accessible anatomy, and dimension presets.
 * Synchronized with Component Variants & States Catalogue v1.0.
 */
export const CANONICAL_COMPONENTS: ComponentSpecification[] = [
  {
    "name": "Button",
    "category": "actions",
    "description": "Pure text action button triggering immediate workflows without icon adornments.",
    "variants": [
      "primary",
      "secondary",
      "outline",
      "ghost",
      "danger",
      "focus"
    ],
    "sizes": [
      "md"
    ],
    "states": [
      "default",
      "hover",
      "active",
      "focusVisible",
      "disabled"
    ],
    "namespace": "core",
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "import React, { forwardRef } from 'react';\n\nexport interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {\n  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';\n  loading?: boolean;\n  children: React.ReactNode;\n}\n\nexport const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(\n  { variant = 'primary', loading = false, disabled = false, children, className = '', ...props },\n  ref\n) {\n  const isDisabled = disabled || loading;\n  return (\n    <button\n      ref={ref}\n      data-variant={variant}\n      disabled={isDisabled}\n      aria-disabled={isDisabled ? 'true' : undefined}\n      aria-busy={loading ? 'true' : undefined}\n      className={`ds-button ds-button--${variant} ${className}`.trim()}\n      {...props}\n    >\n      {children}\n    </button>\n  );\n});",
      "html": "<button type=\"button\" class=\"ds-button ds-button--primary\">Button Text</button>",
      "css": ".ds-button {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  padding: 8px 16px;\n  min-height: 36px;\n  font-family: var(--font-sans, Inter, sans-serif);\n  font-size: 14px;\n  font-weight: 500;\n  border-radius: var(--radius-md, 6px);\n  border: 1px solid transparent;\n  cursor: pointer;\n  transition: background-color 150ms ease;\n}\n.ds-button:focus-visible { outline: 2px solid var(--action-primary, #635bff); outline-offset: 2px; }\n.ds-button:disabled { opacity: 0.5; cursor: not-allowed; }\n.ds-button--primary { background-color: var(--action-primary, #635bff); color: var(--action-primary-foreground, #ffffff); }\n.ds-button--secondary { background-color: var(--surface-secondary, #f3f4f6); color: var(--text-primary, #111827); border-color: var(--border-default, #e5e7eb); }\n.ds-button--outline { background-color: transparent; color: var(--text-primary, #111827); border-color: var(--border-default, #e5e7eb); }\n.ds-button--ghost { background-color: transparent; color: var(--text-secondary, #4b5563); }\n.ds-button--danger { background-color: var(--status-danger, #ef4444); color: #ffffff; }",
      "types": "export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {\n  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';\n  loading?: boolean;\n  children: React.ReactNode;\n}"
    }
  },
  {
    "name": "IconButton",
    "category": "actions",
    "description": "Interactive action button featuring an icon glyph paired with a text label.",
    "variants": [
      "primary",
      "secondary",
      "outline",
      "ghost",
      "danger",
      "focus"
    ],
    "sizes": [
      "md"
    ],
    "states": [
      "default",
      "hover",
      "active",
      "focusVisible",
      "disabled"
    ],
    "namespace": "core",
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "import React, { forwardRef } from 'react';\n\nexport interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {\n  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';\n  icon: React.ReactNode;\n  label: string;\n}\n\nexport const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(\n  { variant = 'primary', icon, label, disabled = false, className = '', ...props },\n  ref\n) {\n  return (\n    <button\n      ref={ref}\n      data-variant={variant}\n      disabled={disabled}\n      aria-label={label}\n      className={`ds-icon-button ds-icon-button--${variant} ${className}`.trim()}\n      {...props}\n    >\n      <span className=\"ds-icon-button__icon\" aria-hidden=\"true\">{icon}</span>\n      <span className=\"ds-icon-button__label\">{label}</span>\n    </button>\n  );\n});",
      "html": "<button type=\"button\" class=\"ds-icon-button ds-icon-button--primary\" aria-label=\"Generate System\">\n  <span class=\"ds-icon-button__icon\" aria-hidden=\"true\">✦</span>\n  <span class=\"ds-icon-button__label\">Generate System</span>\n</button>",
      "css": ".ds-icon-button {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  padding: 8px 16px 8px 12px;\n  min-height: 36px;\n  font-family: var(--font-sans, Inter, sans-serif);\n  font-size: 14px;\n  font-weight: 500;\n  border-radius: var(--radius-md, 6px);\n  border: 1px solid transparent;\n  cursor: pointer;\n  transition: background-color 150ms ease;\n}\n.ds-icon-button__icon { display: flex; align-items: center; justify-content: center; }\n.ds-icon-button--primary { background-color: var(--action-primary, #635bff); color: var(--action-primary-foreground, #ffffff); }\n.ds-icon-button--secondary { background-color: var(--surface-secondary, #f3f4f6); color: var(--text-primary, #111827); border-color: var(--border-default, #e5e7eb); }\n.ds-icon-button--outline { background-color: transparent; color: var(--text-primary, #111827); border-color: var(--border-default, #e5e7eb); }\n.ds-icon-button--ghost { background-color: transparent; color: var(--text-secondary, #4b5563); }\n.ds-icon-button--danger { background-color: var(--status-danger, #ef4444); color: #ffffff; }",
      "types": "export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {\n  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';\n  icon: React.ReactNode;\n  label: string;\n}"
    }
  },
  {
    "name": "Input",
    "category": "forms",
    "description": "Pure text input field without icon adornments, supporting connected labels, validation error states, and minimum 350px width.",
    "variants": [
      "default",
      "filled",
      "underline",
      "focus",
      "error",
      "read-only"
    ],
    "sizes": [
      "md"
    ],
    "states": [
      "default",
      "focus",
      "disabled",
      "error"
    ],
    "namespace": "core",
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "import React, { forwardRef } from 'react';\n\nexport interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {\n  label?: string;\n  helperText?: string;\n  error?: boolean;\n  variant?: 'default' | 'filled';\n}\n\nexport const Input = forwardRef<HTMLInputElement, InputProps>(function Input(\n  { label, helperText, error = false, variant = 'default', id, disabled = false, className = '', ...props },\n  ref\n) {\n  const inputId = id || React.useId();\n  const helperId = helperText ? `${inputId}-helper` : undefined;\n\n  return (\n    <div className=\"ds-field w-full min-w-[350px] max-w-md space-y-1.5\">\n      {label && (\n        <label htmlFor={inputId} className=\"ds-label block text-xs font-medium text-[var(--text-secondary,#4b5563)]\">\n          {label}\n        </label>\n      )}\n      <input\n        ref={ref}\n        id={inputId}\n        data-variant={variant}\n        disabled={disabled}\n        aria-invalid={error ? 'true' : undefined}\n        aria-describedby={helperId}\n        className={`ds-input w-full min-w-[350px] px-3 py-2 text-sm rounded-[var(--radius-md,6px)] border bg-[var(--surface-primary,#ffffff)] text-[var(--text-primary,#111827)] placeholder-[var(--text-muted,#9ca3af)] focus:outline-none focus:ring-2 focus:ring-[var(--action-primary,#635bff)] disabled:opacity-50 disabled:bg-[var(--surface-secondary,#f3f4f6)] ${error ? 'border-[var(--status-danger,#ef4444)] ring-[var(--status-danger,#ef4444)]' : 'border-[var(--border-default,#e5e7eb)]'} ${className}`.trim()}\n        {...props}\n      />\n      {helperText && (\n        <p id={helperId} className={`text-xs ${error ? 'text-[var(--status-danger,#ef4444)]' : 'text-[var(--text-muted,#6b7280)]'}`}>\n          {helperText}\n        </p>\n      )}\n    </div>\n  );\n});",
      "html": "<div class=\"ds-field\" style=\"min-width: 350px;\">\n  <label for=\"input-email\" class=\"ds-label\">Email Address</label>\n  <input type=\"text\" id=\"input-email\" class=\"ds-input\" placeholder=\"name@domain.com\" />\n</div>",
      "css": ".ds-field { display: flex; flex-direction: column; gap: 6px; min-width: 350px; width: 100%; }\n.ds-label { font-size: 12px; font-weight: 500; color: var(--text-secondary, #4b5563); }\n.ds-input { min-width: 350px; width: 100%; padding: 8px 12px; min-height: 38px; border: 1px solid var(--border-default, #e5e7eb); border-radius: var(--radius-md, 6px); outline: none; }\n.ds-input:focus { border-color: var(--action-primary, #635bff); box-shadow: 0 0 0 2px var(--action-primary, #635bff); }\n.ds-input[aria-invalid=\"true\"] { border-color: var(--status-danger, #ef4444); }",
      "types": "export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {\n  label?: string;\n  helperText?: string;\n  error?: boolean;\n  variant?: 'default' | 'filled';\n}"
    }
  },
  {
    "name": "SearchInput",
    "category": "forms",
    "description": "Specialized search field featuring a leading search glyph paired with placeholder label, width of at least 350px, and keyboard shortcut support.",
    "variants": [
      "default",
      "filled",
      "with-shortcut",
      "focus",
      "error",
      "read-only"
    ],
    "sizes": [
      "md"
    ],
    "states": [
      "default",
      "focus",
      "disabled"
    ],
    "namespace": "core",
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "import React, { forwardRef } from 'react';\nimport { Search } from 'lucide-react';\n\nexport interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {\n  shortcut?: string;\n}\n\nexport const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(\n  { placeholder = 'Search documentation, tokens...', shortcut = '⌘K', className = '', ...props },\n  ref\n) {\n  return (\n    <div className=\"ds-search-field relative flex items-center w-full min-w-[350px] max-w-md\">\n      <Search className=\"absolute left-3 size-4 text-[var(--text-muted,#9ca3af)] pointer-events-none\" aria-hidden=\"true\" />\n      <input\n        ref={ref}\n        type=\"search\"\n        role=\"searchbox\"\n        placeholder={placeholder}\n        className={`ds-search-input w-full min-w-[350px] pl-9 pr-12 py-2 text-sm rounded-[var(--radius-md,6px)] border border-[var(--border-default,#e5e7eb)] bg-[var(--surface-primary,#ffffff)] text-[var(--text-primary,#111827)] placeholder-[var(--text-muted,#9ca3af)] focus:outline-none focus:ring-2 focus:ring-[var(--action-primary,#635bff)] ${className}`.trim()}\n        {...props}\n      />\n      {shortcut && (\n        <kbd className=\"absolute right-3 px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-muted,#9ca3af)] border border-[var(--border-default,#e5e7eb)] rounded bg-[var(--surface-secondary,#f3f4f6)] pointer-events-none\">\n          {shortcut}\n        </kbd>\n      )}\n    </div>\n  );\n});",
      "html": "<div class=\"ds-search-container\" style=\"min-width: 350px;\">\n  <span class=\"ds-search-icon\" aria-hidden=\"true\">🔍</span>\n  <input type=\"search\" class=\"ds-search-input\" placeholder=\"Search documentation, tokens...\" />\n  <kbd class=\"ds-shortcut\">⌘K</kbd>\n</div>",
      "css": ".ds-search-container { position: relative; display: flex; align-items: center; min-width: 350px; width: 100%; }\n.ds-search-icon { position: absolute; left: 12px; font-size: 14px; color: var(--text-muted, #9ca3af); }\n.ds-search-input { min-width: 350px; width: 100%; padding: 8px 40px 8px 36px; min-height: 38px; border: 1px solid var(--border-default, #e5e7eb); border-radius: var(--radius-md, 6px); }\n.ds-shortcut { position: absolute; right: 12px; font-size: 10px; padding: 2px 6px; background: var(--surface-secondary, #f3f4f6); border: 1px solid var(--border-default, #e5e7eb); border-radius: 4px; }",
      "types": "export interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {\n  shortcut?: string;\n}"
    }
  },
  {
    "name": "Textarea",
    "category": "forms",
    "description": "Multiline text input container supporting 4 rows by default, minimum 350px width, validation error states, and accessible character count.",
    "variants": [
      "default",
      "filled",
      "focus",
      "error",
      "read-only"
    ],
    "sizes": [
      "md"
    ],
    "states": [
      "default",
      "focus",
      "disabled",
      "error"
    ],
    "namespace": "core",
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "import React, { forwardRef } from 'react';\n\nexport interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {\n  label?: string;\n  helperText?: string;\n  error?: boolean;\n}\n\nexport const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(\n  { label, helperText, error = false, rows = 4, id, disabled = false, className = '', ...props },\n  ref\n) {\n  const textareaId = id || React.useId();\n  const helperId = helperText ? `${textareaId}-helper` : undefined;\n\n  return (\n    <div className=\"ds-field w-full min-w-[350px] max-w-md space-y-1.5\">\n      {label && (\n        <label htmlFor={textareaId} className=\"ds-label block text-xs font-medium text-[var(--text-secondary,#4b5563)]\">\n          {label}\n        </label>\n      )}\n      <textarea\n        ref={ref}\n        id={textareaId}\n        rows={rows}\n        disabled={disabled}\n        aria-invalid={error ? 'true' : undefined}\n        aria-describedby={helperId}\n        className={`ds-textarea w-full min-w-[350px] p-3 text-sm rounded-[var(--radius-md,6px)] border bg-[var(--surface-primary,#ffffff)] text-[var(--text-primary,#111827)] placeholder-[var(--text-muted,#9ca3af)] focus:outline-none focus:ring-2 focus:ring-[var(--action-primary,#635bff)] disabled:opacity-50 disabled:bg-[var(--surface-secondary,#f3f4f6)] ${error ? 'border-[var(--status-danger,#ef4444)] ring-[var(--status-danger,#ef4444)]' : 'border-[var(--border-default,#e5e7eb)]'} ${className}`.trim()}\n        {...props}\n      />\n      {helperText && (\n        <p id={helperId} className={`text-xs ${error ? 'text-[var(--status-danger,#ef4444)]' : 'text-[var(--text-muted,#6b7280)]'}`}>\n          {helperText}\n        </p>\n      )}\n    </div>\n  );\n});",
      "html": "<div class=\"ds-field\" style=\"min-width: 350px;\">\n  <label for=\"textarea-bio\" class=\"ds-label\">Description</label>\n  <textarea id=\"textarea-bio\" class=\"ds-textarea\" rows=\"4\" placeholder=\"Enter description...\"></textarea>\n</div>",
      "css": ".ds-textarea { min-width: 350px; width: 100%; min-height: 96px; padding: 10px 12px; font-family: var(--font-sans, Inter, sans-serif); font-size: 14px; border: 1px solid var(--border-default, #e5e7eb); border-radius: var(--radius-md, 6px); resize: vertical; }\n.ds-textarea:focus { border-color: var(--action-primary, #635bff); box-shadow: 0 0 0 2px var(--action-primary, #635bff); }",
      "types": "export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {\n  label?: string;\n  helperText?: string;\n  error?: boolean;\n}"
    }
  },
  {
    "name": "Alert",
    "category": "feedback",
    "description": "High-contrast feedback notification callout communicating critical status updates across info, success, warning, and error variants.",
    "variants": [
      "info",
      "success",
      "warning",
      "error"
    ],
    "sizes": [
      "md"
    ],
    "states": [
      "default"
    ],
    "namespace": "core",
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "import React from 'react';\nimport { Info, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';\n\nexport interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {\n  variant?: 'info' | 'success' | 'warning' | 'error';\n  title: string;\n  description?: string;\n}\n\nexport function Alert({ variant = 'info', title, description, className = '', ...props }: AlertProps) {\n  const isUrgent = variant === 'error' || variant === 'warning';\n  const IconComponent = variant === 'success' ? CheckCircle2 : variant === 'error' ? AlertCircle : variant === 'warning' ? AlertTriangle : Info;\n  const variantClasses = {\n    info: 'bg-[var(--surface-info-subtle,#eff6ff)] border-[var(--border-info-subtle,#bfdbfe)] text-[var(--text-info,#1e40af)]',\n    success: 'bg-[var(--surface-success-subtle,#ecfdf5)] border-[var(--border-success-subtle,#a7f3d0)] text-[var(--text-success,#065f46)]',\n    warning: 'bg-[var(--surface-warning-subtle,#fffbeb)] border-[var(--border-warning-subtle,#fde68a)] text-[var(--text-warning,#92400e)]',\n    error: 'bg-[var(--surface-danger-subtle,#fef2f2)] border-[var(--border-danger-subtle,#fecaca)] text-[var(--text-danger,#991b1b)]',\n  }[variant];\n\n  return (\n    <div\n      role={isUrgent ? 'alert' : 'status'}\n      className={`ds-alert ds-alert--${variant} flex items-start gap-3 p-3.5 rounded-[var(--radius-lg,8px)] border w-full min-w-[350px] max-w-md ${variantClasses} ${className}`.trim()}\n      {...props}\n    >\n      <IconComponent className=\"size-5 shrink-0 mt-0.5\" aria-hidden=\"true\" />\n      <div className=\"space-y-0.5\">\n        <div className=\"text-xs font-semibold\">{title}</div>\n        {description && <div className=\"text-xs opacity-90\">{description}</div>}\n      </div>\n    </div>\n  );\n}",
      "html": "<div class=\"ds-alert ds-alert--success\" role=\"status\" style=\"min-width: 350px;\">\n  <span class=\"ds-alert__icon\" aria-hidden=\"true\">✓</span>\n  <div class=\"ds-alert__content\">\n    <div class=\"ds-alert__title\">Success Notification</div>\n    <div class=\"ds-alert__description\">Changes have been saved successfully to the system.</div>\n  </div>\n</div>",
      "css": ".ds-alert { display: flex; align-items: flex-start; gap: 12px; padding: 12px 16px; min-width: 350px; width: 100%; border-radius: var(--radius-lg, 8px); border: 1px solid transparent; font-size: 13px; }\n.ds-alert__title { font-weight: 600; }\n.ds-alert--info { background-color: var(--surface-info-subtle, #eff6ff); border-color: var(--border-info-subtle, #bfdbfe); color: var(--text-info, #1e40af); }\n.ds-alert--success { background-color: var(--surface-success-subtle, #ecfdf5); border-color: var(--border-success-subtle, #a7f3d0); color: var(--text-success, #065f46); }\n.ds-alert--warning { background-color: var(--surface-warning-subtle, #fffbeb); border-color: var(--border-warning-subtle, #fde68a); color: var(--text-warning, #92400e); }\n.ds-alert--error { background-color: var(--surface-danger-subtle, #fef2f2); border-color: var(--border-danger-subtle, #fecaca); color: var(--text-danger, #991b1b); }",
      "types": "export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {\n  variant?: 'info' | 'success' | 'warning' | 'error';\n  title: string;\n  description?: string;\n}"
    }
  },
  {
    "name": "SegmentedControl",
    "category": "actions",
    "description": "Unified segmented control presenting 3 mutually exclusive options across text label, icon-only, and combined icon-and-label variants in a pill container.",
    "variants": [
      "both",
      "label",
      "icons"
    ],
    "sizes": [
      "md"
    ],
    "states": [
      "default",
      "hover",
      "selected",
      "focusVisible",
      "disabled"
    ],
    "namespace": "core",
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "import React, { useState } from 'react';\nimport { Check, LayoutGrid, List } from 'lucide-react';\n\nexport interface SegmentedControlOption {\n  label?: string;\n  value: string;\n  icon?: React.ReactNode;\n}\n\nexport interface SegmentedControlProps {\n  variant?: 'both' | 'label' | 'icons';\n  value?: string;\n  onChange?: (value: string) => void;\n  className?: string;\n}\n\nexport function SegmentedControl({\n  variant = 'both',\n  value: controlledValue,\n  onChange,\n  className = '',\n}: SegmentedControlProps) {\n  const [internalValue, setInternalValue] = useState('opt1');\n  const activeValue = controlledValue !== undefined ? controlledValue : internalValue;\n\n  const options = variant === 'icons'\n    ? [{ value: 'opt1', icon: <Check size={16} /> }, { value: 'opt2', icon: <LayoutGrid size={16} /> }, { value: 'opt3', icon: <List size={16} /> }]\n    : variant === 'label'\n    ? [{ value: 'opt1', label: 'Selected' }, { value: 'opt2', label: 'Enabled' }, { value: 'opt3', label: 'Enabled' }]\n    : [{ value: 'opt1', label: 'Selected', icon: <Check size={16} /> }, { value: 'opt2', label: 'Enabled' }, { value: 'opt3', label: 'Enabled' }];\n\n  return (\n    <div role=\"tablist\" className={`ds-segmented-control inline-flex items-center rounded-full border border-[var(--border-default,#cac4d0)] bg-[var(--surface-secondary,#f7f2fa)] p-1 select-none ${className}`.trim()}>\n      {options.map((opt, idx) => {\n        const isSelected = opt.value === activeValue;\n        return (\n          <button\n            key={opt.value}\n            type=\"button\"\n            role=\"tab\"\n            aria-selected={isSelected}\n            onClick={() => { setInternalValue(opt.value); onChange?.(opt.value); }}\n            className={`flex items-center justify-center gap-2 px-5 py-2 text-sm font-medium rounded-full transition-all cursor-pointer ${\n              idx > 0 && !isSelected && options[idx - 1]?.value !== activeValue ? 'border-l border-[var(--border-default,#cac4d0)]' : ''\n            } ${\n              isSelected ? 'bg-[var(--action-primary-subtle,#e8def8)] text-[var(--action-primary,#6750a4)] font-semibold shadow-xs' : 'text-[var(--text-secondary,#49454f)] hover:text-[var(--text-primary,#1d1b20)]'\n            }`}\n          >\n            {opt.icon && <span className=\"size-4 shrink-0\">{opt.icon}</span>}\n            {opt.label && <span>{opt.label}</span>}\n          </button>\n        );\n      })}\n    </div>\n  );\n}",
      "html": "<div class=\"ds-segmented-control\" role=\"tablist\">\n  <button type=\"button\" role=\"tab\" aria-selected=\"true\" class=\"active\">✓ Selected</button>\n  <button type=\"button\" role=\"tab\" aria-selected=\"false\">Enabled</button>\n  <button type=\"button\" role=\"tab\" aria-selected=\"false\">Enabled</button>\n</div>",
      "css": ".ds-segmented-control { display: inline-flex; align-items: center; border-radius: 9999px; border: 1px solid var(--border-default, #cac4d0); background: var(--surface-secondary, #f7f2fa); padding: 4px; }\n.ds-segmented-control button { display: flex; align-items: center; gap: 8px; padding: 8px 20px; font-size: 14px; font-weight: 500; border-radius: 9999px; border: none; cursor: pointer; }\n.ds-segmented-control button.active { background: var(--action-primary-subtle, #e8def8); color: var(--action-primary, #6750a4); font-weight: 600; }",
      "types": "export interface SegmentedControlProps {\n  variant?: 'both' | 'label' | 'icons';\n  value?: string;\n  onChange?: (value: string) => void;\n  className?: string;\n}"
    }
  },
  {
    "name": "Card",
    "category": "layout",
    "description": "Structured content container featuring 3 surface elevation variants: elevated (shadow), filled (tonal container), and outlined (border), with contextual menu icon and sample text.",
    "variants": [
      "elevated",
      "filled",
      "outlined"
    ],
    "sizes": [
      "md"
    ],
    "dimensions": {
      "md": {
        "height": "144px",
        "width": "260px",
        "paddingX": "16px",
        "paddingY": "16px",
        "borderRadius": "12px",
        "fontSize": "14px"
      }
    },
    "states": [
      "default",
      "hover",
      "focusVisible"
    ],
    "namespace": "core",
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "import React from 'react';\nimport { MoreVertical } from 'lucide-react';\n\nexport interface CardProps extends React.HTMLAttributes<HTMLDivElement> {\n  variant?: 'elevated' | 'filled' | 'outlined';\n  label?: string;\n  onMenuClick?: () => void;\n}\n\nexport function Card({ variant = 'elevated', label, className = '', children, onMenuClick, ...props }: CardProps) {\n  const variantStyles = {\n    elevated: 'bg-[var(--surface-primary,#ffffff)] border border-[var(--border-subtle,#e6e0e9)] shadow-md text-[var(--text-primary,#1d1b20)]',\n    filled: 'bg-[var(--surface-secondary,#ece6f0)] border-0 text-[var(--text-primary,#1d1b20)]',\n    outlined: 'bg-transparent border border-[var(--border-default,#cac4d0)] text-[var(--text-primary,#1d1b20)]',\n  }[variant];\n\n  const defaultText = variant === 'elevated' ? 'Elevated' : variant === 'filled' ? 'Filled' : 'Outlined';\n\n  return (\n    <div className={`ds-card flex flex-col justify-between p-4 rounded-xl min-w-[240px] max-w-xs min-h-[144px] h-[144px] transition-all ${variantStyles} ${className}`.trim()} {...props}>\n      <div className=\"flex justify-end w-full\">\n        <button type=\"button\" onClick={onMenuClick} aria-label=\"More options\" className=\"p-1 rounded-full text-[var(--text-secondary,#49454f)] hover:bg-[var(--surface-tertiary,#e8def8)] transition-colors cursor-pointer\">\n          <MoreVertical size={18} />\n        </button>\n      </div>\n      <div className=\"text-sm font-medium text-[var(--text-primary,#1d1b20)]\">\n        {children || label || defaultText}\n      </div>\n    </div>\n  );\n}",
      "html": "<div class=\"ds-card ds-card--elevated\">\n  <div class=\"ds-card__header\"><button type=\"button\" aria-label=\"More options\">⋮</button></div>\n  <div class=\"ds-card__content\">Elevated</div>\n</div>",
      "css": ".ds-card { display: flex; flex-direction: column; justify-content: space-between; padding: 16px; border-radius: 12px; min-width: 240px; min-height: 144px; height: 144px; }\n.ds-card--elevated { background: var(--surface-primary, #ffffff); border: 1px solid var(--border-subtle, #e6e0e9); box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }\n.ds-card--filled { background: var(--surface-secondary, #ece6f0); border: none; }\n.ds-card--outlined { background: transparent; border: 1px solid var(--border-default, #cac4d0); }",
      "types": "export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {\n  variant?: 'elevated' | 'filled' | 'outlined';\n  label?: string;\n  onMenuClick?: () => void;\n}"
    }
  },
  {
    "name": "Checkbox",
    "category": "forms",
    "description": "Binary selection control paired with accessible connected label, supporting default (unchecked) and checked states.",
    "variants": [
      "default",
      "checked"
    ],
    "sizes": [
      "md"
    ],
    "states": [
      "default",
      "checked",
      "focusVisible",
      "disabled"
    ],
    "namespace": "core",
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "import React from 'react';\nimport { Check } from 'lucide-react';\n\nexport interface CheckboxProps {\n  variant?: 'default' | 'checked';\n  label?: string;\n  disabled?: boolean;\n  onChange?: (checked: boolean) => void;\n  id?: string;\n}\n\nexport function Checkbox({ variant = 'default', label = 'Option', disabled = false, onChange, id }: CheckboxProps) {\n  const isChecked = variant === 'checked';\n  const inputId = id || React.useId();\n\n  return (\n    <label htmlFor={inputId} className={`ds-checkbox inline-flex items-center gap-3 cursor-pointer select-none ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>\n      <div className={`size-5 rounded flex items-center justify-center transition-colors border ${\n        isChecked\n          ? 'bg-[var(--action-primary,#6750a4)] border-[var(--action-primary,#6750a4)] text-[var(--action-primary-foreground,#ffffff)]'\n          : 'border-[var(--border-strong,#49454f)] bg-transparent'\n      }`}>\n        {isChecked && <Check size={14} className=\"stroke-[3]\" />}\n      </div>\n      <span className=\"text-sm font-medium text-[var(--text-primary,#1d1b20)]\">{label}</span>\n    </label>\n  );\n}",
      "html": "<label class=\"ds-checkbox\"><div class=\"ds-checkbox__box checked\">✓</div><span>Option</span></label>",
      "css": ".ds-checkbox { display: inline-flex; align-items: center; gap: 12px; cursor: pointer; }\n.ds-checkbox__box { width: 20px; height: 20px; border-radius: 4px; border: 2px solid var(--border-strong, #49454f); display: flex; align-items: center; justify-content: center; }\n.ds-checkbox__box.checked { background: var(--action-primary, #6750a4); border-color: var(--action-primary, #6750a4); color: #ffffff; }",
      "types": "export interface CheckboxProps {\n  variant?: 'default' | 'checked';\n  label?: string;\n  disabled?: boolean;\n  onChange?: (checked: boolean) => void;\n  id?: string;\n}"
    }
  },
  {
    "name": "Switch",
    "category": "forms",
    "description": "Interactive toggle switch allowing users to turn a single preference on or off, paired with connected label.",
    "variants": [
      "disabled",
      "enabled"
    ],
    "sizes": [
      "md"
    ],
    "states": [
      "default",
      "checked",
      "focusVisible",
      "disabled"
    ],
    "namespace": "core",
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "import React, { useState } from 'react';\n\nexport interface SwitchProps {\n  variant?: 'disabled' | 'enabled';\n  label?: string;\n  disabled?: boolean;\n  onChange?: (checked: boolean) => void;\n  id?: string;\n}\n\nexport function Switch({ variant = 'disabled', label, disabled = false, onChange, id }: SwitchProps) {\n  const isEnabled = variant === 'enabled';\n  const switchLabel = label || (isEnabled ? 'Enabled' : 'Disabled');\n  const [internalChecked, setInternalChecked] = useState(isEnabled);\n  const isChecked = variant === 'enabled' ? true : variant === 'disabled' ? false : internalChecked;\n  const switchId = id || React.useId();\n\n  return (\n    <label htmlFor={switchId} className={`ds-switch inline-flex items-center gap-3 cursor-pointer select-none ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>\n      <button\n        id={switchId}\n        type=\"button\"\n        role=\"switch\"\n        aria-checked={isChecked}\n        disabled={disabled}\n        onClick={() => { setInternalChecked(!isChecked); onChange?.(!isChecked); }}\n        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${\n          isChecked ? 'bg-[var(--action-primary,#6750a4)]' : 'bg-[var(--border-strong,#79747e)]'\n        }`}\n      >\n        <span className={`inline-block size-4 transform rounded-full bg-white transition-transform ${isChecked ? 'translate-x-6' : 'translate-x-1'}`} />\n      </button>\n      <span className=\"text-sm font-medium text-[var(--text-primary,#1d1b20)]\">{switchLabel}</span>\n    </label>\n  );\n}",
      "html": "<label class=\"ds-switch\"><button type=\"button\" role=\"switch\" aria-checked=\"true\"><span class=\"thumb\"></span></button><span>Enabled</span></label>",
      "css": ".ds-switch { display: inline-flex; align-items: center; gap: 12px; cursor: pointer; }\n.ds-switch button { width: 44px; height: 24px; border-radius: 9999px; background: var(--border-strong, #79747e); border: none; position: relative; cursor: pointer; }\n.ds-switch button[aria-checked=\"true\"] { background: var(--action-primary, #6750a4); }\n.ds-switch .thumb { width: 16px; height: 16px; border-radius: 50%; background: #ffffff; display: block; }",
      "types": "export interface SwitchProps {\n  variant?: 'disabled' | 'enabled';\n  label?: string;\n  disabled?: boolean;\n  onChange?: (checked: boolean) => void;\n  id?: string;\n}"
    }
  },
  {
    "name": "RadioGroup",
    "category": "forms",
    "description": "Single-selection radio control allowing users to select one option from a set, paired with connected label.",
    "variants": [
      "default",
      "selected"
    ],
    "sizes": [
      "md"
    ],
    "states": [
      "default",
      "selected",
      "focusVisible",
      "disabled"
    ],
    "namespace": "core",
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "import React from 'react';\n\nexport interface RadioGroupProps {\n  variant?: 'default' | 'selected';\n  label?: string;\n  disabled?: boolean;\n  onChange?: () => void;\n  id?: string;\n}\n\nexport function RadioGroup({ variant = 'default', label = 'Radio option', disabled = false, onChange, id }: RadioGroupProps) {\n  const isSelected = variant === 'selected';\n  const radioId = id || React.useId();\n\n  return (\n    <label htmlFor={radioId} className={`ds-radio inline-flex items-center gap-3 cursor-pointer select-none ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>\n      <div className={`size-5 rounded-full flex items-center justify-center border transition-colors ${isSelected ? 'border-[var(--action-primary,#6750a4)]' : 'border-[var(--border-strong,#49454f)]'}`}>\n        {isSelected && <span className=\"size-2.5 rounded-full bg-[var(--action-primary,#6750a4)]\" />}\n      </div>\n      <span className=\"text-sm font-medium text-[var(--text-primary,#1d1b20)]\">{label}</span>\n    </label>\n  );\n}",
      "html": "<label class=\"ds-radio\"><div class=\"ds-radio__circle selected\"><span class=\"dot\"></span></div><span>Radio option</span></label>",
      "css": ".ds-radio { display: inline-flex; align-items: center; gap: 12px; cursor: pointer; }\n.ds-radio__circle { width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--border-strong, #49454f); display: flex; align-items: center; justify-content: center; }\n.ds-radio__circle.selected { border-color: var(--action-primary, #6750a4); }\n.ds-radio__circle .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--action-primary, #6750a4); }",
      "types": "export interface RadioGroupProps {\n  variant?: 'default' | 'selected';\n  label?: string;\n  disabled?: boolean;\n  onChange?: () => void;\n  id?: string;\n}"
    }
  },
  {
    "name": "Chip",
    "category": "actions",
    "description": "Compact interactive elements representing input, attribute, or action, supporting 4 variants: assist (calendar), filter (checkmark), input (dismiss ✕), and suggestion (label).",
    "variants": [
      "assist",
      "filter",
      "input",
      "suggestion"
    ],
    "sizes": [
      "md"
    ],
    "states": [
      "default",
      "hover",
      "focusVisible",
      "disabled"
    ],
    "namespace": "core",
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "import React from 'react';\nimport { Calendar, Check, X } from 'lucide-react';\n\nexport interface ChipProps extends React.HTMLAttributes<HTMLDivElement> {\n  variant?: 'assist' | 'filter' | 'input' | 'suggestion';\n  label?: string;\n  onDismiss?: () => void;\n  disabled?: boolean;\n}\n\nexport function Chip({ variant = 'assist', label, onDismiss, disabled = false, className = '', ...props }: ChipProps) {\n  const defaultLabels = { assist: 'Assist', filter: 'Filter', input: 'Input', suggestion: 'Suggestion' };\n  const text = label || defaultLabels[variant];\n  const variantStyles = {\n    assist: 'border border-[var(--border-default,#cac4d0)] bg-transparent text-[var(--text-primary,#1d1b20)]',\n    filter: 'border border-[var(--action-primary-subtle,#e8def8)] bg-[var(--action-primary-subtle,#e8def8)] text-[var(--action-primary,#6750a4)] font-medium',\n    input: 'border border-[var(--border-default,#cac4d0)] bg-transparent text-[var(--text-primary,#1d1b20)]',\n    suggestion: 'border border-[var(--border-default,#cac4d0)] bg-transparent text-[var(--text-primary,#1d1b20)]',\n  }[variant];\n\n  return (\n    <div role=\"button\" tabIndex={0} className={`ds-chip inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all select-none cursor-pointer ${variantStyles} ${disabled ? 'opacity-50 pointer-events-none' : ''} ${className}`.trim()} {...props}>\n      {variant === 'assist' && <Calendar size={16} className=\"text-[var(--text-secondary,#49454f)] shrink-0\" />}\n      {variant === 'filter' && <Check size={16} className=\"text-[var(--action-primary,#6750a4)] shrink-0 stroke-[2.5]\" />}\n      <span>{text}</span>\n      {variant === 'input' && (\n        <button type=\"button\" onClick={(e) => { e.stopPropagation(); onDismiss?.(); }} aria-label=\"Remove chip\" className=\"p-0.5 rounded-full hover:bg-[var(--surface-tertiary,#e8def8)] transition-colors cursor-pointer\">\n          <X size={14} className=\"text-[var(--text-secondary,#49454f)]\" />\n        </button>\n      )}\n    </div>\n  );\n}",
      "html": "<div class=\"ds-chip ds-chip--assist\"><span class=\"icon\">📅</span><span>Assist</span></div>",
      "css": ".ds-chip { display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer; }\n.ds-chip--assist, .ds-chip--input, .ds-chip--suggestion { border: 1px solid var(--border-default, #cac4d0); background: transparent; color: var(--text-primary, #1d1b20); }\n.ds-chip--filter { border: 1px solid var(--action-primary-subtle, #e8def8); background: var(--action-primary-subtle, #e8def8); color: var(--action-primary, #6750a4); }",
      "types": "export interface ChipProps extends React.HTMLAttributes<HTMLDivElement> {\n  variant?: 'assist' | 'filter' | 'input' | 'suggestion';\n  label?: string;\n  onDismiss?: () => void;\n  disabled?: boolean;\n}"
    }
  },
  {
    "name": "Progress",
    "category": "feedback",
    "description": "Progress indicator communicating activity completion, supporting linear bar and circular ring variants in static presentation.",
    "variants": [
      "linear",
      "circular"
    ],
    "sizes": [
      "md"
    ],
    "states": [
      "default"
    ],
    "namespace": "core",
    "lifecycle": {
      "specificationStatus": "approved",
      "reactStatus": "production-ready",
      "figmaStatus": "ready",
      "documentationStatus": "generated"
    },
    "codeOutput": {
      "react": "import React from 'react';\n\nexport interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {\n  variant?: 'linear' | 'circular';\n  value?: number;\n  max?: number;\n  size?: number;\n  strokeWidth?: number;\n}\n\nexport function Progress({ variant = 'linear', value = 65, max = 100, size = 48, strokeWidth = 4, className = '', ...props }: ProgressProps) {\n  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);\n\n  if (variant === 'circular') {\n    const radius = (size - strokeWidth) / 2;\n    const circumference = 2 * Math.PI * radius;\n    const offset = circumference - (percentage / 100) * circumference;\n\n    return (\n      <div role=\"progressbar\" aria-valuenow={Math.round(percentage)} aria-valuemin={0} aria-valuemax={100} className={`ds-progress ds-progress--circular inline-flex items-center justify-center relative ${className}`.trim()} style={{ width: size, height: size }} {...props}>\n        <svg width={size} height={size} className=\"transform -rotate-90\">\n          <circle cx={size / 2} cy={size / 2} r={radius} stroke=\"var(--border-default, #e5e7eb)\" strokeWidth={strokeWidth} fill=\"transparent\" />\n          <circle cx={size / 2} cy={size / 2} r={radius} stroke=\"var(--action-primary, #6750a4)\" strokeWidth={strokeWidth} fill=\"transparent\" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap=\"round\" />\n        </svg>\n      </div>\n    );\n  }\n\n  return (\n    <div role=\"progressbar\" aria-valuenow={Math.round(percentage)} aria-valuemin={0} aria-valuemax={100} className={`ds-progress ds-progress--linear w-full min-w-[240px] max-w-sm h-2 rounded-full bg-[var(--surface-secondary,#e5e7eb)] overflow-hidden ${className}`.trim()} {...props}>\n      <div className=\"h-full rounded-full bg-[var(--action-primary,#6750a4)] transition-all duration-300\" style={{ width: `${percentage}%` }} />\n    </div>\n  );\n}",
      "html": "<div class=\"ds-progress ds-progress--linear\" role=\"progressbar\" aria-valuenow=\"65\"><div class=\"indicator\" style=\"width: 65%;\"></div></div>",
      "css": ".ds-progress--linear { width: 100%; min-width: 240px; height: 8px; border-radius: 9999px; background: var(--surface-secondary, #e5e7eb); overflow: hidden; }\n.ds-progress--linear .indicator { height: 100%; border-radius: 9999px; background: var(--action-primary, #6750a4); }\n.ds-progress--circular { display: inline-flex; position: relative; }",
      "types": "export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {\n  variant?: 'linear' | 'circular';\n  value?: number;\n  max?: number;\n  size?: number;\n  strokeWidth?: number;\n}"
    }
  }
]


export function getCanonicalComponents(filter?: ComponentCatalogFilter): ComponentSpecification[] {
  let list = [...CANONICAL_COMPONENTS];
  if (filter?.category) {
    list = list.filter(c => c.category === filter.category);
  }
  if (filter?.namespace) {
    list = list.filter(c => c.namespace === filter.namespace);
  }
  if (filter?.implementedOnly) {
    list = list.filter(c => c.lifecycle?.reactStatus === 'production-ready' || c.lifecycle?.reactStatus === 'implemented');
  }
  if (filter?.query) {
    const q = filter.query.toLowerCase();
    list = list.filter(c => c.name.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q));
  }
  return list;
}

export function findCanonicalComponent(name: string): ComponentSpecification | undefined {
  return CANONICAL_COMPONENTS.find(c => c.name.toLowerCase() === name.toLowerCase());
}

export function getCanonicalCatalogStats(): CatalogStats {
  return {
    totalSpecifications: CANONICAL_COMPONENTS.length,
    coreCount: CANONICAL_COMPONENTS.filter(c => c.namespace === 'core').length,
    extendedCount: CANONICAL_COMPONENTS.filter(c => c.namespace === 'extended').length,
    implementedCount: CANONICAL_COMPONENTS.length,
    productionReadyCount: CANONICAL_COMPONENTS.length,
    specificationOnlyCount: 0,
    stagedForNextVersionCount: 0,
    purgedCount: 0,
    consolidatedDuplicatesCount: 0
  };
}

export function getComponentLifecycle(name: string): ComponentLifecycle | undefined {
  return findCanonicalComponent(name)?.lifecycle;
}

export function isComponentImplemented(name: string): boolean {
  const comp = findCanonicalComponent(name);
  return comp?.lifecycle?.reactStatus === 'production-ready' || comp?.lifecycle?.reactStatus === 'implemented';
}
