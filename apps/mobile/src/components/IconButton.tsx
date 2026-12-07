import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { tokens } from '../theme/tokens';

export interface IconButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  icon: LucideIcon;
  /** Required: icon-only buttons must say what they do, e.g. "Close". */
  accessibilityLabel: string;
  /** L = 48 (top bars), M = 44 (minimum touch target). */
  size?: 'l' | 'm';
}

/** Figma › Icon button: round, white, ink outline. */
export function IconButton({ icon: Icon, size = 'l', ...rest }: IconButtonProps) {
  const diameter = size === 'l' ? 48 : 44;
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={4}
      {...rest}
      style={({ pressed }) => [
        styles.base,
        { width: diameter, height: diameter, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Icon size={24} color={tokens.color.icon.default} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radius.full,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
});
