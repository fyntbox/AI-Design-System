import React from 'react';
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
      className={`ds-alert ds-alert--${variant} ${className}`.trim()}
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
