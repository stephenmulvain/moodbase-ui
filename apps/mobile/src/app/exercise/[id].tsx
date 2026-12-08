import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { Pause, Play, Square, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { findExercise, formatLength } from '../../breathe/exercises';
import { formatClock, momentAt } from '../../breathe/timeline';
import { BreathVisual } from '../../components/BreathVisual';
import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { IconButton } from '../../components/IconButton';
import { Text } from '../../components/Text';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { tokens } from '../../theme/tokens';

/** Breathe player (spec §6.6, Figma › Breathe player screens). */
export default function ExercisePlayer() {
  const { id, length } = useLocalSearchParams<{ id: string; length?: string }>();
  const exercise = findExercise(id);
  if (!exercise) return null;
  const initial = Number(length) || exercise.defaultLength;
  return <Player key={exercise.id} exerciseId={exercise.id} initialLength={initial} />;
}

function Player({ exerciseId, initialLength }: { exerciseId: string; initialLength: number }) {
  useKeepAwake(); // The screen stays on while an exercise is open.
  const exercise = findExercise(exerciseId);
  const still = useReducedMotion();
  const [total, setTotal] = useState(initialLength);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);
  const lastTick = useRef<number | null>(null);
  const lastPhase = useRef(0);

  // Clock: add real time while running.
  useEffect(() => {
    if (!running) {
      lastTick.current = null;
      return;
    }
    const timer = setInterval(() => {
      const now = Date.now();
      const delta = lastTick.current === null ? 0 : (now - lastTick.current) / 1000;
      lastTick.current = now;
      setElapsed((e) => e + delta);
    }, 50);
    return () => clearInterval(timer);
  }, [running]);

  const finished = elapsed >= total;
  useEffect(() => {
    if (finished) setRunning(false);
  }, [finished]);

  const moment = exercise ? momentAt(exercise, Math.min(elapsed, total - 0.001)) : null;

  // A light buzz and a spoken cue at each change of phase.
  useEffect(() => {
    if (!moment || finished || moment.phaseIndex === lastPhase.current) return;
    lastPhase.current = moment.phaseIndex;
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    AccessibilityInfo.announceForAccessibility(moment.phase.label);
  }, [moment, finished]);

  if (!exercise || !moment) return null;

  if (finished) {
    return (
      <SafeAreaView style={styles.page}>
        <View style={styles.done}>
          <Text variant="displayL" accessibilityRole="header" style={styles.center}>
            Nicely done
          </Text>
          <Text variant="bodyL" tone="secondary" style={styles.center}>
            {formatLength(total)} of {exercise.name.toLowerCase()}. Notice how you feel now.
          </Text>
        </View>
        <View style={styles.footer}>
          <Button
            label="Go again"
            variant="secondary"
            onPress={() => {
              setElapsed(0);
              lastPhase.current = 0;
              setRunning(true);
            }}
          />
          <Button label="Done" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <IconButton icon={X} accessibilityLabel="Close" onPress={() => router.back()} />
          <Text variant="headingL" accessibilityRole="header" style={{ flex: 1 }}>
            {exercise.name}
          </Text>
        </View>

        <View style={{ gap: 6 }}>
          <Text variant="labelM" style={styles.center}>
            {formatClock(total - elapsed)} left
          </Text>
          <View
            style={styles.track}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={`${formatClock(total - elapsed)} left`}
          >
            <View
              style={[styles.fill, { width: `${String(Math.min(100, (elapsed / total) * 100))}%` }]}
            />
          </View>
        </View>

        <View style={styles.visual}>
          <BreathVisual exercise={exercise} moment={moment} still={still} />
        </View>

        <View style={{ gap: tokens.space[2] }}>
          <Text variant="labelS">Length</Text>
          <View style={styles.lengths}>
            {exercise.lengths.map((l) => (
              <Chip
                key={l}
                label={formatLength(l)}
                selected={total === l}
                onToggle={() => setTotal(l)}
              />
            ))}
          </View>
        </View>
        <Text variant="bodyM" tone="secondary">
          {exercise.howTo}
        </Text>
      </ScrollView>

      <View style={[styles.footer, styles.row]}>
        <View style={{ flex: 1 }}>
          <Button
            label="Stop"
            variant="secondary"
            leadingIcon={Square}
            onPress={() => router.back()}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Button
            label={running ? 'Pause' : 'Resume'}
            leadingIcon={running ? Pause : Play}
            onPress={() => setRunning((r) => !r)}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.page },
  content: { padding: tokens.space[6], gap: tokens.space[4] },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  center: { textAlign: 'center' },
  track: {
    height: 14,
    borderRadius: 7,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: tokens.color.action.primary },
  visual: { alignItems: 'center', paddingVertical: tokens.space[2] },
  lengths: { flexDirection: 'row', gap: tokens.space[2] },
  footer: {
    paddingHorizontal: tokens.space[6],
    paddingBottom: tokens.space[4],
    gap: tokens.space[3],
  },
  row: { flexDirection: 'row' },
  done: { flex: 1, justifyContent: 'center', padding: tokens.space[6], gap: tokens.space[3] },
});
