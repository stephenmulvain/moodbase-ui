import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Download, Lock, RotateCcw, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Chip } from '../../components/Chip';
import {
  NoteCard,
  SettingsCard,
  SettingsDivider,
  SettingsHeader,
  SettingsRow,
  SettingsSection,
} from '../../components/SettingsParts';
import { Text } from '../../components/Text';
import { TextField } from '../../components/TextField';
import { canLock, unlock } from '../../settings/lock';
import { scheduleReminders } from '../../settings/reminders';
import {
  factorLabels,
  reminderTimes,
  type Factor,
  type Reminder,
  type Settings as SettingsType,
} from '../../settings/types';
import { useExport } from '../../settings/useExport';
import { useCheckIns } from '../../state/checkIns';
import { useSettings } from '../../state/settings';
import { tokens } from '../../theme/tokens';

const toggle = <T,>(list: readonly T[], item: T): T[] =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

/** Settings (spec §6.8, Figma › Settings). Every change saves straight away. */
export default function Settings() {
  const { settings, save } = useSettings();
  const { encrypted } = useCheckIns();
  const { exportData, note: exportNote } = useExport();
  const [name, setName] = useState(settings.name);
  const [note, setNote] = useState<string | null>(null);

  const update = async (patch: Partial<SettingsType>) => {
    setNote(null);
    try {
      await save({ ...settings, ...patch });
    } catch {
      setNote('That didn’t save. Please try again.');
    }
  };

  const setReminders = async (reminders: Reminder[]) => {
    await update({ reminders });
    const result = await scheduleReminders(reminders).catch(() => 'denied' as const);
    if (result === 'denied') {
      setNote('Notifications are off for Moodbase. Turn them on in your phone’s settings.');
    }
  };

  const toggleLock = async () => {
    setNote(null);
    if (!settings.appLock && !(await canLock())) {
      setNote('Set up Face ID, a fingerprint or a passcode on your phone first.');
      return;
    }
    const ok = await unlock(settings.appLock ? 'Turn off app lock' : 'Turn on app lock');
    if (ok) await update({ appLock: !settings.appLock });
  };

  const version = Constants.expoConfig?.version ?? '1.0';

  return (
    <SafeAreaView style={styles.page} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <SettingsHeader title="Settings" />

          <SettingsSection title="About you">
            <TextField
              label="What should we call you?"
              value={name}
              onChangeText={setName}
              onBlur={() => {
                if (name.trim() !== settings.name) void update({ name: name.trim() });
              }}
              autoCapitalize="words"
              autoComplete="given-name"
              maxLength={40}
              returnKeyType="done"
            />
          </SettingsSection>

          <SettingsSection title="Reminders">
            <View style={styles.chips}>
              {(Object.keys(reminderTimes) as Reminder[]).map((r) => (
                <Chip
                  key={r}
                  label={reminderTimes[r].label}
                  selected={settings.reminders.includes(r)}
                  onToggle={() => void setReminders(toggle(settings.reminders, r))}
                />
              ))}
              <Chip
                label="No reminders"
                selected={settings.reminders.length === 0}
                onToggle={() => void setReminders([])}
              />
            </View>
            <Text variant="caption" tone="secondary">
              A gentle nudge to check in. It never mentions how you’re feeling, so nothing shows on
              your lock screen.
            </Text>
          </SettingsSection>

          <SettingsSection title="What you track">
            <View style={styles.chips}>
              {(Object.keys(factorLabels) as Factor[]).map((f) => (
                <Chip
                  key={f}
                  label={factorLabels[f]}
                  selected={settings.trackedFactors.includes(f)}
                  onToggle={() =>
                    void update({ trackedFactors: toggle(settings.trackedFactors, f) })
                  }
                />
              ))}
            </View>
            <Text variant="caption" tone="secondary">
              These show up as quick questions in your check-in.
            </Text>
          </SettingsSection>

          {note && (
            <Text variant="bodyS" accessibilityRole="alert">
              {note}
            </Text>
          )}

          <SettingsSection title="Privacy and data">
            <SettingsCard>
              <SettingsRow
                icon={Lock}
                title="App lock"
                description={
                  Platform.OS === 'web'
                    ? 'Available on your phone'
                    : 'Ask for Face ID, fingerprint or your passcode when Moodbase opens'
                }
                switchValue={settings.appLock}
                disabled={Platform.OS === 'web'}
                onPress={() => void toggleLock()}
              />
              <SettingsDivider />
              <SettingsRow
                icon={Download}
                title="Export my data"
                description="A copy of your check-ins and safety plan to keep or share"
                onPress={() => void exportData()}
              />
              <SettingsDivider />
              <SettingsRow
                icon={RotateCcw}
                title="Replay onboarding"
                description="See the welcome screens again"
                onPress={() => router.push('/onboarding')}
              />
            </SettingsCard>
            {exportNote && (
              <Text variant="bodyS" accessibilityRole="alert">
                {exportNote}
              </Text>
            )}
          </SettingsSection>

          <SettingsSection title="Start over">
            <SettingsCard>
              <SettingsRow
                icon={Trash2}
                title="Delete all data"
                description="Remove every check-in, your safety plan and settings from this phone"
                onPress={() => router.push('/settings/delete')}
              />
            </SettingsCard>
          </SettingsSection>

          <NoteCard>
            <Text variant="bodyS" tone="secondary">
              {encrypted
                ? 'Everything stays on this phone, encrypted. No ads, no tracking, never shared.'
                : 'Everything stays on this phone. No ads, no tracking, never shared. (This test version isn’t encrypted yet.)'}
            </Text>
          </NoteCard>
          <Text variant="caption" tone="tertiary">
            Moodbase {version} · beta
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.page },
  content: { padding: tokens.space[6], gap: tokens.space[6] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
});
