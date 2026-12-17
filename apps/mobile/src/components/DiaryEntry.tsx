import { Pressable, StyleSheet, View } from 'react-native';

import { areas as areaList } from '../areas';
import { formatTime } from '../diary/group';
import { feelingsPreview, notePreview } from '../diary/preview';
import { moods } from '../mood';
import type { CheckIn } from '../state/checkIns';
import { tokens } from '../theme/tokens';
import { MoodFace } from './MoodFace';
import { Text } from './Text';

const label = (key: string) => areaList.find((a) => a.key === key)?.label ?? key;

/** One line summarising the areas: "Tough: Partner · Good: Friends". */
export function summariseAreas(checkIn: CheckIn): string {
  const tough = checkIn.areas.filter((a) => a.rating === 'tough').map((a) => label(a.area));
  const good = checkIn.areas.filter((a) => a.rating === 'good').map((a) => label(a.area));
  return [
    tough.length ? `Tough: ${tough.join(', ')}` : '',
    good.length ? `Good: ${good.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

/**
 * Figma › Diary entry: mood tile, mood word, time, emotions, what happened and the start of the
 * note. Tapping opens the entry.
 */
export function DiaryEntry({
  checkIn,
  showDivider,
  onPress,
}: {
  checkIn: CheckIn;
  showDivider: boolean;
  onPress: () => void;
}) {
  const mood = moods[checkIn.mood];
  const summary = summariseAreas(checkIn);
  const tags = checkIn.areas.flatMap((a) => a.tags);
  const time = formatTime(checkIn.createdAt);
  const feelings = feelingsPreview(checkIn.feelings);
  const note = notePreview(checkIn.note);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[
        mood.label,
        time,
        feelings.replaceAll(' · ', ', '),
        summary,
        tags.join(', '),
        note,
      ]
        .filter(Boolean)
        .join('. ')}
      accessibilityHint="Opens this check-in"
      onPress={onPress}
      style={({ pressed }) => [styles.entry, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={styles.row}>
        <View style={[styles.tile, { backgroundColor: mood.color }]}>
          <MoodFace mood={checkIn.mood} size={38} accessible={false} />
        </View>
        <View style={styles.text}>
          <View style={styles.top}>
            <Text variant="headingS">{mood.label}</Text>
            <Text variant="caption" tone="secondary">
              {time}
            </Text>
          </View>
          {feelings ? (
            <Text variant="bodyS" tone="secondary">
              {feelings}
            </Text>
          ) : null}
          {summary ? (
            <Text variant="bodyS" tone="secondary">
              {summary}
            </Text>
          ) : null}
          {tags.length > 0 && (
            <Text variant="bodyS" numberOfLines={2}>
              {tags.join(' · ')}
            </Text>
          )}
          {note ? (
            <Text variant="bodyS" numberOfLines={2} style={styles.note}>
              {note}
            </Text>
          ) : null}
        </View>
      </View>
      {showDivider && <View style={styles.divider} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  entry: { paddingTop: tokens.space[3], gap: tokens.space[3] },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: tokens.space[3] },
  tile: {
    width: 48,
    height: 48,
    borderRadius: 16.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  note: { marginTop: 2 },
  divider: { height: 1, backgroundColor: tokens.color.border.subtle },
});
