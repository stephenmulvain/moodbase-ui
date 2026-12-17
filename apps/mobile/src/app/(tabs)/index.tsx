import { router } from 'expo-router';
import { LifeBuoy, ListOrdered, Settings as SettingsIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { IconButton } from '../../components/IconButton';
import { MonthCalendar } from '../../components/MonthCalendar';
import { MoodFace } from '../../components/MoodFace';
import { PlanSectionRow } from '../../components/SafetyPlanParts';
import { Text } from '../../components/Text';
import {
  bandInsight,
  bands,
  greeting,
  latestIn,
  latestOn,
  monthMix,
  weekDays,
  weekRange,
  weekSummary,
} from '../../home/stats';
import { moodAccessibilityLabel, moodLevels, moods } from '../../mood';
import { useCheckIns } from '../../state/checkIns';
import { useSafetyPlan } from '../../state/safetyPlan';
import { useSettings } from '../../state/settings';
import { withName } from '../../settings/types';
import { tint } from '../../theme/color';
import { hardShadow } from '../../theme/shadow';
import { tokens } from '../../theme/tokens';

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const BAND_LABELS = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' } as const;

/** Home (spec §6.3, Figma › Home – Weekly and Home – Monthly). */
export default function Home() {
  const { checkIns, daysCheckedIn } = useCheckIns();
  const { hasPlan } = useSafetyPlan();
  const { settings } = useSettings();
  const now = new Date();
  const days = weekDays(now);
  const latest = checkIns[0];
  const insight = bandInsight(checkIns, now);
  const mix = monthMix(checkIns, now);

  return (
    <SafeAreaView style={styles.page} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <MoodFace mood={latest?.mood ?? 3} size={50} accessible={false} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="headingL" accessibilityRole="header" numberOfLines={2}>
              {greeting(now)}
              {withName(settings.name)}
            </Text>
            <Text variant="bodyS" tone="secondary">
              {daysCheckedIn === 0
                ? 'Let’s get started'
                : `${String(daysCheckedIn)} ${daysCheckedIn === 1 ? 'day' : 'days'} of check-ins`}
            </Text>
          </View>
          <IconButton
            icon={LifeBuoy}
            size="m"
            accessibilityLabel="Get help"
            onPress={() => router.push('/get-help')}
          />
          <IconButton
            icon={SettingsIcon}
            size="m"
            accessibilityLabel="Settings"
            onPress={() => router.push('/settings')}
          />
        </View>

        <Button label="Check in" onPress={() => router.push('/check-in')} />

        <Card>
          <View style={styles.cardTitle}>
            <Text variant="headingL" accessibilityRole="header">
              This week
            </Text>
            <Text variant="labelS" tone="secondary">
              {weekRange(days)}
            </Text>
          </View>
          <View style={styles.week}>
            {days.map((day, i) => {
              const c = latestOn(checkIns, day);
              const isToday = day.toDateString() === now.toDateString();
              return (
                <View
                  key={day.toISOString()}
                  style={styles.weekDay}
                  accessible
                  accessibilityLabel={`${isToday ? 'Today' : (DAY_NAMES[i] ?? '')}: ${c ? moods[c.mood].label : 'no check-in'}`}
                >
                  <Text
                    variant={isToday ? 'labelS' : 'labelXs'}
                    tone={isToday ? 'primary' : 'secondary'}
                  >
                    {isToday ? 'Today' : DAY_NAMES[i]}
                  </Text>
                  {c ? (
                    <View
                      style={[
                        styles.tile,
                        { backgroundColor: moods[c.mood].color },
                        isToday && { borderWidth: 2.5, borderColor: tokens.color.border.strong },
                      ]}
                    >
                      <MoodFace mood={c.mood} size={isToday ? 31 : 29} accessible={false} />
                    </View>
                  ) : (
                    <View style={[styles.tile, styles.empty]} />
                  )}
                </View>
              );
            })}
          </View>
          <Text variant="bodyM" tone="secondary">
            {weekSummary(checkIns, now)}
          </Text>
        </Card>

        <Card>
          <Text variant="headingL" accessibilityRole="header">
            When you feel best
          </Text>
          <View style={{ gap: tokens.space[2] }}>
            <View style={styles.gridRow} importantForAccessibility="no-hide-descendants">
              <View style={styles.bandLabel} />
              {DAY_LETTERS.map((d, i) => (
                <View key={`${d}${String(i)}`} style={styles.gridCell}>
                  <Text variant="labelXs" tone="secondary">
                    {d}
                  </Text>
                </View>
              ))}
            </View>
            {bands.map((band) => {
              const cells = days.map((day) => latestIn(checkIns, day, band));
              const spoken = cells
                .map((c, i) => (c ? `${DAY_NAMES[i] ?? ''} ${moods[c.mood].label}` : null))
                .filter(Boolean)
                .join(', ');
              return (
                <View
                  key={band}
                  style={styles.gridRow}
                  accessible
                  accessibilityLabel={`${BAND_LABELS[band]}: ${spoken || 'no check-ins'}`}
                >
                  <View style={styles.bandLabel}>
                    <Text variant="labelS">{BAND_LABELS[band]}</Text>
                  </View>
                  {cells.map((c, i) => (
                    <View key={String(i)} style={styles.gridCell}>
                      {c ? (
                        <View style={[styles.smallTile, { backgroundColor: moods[c.mood].color }]}>
                          <MoodFace mood={c.mood} size={23} accessible={false} />
                        </View>
                      ) : (
                        <View style={styles.dot} />
                      )}
                    </View>
                  ))}
                </View>
              );
            })}
          </View>
          {insight && (
            <View style={styles.insight}>
              <MoodFace mood={5} size={28} accessible={false} />
              <Text variant="bodyS" style={{ flex: 1 }}>
                {insight}
              </Text>
            </View>
          )}
        </Card>

        {mix.total > 0 && (
          <Card>
            <View style={styles.cardTitle}>
              <Text variant="headingM" accessibilityRole="header">
                {mix.title}
              </Text>
              <Text variant="labelS" tone="secondary">
                {mix.total} {mix.total === 1 ? 'check-in' : 'check-ins'}
              </Text>
            </View>
            <View style={styles.mix}>
              {moodLevels.map((level) => (
                <View
                  key={level}
                  style={styles.mixItem}
                  accessible
                  accessibilityLabel={`${moodAccessibilityLabel(level)}: ${String(mix.counts[level])}`}
                >
                  <View style={[styles.mixTile, { backgroundColor: moods[level].color }]}>
                    <MoodFace mood={level} size={34} accessible={false} />
                  </View>
                  <Text variant="headingS">{String(mix.counts[level])}</Text>
                  <Text variant="labelXs" tone="secondary">
                    {moods[level].label}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        )}

        <MonthCalendar checkIns={checkIns} now={now} />

        <PlanSectionRow
          icon={ListOrdered}
          title="My safety plan"
          summary={
            hasPlan ? 'Your plan for hard days' : 'Make a plan on a calm day, for the hard ones'
          }
          onPress={() => router.push('/safety-plan')}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function Card({ children }: { children: ReactNode }) {
  return <View style={[styles.card, hardShadow('m', 1.5)]}>{children}</View>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.page },
  content: {
    paddingHorizontal: tokens.space[6],
    paddingTop: tokens.space[4],
    paddingBottom: tokens.space[12],
    gap: tokens.space[5],
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    gap: tokens.space[4],
    padding: tokens.space[5],
    borderRadius: tokens.radius.xl,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  cardTitle: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  weekDay: { alignItems: 'center', gap: 6 },
  tile: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  empty: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: tokens.color.border.control,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  gridRow: { flexDirection: 'row', alignItems: 'center', minHeight: 30 },
  bandLabel: { width: 84 },
  gridCell: { flex: 1, alignItems: 'center' },
  smallTile: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: tokens.color.border.control },
  insight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: tokens.space[3],
    borderRadius: tokens.radius.md,
    backgroundColor: tint(tokens.color.mood.happy, 0.45),
  },
  mix: { flexDirection: 'row', justifyContent: 'space-between' },
  mixItem: { alignItems: 'center', gap: 2 },
  mixTile: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
