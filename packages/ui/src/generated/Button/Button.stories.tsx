import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Actions/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'danger'],
    },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
  },
};
export default meta;

type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: { variant: 'primary', children: 'Primary Action' },
};
export const Secondary: Story = {
  args: { variant: 'secondary', children: 'Secondary Action' },
};
export const Outline: Story = {
  args: { variant: 'outline', children: 'Outline Action' },
};
export const Ghost: Story = {
  args: { variant: 'ghost', children: 'Ghost Action' },
};
export const Danger: Story = {
  args: { variant: 'danger', children: 'Destructive Action' },
};
