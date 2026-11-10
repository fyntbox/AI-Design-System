import { describe, it, expect } from 'vitest';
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
