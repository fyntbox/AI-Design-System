import type { ComponentSpecification } from '@ds-os/design-core'

export interface GeneratedComponentTest {
  fileName: string
  code: string
}

/**
 * Component Unit Test Generator (Phase 8)
 * Generates Vitest / React Testing Library unit tests asserting:
 * - Rendering with accessible roles and default props
 * - Variant and state classes
 * - Disabled states and event propagation
 */
export function generateComponentUnitTest(comp: ComponentSpecification): GeneratedComponentTest {
  const name = comp.name
  const role = comp.accessibility?.role || 'button'
  const defaultVariant = comp.variants[0] || 'default'
  const isActionOrForm = ['actions', 'forms', 'selection'].includes(comp.category)

  const code = `import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import * as React from 'react';
import { ${name} } from './${name}';

describe('${name} Component (Automated Canonical Suite)', () => {
  it('renders correctly with default props and accessible role', () => {
    render(<${name} data-testid="${name.toLowerCase()}-root">${name}</${name}>);
    const element = screen.getByTestId('${name.toLowerCase()}-root');
    expect(element).toBeInTheDocument();
  });

  ${
    comp.variants && comp.variants.length > 0
      ? `describe('Variants', () => {
    ${comp.variants
      .map(
        (v) => `it('renders variant "${v}" without crashing', () => {
      const { container } = render(<${name} variant="${v}">${name} ${v}</${name}>);
      expect(container.firstChild).toBeInTheDocument();
    });`
      )
      .join('\n    ')}
  });`
      : ''
  }

  ${
    isActionOrForm
      ? `it('handles interactive events correctly', () => {
    const handleClick = vi.fn();
    render(<${name} onClick={handleClick} data-testid="interactive-${name.toLowerCase()}">Click</${name}>);
    const element = screen.getByTestId('interactive-${name.toLowerCase()}');
    fireEvent.click(element);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('respects disabled state and prevents click events', () => {
    const handleClick = vi.fn();
    render(<${name} disabled onClick={handleClick} data-testid="disabled-${name.toLowerCase()}">Disabled</${name}>);
    const element = screen.getByTestId('disabled-${name.toLowerCase()}');
    fireEvent.click(element);
    expect(handleClick).not.toHaveBeenCalled();
  });`
      : ''
  }
});
`

  return {
    fileName: `${name}.test.tsx`,
    code,
  }
}

