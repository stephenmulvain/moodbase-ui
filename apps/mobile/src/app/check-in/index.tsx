import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, ChevronRight, X } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { IconButton } from '../../components/IconButton';
import { MoodFace } from '../../components/MoodFace';
import { Text } from '../../components/Text';
import { moodAccessibilityLabel, moodLevels, moods, type MoodLevel } from '../../mood';
import { useCheckInDraft } from '../../state/checkInDraft';
import { useCheckIns } from '../../state/checkIns';
import { tint } from '../../theme/color';
import { tokens } from '../../theme/tokens';

/** Check-in step 1, "How are you feeling?" (Figma: Check-in – Mood). */
export default function HowAreYouFeeling() {
  const { draft, setMood, load } = useCheckInDraft();
  const { checkIns } = useCheckIns();
  const { edit } = useLocalSearchParams<{ edit?: string }>();

  // Opened from the Diary with ?edit=<id>: start from the saved check-in.
  useEffect(() => {
    const saved = edit ? checkIns.find((c) => c.id === edit) : undefined;
    if (saved && draft.editingId !== saved.id) {
      load({
        editingId: saved.id,
        mood: saved.mood,
        areas: Object.fromEntries(saved.areas.map((a) => [a.area, a])),
        factors: saved.factors ?? {},
      });
    }
    // Only when the screen opens with a new ?edit value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edit]);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const mood = moods[draft.mood];
  const hero = Math.min(width - tokens.space[6] * 2, 354);
  const step = (delta: -1 | 1) =>
    setMood(Math.min(5, Math.max(1, draft.mood + delta)) as MoodLevel);

  return (
    <View style={[styles.page, { paddingTop: insets.top + tokens.space[2] }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <IconButton icon={X} accessibilityLabel="Close" onPress={() => router.dismissTo('/')} />
        <View style={styles.title}>
          <Text variant="displayL" accessibilityRole="header" style={styles.center}>
            How are you feeling?
          </Text>
          <Text variant="bodyM" tone="secondary" style={styles.center}>
            Tap a face. You can add details next.
          </Text>
        </View>

        <View style={[styles.hero, { width: hero, height: hero * 0.79 }]}>
          <View
            style={[
              styles.ring,
              ringSize(hero * 1.09),
              { backgroundColor: tint(mood.color, 0.45) },
            ]}
          />
          <View style={[styles.ring, ringSize(hero * 0.79), { backgroundColor: mood.color }]} />
          <View
            style={[
              styles.ring,
              ringSize(hero * 0.64),
              { backgroundColor: tint(mood.color, 0.08) },
            ]}
          />
          <View style={styles.front}>
            <MoodFace mood={draft.mood} size={hero * 0.42} accessible={false} />
          </View>
          <View style={[styles.arrow, { left: 0 }]}>
            <IconButton
              icon={ChevronLeft}
              accessibilityLabel="Previous mood"
              disabled={draft.mood === 1}
              accessibilityState={{ disabled: draft.mood === 1 }}
              onPress={() => step(-1)}
            />
          </View>
          <View style={[styles.arrow, { right: 0 }]}>
            <IconButton
              icon={ChevronRight}
              accessibilityLabel="Next mood"
              disabled={draft.mood === 5}
              accessibilityState={{ disabled: draft.mood === 5 }}
              onPress={() => step(1)}
            />
          </View>
        </View>

        <Text
          variant="moodWord"
          style={[styles.center, styles.front]}
          accessibilityLiveRegion="polite"
        >
          {mood.label}
        </Text>

        <View style={styles.picker} accessibilityRole="radiogroup" accessibilityLabel="Mood">
          {moodLevels.map((level) => {
            const selected = level === draft.mood;
            const tile = selected ? 66 : 54;
            return (
              <Pressable
                key={level}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={moodAccessibilityLabel(level)}
                onPress={() => setMood(level)}
                style={styles.pickerItem}
              >
                <View
                  style={[
                    styles.tile,
                    {
                      width: tile,
                      height: tile,
                      borderRadius: tile * 0.34,
                      backgroundColor: moods[level].color,
                      borderWidth: selected ? 2.5 : 0,
                    },
                  ]}
                >
                  <MoodFace mood={level} size={tile * 0.78} accessible={false} />
                </View>
                <Text
                  variant={selected ? 'headingS' : 'labelXs'}
                  tone={selected ? 'primary' : 'secondary'}
                  style={selected ? undefined : styles.smallLabel}
                >
                  {moods[level].label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + tokens.space[4] }]}>
        <Button label="Continue" onPress={() => router.push('/check-in/today')} />
      </View>
    </View>
  );
}

const ringSize = (d: number) => ({ width: d, height: d, borderRadius: d / 2 });

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.muted },
  content: {
    paddingHorizontal: tokens.space[6],
    paddingBottom: tokens.space[6],
    gap: tokens.space[4],
  },
  title: { gap: tokens.space[1], alignItems: 'center', zIndex: 1 },
  front: { zIndex: 1 },
  center: { textAlign: 'center' },
  hero: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute' },
  arrow: { position: 'absolute', top: '50%', marginTop: -24, zIndex: 1 },
  picker: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  pickerItem: { alignItems: 'center', gap: 6, minWidth: tokens.size.touchTarget },
  tile: { alignItems: 'center', justifyContent: 'center', borderColor: tokens.color.border.strong },
  smallLabel: { fontSize: 12 },
  footer: { paddingHorizontal: tokens.space[6], paddingTop: tokens.space[3] },
});
