import { Contact } from 'expo-contacts';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowRight, Check, ChevronLeft, Plus, UserPlus, X } from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../../components/Button';
import { IconButton } from '../../../components/IconButton';
import { PillButton } from '../../../components/PillButton';
import { GetHelpButton, ProgressStepper, PromptCard } from '../../../components/SafetyPlanParts';
import { Text } from '../../../components/Text';
import { TextField } from '../../../components/TextField';
import { steps, type ContactStep, type TextStep } from '../../../safetyPlan/steps';
import { LIFELINE, type PlanContact } from '../../../safetyPlan/types';
import { useSafetyPlan } from '../../../state/safetyPlan';
import { useSafetyPlanDraft } from '../../../state/safetyPlanDraft';
import { tokens } from '../../../theme/tokens';

/** Safety plan steps 1–6 (Figma: Safety plan 1–6). */
export default function SafetyPlanStep() {
  const { n } = useLocalSearchParams<{ n: string }>();
  const index = Math.min(Math.max(Number(n) - 1, 0), steps.length - 1);
  const step = steps[index];
  const [draft] = useSafetyPlanDraft();
  const { save } = useSafetyPlan();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  if (!step) return null;

  const isLast = index === steps.length - 1;
  const goNext = () =>
    isLast
      ? router.replace('/safety-plan/done')
      : router.push(`/safety-plan/step/${String(index + 2)}`);

  const saveAndContinue = async () => {
    setSaving(true);
    setSaveError(false);
    try {
      await save(draft);
      goNext();
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  const Icon = step.icon;
  return (
    <SafeAreaView style={styles.page}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.topBar}>
            <IconButton
              icon={ChevronLeft}
              size="m"
              accessibilityLabel="Back"
              onPress={() => router.back()}
            />
            <Text variant="headingM">
              Step {String(index + 1)} of {String(steps.length)}
            </Text>
            <GetHelpButton />
          </View>
          <ProgressStepper current={index + 1} total={steps.length} />

          <View style={styles.header}>
            <View style={{ flex: 1, gap: 6 }}>
              <Text variant="headingL" accessibilityRole="header">
                {step.title}
              </Text>
              <Text variant="bodyS" tone="secondary">
                {step.description}
              </Text>
            </View>
            <Icon size={72} color={tokens.color.icon.default} strokeWidth={2} accessible={false} />
          </View>

          {step.kind === 'text' ? <TextEntries step={step} /> : <ContactEntries step={step} />}

          <PromptCard prompts={step.prompts} />
        </ScrollView>

        <View style={styles.footer}>
          {saveError && (
            <Text variant="bodyS" accessibilityRole="alert" style={styles.centerText}>
              Your plan couldn’t be saved. Nothing was lost. Please try again.
            </Text>
          )}
          <Pressable accessibilityRole="link" onPress={goNext} style={styles.link}>
            <Text variant="labelS" tone="secondary" style={styles.underline}>
              Skip this step for now
            </Text>
          </Pressable>
          <Button
            label={saving ? 'Saving…' : isLast ? 'Finish my plan' : 'Save and continue'}
            trailingIcon={isLast ? Check : ArrowRight}
            disabled={saving}
            onPress={() => void saveAndContinue()}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function TextEntries({ step }: { step: TextStep }) {
  const [draft, setDraft] = useSafetyPlanDraft();
  const values = draft[step.key];
  // Always show at least two fields, like Figma.
  const shown =
    values.length >= 2 ? values : [...values, ...Array<string>(2 - values.length).fill('')];

  const set = (i: number, text: string) =>
    setDraft((d) => {
      const list = [...shown];
      list[i] = text;
      return { ...d, [step.key]: list };
    });

  return (
    <View style={styles.entries}>
      {shown.map((value, i) => (
        <TextField
          key={i}
          label={`${step.fieldLabel} ${String(i + 1)}`}
          value={value}
          placeholder={step.placeholder}
          onChangeText={(text) => set(i, text)}
          returnKeyType="done"
        />
      ))}
      <View style={styles.addRow}>
        <PillButton
          label={step.addLabel}
          icon={Plus}
          onPress={() => setDraft((d) => ({ ...d, [step.key]: [...shown, ''] }))}
        />
      </View>
    </View>
  );
}

function ContactEntries({ step }: { step: ContactStep }) {
  const [draft, setDraft] = useSafetyPlanDraft();
  const people = draft[step.key];
  const [pickFailed, setPickFailed] = useState(false);

  const update = (next: PlanContact[]) => setDraft((d) => ({ ...d, [step.key]: next }));
  const setField = (i: number, field: keyof PlanContact, text: string) =>
    update(people.map((p, j) => (j === i ? { ...p, [field]: text } : p)));

  const remove = (i: number) => {
    const person = people[i];
    const doRemove = () => update(people.filter((_, j) => j !== i));
    if (person?.phone === LIFELINE.phone) {
      // The crisis line is removed only on purpose (spec §6.7).
      Alert.alert(
        'Remove the 988 Lifeline?',
        'It’s free and open any time. You can add it back later.',
        [
          { text: 'Keep it', style: 'cancel' },
          { text: 'Remove', style: 'destructive', onPress: doRemove },
        ],
      );
    } else doRemove();
  };

  const addFromContacts = async () => {
    setPickFailed(false);
    try {
      // Opens the system picker: Moodbase only sees the one contact chosen, not the address book.
      const picked = await Contact.presentPicker();
      if (!picked) return;
      const [name, phones] = await Promise.all([picked.getFullName(), picked.getPhones()]);
      update([...people, { name: name ?? '', phone: phones[0]?.number ?? '' }]);
    } catch {
      setPickFailed(true);
    }
  };

  return (
    <View style={styles.entries}>
      {people.map((person, i) => (
        <View key={i} style={styles.personCard}>
          <View style={styles.personHeader}>
            <Text variant="labelS" tone="secondary">
              {`Person ${String(i + 1)}`}
            </Text>
            <IconButton
              icon={X}
              size="m"
              accessibilityLabel={`Remove ${person.name || `person ${String(i + 1)}`}`}
              onPress={() => remove(i)}
            />
          </View>
          <TextField
            label="Name"
            value={person.name}
            onChangeText={(t) => setField(i, 'name', t)}
          />
          <TextField
            label="Phone number"
            value={person.phone}
            keyboardType="phone-pad"
            onChangeText={(t) => setField(i, 'phone', t)}
          />
        </View>
      ))}
      <View style={styles.addRow}>
        {Platform.OS !== 'web' && (
          <PillButton
            label="Add from contacts"
            icon={UserPlus}
            onPress={() => void addFromContacts()}
          />
        )}
        <PillButton
          label={step.addLabel}
          icon={Plus}
          onPress={() => update([...people, { name: '', phone: '' }])}
        />
      </View>
      {pickFailed && (
        <Text variant="bodyS" accessibilityRole="alert">
          Your contacts couldn’t be opened. You can type their details instead.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.page },
  content: { padding: tokens.space[6], gap: tokens.space[4] },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  entries: { gap: 10 },
  addRow: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
  personCard: {
    gap: tokens.space[2],
    padding: tokens.space[4],
    borderRadius: tokens.radius.md,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
  },
  personHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footer: {
    paddingHorizontal: tokens.space[6],
    paddingBottom: tokens.space[4],
    gap: tokens.space[3],
  },
  link: { alignSelf: 'center', padding: tokens.space[2] },
  underline: { textDecorationLine: 'underline' },
  centerText: { textAlign: 'center' },
});
