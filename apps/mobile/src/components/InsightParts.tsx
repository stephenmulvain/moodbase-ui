import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  MOOD_WORDS,
  type AnswerGroup,
  type FactorInsight,
  type WeekStory,
} from '../insights/analyse';
import { moodLevels, moods, type MoodLevel } from '../mood';
import { factorLabels } from '../settings/types';
import { hardShadow } from '../theme/shadow';
import { tokens } from '../theme/tokens';
import { MoodFace } from './MoodFace';
import { Text } from './Text';

const INK = tokens.color.border.strong;

/** Figma › "A steadier week": lime summary card at the top of Insights. */
export function StoryCard({ story }: { story: WeekStory }) {
  return (
    <View
      style={[styles.story, hardShadow('m', 2), { backgroundColor: moods[story.mood].color }]}
      accessible
      accessibilityRole="summary"
    >
      <View style={styles.storyFace}>
        <MoodFace mood={story.mood} size={52} accessible={false} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="headingL">{story.title}</Text>
        <Text variant="bodyS">{story.body}</Text>
      </View>
    </View>
  );
}

/** A face tile in the mood scale. */
function Tile({ mood, size = 44 }: { mood: MoodLevel; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.34,
        backgroundColor: moods[mood].color,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <MoodFace mood={mood} size={size * 0.8} accessible={false} />
    </View>
  );
}

/**
 * Figma › Insight scale: the five faces on a line, with a pin above the usual mood for each of
 * the two answers ("Under 6h · Low", "8h+ · Happy"). The heavier answer is outlined, the
 * lighter one filled, so it doesn't rely on colour.
 */
export function MoodScale({ better, worse }: { better: AnswerGroup; worse: AnswerGroup }) {
  const pins = [
    { group: worse, filled: false, row: 0 },
    { group: better, filled: true, row: better.typical === worse.typical ? 0 : 1 },
  ];
  return (
    <View
      accessible
      accessibilityLabel={`${worse.label}: usually ${MOOD_WORDS[worse.typical]}. ${better.label}: usually ${MOOD_WORDS[better.typical]}.`}
      style={styles.scale}
    >
      <View style={styles.pins}>
        {pins.map(({ group, filled, row }) => {
          const left = `${String(((group.typical - 1) / 4) * 100)}%` as const;
          return (
            <View
              key={group.value}
              style={[styles.pin, { left, top: row * 30, zIndex: filled ? 2 : 1 }]}
              pointerEvents="none"
            >
              <View
                style={[
                  styles.pinLabel,
                  // Keep the end labels inside the card.
                  { transform: [{ translateX: [44, 16, 0, -16, -44][group.typical - 1] ?? 0 }] },
                  filled
                    ? { backgroundColor: tokens.color.surface.inverse }
                    : { backgroundColor: tokens.color.surface.card },
                ]}
              >
                <Text
                  variant="labelXs"
                  style={{ color: filled ? '#FFFFFF' : tokens.color.text.primary, fontSize: 12 }}
                  numberOfLines={1}
                >
                  {group.label} · {MOOD_WORDS[group.typical]}
                </Text>
              </View>
              <View style={[styles.stem, { height: 60 - row * 30 - 26 }]} />
              <View style={[styles.dot, filled ? { backgroundColor: INK } : null]} />
            </View>
          );
        })}
      </View>
      <View style={styles.line} />
      <View style={styles.tiles}>
        {moodLevels.map((m) => (
          <Tile key={m} mood={m} />
        ))}
      </View>
    </View>
  );
}

/** Figma › Insight card: "INSIGHT 1 OF 3", title, plain sentence, scale, strength, See why. */
export function InsightCard({
  insight,
  index,
  total,
}: {
  insight: FactorInsight;
  index: number;
  total: number;
}) {
  const label = factorLabels[insight.factor];
  return (
    <View style={[styles.card, hardShadow('m', 2)]}>
      <Text variant="overline" tone="secondary" style={styles.upper}>
        Insight {index} of {total}
      </Text>
      <Text variant="headingM" accessibilityRole="header">
        {insight.title}
      </Text>
      <Text variant="bodyS" tone="secondary">
        {insight.body}
      </Text>
      <MoodScale better={insight.better} worse={insight.worse} />
      <Text variant="caption" tone="secondary">
        Based on {insight.days} days ·{' '}
        {insight.strength === 'strong' ? 'Strong pattern' : 'Early sign'}
      </Text>
      <SeeWhy factor={insight.factor} label={label} />
    </View>
  );
}

function SeeWhy({ factor, label }: { factor: string; label: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/insights/[factor]', params: { factor } })}
      style={({ pressed }) => [styles.seeWhy, { opacity: pressed ? 0.7 : 1 }]}
    >
      <Text variant="labelM">See why: {label}</Text>
      <ChevronRight size={18} color={INK} />
    </Pressable>
  );
}

/** Figma › Why: one row per answer, a bar split by how many days were at each mood. */
export function MoodBar({ group }: { group: AnswerGroup }) {
  const parts = group.moods
    .map((n, i) => ({ n, mood: (i + 1) as MoodLevel }))
    .filter((p) => p.n > 0);
  return (
    <View
      style={{ gap: tokens.space[1] }}
      accessible
      accessibilityLabel={`${group.label}, ${String(group.days)} days: ${parts
        .map((p) => `${String(p.n)} ${MOOD_WORDS[p.mood]}`)
        .join(', ')}`}
    >
      <View style={styles.barHead}>
        <Text variant="labelM">{group.label}</Text>
        <Text variant="labelS" tone="secondary">
          {group.days} {group.days === 1 ? 'day' : 'days'}
        </Text>
      </View>
      <View style={styles.bar}>
        {parts.map((p) => (
          <View
            key={p.mood}
            style={[styles.barPart, { flex: p.n, backgroundColor: moods[p.mood].color }]}
          >
            <Text variant="labelXs">{p.n}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function MoodLegend() {
  return (
    <View style={styles.legend} accessible={false} importantForAccessibility="no-hide-descendants">
      {moodLevels.map((m) => (
        <View key={m} style={styles.legendItem}>
          <Tile mood={m} size={16} />
          <Text variant="caption" tone="secondary">
            {MOOD_WORDS[m]}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  story: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
    padding: tokens.space[4],
    borderRadius: tokens.radius.lg,
    borderColor: INK,
  },
  storyFace: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: INK,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    gap: tokens.space[2],
    padding: tokens.space[4],
    borderRadius: tokens.radius.lg,
    borderColor: INK,
    backgroundColor: tokens.color.surface.card,
  },
  upper: { textTransform: 'uppercase' },
  scale: { marginTop: tokens.space[2], paddingHorizontal: 0 },
  pins: { height: 68, marginHorizontal: 22 },
  pin: { position: 'absolute', alignItems: 'center', width: 0, overflow: 'visible' },
  pinLabel: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: tokens.radius.full,
    borderWidth: 1.5,
    borderColor: INK,
    minWidth: 120,
    alignItems: 'center',
  },
  stem: { width: 1.5, backgroundColor: INK },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: INK,
    backgroundColor: '#FFFFFF',
  },
  line: {
    height: 1.5,
    backgroundColor: tokens.color.border.subtle,
    marginTop: -5,
    marginBottom: 6,
  },
  tiles: { flexDirection: 'row', justifyContent: 'space-between' },
  seeWhy: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: tokens.size.touchTarget,
    paddingHorizontal: tokens.space[4],
    marginTop: tokens.space[1],
    borderRadius: tokens.radius.full,
    borderWidth: 1.5,
    borderColor: INK,
    backgroundColor: tokens.color.surface.card,
  },
  barHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  bar: { flexDirection: 'row', gap: 3, height: 30 },
  barPart: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: INK,
    minWidth: 24,
  },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[3] },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
