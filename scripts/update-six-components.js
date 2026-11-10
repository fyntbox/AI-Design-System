const fs = require('fs');
const path = require('path');

const sixComponents = [
  {
    name: 'Button',
    category: 'actions',
    description: 'Pure text action button triggering immediate workflows without icon adornments.',
    variants: ['primary', 'secondary', 'outline', 'ghost', 'danger'],
    sizes: ['md'],
    states: ['default', 'hover', 'active', 'focusVisible', 'disabled'],
    namespace: 'core',
    lifecycle: { specificationStatus: 'approved', reactStatus: 'production-ready', figmaStatus: 'ready', documentationStatus: 'generated' },
    codeOutput: {
      react: `import React, { forwardRef } from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  loading?: boolean;
  children: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', loading = false, disabled = false, children, className = '', ...props },
  ref
) {
  const isDisabled = disabled || loading;
  return (
    <button
      ref={ref}
      data-variant={variant}
      disabled={isDisabled}
      aria-disabled={isDisabled ? 'true' : undefined}
      aria-busy={loading ? 'true' : undefined}
      className={\`ds-button ds-button--\${variant} \${className}\`.trim()}
      {...props}
    >
      {children}
    </button>
  );
});`,
      html: `<button type="button" class="ds-button ds-button--primary">Button Text</button>`,
      css: `.ds-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 16px;
  min-height: 36px;
  font-family: var(--font-sans, Inter, sans-serif);
  font-size: 14px;
  font-weight: 500;
  border-radius: var(--radius-md, 6px);
  border: 1px solid transparent;
  cursor: pointer;
  transition: background-color 150ms ease;
}
.ds-button:focus-visible { outline: 2px solid var(--action-primary, #635bff); outline-offset: 2px; }
.ds-button:disabled { opacity: 0.5; cursor: not-allowed; }
.ds-button--primary { background-color: var(--action-primary, #635bff); color: var(--action-primary-foreground, #ffffff); }
.ds-button--secondary { background-color: var(--surface-secondary, #f3f4f6); color: var(--text-primary, #111827); border-color: var(--border-default, #e5e7eb); }
.ds-button--outline { background-color: transparent; color: var(--text-primary, #111827); border-color: var(--border-default, #e5e7eb); }
.ds-button--ghost { background-color: transparent; color: var(--text-secondary, #4b5563); }
.ds-button--danger { background-color: var(--status-danger, #ef4444); color: #ffffff; }`,
      types: `export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  loading?: boolean;
  children: React.ReactNode;
}`
    }
  },
  {
    name: 'IconButton',
    category: 'actions',
    description: 'Interactive action button featuring an icon glyph paired with a text label.',
    variants: ['primary', 'secondary', 'outline', 'ghost'],
    sizes: ['md'],
    states: ['default', 'hover', 'active', 'focusVisible', 'disabled'],
    namespace: 'core',
    lifecycle: { specificationStatus: 'approved', reactStatus: 'production-ready', figmaStatus: 'ready', documentationStatus: 'generated' },
    codeOutput: {
      react: `import React, { forwardRef } from 'react';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  icon: React.ReactNode;
  label: string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { variant = 'primary', icon, label, disabled = false, className = '', ...props },
  ref
) {
  return (
    <button
      ref={ref}
      data-variant={variant}
      disabled={disabled}
      aria-label={label}
      className={\`ds-icon-button ds-icon-button--\${variant} \${className}\`.trim()}
      {...props}
    >
      <span className="ds-icon-button__icon" aria-hidden="true">{icon}</span>
      <span className="ds-icon-button__label">{label}</span>
    </button>
  );
});`,
      html: `<button type="button" class="ds-icon-button ds-icon-button--primary" aria-label="Generate System">
  <span class="ds-icon-button__icon" aria-hidden="true">✦</span>
  <span class="ds-icon-button__label">Generate System</span>
</button>`,
      css: `.ds-icon-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px 8px 12px;
  min-height: 36px;
  font-family: var(--font-sans, Inter, sans-serif);
  font-size: 14px;
  font-weight: 500;
  border-radius: var(--radius-md, 6px);
  border: 1px solid transparent;
  cursor: pointer;
  transition: background-color 150ms ease;
}
.ds-icon-button__icon { display: flex; align-items: center; justify-content: center; }
.ds-icon-button--primary { background-color: var(--action-primary, #635bff); color: var(--action-primary-foreground, #ffffff); }
.ds-icon-button--secondary { background-color: var(--surface-secondary, #f3f4f6); color: var(--text-primary, #111827); border-color: var(--border-default, #e5e7eb); }
.ds-icon-button--outline { background-color: transparent; color: var(--text-primary, #111827); border-color: var(--border-default, #e5e7eb); }
.ds-icon-button--ghost { background-color: transparent; color: var(--text-secondary, #4b5563); }`,
      types: `export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  icon: React.ReactNode;
  label: string;
}`
    }
  },
  {
    name: 'Input',
    category: 'forms',
    description: 'Pure text input field without icon adornments, supporting connected labels, validation error states, and minimum 350px width.',
    variants: ['default', 'filled', 'error', 'disabled'],
    sizes: ['md'],
    states: ['default', 'focus', 'disabled', 'error'],
    namespace: 'core',
    lifecycle: { specificationStatus: 'approved', reactStatus: 'production-ready', figmaStatus: 'ready', documentationStatus: 'generated' },
    codeOutput: {
      react: `import React, { forwardRef } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: boolean;
  variant?: 'default' | 'filled';
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, helperText, error = false, variant = 'default', id, disabled = false, className = '', ...props },
  ref
) {
  const inputId = id || React.useId();
  const helperId = helperText ? \`\${inputId}-helper\` : undefined;

  return (
    <div className="ds-field w-full min-w-[350px] max-w-md space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="ds-label block text-xs font-medium text-[var(--text-secondary,#4b5563)]">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        data-variant={variant}
        disabled={disabled}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={helperId}
        className={\`ds-input w-full min-w-[350px] px-3 py-2 text-sm rounded-[var(--radius-md,6px)] border bg-[var(--surface-primary,#ffffff)] text-[var(--text-primary,#111827)] placeholder-[var(--text-muted,#9ca3af)] focus:outline-none focus:ring-2 focus:ring-[var(--action-primary,#635bff)] disabled:opacity-50 disabled:bg-[var(--surface-secondary,#f3f4f6)] \${error ? 'border-[var(--status-danger,#ef4444)] ring-[var(--status-danger,#ef4444)]' : 'border-[var(--border-default,#e5e7eb)]'} \${className}\`.trim()}
        {...props}
      />
      {helperText && (
        <p id={helperId} className={\`text-xs \${error ? 'text-[var(--status-danger,#ef4444)]' : 'text-[var(--text-muted,#6b7280)]'}\`}>
          {helperText}
        </p>
      )}
    </div>
  );
});`,
      html: `<div class="ds-field" style="min-width: 350px;">
  <label for="input-email" class="ds-label">Email Address</label>
  <input type="text" id="input-email" class="ds-input" placeholder="name@domain.com" />
</div>`,
      css: `.ds-field { display: flex; flex-direction: column; gap: 6px; min-width: 350px; width: 100%; }
.ds-label { font-size: 12px; font-weight: 500; color: var(--text-secondary, #4b5563); }
.ds-input { min-width: 350px; width: 100%; padding: 8px 12px; min-height: 38px; border: 1px solid var(--border-default, #e5e7eb); border-radius: var(--radius-md, 6px); outline: none; }
.ds-input:focus { border-color: var(--action-primary, #635bff); box-shadow: 0 0 0 2px var(--action-primary, #635bff); }
.ds-input[aria-invalid="true"] { border-color: var(--status-danger, #ef4444); }`,
      types: `export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: boolean;
  variant?: 'default' | 'filled';
}`
    }
  },
  {
    name: 'SearchInput',
    category: 'forms',
    description: 'Specialized search field featuring a leading search glyph paired with placeholder label, width of at least 350px, and keyboard shortcut support.',
    variants: ['default', 'filled', 'with-shortcut'],
    sizes: ['md'],
    states: ['default', 'focus', 'disabled'],
    namespace: 'core',
    lifecycle: { specificationStatus: 'approved', reactStatus: 'production-ready', figmaStatus: 'ready', documentationStatus: 'generated' },
    codeOutput: {
      react: `import React, { forwardRef } from 'react';
import { Search } from 'lucide-react';

export interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  shortcut?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { placeholder = 'Search documentation, tokens...', shortcut = '⌘K', className = '', ...props },
  ref
) {
  return (
    <div className="ds-search-field relative flex items-center w-full min-w-[350px] max-w-md">
      <Search className="absolute left-3 size-4 text-[var(--text-muted,#9ca3af)] pointer-events-none" aria-hidden="true" />
      <input
        ref={ref}
        type="search"
        role="searchbox"
        placeholder={placeholder}
        className={\`ds-search-input w-full min-w-[350px] pl-9 pr-12 py-2 text-sm rounded-[var(--radius-md,6px)] border border-[var(--border-default,#e5e7eb)] bg-[var(--surface-primary,#ffffff)] text-[var(--text-primary,#111827)] placeholder-[var(--text-muted,#9ca3af)] focus:outline-none focus:ring-2 focus:ring-[var(--action-primary,#635bff)] \${className}\`.trim()}
        {...props}
      />
      {shortcut && (
        <kbd className="absolute right-3 px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-muted,#9ca3af)] border border-[var(--border-default,#e5e7eb)] rounded bg-[var(--surface-secondary,#f3f4f6)] pointer-events-none">
          {shortcut}
        </kbd>
      )}
    </div>
  );
});`,
      html: `<div class="ds-search-container" style="min-width: 350px;">
  <span class="ds-search-icon" aria-hidden="true">🔍</span>
  <input type="search" class="ds-search-input" placeholder="Search documentation, tokens..." />
  <kbd class="ds-shortcut">⌘K</kbd>
</div>`,
      css: `.ds-search-container { position: relative; display: flex; align-items: center; min-width: 350px; width: 100%; }
.ds-search-icon { position: absolute; left: 12px; font-size: 14px; color: var(--text-muted, #9ca3af); }
.ds-search-input { min-width: 350px; width: 100%; padding: 8px 40px 8px 36px; min-height: 38px; border: 1px solid var(--border-default, #e5e7eb); border-radius: var(--radius-md, 6px); }
.ds-shortcut { position: absolute; right: 12px; font-size: 10px; padding: 2px 6px; background: var(--surface-secondary, #f3f4f6); border: 1px solid var(--border-default, #e5e7eb); border-radius: 4px; }`,
      types: `export interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  shortcut?: string;
}`
    }
  },
  {
    name: 'Textarea',
    category: 'forms',
    description: 'Multiline text input container supporting 4 rows by default, minimum 350px width, validation error states, and accessible character count.',
    variants: ['default', 'filled', 'error', 'disabled'],
    sizes: ['md'],
    states: ['default', 'focus', 'disabled', 'error'],
    namespace: 'core',
    lifecycle: { specificationStatus: 'approved', reactStatus: 'production-ready', figmaStatus: 'ready', documentationStatus: 'generated' },
    codeOutput: {
      react: `import React, { forwardRef } from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, helperText, error = false, rows = 4, id, disabled = false, className = '', ...props },
  ref
) {
  const textareaId = id || React.useId();
  const helperId = helperText ? \`\${textareaId}-helper\` : undefined;

  return (
    <div className="ds-field w-full min-w-[350px] max-w-md space-y-1.5">
      {label && (
        <label htmlFor={textareaId} className="ds-label block text-xs font-medium text-[var(--text-secondary,#4b5563)]">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        disabled={disabled}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={helperId}
        className={\`ds-textarea w-full min-w-[350px] p-3 text-sm rounded-[var(--radius-md,6px)] border bg-[var(--surface-primary,#ffffff)] text-[var(--text-primary,#111827)] placeholder-[var(--text-muted,#9ca3af)] focus:outline-none focus:ring-2 focus:ring-[var(--action-primary,#635bff)] disabled:opacity-50 disabled:bg-[var(--surface-secondary,#f3f4f6)] \${error ? 'border-[var(--status-danger,#ef4444)] ring-[var(--status-danger,#ef4444)]' : 'border-[var(--border-default,#e5e7eb)]'} \${className}\`.trim()}
        {...props}
      />
      {helperText && (
        <p id={helperId} className={\`text-xs \${error ? 'text-[var(--status-danger,#ef4444)]' : 'text-[var(--text-muted,#6b7280)]'}\`}>
          {helperText}
        </p>
      )}
    </div>
  );
});`,
      html: `<div class="ds-field" style="min-width: 350px;">
  <label for="textarea-bio" class="ds-label">Description</label>
  <textarea id="textarea-bio" class="ds-textarea" rows="4" placeholder="Enter description..."></textarea>
</div>`,
      css: `.ds-textarea { min-width: 350px; width: 100%; min-height: 96px; padding: 10px 12px; font-family: var(--font-sans, Inter, sans-serif); font-size: 14px; border: 1px solid var(--border-default, #e5e7eb); border-radius: var(--radius-md, 6px); resize: vertical; }
.ds-textarea:focus { border-color: var(--action-primary, #635bff); box-shadow: 0 0 0 2px var(--action-primary, #635bff); }`,
      types: `export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: boolean;
}`
    }
  },
  {
    name: 'Alert',
    category: 'feedback',
    description: 'High-contrast feedback notification callout communicating critical status updates across info, success, warning, and error variants.',
    variants: ['info', 'success', 'warning', 'error'],
    sizes: ['md'],
    states: ['default'],
    namespace: 'core',
    lifecycle: { specificationStatus: 'approved', reactStatus: 'production-ready', figmaStatus: 'ready', documentationStatus: 'generated' },
    codeOutput: {
      react: `import React from 'react';
import { Info, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title: string;
  description?: string;
}

export function Alert({ variant = 'info', title, description, className = '', ...props }: AlertProps) {
  const isUrgent = variant === 'error' || variant === 'warning';
  const IconComponent = variant === 'success' ? CheckCircle2 : variant === 'error' ? AlertCircle : variant === 'warning' ? AlertTriangle : Info;
  const variantClasses = {
    info: 'bg-[var(--surface-info-subtle,#eff6ff)] border-[var(--border-info-subtle,#bfdbfe)] text-[var(--text-info,#1e40af)]',
    success: 'bg-[var(--surface-success-subtle,#ecfdf5)] border-[var(--border-success-subtle,#a7f3d0)] text-[var(--text-success,#065f46)]',
    warning: 'bg-[var(--surface-warning-subtle,#fffbeb)] border-[var(--border-warning-subtle,#fde68a)] text-[var(--text-warning,#92400e)]',
    error: 'bg-[var(--surface-danger-subtle,#fef2f2)] border-[var(--border-danger-subtle,#fecaca)] text-[var(--text-danger,#991b1b)]',
  }[variant];

  return (
    <div
      role={isUrgent ? 'alert' : 'status'}
      className={\`ds-alert ds-alert--\${variant} flex items-start gap-3 p-3.5 rounded-[var(--radius-lg,8px)] border w-full min-w-[350px] max-w-md \${variantClasses} \${className}\`.trim()}
      {...props}
    >
      <IconComponent className="size-5 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="space-y-0.5">
        <div className="text-xs font-semibold">{title}</div>
        {description && <div className="text-xs opacity-90">{description}</div>}
      </div>
    </div>
  );
}`,
      html: `<div class="ds-alert ds-alert--success" role="status" style="min-width: 350px;">
  <span class="ds-alert__icon" aria-hidden="true">✓</span>
  <div class="ds-alert__content">
    <div class="ds-alert__title">Success Notification</div>
    <div class="ds-alert__description">Changes have been saved successfully to the system.</div>
  </div>
</div>`,
      css: `.ds-alert { display: flex; align-items: flex-start; gap: 12px; padding: 12px 16px; min-width: 350px; width: 100%; border-radius: var(--radius-lg, 8px); border: 1px solid transparent; font-size: 13px; }
.ds-alert__title { font-weight: 600; }
.ds-alert--info { background-color: var(--surface-info-subtle, #eff6ff); border-color: var(--border-info-subtle, #bfdbfe); color: var(--text-info, #1e40af); }
.ds-alert--success { background-color: var(--surface-success-subtle, #ecfdf5); border-color: var(--border-success-subtle, #a7f3d0); color: var(--text-success, #065f46); }
.ds-alert--warning { background-color: var(--surface-warning-subtle, #fffbeb); border-color: var(--border-warning-subtle, #fde68a); color: var(--text-warning, #92400e); }
.ds-alert--error { background-color: var(--surface-danger-subtle, #fef2f2); border-color: var(--border-danger-subtle, #fecaca); color: var(--text-danger, #991b1b); }`,
      types: `export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title: string;
  description?: string;
}`
    }
  }
];

// Update .data/specs/*.json
const themes = ['hightech', 'fintech', 'healthcare', 'modern', 'nexora', 'banking'];
themes.forEach(theme => {
  const p = path.resolve(__dirname, '../.data/specs/' + theme + '-design-system.json');
  if (fs.existsSync(p)) {
    const data = JSON.parse(fs.readFileSync(p, 'utf8'));
    data.components = sixComponents;
    fs.writeFileSync(p, JSON.stringify(data, null, 2), 'utf8');
    console.log('✅ Updated .data/specs/' + theme + '-design-system.json');
  }
});

// Update .data/components/*.json
themes.forEach(theme => {
  const p = path.resolve(__dirname, '../.data/components/' + theme + '-design-system.json');
  if (fs.existsSync(p)) {
    fs.writeFileSync(p, JSON.stringify(sixComponents, null, 2), 'utf8');
    console.log('✅ Updated .data/components/' + theme + '-design-system.json');
  }
});

// Update CANONICAL_COMPONENTS in packages/design-system-core/src/canonical-components.ts
const canonPath = path.resolve(__dirname, '../packages/design-system-core/src/canonical-components.ts');
if (fs.existsSync(canonPath)) {
  let canonContent = fs.readFileSync(canonPath, 'utf8');
  const exportPrefix = 'export const CANONICAL_COMPONENTS: ComponentSpecification[] = ';
  const prefixIdx = canonContent.indexOf(exportPrefix);
  if (prefixIdx !== -1) {
    const newCanonContent = canonContent.slice(0, prefixIdx + exportPrefix.length) +
      JSON.stringify(sixComponents, null, 2) + '\n';
    fs.writeFileSync(canonPath, newCanonContent, 'utf8');
    console.log('✅ Updated packages/design-system-core/src/canonical-components.ts with 6 components');
  }
}
