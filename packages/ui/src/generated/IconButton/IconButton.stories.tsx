import type { Meta, StoryObj } from '@storybook/react';
import { IconButton } from './IconButton';

const meta: Meta<typeof IconButton> = {
  title: 'Actions/IconButton',
  component: IconButton,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof IconButton>;

export const Primary: Story = { args: { variant: 'primary', label: 'Generate' } };
export const Secondary: Story = { args: { variant: 'secondary', label: 'Filter' } };
