import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { hardShadow } from '../theme/shadow';
import { tokens } from '../theme/tokens';
import { Text } from './Text';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  variant?: 'primary' | 'secondary';
  leadingIcon?: LucideIcon;
  trailingIcon?: LucideIcon;
}

/** Figma › Button: 60pt tall, Londrina label, lime primary with a hard ink shadow. */
export function Button({
  label,
  variant = 'primary',
  leadingIcon: Leading,
  trailingIcon: Trailing,
  disabled,
  ...rest
}: ButtonProps) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      {...rest}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: disabled
            ? tokens.color.surface.muted
            : primary
              ? tokens.color.action.primary
              : tokens.color.surface.card,
        },
        primary ? hardShadow('l', 2, pressed && !disabled) : { borderWidth: 2 },
      ]}
    >
      <View style={styles.content}>
        {Leading && <Leading size={28} color={tokens.color.icon.default} strokeWidth={2} />}
        <Text variant="headingM" style={{ color: tokens.color.action.onPrimary }}>
          {label}
        </Text>
        {Trailing && <Trailing size={28} color={tokens.color.icon.default} strokeWidth={2} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 60,
    borderRadius: 18,
    borderColor: tokens.color.border.strong,
    justifyContent: 'center',
    paddingHorizontal: tokens.space[5],
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.space[2],
  },
});
