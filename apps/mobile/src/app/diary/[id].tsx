import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Pencil, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { areas } from '../../areas';
import { IconButton } from '../../components/IconButton';
import { MoodFace } from '../../components/MoodFace';
import { PillButton } from '../../components/PillButton';
import { Text } from '../../components/Text';
import { formatTime, groupByDay } from '../../diary/group';
import { moods } from '../../mood';
import { describeFactors } from '../../settings/factors';
import { factorLabels } from '../../settings/types';
import { useCheckIns } from '../../state/checkIns';
import { hardShadow } from '../../theme/shadow';
import { tokens } from '../../theme/tokens';

/**
 * One check-in: mood, when, and how each area went, with Edit and Delete (spec §6.4).
 * No Figma frame yet (spec Q2); built from the Diary and check-in components.
 */
export default function DiaryEntryDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { checkIns, remove } = useCheckIns();
  const [deleteFailed, setDeleteFailed] = useState(false);
  const checkIn = checkIns.find((c) => c.id === id);

  if (!checkIn) {
    return (
      <SafeAreaView style={styles.page}>
        <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={() => router.back()} />
        <Text variant="bodyM" tone="secondary">
          This check-in has been deleted.
        </Text>
      </SafeAreaView>
    );
  }

  const mood = moods[checkIn.mood];
  const day = groupByDay([checkIn], new Date())[0];
  const when = `${day?.title === 'Today' ? 'Today' : (day?.accessibilityLabel ?? '')} at ${formatTime(checkIn.createdAt)}`;
  const rated = areas
    .map((area) => ({ area, rating: checkIn.areas.find((a) => a.area === area.key) }))
    .filter((r) => r.rating);
  const factorLines = describeFactors(checkIn.factors, factorLabels);

  const confirmDelete = () => {
    Alert.alert(`Delete ${when.replace(' at ', ', ')} check-in?`, 'This can’t be undone.', [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          remove(checkIn.id)
            .then(() => router.back())
            .catch(() => setDeleteFailed(true));
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.page} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={() => router.back()} />

        <View style={styles.hero}>
          <View style={[styles.tile, { backgroundColor: mood.color }]}>
            <MoodFace mood={checkIn.mood} size={68} accessible={false} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="displayXl" accessibilityRole="header">
              {mood.label}
            </Text>
            <Text variant="bodyM" tone="secondary">
              {when}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <PillButton
            label="Edit"
            icon={Pencil}
            onPress={() => router.push({ pathname: '/check-in', params: { edit: checkIn.id } })}
          />
          <PillButton label="Delete" icon={Trash2} onPress={confirmDelete} />
        </View>
        {deleteFailed && (
          <Text variant="bodyS" accessibilityRole="alert">
            It couldn’t be deleted. Please try again.
          </Text>
        )}

        {((checkIn.feelings?.length ?? 0) > 0 || !!checkIn.note) && (
          <View style={[styles.card, hardShadow('m', 1.5)]}>
            <Text variant="headingS" accessibilityRole="header">
              What was behind it
            </Text>
            {(checkIn.feelings?.length ?? 0) > 0 && (
              <Text variant="bodyM">{checkIn.feelings?.join(' · ')}</Text>
            )}
            {!!checkIn.note && (
              <Text variant="bodyM" tone="secondary">
                {checkIn.note}
              </Text>
            )}
          </View>
        )}

        <View style={[styles.card, hardShadow('m', 1.5)]}>
          <Text variant="headingS" accessibilityRole="header">
            How the day went
          </Text>
          {rated.length === 0 && factorLines.length === 0 ? (
            <Text variant="bodyS" tone="secondary">
              Nothing else added. That’s fine.
            </Text>
          ) : (
            rated.map(({ area, rating }) => {
              const Icon = area.icon;
              const tough = rating?.rating === 'tough';
              return (
                <View key={area.key} style={styles.areaRow}>
                  <View style={styles.areaTop}>
                    <View style={styles.areaLabel}>
                      <Icon size={22} color={tokens.color.icon.default} strokeWidth={2} />
                      <Text variant="labelM">{area.label}</Text>
                    </View>
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: tough
                            ? tokens.color.mood.struggling
                            : tokens.color.mood.happy,
                        },
                      ]}
                    >
                      <Text variant="labelS">{tough ? 'Tough' : 'Good'}</Text>
                    </View>
                  </View>
                  {rating && rating.tags.length > 0 && (
                    <Text variant="bodyS" tone="secondary">
                      {rating.tags.join(' · ')}
                    </Text>
                  )}
                </View>
              );
            })
          )}
          {factorLines.length > 0 && (
            <Text variant="bodyS" tone="secondary">
              {factorLines.join(' · ')}
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: tokens.color.surface.page,
    padding: tokens.space[6],
    gap: tokens.space[4],
  },
  content: { gap: tokens.space[4], paddingBottom: tokens.space[8] },
  hero: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[4] },
  tile: {
    width: 88,
    height: 88,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: tokens.color.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: { flexDirection: 'row', gap: tokens.space[2] },
  card: {
    padding: tokens.space[4],
    gap: tokens.space[3],
    borderRadius: tokens.radius.lg,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  areaRow: { gap: tokens.space[1] },
  areaTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  areaLabel: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[2] },
  badge: {
    paddingHorizontal: tokens.space[3],
    paddingVertical: tokens.space[1],
    borderRadius: tokens.radius.full,
    borderWidth: 1,
    borderColor: tokens.color.border.strong,
  },
});
