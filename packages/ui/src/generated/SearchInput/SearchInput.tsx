import React, { forwardRef } from 'react';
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
    <div className={`ds-search-container ds-search-container--${variant} ${className}`.trim()}>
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
