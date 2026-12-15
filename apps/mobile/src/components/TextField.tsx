import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { tokens } from '../theme/tokens';
import { Text } from './Text';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  /** Always visible above the field. Placeholders are only for format hints. */
  label: string;
}

/** Figma › Text field: visible label, 52pt box, stronger outline once filled or focused. */
export function TextField({ label, value, onFocus, onBlur, ...rest }: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const strong = focused || !!value;
  return (
    <View style={styles.field}>
      <Text variant="labelM" nativeID={`${label}-label`}>
        {label}
      </Text>
      <TextInput
        {...rest}
        value={value}
        accessibilityLabel={label}
        placeholderTextColor={tokens.color.text.placeholder}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.box,
          tokens.type.bodyM,
          rest.multiline && styles.multiline,
          {
            borderWidth: strong ? 2 : tokens.borderWidth.default,
            borderColor: strong ? tokens.color.border.strong : tokens.color.text.placeholder,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: tokens.space[2] },
  box: {
    minHeight: 52,
    paddingHorizontal: tokens.space[4],
    paddingVertical: tokens.space[3],
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.surface.card,
    color: tokens.color.text.primary,
  },
  multiline: { minHeight: 104, textAlignVertical: 'top' },
});
