import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconButton } from '../../components/IconButton';
import { MoodBar, MoodLegend } from '../../components/InsightParts';
import { Text } from '../../components/Text';
import { factorInsight, groupByAnswer, toDays, WINDOW_DAYS } from '../../insights/analyse';
import { factorLabels, type Factor } from '../../settings/types';
import { useCheckIns } from '../../state/checkIns';
import { hardShadow } from '../../theme/shadow';
import { tokens } from '../../theme/tokens';

const isFactor = (v: string | undefined): v is Factor => v !== undefined && v in factorLabels;

/** "Why: Sleep" (Figma › Insights – Sleep (why)): mood on days with each answer. */
export default function WhyFactor() {
  const { factor } = useLocalSearchParams<{ factor?: string }>();
  const { checkIns } = useCheckIns();
  if (!isFactor(factor)) return null;

  const label = factorLabels[factor];
  const days = toDays(checkIns, new Date());
  const groups = groupByAnswer(days, factor);
  const insight = factorInsight(days, factor, label);

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.back}>
          <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={() => router.back()} />
          <Text variant="labelM">Insights</Text>
        </View>
        <View style={{ gap: tokens.space[1] }}>
          <Text variant="displayL" accessibilityRole="header">
            Why: {label}
          </Text>
          <Text variant="bodyM" tone="secondary">
            Your mood on days with each answer, over the last {WINDOW_DAYS} days.
          </Text>
        </View>

        <View style={[styles.card, hardShadow('m', 2)]}>
          <Text variant="headingM">{label} and your mood</Text>
          {groups.length === 0 ? (
            <Text variant="bodyS" tone="secondary">
              No answers yet. Answer “{label}” at the end of a check-in and it shows up here.
            </Text>
          ) : (
            <>
              {groups.map((g) => (
                <MoodBar key={g.value} group={g} />
              ))}
              <MoodLegend />
            </>
          )}
          {insight && (
            <View style={styles.callout}>
              <Text variant="bodyS">
                On “{insight.better.label}” days you were Content or Happy {insight.better.lighter}{' '}
                of {insight.better.days} times.
                {insight.strength === 'early'
                  ? ' It’s an early sign, so give it a few more weeks.'
                  : ''}
              </Text>
            </View>
          )}
          {!insight && groups.length > 0 && (
            <Text variant="caption" tone="secondary">
              No clear pattern yet. That can change as you check in more.
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.page },
  content: { padding: tokens.space[6], gap: tokens.space[4] },
  back: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[2] },
  card: {
    gap: tokens.space[3],
    padding: tokens.space[4],
    borderRadius: tokens.radius.lg,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  callout: {
    padding: tokens.space[3],
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.mood.happy,
  },
});
