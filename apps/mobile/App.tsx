import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { MoodFace } from './src/components/MoodFace';
import { Text } from './src/components/Text';
import { moodLevels, moods } from './src/mood';
import { useMoodbaseFonts } from './src/theme/fonts';
import { tokens, type TypeStyle } from './src/theme/tokens';

/**
 * Build step 1: a foundations screen that renders every token and mood face,
 * so the Expo setup can be checked against Figma › Foundations before real screens are built.
 */
export default function App() {
  const [fontsLoaded, fontError] = useMoodbaseFonts();

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {fontsLoaded || fontError ? (
        <Foundations />
      ) : (
        <View style={styles.loading}>
          <ActivityIndicator color={tokens.color.icon.default} accessibilityLabel="Loading" />
        </View>
      )}
    </SafeAreaProvider>
  );
}

const typeSamples: [TypeStyle, string][] = [
  ['displayXl', 'Hello, nice to meet you'],
  ['moodWord', 'Neutral'],
  ['headingL', 'Good morning, Daniel'],
  ['headingM', 'This week'],
  ['headingS', 'Content'],
  ['bodyL', 'A calm, private place to notice how you feel.'],
  ['bodyM', 'What happened today?'],
  ['bodyS', 'Mostly Content this week, with 1 Happy day.'],
  ['caption', 'Weather is added for you if you allow location.'],
  ['labelM', 'Gratitude'],
  ['labelXs', 'Insights'],
];

function Foundations() {
  const c = tokens.color;
  return (
    <SafeAreaView style={styles.page} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="displayXl" accessibilityRole="header">
          moodbase
        </Text>
        <Text variant="bodyM" tone="secondary">
          Foundations from Figma, generated from src/tokens/app/moodbase.json.
        </Text>

        <Section title="Mood faces">
          <View style={styles.row}>
            {moodLevels.map((level) => (
              <View key={level} style={styles.faceCell}>
                <MoodFace mood={level} variant="tile" size={56} accessible={false} />
                <Text variant="labelS">{moods[level].label}</Text>
              </View>
            ))}
          </View>
          <View style={styles.row}>
            {moodLevels.map((level) => (
              <MoodFace key={level} mood={level} size={44} />
            ))}
          </View>
        </Section>

        <Section title="Colour">
          <Swatches group="mood" values={c.mood} />
          <Swatches group="action" values={c.action} />
          <Swatches group="surface" values={c.surface} />
          <Swatches group="text" values={c.text} />
          <Swatches group="border" values={c.border} />
        </Section>

        <Section title="Type">
          {typeSamples.map(([variant, sample]) => (
            <View key={variant} style={styles.typeRow}>
              <Text variant="labelXs" tone="tertiary">
                {variant} · {tokens.type[variant].fontSize}/{tokens.type[variant].lineHeight}
              </Text>
              <Text variant={variant}>{sample}</Text>
            </View>
          ))}
        </Section>

        <Section title="Buttons and shadows">
          <View
            style={[styles.button, styles.shadowL]}
            accessible
            accessibilityRole="button"
            accessibilityLabel="Start my first check-in (sample)"
          >
            <Text variant="headingS" style={{ color: c.action.onPrimary }}>
              Start my first check-in
            </Text>
          </View>
          <View style={styles.row}>
            {(['s', 'm', 'l'] as const).map((size) => (
              <View key={size} style={[styles.shadowCard, shadow(size)]}>
                <Text variant="labelS">Hard/{size.toUpperCase()}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title="Spacing and radius">
          <View style={[styles.row, styles.alignEnd]}>
            {Object.entries(tokens.space).map(([step, value]) => (
              <View key={step} style={styles.faceCell}>
                <View style={{ width: value, height: value, backgroundColor: c.surface.inverse }} />
                <Text variant="labelXs">{step}</Text>
              </View>
            ))}
          </View>
          <View style={styles.row}>
            {Object.entries(tokens.radius).map(([name, value]) => (
              <View key={name} style={styles.faceCell}>
                <View style={[styles.radiusBox, { borderRadius: Math.min(value, 24) }]} />
                <Text variant="labelXs">{name}</Text>
              </View>
            ))}
          </View>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="headingM" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

function Swatches({ group, values }: { group: string; values: Record<string, string> }) {
  return (
    <View style={styles.row}>
      {Object.entries(values).map(([name, hex]) => (
        <View key={name} style={styles.swatch}>
          <View style={[styles.swatchChip, { backgroundColor: hex }]} />
          <Text variant="labelXs">
            {group}/{name}
          </Text>
          <Text variant="labelXs" tone="tertiary">
            {hex}
          </Text>
        </View>
      ))}
    </View>
  );
}

/**
 * Hard ink shadow with no blur (the Figma "sticker" look). A thicker bottom border gives the
 * same result on iOS, Android and web, where native shadows can't be made fully hard.
 */
const shadow = (size: 's' | 'm' | 'l') => ({
  borderBottomWidth: tokens.borderWidth.default + tokens.shadowOffset[size],
});

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.color.surface.page,
  },
  page: { flex: 1, backgroundColor: tokens.color.surface.page },
  content: { padding: tokens.space[5], gap: tokens.space[2], paddingBottom: tokens.space[12] },
  section: { marginTop: tokens.space[8], gap: tokens.space[4] },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[3] },
  alignEnd: { alignItems: 'flex-end' },
  faceCell: { alignItems: 'center', gap: tokens.space[1] },
  typeRow: { gap: tokens.space[1] },
  swatch: { width: 96, gap: 2 },
  swatchChip: {
    height: 48,
    borderRadius: tokens.radius.sm,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
  },
  button: {
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radius.lg,
    backgroundColor: tokens.color.action.primary,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
  },
  shadowL: shadow('l'),
  shadowCard: {
    width: 96,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.surface.card,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
  },
  radiusBox: {
    width: 48,
    height: 48,
    backgroundColor: tokens.color.surface.card,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
  },
});
