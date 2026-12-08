import { router } from 'expo-router';
import {
  ArrowRight,
  Hand,
  KeyRound,
  MegaphoneOff,
  Moon,
  Pill,
  SkipForward,
  Sun,
  Users,
  CloudRain,
  type LucideIcon,
} from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { Chip } from '../components/Chip';
import { MoodFace } from '../components/MoodFace';
import { PillButton } from '../components/PillButton';
import { Text } from '../components/Text';
import { TextField } from '../components/TextField';
import { moodLevels, moods, type MoodLevel } from '../mood';
import { scheduleReminders } from '../settings/reminders';
import { factorLabels, reminderTimes, type Factor, type Reminder } from '../settings/types';
import { useSettings } from '../state/settings';
import { hardShadow } from '../theme/shadow';
import { tokens } from '../theme/tokens';

const STEPS = 4; // after Welcome: faces, check in, recipe, make it yours

/**
 * Onboarding (spec §6.1, Figma › Onboarding). Welcome, then four short screens. The account screen
 * is left out: the MVP is device-only.
 */
export default function Onboarding() {
  const { settings, save } = useSettings();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(settings.name);
  const [reminders, setReminders] = useState<Reminder[]>(settings.reminders);
  const [factors, setFactors] = useState<Factor[]>(settings.trackedFactors);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const toggle = <T,>(list: T[], item: T) =>
    list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

  const finish = async () => {
    setSaving(true);
    setNote(null);
    try {
      await save({
        ...settings,
        onboarded: true,
        name: name.trim(),
        reminders,
        trackedFactors: factors,
      });
      // Asks for notification permission once, only if reminders were chosen (spec §6.1).
      // If notifications aren't allowed, reminders simply stay off; nothing else depends on them.
      await scheduleReminders(reminders).catch(() => 'denied' as const);
      router.replace('/');
      router.push('/check-in');
    } catch {
      setSaving(false);
      setNote('That didn’t save. Please try again.');
    }
  };

  if (step === 0) {
    return (
      <Screen background={tokens.color.mood.content}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text variant="displayXl" style={styles.center} accessibilityRole="header">
            moodbase
          </Text>
          <Text variant="displayL" style={styles.center}>
            Hello, nice to meet you
          </Text>
          <Text variant="bodyM" style={styles.center}>
            Moodbase is a calm, private place to notice how you feel, one mood at a time.
          </Text>
          <View style={styles.hero} accessible={false}>
            <View style={[styles.bubble, hardShadow('s', 2)]}>
              <Text variant="headingM">Hi!</Text>
            </View>
            <Hand
              size={56}
              color={tokens.color.icon.default}
              strokeWidth={1.75}
              style={styles.hand}
            />
            <View style={styles.bigFace}>
              <MoodFace mood={4} size={120} accessible={false} />
            </View>
          </View>
          <View style={styles.promises}>
            <PromiseSticker icon={KeyRound} label="Encrypted" color={tokens.color.mood.content} />
            <PromiseSticker
              icon={MegaphoneOff}
              label="No ads, ever"
              color={tokens.color.mood.happy}
            />
            <PromiseSticker
              icon={Users}
              label="Only you can read it"
              color={tokens.color.mood.low}
            />
          </View>
        </ScrollView>
        <Footer>
          <Button label="Get started" onPress={() => setStep(1)} />
        </Footer>
      </Screen>
    );
  }

  const next = () => setStep((s) => s + 1);
  const skip = () => setStep(STEPS);

  if (step === 1) {
    return (
      <Screen background={tokens.color.surface.card}>
        <Top step={1} onSkip={skip} />
        <ScrollView contentContainerStyle={styles.content}>
          <Text variant="displayL" style={styles.center} accessibilityRole="header">
            Five faces, every kind of day
          </Text>
          <Text variant="bodyM" tone="secondary" style={styles.center}>
            No scores, no judging. Just pick the face that fits.
          </Text>
          {([5, 4, 3, 2, 1] as MoodLevel[]).map((level) => (
            <View
              key={level}
              style={[styles.faceRow, { backgroundColor: moods[level].color }]}
              accessible
              accessibilityLabel={`${moods[level].label}: ${moods[level].description}`}
            >
              <View style={styles.faceCircle}>
                <MoodFace mood={level} size={34} accessible={false} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="headingS">{moods[level].label}</Text>
                <Text variant="labelXs" tone="secondary">
                  {moods[level].description}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>
        <Footer>
          <Button label="Next" trailingIcon={ArrowRight} onPress={next} />
        </Footer>
      </Screen>
    );
  }

  if (step === 2) {
    return (
      <Screen background={tokens.color.mood.happy}>
        <Top step={2} onSkip={skip} />
        <ScrollView contentContainerStyle={styles.content}>
          <Text variant="displayL" style={styles.center} accessibilityRole="header">
            Check in, in seconds
          </Text>
          <Text variant="bodyM" style={styles.center}>
            Tap a face. Add how you feel and what happened, only if you want to.
          </Text>
          <View style={styles.orbit} accessible={false}>
            <View style={styles.orbitRing}>
              <Text variant="displayXl" style={{ fontSize: 72, lineHeight: 76 }}>
                ?
              </Text>
            </View>
            {moodLevels.map((level, i) => {
              const angle = (Math.PI * 2 * i) / moodLevels.length - Math.PI / 2;
              return (
                <View
                  key={level}
                  style={[
                    styles.orbitFace,
                    {
                      backgroundColor: moods[level].color,
                      left: 110 + Math.cos(angle) * 105,
                      top: 110 + Math.sin(angle) * 105,
                    },
                  ]}
                >
                  <MoodFace mood={level} size={44} accessible={false} />
                </View>
              );
            })}
          </View>
        </ScrollView>
        <Footer>
          <Button label="Next" trailingIcon={ArrowRight} onPress={next} />
        </Footer>
      </Screen>
    );
  }

  if (step === 3) {
    const stickers: { icon: LucideIcon; label: string }[] = [
      { icon: Moon, label: '8h sleep' },
      { icon: Sun, label: 'Sunny walk' },
      { icon: Users, label: 'Friends' },
      { icon: Pill, label: 'Meds taken' },
    ];
    return (
      <Screen background={tokens.color.mood.low}>
        <Top step={3} onSkip={skip} />
        <ScrollView contentContainerStyle={styles.content}>
          <Text variant="displayL" style={styles.center} accessibilityRole="header">
            Find your happy recipe
          </Text>
          <Text variant="bodyM" style={styles.center}>
            Moodbase spots what lifts you up and what drags you down, so you can do more of what
            works.
          </Text>
          <View style={styles.recipe} accessible={false}>
            <View style={styles.sun}>
              <MoodFace mood={5} size={96} accessible={false} />
            </View>
            <View style={styles.stickers}>
              {stickers.map(({ icon: Icon, label }) => (
                <View key={label} style={styles.sticker}>
                  <Icon size={14} color={tokens.color.icon.default} />
                  <Text variant="labelXs">{label}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={[styles.recipeCard, hardShadow('m', 1.5)]}>
            <Text variant="overline" style={styles.upper}>
              Your happy recipe
            </Text>
            <Text variant="headingS">Happiest after 7h+ sleep</Text>
            <Text variant="labelXs" tone="secondary">
              Content or Happy on 10 of 12 days
            </Text>
          </View>
          <View style={[styles.watch, hardShadow('s', 1.5)]}>
            <CloudRain size={16} color={tokens.color.icon.default} />
            <Text variant="labelS">Watch out: rainy mornings</Text>
          </View>
          <Text variant="caption" tone="secondary" style={styles.center}>
            An example. Your own patterns appear after a week or two of check-ins.
          </Text>
        </ScrollView>
        <Footer>
          <Button label="Next" trailingIcon={ArrowRight} onPress={next} />
        </Footer>
      </Screen>
    );
  }

  return (
    <Screen background={tokens.color.mood.neutral}>
      <Top step={4} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.yoursHeader}>
            <View style={styles.faceCircleLarge}>
              <MoodFace mood={3} size={48} accessible={false} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="displayL" accessibilityRole="header">
                Make it yours
              </Text>
              <Text variant="caption" tone="secondary">
                All optional. Change it any time.
              </Text>
            </View>
          </View>

          <TextField
            label="What should we call you?"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoComplete="given-name"
            maxLength={40}
            returnKeyType="done"
          />

          <View style={styles.group} accessibilityRole="none">
            <Text variant="labelM">When should we remind you?</Text>
            <View style={styles.chips}>
              {(Object.keys(reminderTimes) as Reminder[]).map((r) => (
                <Chip
                  key={r}
                  label={reminderTimes[r].label}
                  selected={reminders.includes(r)}
                  onToggle={() => setReminders((l) => toggle(l, r))}
                />
              ))}
              <Chip
                label="No reminders"
                selected={reminders.length === 0}
                onToggle={() => setReminders([])}
              />
            </View>
          </View>

          <View style={styles.group}>
            <Text variant="labelM">What else would you like to track?</Text>
            <View style={styles.chips}>
              {(Object.keys(factorLabels) as Factor[]).map((f) => (
                <Chip
                  key={f}
                  label={factorLabels[f]}
                  selected={factors.includes(f)}
                  onToggle={() => setFactors((l) => toggle(l, f))}
                />
              ))}
            </View>
            <Text variant="caption" tone="secondary">
              Weather is added for you if you allow location.
            </Text>
          </View>
          {note && (
            <Text variant="bodyS" accessibilityRole="alert">
              {note}
            </Text>
          )}
        </ScrollView>
        <Footer>
          <Button
            label={saving ? 'Saving…' : 'Start my first check-in'}
            trailingIcon={ArrowRight}
            disabled={saving}
            onPress={() => void finish()}
          />
        </Footer>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Screen({ background, children }: { background: string; children: ReactNode }) {
  return (
    <SafeAreaView style={[styles.page, { backgroundColor: background }]}>{children}</SafeAreaView>
  );
}

function Footer({ children }: { children: ReactNode }) {
  return <View style={styles.footer}>{children}</View>;
}

/** Figma › Onboarding dots: progress dashes and Skip. */
function Top({ step, onSkip }: { step: number; onSkip?: () => void }) {
  return (
    <View style={styles.top}>
      <View
        style={styles.dashes}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={`Step ${String(step)} of ${String(STEPS)}`}
      >
        {Array.from({ length: STEPS }, (_, i) => (
          <View
            key={i}
            style={[
              styles.dash,
              {
                backgroundColor:
                  i + 1 < step
                    ? tokens.color.surface.inverse
                    : i + 1 === step
                      ? tokens.color.action.primary
                      : tokens.color.surface.card,
              },
            ]}
          />
        ))}
      </View>
      {onSkip && (
        <PillButton
          label="Skip"
          icon={SkipForward}
          accessibilityHint="Go to the last step"
          onPress={onSkip}
        />
      )}
    </View>
  );
}

function PromiseSticker({
  icon: Icon,
  label,
  color,
}: {
  icon: LucideIcon;
  label: string;
  color: string;
}) {
  return (
    <View style={[styles.promise, hardShadow('m', 2), { backgroundColor: color }]}>
      <View style={styles.promiseIcon}>
        <Icon size={22} color={tokens.color.icon.default} strokeWidth={2} />
      </View>
      <Text variant="headingS" style={styles.center}>
        {label}
      </Text>
    </View>
  );
}

const ink = tokens.color.border.strong;

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { padding: tokens.space[6], gap: tokens.space[4] },
  center: { textAlign: 'center' },
  upper: { textTransform: 'uppercase' },
  footer: {
    paddingHorizontal: tokens.space[6],
    paddingBottom: tokens.space[4],
    paddingTop: tokens.space[2],
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
    paddingHorizontal: tokens.space[6],
    paddingTop: tokens.space[2],
  },
  dashes: { flex: 1, flexDirection: 'row', gap: 6 },
  dash: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    borderWidth: tokens.borderWidth.default,
    borderColor: ink,
  },
  hero: { height: 200, alignItems: 'center', justifyContent: 'center' },
  bigFace: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: tokens.color.surface.card,
    borderWidth: 2,
    borderColor: ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubble: {
    position: 'absolute',
    top: 0,
    left: 20,
    zIndex: 1,
    paddingHorizontal: tokens.space[4],
    paddingVertical: tokens.space[2],
    borderRadius: tokens.radius.md,
    borderColor: ink,
    backgroundColor: tokens.color.surface.card,
  },
  hand: { position: 'absolute', left: 10, bottom: 10 },
  promises: { flexDirection: 'row', gap: tokens.space[2] },
  promise: {
    flex: 1,
    alignItems: 'center',
    gap: tokens.space[2],
    paddingVertical: tokens.space[3],
    paddingHorizontal: tokens.space[1],
    borderRadius: tokens.radius.lg,
    borderColor: ink,
  },
  promiseIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: tokens.borderWidth.default,
    borderColor: ink,
    backgroundColor: tokens.color.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  faceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
    paddingVertical: tokens.space[2],
    paddingHorizontal: tokens.space[3],
    borderRadius: tokens.radius.lg,
    borderWidth: tokens.borderWidth.default,
    borderColor: ink,
  },
  faceCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: tokens.borderWidth.default,
    borderColor: ink,
    backgroundColor: tokens.color.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  faceCircleLarge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: tokens.borderWidth.default,
    borderColor: ink,
    backgroundColor: tokens.color.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbit: { width: 264, height: 264, alignSelf: 'center' },
  orbitRing: {
    position: 'absolute',
    left: 62,
    top: 62,
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: ink,
    backgroundColor: tokens.color.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitFace: {
    position: 'absolute',
    width: 54,
    height: 54,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recipe: { alignItems: 'center', gap: tokens.space[3] },
  sun: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: ink,
    backgroundColor: tokens.color.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stickers: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: tokens.space[2],
  },
  sticker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: tokens.space[2],
    paddingVertical: 4,
    borderRadius: tokens.radius.full,
    borderWidth: tokens.borderWidth.default,
    borderColor: ink,
    backgroundColor: tokens.color.surface.card,
  },
  recipeCard: {
    gap: 2,
    padding: tokens.space[3],
    borderRadius: tokens.radius.md,
    borderColor: ink,
    backgroundColor: tokens.color.surface.card,
  },
  watch: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: tokens.space[2],
    paddingHorizontal: tokens.space[3],
    paddingVertical: tokens.space[2],
    borderRadius: tokens.radius.full,
    borderColor: ink,
    backgroundColor: tokens.color.mood.struggling,
  },
  yoursHeader: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[3] },
  group: { gap: tokens.space[2] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
});
