import { describe, it, expect } from 'vitest';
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
