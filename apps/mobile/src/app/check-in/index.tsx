import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, ChevronRight, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, type ReactNode } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { IconButton } from '../../components/IconButton';
import { MoodFace } from '../../components/MoodFace';
import { MoodHero } from '../../components/MoodHero';
import { MoodWord } from '../../components/MoodWord';
import { Text } from '../../components/Text';
import { moodAccessibilityLabel, moodLevels, moods, type MoodLevel } from '../../mood';
import { useCheckInDraft } from '../../state/checkInDraft';
import { useCheckIns } from '../../state/checkIns';
import { useReducedMotion } from '../../theme/motion';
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
        feelings: saved.feelings ?? [],
        note: saved.note ?? '',
      });
    }
    // Only when the screen opens with a new ?edit value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edit]);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const mood = moods[draft.mood];
  const hero = Math.min(width - tokens.space[6] * 2, 354);
  const choose = (level: MoodLevel) => {
    if (level === draft.mood) return;
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    setMood(level);
  };
  const step = (delta: -1 | 1) => choose(Math.min(5, Math.max(1, draft.mood + delta)) as MoodLevel);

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
          <MoodHero mood={draft.mood} size={hero} />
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

        <MoodWord mood={draft.mood} />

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
                onPress={() => choose(level)}
                style={styles.pickerItem}
              >
                <PickerTile
                  selected={selected}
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
                </PickerTile>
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
        <Button label="Continue" onPress={() => router.push('/check-in/feelings')} />
      </View>
    </View>
  );
}

/** A mood tile in the row. Gives a small springy bounce when it becomes the chosen one. */
function PickerTile({
  selected,
  style,
  children,
}: {
  selected: boolean;
  style: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const was = useRef(selected);
  useEffect(() => {
    if (selected && !was.current && !reduced) {
      scale.setValue(0.82);
      Animated.spring(scale, {
        toValue: 1,
        friction: 4,
        tension: 160,
        useNativeDriver: true,
      }).start();
    }
    was.current = selected;
  }, [selected, reduced, scale]);
  return <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>;
}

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
  arrow: { position: 'absolute', top: '50%', marginTop: -24, zIndex: 1 },
  picker: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  pickerItem: { alignItems: 'center', gap: 6, minWidth: tokens.size.touchTarget },
  tile: { alignItems: 'center', justifyContent: 'center', borderColor: tokens.color.border.strong },
  smallLabel: { fontSize: 12 },
  footer: { paddingHorizontal: tokens.space[6], paddingTop: tokens.space[3] },
});
