import React from 'react';
import figma from '@figma/code-connect';
import { Button } from '../packages/ui/src/Button';

figma.connect(
  Button,
  'https://www.figma.com/design/FIGMA_FILE_KEY/Design-System?node-id=BUTTON_NODE_ID',
  {
    props: {
      variant: figma.enum('variant', {
        primary: 'primary',
        secondary: 'secondary',
        ghost: 'ghost',
      }),
      size: figma.enum('size', {
        sm: 'sm',
        md: 'md',
        lg: 'lg',
      }),
      disabled: figma.boolean('disabled'),
      loading: figma.boolean('loading'),
      label: figma.string('label'),
    },
    example: ({ variant, size, disabled, loading, label }) => (
      <Button variant={variant} size={size} disabled={disabled} loading={loading}>
        {label}
      </Button>
    ),
  }
);

