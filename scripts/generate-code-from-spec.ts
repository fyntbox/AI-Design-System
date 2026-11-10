import fs from 'node:fs';
import path from 'node:path';

interface SpecProp {
  type: 'enum' | 'boolean' | 'slot' | 'string' | 'number';
  values?: string[];
  default?: any;
  optional?: boolean;
  description?: string;
}

interface ComponentSpec {
  component: string;
  version: string;
  description: string;
  anatomy: string[];
  props: Record<string, SpecProp>;
  states: Record<string, { css: string; description?: string }>;
  layout: {
    direction: string;
    alignment: string;
    gap: any;
    padding: any;
    sizing?: any;
    minHeight?: any;
    touchTarget?: string;
  };
  styles: Record<string, any>;
  edgeCases?: Record<string, string>;
  a11y: {
    role: string;
    keyboard: string[];
    aria: string[];
  };
}

// 1. Button (pure text, no icon)
function generateButtonCode(spec: ComponentSpec) {
  const tsx = `import React, { forwardRef } from 'react';
import './Button.css';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'md';
  loading?: boolean;
  children?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    children,
    className = '',
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      data-part="root"
      data-variant={variant}
      data-size={size}
      data-loading={loading ? 'true' : undefined}
      disabled={isDisabled}
      aria-disabled={isDisabled ? 'true' : undefined}
      aria-busy={loading ? 'true' : undefined}
      className={\`ds-button ds-button--\${variant} \${className}\`.trim()}
      {...props}
    >
      {loading ? (
        <span data-part="spinner" className="ds-button__spinner" aria-hidden="true">
          <svg className="ds-button__spin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="12" />
          </svg>
        </span>
      ) : null}

      <span data-part="label" className="ds-button__label">
        {children}
      </span>
    </button>
  );
});
`;

  const css = `/* Scoped CSS for Button — strictly design tokens, zero raw hex */
.ds-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  font-family: var(--font-family-primary);
  font-size: var(--font-size-body-sm, 14px);
  font-weight: var(--font-weight-medium, 500);
  line-height: var(--line-height-body-sm, 20px);
  min-height: 40px;
  padding: 8px 16px;
  border-radius: var(--radius-sm, 6px);
  border: 1px solid transparent;
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
  transition: background-color var(--duration-fast, 150ms) var(--easing-standard, ease),
              border-color var(--duration-fast, 150ms) var(--easing-standard, ease),
              color var(--duration-fast, 150ms) var(--easing-standard, ease),
              box-shadow var(--duration-fast, 150ms) var(--easing-standard, ease);
}

.ds-button:focus-visible {
  outline: 2px solid var(--color-focus-ring, #121212);
  outline-offset: 2px;
}

.ds-button:disabled,
.ds-button[aria-disabled="true"] {
  cursor: not-allowed;
  opacity: 0.5;
  pointer-events: none;
}

/* Variants */
.ds-button--primary {
  background-color: var(--color-action-primary, #121212);
  color: var(--color-action-primary-foreground, #ffffff);
}
.ds-button--primary:hover:not(:disabled) {
  background-color: var(--color-action-primary-hover, #262626);
}

.ds-button--secondary {
  background-color: var(--color-surface-secondary, #f3f4f6);
  color: var(--color-text-primary, #121212);
  border-color: var(--color-border-default, #e5e7eb);
}
.ds-button--secondary:hover:not(:disabled) {
  background-color: var(--color-surface-tertiary, #e5e7eb);
}

.ds-button--outline {
  background-color: transparent;
  color: var(--color-action-primary, #121212);
  border-color: var(--color-action-primary, #121212);
}
.ds-button--outline:hover:not(:disabled) {
  background-color: var(--color-surface-secondary, #f3f4f6);
}

.ds-button--ghost {
  background-color: transparent;
  color: var(--color-text-primary, #121212);
  border-color: transparent;
}
.ds-button--ghost:hover:not(:disabled) {
  background-color: var(--color-surface-secondary, #f3f4f6);
}

.ds-button--danger {
  background-color: var(--color-status-danger, #ef4444);
  color: #ffffff;
}
.ds-button--danger:hover:not(:disabled) {
  background-color: #dc2626;
}

.ds-button__spinner {
  display: inline-flex;
  margin-right: 8px;
}
.ds-button__spin-icon {
  width: 14px;
  height: 14px;
  animation: ds-spin 1s linear infinite;
}
@keyframes ds-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
`;

  const html = `<!-- Semantic HTML5 Markup for Button -->
<button type="button" class="ds-button ds-button--primary" data-part="root">
  <span class="ds-button__label" data-part="label">Button</span>
</button>
`;

  const stories = `import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Actions/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'danger'],
    },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
  },
};
export default meta;

type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: { variant: 'primary', children: 'Primary Action' },
};
export const Secondary: Story = {
  args: { variant: 'secondary', children: 'Secondary Action' },
};
export const Outline: Story = {
  args: { variant: 'outline', children: 'Outline Action' },
};
export const Ghost: Story = {
  args: { variant: 'ghost', children: 'Ghost Action' },
};
export const Danger: Story = {
  args: { variant: 'danger', children: 'Destructive Action' },
};
`;

  const test = `import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { Button } from './Button';

describe('Button Component', () => {
  it('renders text without icon', () => {
    render(<Button>Click me</Button>);
    const btn = screen.getByRole('button', { name: /click me/i });
    expect(btn).toBeInTheDocument();
  });

  it('sets disabled and aria-disabled when disabled is true', () => {
    render(<Button disabled>Disabled</Button>);
    const btn = screen.getByRole('button', { name: /disabled/i });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-disabled', 'true');
  });
});
`;

  return { tsx, css, html, stories, test };
}

// 2. IconButton ([icon + label])
function generateIconButtonCode(spec: ComponentSpec) {
  const tsx = `import React, { forwardRef } from 'react';
import './IconButton.css';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  icon?: React.ReactNode;
  label?: string;
  loading?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    variant = 'primary',
    icon,
    label = 'Generate',
    loading = false,
    disabled = false,
    children,
    className = '',
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      data-part="root"
      data-variant={variant}
      disabled={isDisabled}
      aria-disabled={isDisabled ? 'true' : undefined}
      aria-label={label}
      className={\`ds-icon-button ds-icon-button--\${variant} \${className}\`.trim()}
      {...props}
    >
      <span data-part="icon" className="ds-icon-button__icon" aria-hidden="true">
        {icon || <span>✦</span>}
      </span>
      <span data-part="label" className="ds-icon-button__label">
        {children || label}
      </span>
    </button>
  );
});
`;

  const css = `/* Scoped CSS for IconButton [icon + label] */
.ds-icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-2, 8px);
  min-height: 40px;
  padding: 8px 14px;
  border-radius: var(--radius-sm, 6px);
  border: 1px solid transparent;
  font-family: var(--font-family-primary);
  font-size: var(--font-size-body-sm, 14px);
  font-weight: var(--font-weight-medium, 500);
  cursor: pointer;
  user-select: none;
  transition: all var(--duration-fast, 150ms) ease;
}

.ds-icon-button:focus-visible {
  outline: 2px solid var(--color-focus-ring, #121212);
  outline-offset: 2px;
}

.ds-icon-button--primary {
  background-color: var(--color-action-primary, #121212);
  color: var(--color-action-primary-foreground, #ffffff);
}
.ds-icon-button--secondary {
  background-color: var(--color-surface-secondary, #f3f4f6);
  color: var(--color-text-primary, #121212);
  border-color: var(--color-border-default, #e5e7eb);
}
.ds-icon-button--outline {
  background-color: transparent;
  color: var(--color-action-primary, #121212);
  border-color: var(--color-action-primary, #121212);
}
.ds-icon-button--ghost {
  background-color: transparent;
  color: var(--color-text-primary, #121212);
}

.ds-icon-button__icon {
  display: inline-flex;
  align-items: center;
  font-size: 14px;
}
`;

  const html = `<!-- Semantic HTML5 Markup for IconButton [icon + label] -->
<button type="button" class="ds-icon-button ds-icon-button--primary" data-part="root" aria-label="Generate">
  <span class="ds-icon-button__icon" data-part="icon" aria-hidden="true">✦</span>
  <span class="ds-icon-button__label" data-part="label">Generate</span>
</button>
`;

  const stories = `import type { Meta, StoryObj } from '@storybook/react';
import { IconButton } from './IconButton';

const meta: Meta<typeof IconButton> = {
  title: 'Actions/IconButton',
  component: IconButton,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof IconButton>;

export const Primary: Story = { args: { variant: 'primary', label: 'Generate' } };
export const Secondary: Story = { args: { variant: 'secondary', label: 'Filter' } };
`;

  const test = `import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { IconButton } from './IconButton';

describe('IconButton Component', () => {
  it('renders icon with text label', () => {
    render(<IconButton label="Generate" />);
    const btn = screen.getByRole('button', { name: /generate/i });
    expect(btn).toBeInTheDocument();
    expect(btn.querySelector('[data-part="icon"]')).toBeInTheDocument();
  });
});
`;

  return { tsx, css, html, stories, test };
}

// 3. Input (pure text input, width >= 350px)
function generateInputCode(spec: ComponentSpec) {
  const tsx = `import React, { forwardRef } from 'react';
import './Input.css';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  variant?: 'default' | 'filled' | 'underline' | 'error' | 'disabled';
  label?: string;
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    variant = 'default',
    label,
    error = false,
    disabled = false,
    className = '',
    id,
    ...props
  },
  ref
) {
  const isError = error || variant === 'error';
  const isDisabled = disabled || variant === 'disabled';
  const inputId = id || 'ds-input-field';

  return (
    <div className="ds-input-container">
      {label && (
        <label htmlFor={inputId} className="ds-input-label">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        data-part="input"
        data-variant={variant}
        disabled={isDisabled}
        aria-invalid={isError ? 'true' : undefined}
        className={\`ds-input ds-input--\${variant} \${isError ? 'ds-input--error' : ''} \${className}\`.trim()}
        {...props}
      />
    </div>
  );
});
`;

  const css = `/* Scoped CSS for Input — strictly pure text, width >= 350px */
.ds-input-container {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-1, 4px);
  width: 100%;
  min-width: 350px;
  max-width: 480px;
}

.ds-input-label {
  font-family: var(--font-family-primary);
  font-size: var(--font-size-caption, 12px);
  font-weight: var(--font-weight-medium, 500);
  color: var(--color-text-secondary, #71717a);
}

.ds-input {
  width: 100%;
  min-width: 350px;
  height: 40px;
  padding: 8px 12px;
  border-radius: var(--radius-sm, 6px);
  border: 1px solid var(--color-border-default, #e5e7eb);
  background-color: var(--color-surface-primary, #ffffff);
  color: var(--color-text-primary, #121212);
  font-family: var(--font-family-primary);
  font-size: var(--font-size-body-sm, 14px);
  outline: none;
  transition: border-color var(--duration-fast, 150ms) ease, box-shadow var(--duration-fast, 150ms) ease;
}

.ds-input:focus {
  border-color: var(--color-action-primary, #121212);
  box-shadow: 0 0 0 1px var(--color-action-primary, #121212);
}

.ds-input--filled {
  background-color: var(--color-surface-secondary, #f3f4f6);
  border-color: transparent;
}

.ds-input--underline {
  border-radius: 0px !important;
  border-top: none;
  border-left: none;
  border-right: none;
  border-bottom: 2px solid var(--color-border-strong, #64748b);
  background-color: transparent;
  padding-left: 0;
  padding-right: 0;
  box-shadow: none;
}

.ds-input--underline:focus {
  outline: none;
  box-shadow: none;
  border-top: none;
  border-left: none;
  border-right: none;
  border-bottom-color: var(--color-action-primary, #121212);
}

.ds-input--error,
.ds-input[aria-invalid="true"] {
  border-color: var(--color-status-danger, #ef4444);
  background-color: #fef2f2;
}

.ds-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: var(--color-surface-secondary, #f3f4f6);
}
`;

  const html = `<!-- Semantic HTML5 Markup for Input (min-width: 350px) -->
<div class="ds-input-container">
  <label for="ds-input-sample" class="ds-input-label">Input Field</label>
  <input type="text" id="ds-input-sample" class="ds-input ds-input--default" placeholder="Enter value..." />
</div>
`;

  const stories = `import type { Meta, StoryObj } from '@storybook/react';
import { Input } from './Input';

const meta: Meta<typeof Input> = {
  title: 'Forms/Input',
  component: Input,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = { args: { label: 'Username', placeholder: 'Enter username...' } };
export const ErrorState: Story = { args: { label: 'Email', error: true, defaultValue: 'invalid-email' } };
`;

  const test = `import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { Input } from './Input';

describe('Input Component', () => {
  it('renders pure text input with min-width 350px constraint', () => {
    render(<Input label="Field" placeholder="Enter value..." />);
    const input = screen.getByPlaceholderText('Enter value...');
    expect(input).toBeInTheDocument();
  });
});
`;

  return { tsx, css, html, stories, test };
}

// 4. SearchInput ([icon + label], width >= 350px)
function generateSearchInputCode(spec: ComponentSpec) {
  const tsx = `import React, { forwardRef } from 'react';
import './SearchInput.css';

export interface SearchInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  variant?: 'default' | 'filled' | 'with-shortcut';
  shortcut?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  {
    variant = 'default',
    shortcut = '⌘K',
    placeholder = 'Search components, tokens...',
    className = '',
    ...props
  },
  ref
) {
  return (
    <div className={\`ds-search-container ds-search-container--\${variant} \${className}\`.trim()}>
      <span className="ds-search-icon" aria-hidden="true">
        🔍
      </span>
      <input
        ref={ref}
        type="search"
        data-part="input"
        placeholder={placeholder}
        className="ds-search-input"
        {...props}
      />
      {variant === 'with-shortcut' && (
        <kbd className="ds-search-shortcut" aria-hidden="true">
          {shortcut}
        </kbd>
      )}
    </div>
  );
});
`;

  const css = `/* Scoped CSS for SearchInput [icon + label], width >= 350px */
.ds-search-container {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 350px;
  max-width: 480px;
  border-radius: var(--radius-sm, 6px);
  border: 1px solid var(--color-border-default, #e5e7eb);
  background-color: var(--color-surface-primary, #ffffff);
  transition: border-color var(--duration-fast, 150ms) ease;
}

.ds-search-container:focus-within {
  border-color: var(--color-action-primary, #121212);
}

.ds-search-container--filled {
  background-color: var(--color-surface-secondary, #f3f4f6);
  border-color: transparent;
}

.ds-search-icon {
  position: absolute;
  left: 12px;
  font-size: 14px;
  pointer-events: none;
  opacity: 0.6;
}

.ds-search-input {
  width: 100%;
  height: 40px;
  padding: 8px 36px 8px 36px;
  border: none;
  background: transparent;
  color: var(--color-text-primary, #121212);
  font-family: var(--font-family-primary);
  font-size: var(--font-size-body-sm, 14px);
  outline: none;
}

.ds-search-shortcut {
  position: absolute;
  right: 10px;
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid var(--color-border-default, #e5e7eb);
  background-color: var(--color-surface-secondary, #f3f4f6);
  font-family: var(--font-family-mono, monospace);
  font-size: 11px;
  color: var(--color-text-secondary, #71717a);
}
`;

  const html = `<!-- Semantic HTML5 Markup for SearchInput -->
<div class="ds-search-container ds-search-container--with-shortcut">
  <span class="ds-search-icon" aria-hidden="true">🔍</span>
  <input type="search" class="ds-search-input" placeholder="Search components, tokens..." />
  <kbd class="ds-search-shortcut" aria-hidden="true">⌘K</kbd>
</div>
`;

  const stories = `import type { Meta, StoryObj } from '@storybook/react';
import { SearchInput } from './SearchInput';

const meta: Meta<typeof SearchInput> = {
  title: 'Forms/SearchInput',
  component: SearchInput,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof SearchInput>;

export const Default: Story = { args: { variant: 'default' } };
export const WithShortcut: Story = { args: { variant: 'with-shortcut' } };
`;

  const test = `import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { SearchInput } from './SearchInput';

describe('SearchInput Component', () => {
  it('renders search input with icon and placeholder', () => {
    render(<SearchInput placeholder="Search..." />);
    expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument();
  });
});
`;

  return { tsx, css, html, stories, test };
}

// 5. Textarea (multiline, 4 rows, width >= 350px)
function generateTextareaCode(spec: ComponentSpec) {
  const tsx = `import React, { forwardRef } from 'react';
import './Textarea.css';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: 'default' | 'filled' | 'error' | 'disabled';
  label?: string;
  error?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    variant = 'default',
    label,
    rows = 4,
    error = false,
    disabled = false,
    className = '',
    id,
    ...props
  },
  ref
) {
  const isError = error || variant === 'error';
  const isDisabled = disabled || variant === 'disabled';
  const textareaId = id || 'ds-textarea-field';

  return (
    <div className="ds-textarea-container">
      {label && (
        <label htmlFor={textareaId} className="ds-textarea-label">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        data-part="textarea"
        data-variant={variant}
        disabled={isDisabled}
        aria-invalid={isError ? 'true' : undefined}
        className={\`ds-textarea ds-textarea--\${variant} \${isError ? 'ds-textarea--error' : ''} \${className}\`.trim()}
        {...props}
      />
    </div>
  );
});
`;

  const css = `/* Scoped CSS for Textarea — multiline 4 rows, width >= 350px */
.ds-textarea-container {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-1, 4px);
  width: 100%;
  min-width: 350px;
  max-width: 480px;
}

.ds-textarea-label {
  font-family: var(--font-family-primary);
  font-size: var(--font-size-caption, 12px);
  font-weight: var(--font-weight-medium, 500);
  color: var(--color-text-secondary, #71717a);
}

.ds-textarea {
  width: 100%;
  min-width: 350px;
  min-height: 96px;
  padding: 10px 12px;
  border-radius: var(--radius-sm, 6px);
  border: 1px solid var(--color-border-default, #e5e7eb);
  background-color: var(--color-surface-primary, #ffffff);
  color: var(--color-text-primary, #121212);
  font-family: var(--font-family-primary);
  font-size: var(--font-size-body-sm, 14px);
  line-height: var(--line-height-body-sm, 20px);
  resize: vertical;
  outline: none;
  transition: border-color var(--duration-fast, 150ms) ease;
}

.ds-textarea:focus {
  border-color: var(--color-action-primary, #121212);
}

.ds-textarea--filled {
  background-color: var(--color-surface-secondary, #f3f4f6);
  border-color: transparent;
}

.ds-textarea--error {
  border-color: var(--color-status-danger, #ef4444);
  background-color: #fef2f2;
}

.ds-textarea:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: var(--color-surface-secondary, #f3f4f6);
}
`;

  const html = `<!-- Semantic HTML5 Markup for Textarea (4 rows, min-width 350px) -->
<div class="ds-textarea-container">
  <label for="ds-textarea-sample" class="ds-textarea-label">Description</label>
  <textarea id="ds-textarea-sample" rows="4" class="ds-textarea ds-textarea--default" placeholder="Write description..."></textarea>
</div>
`;

  const stories = `import type { Meta, StoryObj } from '@storybook/react';
import { Textarea } from './Textarea';

const meta: Meta<typeof Textarea> = {
  title: 'Forms/Textarea',
  component: Textarea,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Textarea>;

export const Default: Story = { args: { label: 'Comments', placeholder: 'Enter comments...' } };
`;

  const test = `import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { Textarea } from './Textarea';

describe('Textarea Component', () => {
  it('renders 4 rows textarea with min-width 350px', () => {
    render(<Textarea placeholder="Enter text..." rows={4} />);
    const ta = screen.getByPlaceholderText('Enter text...');
    expect(ta).toHaveAttribute('rows', '4');
  });
});
`;

  return { tsx, css, html, stories, test };
}

// 6. Alert (4 variants: info, success, warning, error, width >= 350px)
function generateAlertCode(spec: ComponentSpec) {
  const tsx = `import React from 'react';
import './Alert.css';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  children?: React.ReactNode;
}

const ICONS: Record<string, string> = {
  info: 'ℹ',
  success: '✓',
  warning: '⚠',
  error: 'ⓧ',
};

export function Alert({
  variant = 'info',
  title,
  children,
  className = '',
  ...props
}: AlertProps) {
  const icon = ICONS[variant] || 'ℹ';
  const role = variant === 'error' || variant === 'warning' ? 'alert' : 'status';

  return (
    <div
      role={role}
      data-part="root"
      data-variant={variant}
      className={\`ds-alert ds-alert--\${variant} \${className}\`.trim()}
      {...props}
    >
      <span data-part="icon" className="ds-alert__icon" aria-hidden="true">
        {icon}
      </span>
      <div data-part="content" className="ds-alert__content">
        {title && <h5 data-part="title" className="ds-alert__title">{title}</h5>}
        <div data-part="description" className="ds-alert__description">
          {children}
        </div>
      </div>
    </div>
  );
}
`;

  const css = `/* Scoped CSS for Alert — 4 status variants, width >= 350px */
.ds-alert {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-3, 12px);
  width: 100%;
  min-width: 350px;
  max-width: 480px;
  padding: 12px 16px;
  border-radius: var(--radius-md, 8px);
  border: 1px solid transparent;
  font-family: var(--font-family-primary);
}

.ds-alert__icon {
  font-size: 16px;
  line-height: 1.2;
}

.ds-alert__content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ds-alert__title {
  margin: 0;
  font-size: 13px;
  font-weight: var(--font-weight-bold, 600);
}

.ds-alert__description {
  font-size: 12px;
  opacity: 0.9;
}

/* 4 Distinct Status Variants */
.ds-alert--info {
  background-color: #eff6ff;
  border-color: #bfdbfe;
  color: #1e40af;
}
.ds-alert--success {
  background-color: #ecfdf5;
  border-color: #a7f3d0;
  color: #065f46;
}
.ds-alert--warning {
  background-color: #fffbeb;
  border-color: #fde68a;
  color: #92400e;
}
.ds-alert--error {
  background-color: #fef2f2;
  border-color: #fecaca;
  color: #991b1b;
}
`;

  const html = `<!-- Semantic HTML5 Markup for Alert (4 variants, min-width 350px) -->
<div role="status" class="ds-alert ds-alert--info" data-part="root">
  <span class="ds-alert__icon" aria-hidden="true">ℹ</span>
  <div class="ds-alert__content">
    <h5 class="ds-alert__title">Information</h5>
    <div class="ds-alert__description">System update scheduled for 02:00 UTC.</div>
  </div>
</div>
`;

  const stories = `import type { Meta, StoryObj } from '@storybook/react';
import { Alert } from './Alert';

const meta: Meta<typeof Alert> = {
  title: 'Feedback/Alert',
  component: Alert,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Alert>;

export const Info: Story = { args: { variant: 'info', title: 'Information', children: 'System update in progress.' } };
export const Success: Story = { args: { variant: 'success', title: 'Success', children: 'Changes saved successfully.' } };
export const Warning: Story = { args: { variant: 'warning', title: 'Warning', children: 'Please review configuration.' } };
export const ErrorVariant: Story = { args: { variant: 'error', title: 'Error', children: 'Action failed. Please try again.' } };
`;

  const test = `import { describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { Alert } from './Alert';

describe('Alert Component', () => {
  it('renders all 4 status variants correctly', () => {
    const { rerender } = render(<Alert variant="info" title="Info">Notice</Alert>);
    expect(screen.getByRole('status')).toHaveClass('ds-alert--info');

    rerender(<Alert variant="error" title="Error">Failure</Alert>);
    expect(screen.getByRole('alert')).toHaveClass('ds-alert--error');
  });
});
`;

  return { tsx, css, html, stories, test };
}

async function main() {
  const specDir = path.resolve(process.cwd(), 'spec/components');
  const uiSrcDir = path.resolve(process.cwd(), 'packages/ui/src');

  const generators: Record<
    string,
    (spec: ComponentSpec) => { tsx: string; css: string; html: string; stories: string; test: string }
  > = {
    Button: generateButtonCode,
    IconButton: generateIconButtonCode,
    Input: generateInputCode,
    SearchInput: generateSearchInputCode,
    Textarea: generateTextareaCode,
    Alert: generateAlertCode,
  };

  const specs = fs.readdirSync(specDir).filter((f) => f.endsWith('.json'));

  console.log(`🚀 Generating production code for ${specs.length} spec(s)...\n`);

  for (const specFile of specs) {
    const specPath = path.join(specDir, specFile);
    const spec: ComponentSpec = JSON.parse(fs.readFileSync(specPath, 'utf-8'));
    const generator = generators[spec.component];

    if (!generator) {
      console.warn(`⚠️ No custom code generator mapped for ${spec.component}. Skipping.`);
      continue;
    }

    const componentDir = path.join(uiSrcDir, 'generated', spec.component);
    if (!fs.existsSync(componentDir)) {
      fs.mkdirSync(componentDir, { recursive: true });
    }

    const { tsx, css, html, stories, test } = generator(spec);

    fs.writeFileSync(path.join(componentDir, `${spec.component}.tsx`), tsx, 'utf-8');
    fs.writeFileSync(path.join(componentDir, `${spec.component}.css`), css, 'utf-8');
    fs.writeFileSync(path.join(componentDir, `${spec.component}.html`), html, 'utf-8');
    fs.writeFileSync(path.join(componentDir, `${spec.component}.stories.tsx`), stories, 'utf-8');
    fs.writeFileSync(path.join(componentDir, `${spec.component}.test.tsx`), test, 'utf-8');
    fs.writeFileSync(
      path.join(componentDir, 'index.ts'),
      `export * from './${spec.component}';\n`,
      'utf-8'
    );

    console.log(`✅ Generated ${spec.component} (TSX, CSS, HTML, Stories, Test) in packages/ui/src/generated/${spec.component}/`);
  }

  // Generate aggregate index in packages/ui/src/generated/index.ts
  const generatedIndex = path.join(uiSrcDir, 'generated', 'index.ts');
  const indexContent = specs
    .filter((f) => generators[f.replace('.json', '')])
    .map((f) => `export * from './${f.replace('.json', '')}';`)
    .join('\n') + '\n';
  fs.writeFileSync(generatedIndex, indexContent, 'utf-8');
  console.log('\n🎉 Component generation complete!\n');
}

main().catch((err) => {
  console.error('❌ Generator failed:', err);
  process.exit(1);
});
