import React from 'react';
import figma from '@figma/code-connect';
import { Input } from '../packages/ui/src/Input';

figma.connect(
  Input,
  'https://www.figma.com/design/FIGMA_FILE_KEY/Design-System?node-id=INPUT_NODE_ID',
  {
    props: {
      variant: figma.enum('variant', {
        default: 'default',
        filled: 'filled',
        underline: 'underline',
      }),
      size: figma.enum('size', {
        sm: 'sm',
        md: 'md',
        lg: 'lg',
      }),
      disabled: figma.boolean('disabled'),
      readOnly: figma.boolean('readOnly'),
      error: figma.boolean('error'),
      placeholder: figma.string('placeholder'),
    },
    example: ({ variant, size, disabled, readOnly, error, placeholder }) => (
      <Input
        variant={variant}
        size={size}
        disabled={disabled}
        readOnly={readOnly}
        error={error}
        placeholder={placeholder}
      />
    ),
  }
);

