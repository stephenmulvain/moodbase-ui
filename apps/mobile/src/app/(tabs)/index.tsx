import { Link, router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { PlanSectionRow } from '../../components/SafetyPlanParts';
import { MoodFace } from '../../components/MoodFace';
import { Text } from '../../components/Text';
import { moods } from '../../mood';
import { useCheckIns } from '../../state/checkIns';
import { useSafetyPlan } from '../../state/safetyPlan';
import { tokens } from '../../theme/tokens';

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

/**
 * Temporary Home: a way into the check-in flow and a list of today's check-ins.
 * The real Home (spec §6.3) is build step 6.
 */
export default function Home() {
  const { checkIns } = useCheckIns();
  const { hasPlan } = useSafetyPlan();
  return (
    <SafeAreaView style={styles.page} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="headingL" accessibilityRole="header">
          Hello
        </Text>
        <Text variant="bodyM" tone="secondary">
          {checkIns.length === 0
            ? "Let's get started"
            : `${String(checkIns.length)} ${checkIns.length === 1 ? 'check-in' : 'check-ins'} so far`}
        </Text>
        <Button label="Check in" onPress={() => router.push('/check-in')} />
        <PlanSectionRow
          number={6}
          title="My safety plan"
          summary={
            hasPlan ? 'Your plan for hard days' : 'Make a plan on a calm day, for the hard ones'
          }
          onPress={() => router.push('/safety-plan')}
        />

        {checkIns.map((c) => (
          <View key={c.id} style={styles.entry}>
            <MoodFace mood={c.mood} variant="tile" size={44} accessible={false} />
            <View style={{ flex: 1 }}>
              <Text variant="headingS">{moods[c.mood].label}</Text>
              <Text variant="caption" tone="secondary">
                {c.areas.map((a) => `${a.area} · ${a.rating}`).join(', ') || 'No details'}
              </Text>
            </View>
            <Text variant="labelS" tone="tertiary">
              {time(c.createdAt)}
            </Text>
          </View>
        ))}

        <Link href="/foundations" style={styles.link}>
          <Text variant="labelM" tone="secondary">
            Design foundations
          </Text>
        </Link>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.page },
  content: { padding: tokens.space[6], paddingBottom: tokens.space[12], gap: tokens.space[4] },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
    padding: tokens.space[3],
    borderRadius: tokens.radius.lg,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  link: { alignSelf: 'center', padding: tokens.space[3] },
});
