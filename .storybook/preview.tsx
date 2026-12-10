import type { Preview } from '@storybook/react-vite';
import '../src/styles/fonts.css';
import '../src/styles/tokens.css';
import '../src/styles/base.css';
import './preview.css';

/** Moodbase has one look, matched to Figma and the mobile app, so there is no theme switcher. */
const preview: Preview = {
  parameters: {
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    options: { storySort: { order: ['Foundations', ['Colors', 'Typography', 'Spacing'], '*'] } },
  },
};

export default preview;
