import React, { forwardRef } from 'react';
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
        className={`ds-textarea ds-textarea--${variant} ${isError ? 'ds-textarea--error' : ''} ${className}`.trim()}
        {...props}
      />
    </div>
  );
});
