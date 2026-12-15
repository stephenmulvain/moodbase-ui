import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { NOTE_MAX, cleanNote } from '../checkIn/feelings';
import type { Reflection } from '../checkIn/reflection';
import { hardShadow } from '../theme/shadow';
import { tokens } from '../theme/tokens';
import { Button } from './Button';
import { Text } from './Text';
import { TextField } from './TextField';

/**
 * Figma › Reflection prompt: one question built from the check-in. "Write about it" opens the
 * note right here and saves it to the same Diary entry. "Not now" hides it until tomorrow.
 */
export function ReflectionCard({
  reflection,
  note,
  onSaveNote,
  onNotNow,
}: {
  reflection: Reflection;
  note: string;
  onSaveNote: (note: string) => Promise<void>;
  onNotNow: () => void;
}) {
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState(note);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');

  const save = async () => {
    setState('saving');
    try {
      await onSaveNote(cleanNote(text));
      setState('saved');
      setWriting(false);
    } catch {
      setState('failed');
    }
  };

  return (
    <View style={[styles.card, hardShadow('m', 2)]}>
      <Text variant="overline" tone="secondary" style={styles.upper}>
        Something to reflect on
      </Text>
      <Text variant="bodyS" tone="secondary">
        {reflection.said}
      </Text>
      <Text variant="headingM" accessibilityRole="header">
        {reflection.question}
      </Text>

      {writing ? (
        <>
          <TextField
            label="Your note"
            placeholder="A few words is plenty"
            value={text}
            onChangeText={setText}
            multiline
            maxLength={NOTE_MAX}
            autoFocus
          />
          {state === 'failed' && (
            <Text variant="bodyS" accessibilityRole="alert">
              Your note couldn’t be saved. Nothing was lost. Please try again.
            </Text>
          )}
          <View style={styles.actions}>
            <Button
              label={state === 'saving' ? 'Saving…' : 'Save note'}
              disabled={state === 'saving'}
              onPress={() => void save()}
            />
          </View>
        </>
      ) : state === 'saved' ? (
        <Text variant="labelM" accessibilityLiveRegion="polite">
          Saved to your Diary.
        </Text>
      ) : (
        <View style={styles.actions}>
          <Button
            label={note ? 'Add to my note' : 'Write about it'}
            variant="secondary"
            onPress={() => setWriting(true)}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Hides this until tomorrow"
            onPress={onNotNow}
            hitSlop={8}
          >
            <Text variant="labelM" style={styles.underline}>
              Not now
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: tokens.space[2],
    padding: tokens.space[4],
    borderRadius: tokens.radius.lg,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  upper: { textTransform: 'uppercase' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[4], paddingTop: 4 },
  underline: { textDecorationLine: 'underline' },
});
