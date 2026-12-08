import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { exercises, findExercise, type Filter } from '../../breathe/exercises';
import { suggestExercise } from '../../breathe/suggest';
import { BreathPattern } from '../../components/BreathPattern';
import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { ExerciseCard } from '../../components/ExerciseCard';
import { Text } from '../../components/Text';
import { formatLength } from '../../breathe/exercises';
import { useCheckIns } from '../../state/checkIns';
import { hardShadow } from '../../theme/shadow';
import { tokens } from '../../theme/tokens';

const filters: ('All' | Filter)[] = ['All', 'Quick calm', 'Focus', 'Sleep', 'Grounding'];

/** Breathe (spec §6.6, Figma › Breathe). */
export default function Breathe() {
  const { checkIns } = useCheckIns();
  const [filter, setFilter] = useState<'All' | Filter>('All');
  const suggestion = suggestExercise(checkIns, new Date());
  const suggested = findExercise(suggestion.id);
  const shown = filter === 'All' ? exercises : exercises.filter((e) => e.filters.includes(filter));
  const open = (id: string, length?: number) =>
    router.push({
      pathname: '/exercise/[id]',
      params: length ? { id, length: String(length) } : { id },
    });

  return (
    <SafeAreaView style={styles.page} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={{ gap: tokens.space[1] }}>
          <Text variant="displayL" accessibilityRole="header">
            Breathe
          </Text>
          <Text variant="bodyM" tone="secondary">
            Simple breathing exercises. No sound or meditation needed, just follow the shape.
          </Text>
        </View>

        {suggested && (
          <View style={[styles.suggested, hardShadow('m', 2)]}>
            <Text variant="overline" style={styles.upper}>
              Suggested for you
            </Text>
            <View style={styles.suggestedRow}>
              <View style={styles.pattern}>
                <BreathPattern exercise={suggested} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="headingS">{suggested.name}</Text>
                <Text variant="caption" tone="secondary">
                  {suggestion.reason}
                </Text>
              </View>
            </View>
            <Button
              label={`Start · ${formatLength(suggested.id === 'sigh' ? 60 : suggested.defaultLength)}`}
              variant="secondary"
              onPress={() => open(suggested.id, suggested.id === 'sigh' ? 60 : undefined)}
            />
          </View>
        )}

        <View style={styles.filters} accessibilityLabel="Filter exercises">
          {filters.map((f) => (
            <Chip key={f} label={f} selected={filter === f} onToggle={() => setFilter(f)} />
          ))}
        </View>

        {shown.map((e) => (
          <ExerciseCard key={e.id} exercise={e} onPress={() => open(e.id)} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.page },
  content: { padding: tokens.space[6], paddingBottom: tokens.space[12], gap: tokens.space[4] },
  suggested: {
    gap: tokens.space[3],
    padding: tokens.space[4],
    borderRadius: tokens.radius.xl,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  suggestedRow: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  pattern: {
    width: 56,
    height: 56,
    borderRadius: tokens.radius.md,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  upper: { textTransform: 'uppercase' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
});
