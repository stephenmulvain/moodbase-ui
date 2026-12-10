import type { Meta, StoryObj } from '@storybook/react-vite';
import { ColorsPage, SpacingPage, TypographyPage } from './foundations';

const meta = {
  title: 'Foundations',
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    actions: { disable: true },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Colors: Story = {
  render: () => <ColorsPage />,
};

export const Typography: Story = {
  render: () => <TypographyPage />,
};

export const Spacing: Story = {
  render: () => <SpacingPage />,
};
