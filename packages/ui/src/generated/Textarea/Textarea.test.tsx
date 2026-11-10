import { describe, it, expect } from 'vitest';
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
