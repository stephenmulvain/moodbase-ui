import { StyleSheet, View } from 'react-native';

import { moods, type MoodLevel } from '../mood';
import { tint } from '../theme/color';
import { hardShadow } from '../theme/shadow';
import { tokens } from '../theme/tokens';
import { MoodFace } from './MoodFace';
import { PillButton } from './PillButton';
import { Text } from './Text';

/** Figma › Check-in header card: "You're feeling Struggling" with a Change button. */
export function ChosenMood({ mood: level, onChange }: { mood: MoodLevel; onChange: () => void }) {
  const mood = moods[level];
  return (
    <View style={[styles.chosen, hardShadow('m', 1.5), { backgroundColor: tint(mood.color, 0.3) }]}>
      <View style={[styles.tile, { backgroundColor: mood.color }]}>
        <MoodFace mood={level} size={44} accessible={false} />
      </View>
      <View style={{ flex: 1 }} accessible accessibilityLabel={`You're feeling ${mood.label}`}>
        <Text variant="labelS" tone="secondary">
          You’re feeling
        </Text>
        <Text variant="headingL">{mood.label}</Text>
      </View>
      <PillButton label="Change" accessibilityHint="Pick a different mood" onPress={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  chosen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingLeft: 10,
    paddingRight: tokens.space[3],
    paddingVertical: 10,
    borderRadius: tokens.radius.lg,
    borderColor: tokens.color.border.strong,
  },
  tile: {
    width: 56,
    height: 56,
    borderRadius: 19,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
