import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { areas } from '../../areas';
import { Button } from '../../components/Button';
import { factorIcons } from '../../components/factorIcons';
import { Chip } from '../../components/Chip';
import { IconButton } from '../../components/IconButton';
import { MoodFace } from '../../components/MoodFace';
import { PillButton } from '../../components/PillButton';
import { Text } from '../../components/Text';
import { moods } from '../../mood';
import { factorOptions } from '../../settings/factors';
import { factorLabels, type Factor } from '../../settings/types';
import { useCheckInDraft } from '../../state/checkInDraft';
import { useCheckIns } from '../../state/checkIns';
import { useSettings } from '../../state/settings';
import { tint } from '../../theme/color';
import { hardShadow } from '../../theme/shadow';
import { tokens } from '../../theme/tokens';

const good = tokens.color.mood.happy;
const tough = tokens.color.mood.struggling;

/** Check-in step 2, "How did today go?" (Figma: Check-in – Your day). */
export default function HowDidTodayGo() {
  const { draft, rate, toggleTag, setFactor } = useCheckInDraft();
  const { settings } = useSettings();
  // Settings › What you track, in the same order as Settings.
  const tracked = (Object.keys(factorLabels) as Factor[]).filter((f) =>
    settings.trackedFactors.includes(f),
  );
  const { save, update } = useCheckIns();
  const insets = useSafeAreaInsets();
  const mood = moods[draft.mood];

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const onSave = async () => {
    setSaving(true);
    setSaveError(false);
    try {
      const entry = {
        mood: draft.mood,
        areas: Object.values(draft.areas),
        factors: draft.factors,
      };
      let id = draft.editingId;
      if (id) await update(id, entry);
      else id = (await save(entry)).id;
      router.replace({ pathname: '/check-in/saved', params: { id } });
    } catch {
      setSaveError(true);
      setSaving(false);
    }
  };

  return (
    <View style={[styles.page, { paddingTop: insets.top + tokens.space[2] }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={() => router.back()} />

        <View
          style={[styles.chosen, hardShadow('m', 1.5), { backgroundColor: tint(mood.color, 0.3) }]}
        >
          <View style={[styles.chosenTile, { backgroundColor: mood.color }]}>
            <MoodFace mood={draft.mood} size={44} accessible={false} />
          </View>
          <View style={{ flex: 1 }} accessible accessibilityLabel={`You're feeling ${mood.label}`}>
            <Text variant="labelS" tone="secondary">
              You’re feeling
            </Text>
            <Text variant="headingL">{mood.label}</Text>
          </View>
          <PillButton
            label="Change"
            accessibilityHint="Pick a different mood"
            onPress={() => router.back()}
          />
        </View>

        <View style={styles.title}>
          <Text variant="displayL" accessibilityRole="header">
            How did today go?
          </Text>
          <Text variant="bodyM" tone="secondary">
            A few quick taps. Skip anything you like.
          </Text>
        </View>

        {tracked.length > 0 && (
          <View style={styles.tracked}>
            <Text variant="overline" tone="secondary" style={styles.overline}>
              What you track
            </Text>
            {draft.prefilled && !draft.editingId && (
              <Text variant="caption" tone="secondary">
                Filled in from earlier today. Change anything that’s different.
              </Text>
            )}
            {tracked.map((factor) => {
              const Icon = factorIcons[factor];
              const label = factorLabels[factor];
              return (
                <View key={factor} style={[styles.area, styles.areaClosed, styles.factor]}>
                  <View style={styles.areaLabel} accessible accessibilityRole="header">
                    <Icon size={22} color={tokens.color.icon.default} strokeWidth={2} />
                    <Text variant="labelM">{label}</Text>
                  </View>
                  <View style={styles.factorChoices}>
                    {factorOptions[factor].map((option) => (
                      <PillButton
                        key={option.value}
                        label={option.label}
                        accessibilityLabel={`${label}: ${option.label}`}
                        selected={draft.factors[factor] === option.value}
                        onPress={() => setFactor(factor, option.value)}
                      />
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.areasHead}>
          <Text variant="overline" tone="secondary" style={styles.overline}>
            Your day
          </Text>
          <Text variant="caption" tone="secondary">
            Tap Good or Tough for anything that mattered. Leave the rest.
          </Text>
        </View>
        {areas.map((area) => {
          const rating = draft.areas[area.key];
          const isTough = rating?.rating === 'tough';
          const Icon = area.icon;
          return (
            <View
              key={area.key}
              style={[
                styles.area,
                isTough ? [hardShadow('m', 1), styles.areaOpen] : styles.areaClosed,
              ]}
            >
              <View style={styles.areaRow}>
                <View style={styles.areaLabel} accessible accessibilityRole="header">
                  <Icon size={22} color={tokens.color.icon.default} strokeWidth={2} />
                  <Text variant="labelM">{area.label}</Text>
                </View>
                <View style={styles.choices}>
                  <PillButton
                    label="Good"
                    accessibilityLabel={`${area.label}: good`}
                    selected={rating?.rating === 'good'}
                    selectedColor={good}
                    onPress={() => rate(area.key, 'good')}
                  />
                  <PillButton
                    label="Tough"
                    accessibilityLabel={`${area.label}: tough`}
                    selected={isTough}
                    selectedColor={tough}
                    onPress={() => rate(area.key, 'tough')}
                  />
                </View>
              </View>
              {isTough && (
                <View style={[styles.followUp, { backgroundColor: tint(tough, 0.35) }]}>
                  <Text variant="overline" style={styles.overline}>
                    {area.question}
                  </Text>
                  <View style={styles.tags}>
                    {area.tags.map((tag) => (
                      <Chip
                        key={tag}
                        label={tag}
                        toneColor={tough}
                        selected={rating.tags.includes(tag)}
                        onToggle={() => toggleTag(area.key, tag)}
                      />
                    ))}
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + tokens.space[4] }]}>
        {saveError && (
          <Text variant="bodyS" style={styles.error} accessibilityRole="alert">
            Your check-in couldn’t be saved. Nothing was lost. Please try again.
          </Text>
        )}
        <Button
          label={saving ? 'Saving…' : 'Save check-in'}
          disabled={saving}
          onPress={() => void onSave()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.muted },
  content: {
    paddingHorizontal: tokens.space[6],
    paddingBottom: tokens.space[6],
    gap: tokens.space[4],
  },
  chosen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingLeft: 10,
    paddingRight: tokens.space[3],
    paddingVertical: 10,
    borderRadius: tokens.radius.lg,
    borderColor: tokens.color.border.strong,
  },
  chosenTile: {
    width: 56,
    height: 56,
    borderRadius: 19,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { gap: tokens.space[1] },
  area: {
    borderRadius: tokens.radius.xl,
    backgroundColor: tokens.color.surface.card,
    overflow: 'hidden',
  },
  areaClosed: { borderWidth: 1, borderColor: tokens.color.border.subtle },
  areaOpen: { borderColor: tokens.color.border.strong },
  areaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.space[2],
    paddingLeft: tokens.space[4],
    paddingRight: tokens.space[2],
    paddingVertical: tokens.space[1],
  },
  areaLabel: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[2], flexShrink: 1 },
  choices: { flexDirection: 'row', gap: tokens.space[2] },
  tracked: { gap: tokens.space[2] },
  areasHead: { gap: tokens.space[1], marginTop: tokens.space[2] },
  factor: {
    gap: tokens.space[2],
    paddingHorizontal: tokens.space[4],
    paddingTop: tokens.space[3],
    paddingBottom: tokens.space[3],
  },
  factorChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  followUp: { padding: tokens.space[4], gap: tokens.space[2] },
  overline: { textTransform: 'uppercase' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  footer: { paddingHorizontal: tokens.space[6], paddingTop: tokens.space[3], gap: tokens.space[2] },
  error: { textAlign: 'center' },
});
