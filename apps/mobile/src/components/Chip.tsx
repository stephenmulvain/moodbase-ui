import { Check } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { tokens } from '../theme/tokens';
import { Text } from './Text';

export interface ChipProps {
  label: string;
  selected: boolean;
  onToggle: () => void;
  /** Mood fill when selected. Without it, selected chips are ink with white text. */
  toneColor?: string;
}

/**
 * Figma › Emotion chip: multi-select. Selected chips keep a tick, so the state never relies on
 * colour alone.
 */
export function Chip({ label, selected, onToggle, toneColor }: ChipProps) {
  const inverse = selected && !toneColor;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      onPress={onToggle}
      style={({ pressed }) => [
        styles.base,
        selected
          ? {
              backgroundColor: toneColor ?? tokens.color.action.selected,
              borderColor: tokens.color.border.strong,
              paddingLeft: tokens.space[3],
            }
          : {
              backgroundColor: tokens.color.surface.card,
              borderColor: tokens.color.border.control,
            },
        { opacity: pressed ? 0.75 : 1 },
      ]}
    >
      {selected && (
        <Check
          size={16}
          strokeWidth={2.5}
          color={inverse ? tokens.color.action.onSelected : tokens.color.icon.default}
        />
      )}
      <Text
        variant="labelM"
        style={inverse ? { color: tokens.color.action.onSelected } : undefined}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: tokens.size.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: tokens.space[4],
    borderRadius: tokens.radius.full,
    borderWidth: 1,
  },
});
