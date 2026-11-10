import React, { forwardRef } from 'react';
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
        className={`ds-input ds-input--${variant} ${isError ? 'ds-input--error' : ''} ${className}`.trim()}
        {...props}
      />
    </div>
  );
});
