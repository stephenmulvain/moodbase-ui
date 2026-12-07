import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { tokens, type TypeStyle } from '../theme/tokens';

type Tone = keyof typeof tokens.color.text;

export interface TextProps extends RNTextProps {
  /** A type style from the Figma foundations, e.g. `headingM`, `bodyS`, `labelM`. */
  variant?: TypeStyle;
  tone?: Tone;
}

/** Text that only uses the Moodbase type scale and text colours. Scales with Dynamic Type. */
export function Text({ variant = 'bodyM', tone = 'primary', style, ...rest }: TextProps) {
  return (
    <RNText
      {...rest}
      maxFontSizeMultiplier={2}
      style={[tokens.type[variant], { color: tokens.color.text[tone] }, style]}
    />
  );
}
