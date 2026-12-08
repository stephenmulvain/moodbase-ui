import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { DiaryEntry } from '../../components/DiaryEntry';
import { MoodFace } from '../../components/MoodFace';
import { Text } from '../../components/Text';
import { groupByDay } from '../../diary/group';
import { useCheckIns } from '../../state/checkIns';
import { hardShadow } from '../../theme/shadow';
import { tokens } from '../../theme/tokens';

/** Diary: every check-in, newest first, grouped by day (spec §6.4, Figma: Diary). */
export default function Diary() {
  const { checkIns } = useCheckIns();
  const groups = groupByDay(checkIns, new Date());

  return (
    <SafeAreaView style={styles.page} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.title}>
          <Text variant="displayL" accessibilityRole="header">
            Diary
          </Text>
          <Text variant="bodyM" tone="secondary">
            Every check-in, newest first
          </Text>
        </View>

        {groups.length === 0 ? (
          <View style={[styles.card, styles.empty, hardShadow('m', 1.5)]}>
            <MoodFace mood={3} variant="tile" size={64} accessible={false} />
            <Text variant="headingM" style={styles.center}>
              No check-ins yet
            </Text>
            <Text variant="bodyM" tone="secondary" style={styles.center}>
              Your check-ins will show up here, newest first. It only takes a few seconds.
            </Text>
            <View style={styles.emptyButton}>
              <Button label="Check in" onPress={() => router.push('/check-in')} />
            </View>
          </View>
        ) : (
          groups.map((group) => (
            <View key={group.key} style={styles.group}>
              <View
                style={styles.dayHeader}
                accessible
                accessibilityRole="header"
                accessibilityLabel={group.accessibilityLabel}
              >
                <Text variant="headingM">{group.title}</Text>
                <Text variant="caption" tone="secondary">
                  {group.subtitle}
                </Text>
              </View>
              <View style={[styles.card, hardShadow('m', 1.5)]}>
                {group.checkIns.map((checkIn, i) => (
                  <DiaryEntry
                    key={checkIn.id}
                    checkIn={checkIn}
                    showDivider={i < group.checkIns.length - 1}
                    onPress={() =>
                      router.push({ pathname: '/diary/[id]', params: { id: checkIn.id } })
                    }
                  />
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.page },
  content: { padding: tokens.space[6], paddingBottom: tokens.space[12], gap: tokens.space[5] },
  title: { gap: tokens.space[1] },
  center: { textAlign: 'center' },
  group: { gap: tokens.space[2] },
  dayHeader: { flexDirection: 'row', alignItems: 'baseline', gap: tokens.space[2] },
  card: {
    paddingHorizontal: tokens.space[4],
    paddingBottom: tokens.space[3],
    borderRadius: tokens.radius.lg,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  empty: {
    alignItems: 'center',
    gap: tokens.space[2],
    paddingTop: tokens.space[6],
    paddingBottom: tokens.space[6],
  },
  emptyButton: { alignSelf: 'stretch', marginTop: tokens.space[2] },
});
