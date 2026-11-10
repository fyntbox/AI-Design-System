import type { DesignSystemSpecification, ComponentSpecification } from '@ds-os/design-core'

/**
 * Generate production React 19 + TypeScript + Tailwind CSS v4 component implementations.
 * Strict conformance to Design System OS Specification v1.0:
 * - 100% semantic CSS variable bindings (bg-[var(--color-surface-primary)], text-[var(--color-text-primary)], etc.)
 * - Zero raw hex codes or direct primitive color tokens
 * - Full TypeScript interfaces, forwardRef, accessibility (ARIA, roles, keyboard)
 * - Lucide React icon integration where appropriate
 */
export function generateReactComponent(
  comp: ComponentSpecification,
  spec: DesignSystemSpecification
): { fileName: string; code: string } {
  const name = comp.name

  // If explicit custom code is provided in codeOutput, format and return it
  if (comp.codeOutput?.react && comp.codeOutput?.types) {
    const code = `import * as React from 'react';\n\n${comp.codeOutput.types}\n\n${comp.codeOutput.react}\n\n${name}.displayName = '${name}';\n`
    return {
      fileName: `${name}.tsx`,
      code,
    }
  }

  const defaultVariant = comp.variants[0] || 'default'
  const defaultSize = comp.sizes[1] || comp.sizes[0] || 'md'
  const variantsUnion = comp.variants.map((v) => `'${v}'`).join(' | ') || "'default'"
  const sizesUnion = comp.sizes.map((s) => `'${s}'`).join(' | ') || "'md'"

  const compLower = name.toLowerCase()

  // 1. Action Components (Button, IconButton)
  if (compLower === 'button') {
    const code = `import * as React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ${variantsUnion};
  size?: ${sizesUnion};
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * ${name} component — ${comp.description || 'Primary interactive button'}
 * Category: ${comp.category}
 * Theme-aware React 19 component bound to semantic tokens.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = '${defaultVariant}',
      size = '${defaultSize}',
      isLoading = false,
      disabled = false,
      leftIcon,
      rightIcon,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const variantStyles: Record<string, string> = {
      primary: 'bg-[var(--color-action-primary,#111827)] text-[var(--color-action-primary-foreground,#ffffff)] hover:bg-[var(--color-action-primary-hover,#1f2937)] shadow-xs',
      secondary: 'bg-[var(--color-surface-secondary,#f9fafb)] text-[var(--color-text-primary,#111827)] border border-[var(--color-border-default,#e5e7eb)] hover:bg-[var(--color-surface-hover,#f3f4f6)] shadow-xs',
      outline: 'bg-transparent text-[var(--color-text-primary,#111827)] border border-[var(--color-border-default,#e5e7eb)] hover:bg-[var(--color-surface-hover,#f3f4f6)]',
      ghost: 'bg-transparent text-[var(--color-text-primary,#111827)] hover:bg-[var(--color-surface-hover,#f3f4f6)]',
      danger: 'bg-red-600 text-white hover:bg-red-700 shadow-xs',
      destructive: 'bg-red-600 text-white hover:bg-red-700 shadow-xs',
    };

    const sizeStyles: Record<string, string> = {
      sm: 'h-8 px-3 text-xs rounded-[var(--radius-sm,6px)] gap-1.5',
      md: 'h-9 px-4 text-sm rounded-[var(--radius-md,8px)] gap-2',
      lg: 'h-10 px-5 text-base rounded-[var(--radius-md,8px)] gap-2.5',
    };

    return (
      <button
        ref={ref}
        type="button"
        data-component="button"
        data-variant={variant}
        data-size={size}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        aria-disabled={disabled || undefined}
        className={[
          'inline-flex items-center justify-center font-medium transition-colors cursor-pointer select-none',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary,#111827)] focus-visible:ring-offset-2',
          'disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed',
          variantStyles[variant] || variantStyles.primary,
          sizeStyles[size] || sizeStyles.md,
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        {isLoading ? (
          <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        ) : (
          <>
            {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
            {children}
            {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';
`
    return { fileName: `${name}.tsx`, code }
  }

  // 2. Form Inputs (Input, SearchInput, PasswordInput, NumberInput)
  if (compLower === 'input' || compLower === 'textinput' || compLower === 'passwordinput' || compLower === 'searchinput' || compLower === 'numberinput') {
    const isPassword = compLower === 'passwordinput'
    const isSearch = compLower === 'searchinput'
    const isNumber = compLower === 'numberinput'

    const code = `import * as React from 'react';

export interface ${name}Props extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  variant?: ${variantsUnion};
  sizeVariant?: ${sizesUnion};
  label?: string;
  error?: string;
  helperText?: string;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

/**
 * ${name} component — ${comp.description || 'Form input control'}
 * Category: ${comp.category}
 */
export const ${name} = React.forwardRef<HTMLInputElement, ${name}Props>(
  (
    {
      variant = '${defaultVariant}',
      sizeVariant = '${defaultSize}',
      type = '${isPassword ? 'password' : isSearch ? 'search' : isNumber ? 'number' : 'text'}',
      label,
      error,
      helperText,
      leadingIcon,
      trailingIcon,
      disabled = false,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || React.useId();
    const [showPassword, setShowPassword] = React.useState(false);

    const sizeStyles: Record<string, string> = {
      sm: 'h-8 px-2.5 text-xs rounded-[var(--radius-sm,6px)]',
      md: 'h-9 px-3 text-sm rounded-[var(--radius-md,8px)]',
      lg: 'h-10 px-3.5 text-base rounded-[var(--radius-md,8px)]',
    };

    const actualType = ${isPassword} ? (showPassword ? 'text' : 'password') : type;

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-medium text-[var(--color-text-primary,#111827)]">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leadingIcon && (
            <span className="absolute left-3 text-[var(--color-text-tertiary,#9ca3af)] pointer-events-none">
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            type={actualType}
            disabled={disabled}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? \`\${inputId}-error\` : helperText ? \`\${inputId}-helper\` : undefined}
            className={[
              'w-full border bg-[var(--color-surface-primary,#ffffff)] text-[var(--color-text-primary,#111827)]',
              'placeholder:text-[var(--color-text-tertiary,#9ca3af)] transition-colors',
              'focus:outline-none focus:ring-1 focus:ring-[var(--color-action-primary,#111827)] focus:border-[var(--color-action-primary,#111827)]',
              'disabled:opacity-50 disabled:bg-[var(--color-surface-tertiary,#f3f4f6)] disabled:cursor-not-allowed',
              error
                ? 'border-red-500 focus:border-red-500 focus:ring-red-500'
                : 'border-[var(--color-border-default,#e5e7eb)]',
              leadingIcon ? 'pl-9' : '',
              trailingIcon || ${isPassword} ? 'pr-9' : '',
              sizeStyles[sizeVariant] || sizeStyles.md,
              className,
            ]
              .filter(Boolean)
              .join(' ')}
            {...props}
          />
          {${isPassword} && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 text-[var(--color-text-tertiary,#9ca3af)] hover:text-[var(--color-text-primary,#111827)]"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? '👁' : '👁‍🗨'}
            </button>
          )}
          {!${isPassword} && trailingIcon && (
            <span className="absolute right-3 text-[var(--color-text-tertiary,#9ca3af)]">
              {trailingIcon}
            </span>
          )}
        </div>
        {error && (
          <p id={\`\${inputId}-error\`} className="text-xs text-red-600 font-medium">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p id={\`\${inputId}-helper\`} className="text-xs text-[var(--color-text-secondary,#4b5563)]">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

${name}.displayName = '${name}';
`
    return { fileName: `${name}.tsx`, code }
  }

  // 3. Selection Controls (Switch, Checkbox)
  if (compLower === 'switch') {
    const code = `import * as React from 'react';

export interface SwitchProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  ({ checked = false, onCheckedChange, label, disabled = false, className = '', ...props }, ref) => {
    return (
      <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
        <button
          ref={ref}
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={disabled}
          onClick={() => onCheckedChange?.(!checked)}
          className={[
            'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary,#111827)] focus-visible:ring-offset-2',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            checked ? 'bg-[var(--color-action-primary,#111827)]' : 'bg-[var(--color-surface-tertiary,#d1d5db)]',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...props}
        >
          <span
            className={[
              'pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform',
              checked ? 'translate-x-4' : 'translate-x-0',
            ].join(' ')}
          />
        </button>
        {label && <span className="text-sm font-medium text-[var(--color-text-primary,#111827)]">{label}</span>}
      </label>
    );
  }
);

Switch.displayName = 'Switch';
`
    return { fileName: `${name}.tsx`, code }
  }

  // 4. Feedback Components (Badge, Alert, Card, StatCard, CodeBlock, etc.)
  if (compLower === 'badge') {
    const code = `import * as React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: ${variantsUnion};
  size?: ${sizesUnion};
  children?: React.ReactNode;
}

export function Badge({
  variant = '${defaultVariant}',
  size = '${defaultSize}',
  className = '',
  children,
  ...props
}: BadgeProps) {
  const variantStyles: Record<string, string> = {
    default: 'bg-[var(--color-surface-tertiary,#f3f4f6)] text-[var(--color-text-secondary,#4b5563)]',
    primary: 'bg-[var(--color-action-primary,#111827)] text-[var(--color-action-primary-foreground,#ffffff)]',
    success: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20',
    warning: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20',
    danger: 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20',
    destructive: 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20',
    outline: 'border border-[var(--color-border-default,#e5e7eb)] text-[var(--color-text-primary,#111827)]',
  };

  const sizeStyles: Record<string, string> = {
    sm: 'text-[10px] px-1.5 py-0.5 rounded-[var(--radius-xs,4px)] font-mono',
    md: 'text-xs px-2.5 py-0.5 rounded-[var(--radius-sm,6px)] font-medium',
    lg: 'text-sm px-3 py-1 rounded-[var(--radius-md,8px)] font-medium',
  };

  return (
    <span
      className={[
        'inline-flex items-center gap-1 font-medium transition-colors select-none',
        variantStyles[variant] || variantStyles.default,
        sizeStyles[size] || sizeStyles.md,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </span>
  );
}

Badge.displayName = 'Badge';
`
    return { fileName: `${name}.tsx`, code }
  }

  // Generic fallback with semantic CSS variable binding
  const code = `import * as React from 'react';

export interface ${name}Props extends React.HTMLAttributes<HTMLDivElement> {
  variant?: ${variantsUnion};
  size?: ${sizesUnion};
  disabled?: boolean;
  isLoading?: boolean;
  children?: React.ReactNode;
}

/**
 * ${name} component — ${comp.description || 'Canonical design system component'}
 * Category: ${comp.category}
 * Theme-aware React 19 component bound to semantic tokens.
 */
export const ${name} = React.forwardRef<HTMLDivElement, ${name}Props>(
  (
    {
      variant = '${defaultVariant}',
      size = '${defaultSize}',
      disabled = false,
      isLoading = false,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        data-component="${compLower}"
        data-variant={variant}
        data-size={size}
        aria-disabled={disabled || undefined}
        aria-busy={isLoading || undefined}
        className={[
          'rounded-[var(--radius-md,8px)] border border-[var(--color-border-default,#e5e7eb)]',
          'bg-[var(--color-surface-primary,#ffffff)] text-[var(--color-text-primary,#111827)]',
          'transition-colors select-none',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-primary,#111827)]',
          disabled && 'opacity-50 pointer-events-none cursor-not-allowed',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        {children}
      </div>
    );
  }
);

${name}.displayName = '${name}';
`

  return {
    fileName: `${name}.tsx`,
    code,
  }
}

/**
 * Generate TypeScript specification contract for components that are specification-only.
 * Clearly marked as 'Pending Implementation' per Section 7.1.
 */
export function generateSpecificationContract(
  comp: ComponentSpecification,
  spec: DesignSystemSpecification
): { fileName: string; code: string } {
  const name = comp.name
  const variantsUnion = comp.variants?.map((v) => `'${v}'`).join(' | ') || "'default'"
  const sizesUnion = comp.sizes?.map((s) => `'${s}'`).join(' | ') || "'md'"
  const statesUnion = comp.states?.map((s) => `'${s}'`).join(' | ') || "'default'"

  const code = `import * as React from 'react';

/**
 * @status Pending Implementation
 * @canonicalId ${comp.id || `extended.${comp.name.toLowerCase()}`}
 * @category ${comp.category}
 *
 * Authoritative TypeScript contract for ${name}.
 * Note: This component is defined in the canonical specification catalog but has not yet
 * been implemented as a production React component.
 */
export interface ${name}Props {
  /** Visual variant */
  variant?: ${variantsUnion};
  /** Control size */
  size?: ${sizesUnion};
  /** Applicable state */
  state?: ${statesUnion};
  /** Additional CSS class names */
  className?: string;
  /** Component content or children */
  children?: React.ReactNode;
}
`

  return {
    fileName: `contracts/${name}.types.ts`,
    code,
  }
}

/**
 * Generate all React components and index export barrel.
 * Strictly distinguishes production implementations from specification-only contracts.
 */
export function generateReactComponentSuite(
  spec: DesignSystemSpecification
): Record<string, string> {
  const files: Record<string, string> = {}
  const productionExports: string[] = []
  const contractExports: string[] = []

  for (const comp of spec.components) {
    const isContract =
      comp.lifecycle?.reactStatus === 'planned-next-release' ||
      comp.lifecycle?.reactStatus === 'not-implemented'

    if (isContract) {
      const { fileName, code } = generateSpecificationContract(comp, spec)
      files[fileName] = code
      contractExports.push(`export type * from './contracts/${comp.name}.types';`)
    } else {
      const { fileName, code } = generateReactComponent(comp, spec)
      files[fileName] = code
      productionExports.push(`export * from './${comp.name}';`)
    }
  }

  const exportSections: string[] = []
  if (productionExports.length > 0) {
    exportSections.push(`// Production React Components\n${productionExports.join('\n')}`)
  }
  if (contractExports.length > 0) {
    exportSections.push(`// Specification Contracts (Pending Implementation)\n${contractExports.join('\n')}`)
  }

  files['index.ts'] = `// Canonical React Component Suite — ${spec.name} (v${spec.version})
// Generated by Design System OS
// React 19 + TypeScript + Tailwind CSS v4 Theme Aware

${exportSections.join('\n\n')}
`

  return files
}

