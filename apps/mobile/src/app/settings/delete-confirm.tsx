import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { NoteCard, SettingsHeader } from '../../components/SettingsParts';
import { Text } from '../../components/Text';
import { TextField } from '../../components/TextField';
import { isDeleteConfirmed } from '../../settings/data';
import { useDatabase } from '../../state/database';
import { tokens } from '../../theme/tokens';

/**
 * Delete all data, step 2 of 2 (Figma › Delete all data – 2). Typing DELETE stops it happening by
 * accident. Deletes the database file and its key, cancels reminders, then starts fresh.
 */
export default function DeleteConfirm() {
  const { wipe } = useDatabase();
  const [typed, setTyped] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const confirmed = isDeleteConfirmed(typed);

  const deleteEverything = async () => {
    setDeleting(true);
    setNote(null);
    try {
      router.dismissAll();
      await wipe();
    } catch {
      setDeleting(false);
      setNote('Something went wrong and nothing was deleted. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.page}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <SettingsHeader />
          <Text variant="displayL" accessibilityRole="header">
            This can’t be undone
          </Text>
          <Text variant="bodyM" tone="secondary">
            Once deleted, your check-ins and safety plan can’t be recovered by anyone, including us.
            The key that unlocks them is removed too.
          </Text>
          <View style={{ gap: tokens.space[1] }}>
            <TextField
              label="Type DELETE to confirm"
              placeholder="DELETE"
              value={typed}
              onChangeText={setTyped}
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="done"
            />
            <Text variant="caption" tone="secondary">
              This stops it happening by accident.
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Opens ways to get help now"
            onPress={() => router.push('/get-help')}
          >
            <NoteCard tone={tokens.color.mood.struggling}>
              <Text variant="labelM">Having a hard time?</Text>
              <Text variant="bodyS">
                You can call or text 988 any time. Your safety plan is still here if you need it.
              </Text>
            </NoteCard>
          </Pressable>
          {note && (
            <Text variant="bodyS" accessibilityRole="alert">
              {note}
            </Text>
          )}
        </ScrollView>
        <View style={styles.footer}>
          <Button
            label={deleting ? 'Deleting…' : 'Delete everything'}
            variant="secondary"
            disabled={!confirmed || deleting}
            accessibilityHint={confirmed ? undefined : 'Type DELETE above first'}
            onPress={() => void deleteEverything()}
          />
          <Button label="Keep my data" onPress={() => router.dismissTo('/settings')} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.page },
  content: { padding: tokens.space[6], gap: tokens.space[4] },
  footer: {
    paddingHorizontal: tokens.space[6],
    paddingBottom: tokens.space[4],
    gap: tokens.space[3],
  },
});
