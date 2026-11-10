import React from 'react';
import figma from '@figma/code-connect';
import { Badge } from '../packages/ui/src/Badge';

figma.connect(
  Badge,
  'https://www.figma.com/design/FIGMA_FILE_KEY/Design-System?node-id=BADGE_NODE_ID',
  {
    props: {
      variant: figma.enum('variant', {
        neutral: 'neutral',
        success: 'success',
        warning: 'warning',
        error: 'error',
        info: 'info',
      }),
      tone: figma.enum('tone', {
        subtle: 'subtle',
        solid: 'solid',
        outline: 'outline',
      }),
      size: figma.enum('size', {
        sm: 'sm',
        md: 'md',
      }),
      label: figma.string('label'),
    },
    example: ({ variant, tone, size, label }) => (
      <Badge variant={variant} tone={tone} size={size}>
        {label}
      </Badge>
    ),
  }
);

