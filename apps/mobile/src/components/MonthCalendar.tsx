import { router } from 'expo-router';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { countInMonth, latestOn, monthGrid, monthTitle } from '../home/stats';
import { moods } from '../mood';
import type { CheckIn } from '../state/checkIns';
import { hardShadow } from '../theme/shadow';
import { tokens } from '../theme/tokens';
import { MoodFace } from './MoodFace';
import { Text } from './Text';

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/**
 * Figma › Home – Monthly: the month as faces, one per day (the latest check-in that day).
 * Tapping a day opens that check-in in the Diary. Arrows move between months; never past now.
 */
export function MonthCalendar({ checkIns, now }: { checkIns: readonly CheckIn[]; now: Date }) {
  const [shown, setShown] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const atCurrent = shown.year === now.getFullYear() && shown.month === now.getMonth();
  const move = (delta: -1 | 1) =>
    setShown(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  const title = monthTitle(shown.year, shown.month);
  const count = countInMonth(checkIns, shown.year, shown.month);
  const today = now.toDateString();

  return (
    <View style={[styles.card, hardShadow('m', 1.5)]}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text variant="headingL" accessibilityRole="header" accessibilityLiveRegion="polite">
            {title}
          </Text>
          <Text variant="labelS" tone="secondary">
            {count} {count === 1 ? 'check-in' : 'check-ins'}
          </Text>
        </View>
        <Arrow label="Previous month" icon="prev" onPress={() => move(-1)} />
        <Arrow label="Next month" icon="next" disabled={atCurrent} onPress={() => move(1)} />
      </View>

      <View style={styles.row} importantForAccessibility="no-hide-descendants">
        {DAY_LETTERS.map((d, i) => (
          <View key={`${d}${String(i)}`} style={styles.cell}>
            <Text variant="labelXs" tone="secondary">
              {d}
            </Text>
          </View>
        ))}
      </View>

      {monthGrid(shown.year, shown.month).map((week, w) => (
        <View key={String(w)} style={styles.row}>
          {week.map((day, i) => {
            if (!day) return <View key={String(i)} style={styles.cell} />;
            const c = latestOn(checkIns, day);
            const isToday = day.toDateString() === today;
            const future = day > now && !isToday;
            const date = day.getDate();
            const spoken = `${title.split(' ')[0] ?? ''} ${String(date)}${isToday ? ', today' : ''}: ${c ? moods[c.mood].label : 'no check-in'}`;
            return (
              <View key={String(i)} style={styles.cell}>
                <Text
                  variant={isToday ? 'labelS' : 'labelXs'}
                  tone={isToday ? 'primary' : 'secondary'}
                  importantForAccessibility="no"
                >
                  {String(date)}
                </Text>
                {c ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={spoken}
                    accessibilityHint="Opens this check-in"
                    // 36pt tile, 44pt to the finger (cells are ~43pt wide, so 4pt each side).
                    hitSlop={4}
                    onPress={() => router.push({ pathname: '/diary/[id]', params: { id: c.id } })}
                    style={({ pressed }) => [
                      styles.tile,
                      { backgroundColor: moods[c.mood].color, opacity: pressed ? 0.7 : 1 },
                      isToday && styles.today,
                    ]}
                  >
                    <MoodFace mood={c.mood} size={isToday ? 27 : 29} accessible={false} />
                  </Pressable>
                ) : (
                  <View
                    accessible
                    accessibilityLabel={spoken}
                    style={[
                      styles.tile,
                      styles.empty,
                      future && styles.future,
                      isToday && styles.today,
                    ]}
                  />
                )}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function Arrow({
  label,
  icon,
  disabled,
  onPress,
}: {
  label: string;
  icon: 'prev' | 'next';
  disabled?: boolean;
  onPress: () => void;
}) {
  const Icon = icon === 'prev' ? ChevronLeft : ChevronRight;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.arrow, { opacity: disabled ? 0.35 : pressed ? 0.7 : 1 }]}
    >
      <Icon size={20} color={tokens.color.icon.default} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: tokens.space[2],
    padding: tokens.space[5],
    borderRadius: tokens.radius.xl,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[2],
    marginBottom: tokens.space[2],
  },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', gap: 2 },
  tile: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  today: { borderWidth: 2.5, borderColor: tokens.color.border.strong },
  empty: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: tokens.color.border.control,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  future: { opacity: 0.45 },
});
