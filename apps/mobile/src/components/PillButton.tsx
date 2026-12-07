import { Check, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { tokens } from '../theme/tokens';
import { Text } from './Text';

export interface PillButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  label: string;
  icon?: LucideIcon;
  /** When set, the pill is a toggle: filled with `selectedColor` and shows a tick when selected. */
  selected?: boolean;
  selectedColor?: string;
}

/** Figma › Pill button: 44pt secondary action and binary-choice control. */
export function PillButton({
  label,
  icon: Icon,
  selected,
  selectedColor,
  ...rest
}: PillButtonProps) {
  const isToggle = selected !== undefined;
  const on = !!selected;
  const LeadingIcon = on ? Check : Icon;
  return (
    <Pressable
      accessibilityRole={isToggle ? 'checkbox' : 'button'}
      accessibilityState={isToggle ? { checked: on } : undefined}
      {...rest}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: on
            ? (selectedColor ?? tokens.color.action.activePill)
            : tokens.color.surface.card,
          borderColor: on ? tokens.color.border.strong : tokens.color.border.control,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      {LeadingIcon && (
        <LeadingIcon size={18} color={tokens.color.icon.default} strokeWidth={2.25} />
      )}
      <Text variant="labelM">{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: tokens.size.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.space[2],
    paddingHorizontal: tokens.space[4],
    borderRadius: tokens.radius.full,
    borderWidth: tokens.borderWidth.default,
  },
});
