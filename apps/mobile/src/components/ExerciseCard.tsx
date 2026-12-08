import { Clock, Play } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { lengthRange, type Exercise } from '../breathe/exercises';
import { hardShadow } from '../theme/shadow';
import { tokens } from '../theme/tokens';
import { BreathPattern } from './BreathPattern';
import { Text } from './Text';

/** Figma › Exercise card. The whole card is one button: "Start Box breathing, 1 to 4 minutes". */
export function ExerciseCard({
  exercise,
  onPress,
  title,
}: {
  exercise: Exercise;
  onPress: () => void;
  title?: string;
}) {
  const range = lengthRange(exercise);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Start ${title ?? exercise.name}, ${range.replace('–', ' to ')}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, hardShadow('m', 1.5, pressed)]}
    >
      <View style={styles.pattern}>
        <BreathPattern exercise={exercise} />
      </View>
      <View style={{ flex: 1, gap: tokens.space[1] }}>
        <Text variant="headingS">{title ?? exercise.name}</Text>
        <Text variant="caption" tone="secondary">
          {exercise.summary}
        </Text>
        <View style={styles.meta}>
          <Clock size={14} color={tokens.color.text.secondary} />
          <Text variant="labelXs" tone="secondary">
            {range}
          </Text>
          <View style={styles.rhythm}>
            <Text variant="labelS">{exercise.rhythm}</Text>
          </View>
        </View>
      </View>
      <View style={styles.play}>
        <Play size={22} color={tokens.color.icon.default} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
    padding: tokens.space[4],
    borderRadius: tokens.radius.xl,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  pattern: {
    width: 64,
    height: 64,
    borderRadius: tokens.radius.lg,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[1] },
  rhythm: {
    marginLeft: tokens.space[1],
    paddingHorizontal: tokens.space[2],
    paddingVertical: 2,
    borderRadius: tokens.radius.full,
    backgroundColor: tokens.color.surface.muted,
  },
  play: {
    width: 44,
    height: 44,
    borderRadius: tokens.radius.full,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
