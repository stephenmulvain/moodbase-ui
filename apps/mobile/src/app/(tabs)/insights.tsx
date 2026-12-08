import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { factorIcons } from '../../components/factorIcons';
import { InsightCard, StoryCard } from '../../components/InsightParts';
import { PillButton } from '../../components/PillButton';
import { Text } from '../../components/Text';
import { factorsWithData, toDays, topInsights, weekStory } from '../../insights/analyse';
import { factorLabels, type Factor } from '../../settings/types';
import { useCheckIns } from '../../state/checkIns';
import { useSettings } from '../../state/settings';
import { hardShadow } from '../../theme/shadow';
import { tokens } from '../../theme/tokens';

/** Insights (spec §6.5, Figma › Insights – Story + why). */
export default function Insights() {
  const { checkIns } = useCheckIns();
  const { settings } = useSettings();
  const now = new Date();
  const days = toDays(checkIns, now);
  const allFactors = Object.keys(factorLabels) as Factor[];
  const story = weekStory(checkIns, now);
  const insights = topInsights(days, allFactors, factorLabels);
  const explore = factorsWithData(days, allFactors);
  const daysWithAnswers = days.filter((d) => Object.keys(d.factors).length > 0).length;

  return (
    <SafeAreaView style={styles.page} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={{ gap: tokens.space[1] }}>
          <Text variant="displayL" accessibilityRole="header">
            Insights
          </Text>
          <Text variant="bodyM" tone="secondary">
            Patterns from your last 30 days. They show what tends to go together, not what causes
            what.
          </Text>
        </View>

        {story && <StoryCard story={story} />}

        {insights.map((insight, i) => (
          <InsightCard
            key={insight.factor}
            insight={insight}
            index={i + 1}
            total={insights.length}
          />
        ))}

        {insights.length === 0 && (
          <View style={[styles.card, hardShadow('m', 2)]}>
            <Text variant="headingM">No patterns yet</Text>
            <Text variant="bodyS" tone="secondary">
              {settings.trackedFactors.length === 0
                ? 'Turn on a few things to track, like sleep or meds. After a week or so of check-ins, patterns show up here.'
                : daysWithAnswers < 4
                  ? `Answer the quick questions at the end of your check-ins. Patterns show up after about a week (${String(daysWithAnswers)} ${daysWithAnswers === 1 ? 'day' : 'days'} so far).`
                  : 'Nothing stands out yet, and that’s fine. Keep checking in and this will fill in.'}
            </Text>
            {settings.trackedFactors.length === 0 ? (
              <Button
                label="Choose what to track"
                variant="secondary"
                onPress={() => router.push('/settings')}
              />
            ) : (
              <Button label="Check in" onPress={() => router.push('/check-in')} />
            )}
          </View>
        )}

        {explore.length > 0 && (
          <View style={[styles.card, hardShadow('m', 2)]}>
            <Text variant="headingM" accessibilityRole="header">
              Explore by factor
            </Text>
            <Text variant="bodyS" tone="secondary">
              Pick one to see how it lines up with your mood.
            </Text>
            <View style={styles.chips}>
              {explore.map((f) => (
                <PillButton
                  key={f}
                  label={factorLabels[f]}
                  icon={factorIcons[f]}
                  onPress={() =>
                    router.push({ pathname: '/insights/[factor]', params: { factor: f } })
                  }
                />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.page },
  content: { padding: tokens.space[6], paddingBottom: 120, gap: tokens.space[4] },
  card: {
    gap: tokens.space[2],
    padding: tokens.space[4],
    borderRadius: tokens.radius.lg,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2], marginTop: 4 },
});
