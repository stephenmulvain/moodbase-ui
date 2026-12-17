import { router } from 'expo-router';
import { ChevronLeft, ChevronRight, PhoneCall } from 'lucide-react-native';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { Chip } from '../../components/Chip';
import { ChosenMood } from '../../components/ChosenMood';
import { IconButton } from '../../components/IconButton';
import { ProgressStepper } from '../../components/SafetyPlanParts';
import { SupportNow } from '../../components/SupportNow';
import { Text } from '../../components/Text';
import { TextField } from '../../components/TextField';
import { NOTE_MAX, feelingsFor, needsSupportNow } from '../../checkIn/feelings';
import { moods } from '../../mood';
import { useCheckInDraft } from '../../state/checkInDraft';
import { useSaveCheckIn } from '../../state/useSaveCheckIn';
import { hardShadow } from '../../theme/shadow';
import { tokens } from '../../theme/tokens';

/** Check-in step 2, "What's behind it?" (Figma › Next up › Feelings and a note). */
export default function WhatsBehindIt() {
  const { draft, toggleFeeling, setNote } = useCheckInDraft();
  const { saving, saveError, saveCheckIn } = useSaveCheckIn();
  const insets = useSafeAreaInsets();
  const mood = moods[draft.mood];
  const supportNow = needsSupportNow(draft.feelings);
  const hardDay = draft.mood <= 2;

  return (
    <KeyboardAvoidingView
      style={[styles.page, { paddingTop: insets.top + tokens.space[2] }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.topBar}>
          <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={() => router.back()} />
          <View style={styles.progress}>
            <Text variant="labelS" importantForAccessibility="no" accessibilityElementsHidden>
              Step 2 of 3
            </Text>
            <ProgressStepper current={2} total={3} />
          </View>
        </View>

        <ChosenMood mood={draft.mood} onChange={() => router.back()} />

        <View style={styles.title}>
          <Text variant="displayL" accessibilityRole="header">
            What’s behind it?
          </Text>
          <Text variant="bodyM" tone="secondary">
            Pick any emotions that fit. Skip if you’re not sure.
          </Text>
        </View>

        <View style={styles.chips} accessibilityLabel="Feelings">
          {feelingsFor(draft.mood).map((feeling) => (
            <Chip
              key={feeling}
              label={feeling}
              toneColor={mood.color}
              selected={draft.feelings.includes(feeling)}
              onToggle={() => toggleFeeling(feeling)}
            />
          ))}
        </View>

        {supportNow && <SupportNow />}

        {/* Figma: with "Suicidal thoughts" picked, support replaces the note. The note is kept. */}
        {!supportNow && (
          <TextField
            label="Add a note"
            placeholder="What’s on your mind?"
            value={draft.note}
            onChangeText={setNote}
            multiline
            maxLength={NOTE_MAX}
          />
        )}

        {hardDay && !supportNow && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="If you need to talk to someone, call or text 988, free and any time."
            onPress={() => router.push('/get-help')}
            style={({ pressed }) => [styles.nudge, hardShadow('s', 1.5, pressed)]}
          >
            <View style={styles.nudgeIcon}>
              <PhoneCall size={20} color={tokens.color.icon.default} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="labelM">If you need to talk to someone</Text>
              <Text variant="caption" tone="secondary">
                Call or text 988, free and any time. You’re not alone.
              </Text>
            </View>
            <ChevronRight size={20} color={tokens.color.icon.default} />
          </Pressable>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + tokens.space[4] }]}>
        {saveError && (
          <Text variant="bodyS" style={styles.center} accessibilityRole="alert">
            Your check-in couldn’t be saved. Nothing was lost. Please try again.
          </Text>
        )}
        {/* Figma: two taps is enough. The rest of the check-in is optional. */}
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Saves this check-in and skips How did today go?"
          disabled={saving}
          onPress={() => void saveCheckIn()}
          style={styles.saveNow}
        >
          <Text variant="labelS" style={styles.underline}>
            {saving ? 'Saving…' : 'Save now'}
          </Text>
        </Pressable>
        <Button label="Next" disabled={saving} onPress={() => router.push('/check-in/today')} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.muted },
  content: {
    paddingHorizontal: tokens.space[6],
    paddingBottom: tokens.space[6],
    gap: tokens.space[4],
  },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  progress: { flex: 1, gap: 6 },
  title: { gap: tokens.space[1] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  nudge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
    padding: tokens.space[3],
    borderRadius: tokens.radius.lg,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  nudgeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { paddingHorizontal: tokens.space[6], paddingTop: tokens.space[2], gap: tokens.space[1] },
  saveNow: {
    alignSelf: 'center',
    minHeight: tokens.size.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: tokens.space[4],
  },
  underline: { textDecorationLine: 'underline' },
  center: { textAlign: 'center' },
});
