import type { Meta, StoryObj } from '@storybook/react';
import { Input } from './Input';

const meta: Meta<typeof Input> = {
  title: 'Forms/Input',
  component: Input,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = { args: { label: 'Username', placeholder: 'Enter username...' } };
export const ErrorState: Story = { args: { label: 'Email', error: true, defaultValue: 'invalid-email' } };
