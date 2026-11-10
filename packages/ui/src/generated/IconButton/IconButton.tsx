import React, { forwardRef } from 'react';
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
      className={`ds-icon-button ds-icon-button--${variant} ${className}`.trim()}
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
