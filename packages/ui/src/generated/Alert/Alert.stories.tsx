import type { Meta, StoryObj } from '@storybook/react';
import { Alert } from './Alert';

const meta: Meta<typeof Alert> = {
  title: 'Feedback/Alert',
  component: Alert,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Alert>;

export const Info: Story = { args: { variant: 'info', title: 'Information', children: 'System update in progress.' } };
export const Success: Story = { args: { variant: 'success', title: 'Success', children: 'Changes saved successfully.' } };
export const Warning: Story = { args: { variant: 'warning', title: 'Warning', children: 'Please review configuration.' } };
export const ErrorVariant: Story = { args: { variant: 'error', title: 'Error', children: 'Action failed. Please try again.' } };
