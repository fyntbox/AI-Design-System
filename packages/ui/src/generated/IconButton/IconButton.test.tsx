import { describe, it, expect } from 'vitest';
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
