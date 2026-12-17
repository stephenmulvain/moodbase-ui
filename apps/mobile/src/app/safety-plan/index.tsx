import { router } from 'expo-router';
import {
  ArrowRight,
  ChevronLeft,
  FileLock,
  KeyRound,
  Pencil,
  Phone,
  PenLine,
  Share2,
  Smartphone,
} from 'lucide-react-native';
import { Linking, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { HugIllustration } from '../../components/HugIllustration';
import { IconButton } from '../../components/IconButton';
import { GetHelpButton, PlanSectionRow } from '../../components/SafetyPlanParts';
import { Text } from '../../components/Text';
import { steps } from '../../safetyPlan/steps';
import { planToText, summarise } from '../../safetyPlan/text';
import { useDatabase } from '../../state/database';
import { useSafetyPlan } from '../../state/safetyPlan';
import { hardShadow } from '../../theme/shadow';
import { tokens } from '../../theme/tokens';

export default function SafetyPlanHome() {
  const { hasPlan } = useSafetyPlan();
  return hasPlan ? <MyPlan /> : <Intro />;
}

/** Safety plan 0 – Intro. */
function Intro() {
  // Only promise encryption when this build really encrypts (not in Expo Go or the browser).
  const { encrypted } = useDatabase();
  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <IconButton
            icon={ChevronLeft}
            size="m"
            accessibilityLabel="Back"
            onPress={() => router.back()}
          />
          <GetHelpButton />
        </View>
        <View style={{ gap: tokens.space[2] }}>
          <Text variant="displayL" accessibilityRole="header">
            Your safety plan
          </Text>
          <Text variant="bodyL" tone="secondary">
            A plan you make on a calm day, for the hard ones. Six short steps, in your own words.
          </Text>
        </View>
        <View style={styles.center}>
          <HugIllustration width={272} />
        </View>
        <View style={styles.promises}>
          {[
            { label: 'Private', icon: FileLock },
            { label: 'Your words', icon: PenLine },
            encrypted
              ? { label: 'Encrypted', icon: KeyRound }
              : { label: 'On this phone', icon: Smartphone },
          ].map(({ label, icon: Icon }) => (
            <View key={label} style={[styles.promise, hardShadow('m', 2)]}>
              <View style={styles.promiseIcon}>
                <Icon size={24} color={tokens.color.icon.default} strokeWidth={2} />
              </View>
              <Text variant="headingS">{label}</Text>
            </View>
          ))}
        </View>
        <View style={styles.note}>
          <Text variant="bodyS">
            Works best if you fill it in with a therapist or someone you trust.
          </Text>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Pressable accessibilityRole="link" onPress={() => router.back()} style={styles.link}>
          <Text variant="labelS" tone="secondary" style={styles.underline}>
            Not right now
          </Text>
        </Pressable>
        <Button
          label="Start my plan"
          trailingIcon={ArrowRight}
          onPress={() => router.push('/safety-plan/step/1')}
        />
      </View>
    </SafeAreaView>
  );
}

const updatedLabel = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  const today = new Date();
  return d.toDateString() === today.toDateString()
    ? 'updated today'
    : `updated ${d.toLocaleDateString()}`;
};

/** Safety plan 8 – My plan. */
function MyPlan() {
  const { plan } = useSafetyPlan();
  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <IconButton
            icon={ChevronLeft}
            size="m"
            accessibilityLabel="Back"
            onPress={() => router.back()}
          />
          <Text variant="headingL" accessibilityRole="header">
            My safety plan
          </Text>
          <IconButton
            icon={Pencil}
            size="m"
            accessibilityLabel="Edit plan"
            onPress={() => router.push('/safety-plan/step/1')}
          />
        </View>

        <View style={[styles.crisis, hardShadow('m', 2)]}>
          <View style={{ flex: 1 }}>
            <Text variant="labelL">In danger right now?</Text>
            <Text variant="bodyS">Call or text 988. Free, private, any time.</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Call 988, the Suicide and Crisis Lifeline"
            onPress={() => void Linking.openURL('tel:988')}
            style={styles.call}
          >
            <Phone size={22} color={tokens.color.icon.default} strokeWidth={2} />
          </Pressable>
        </View>

        <Text variant="overline" tone="secondary" style={styles.upper}>
          Your plan · {updatedLabel(plan.updatedAt)}
        </Text>
        {steps.map((step, i) => (
          <PlanSectionRow
            key={step.key}
            number={i + 1}
            title={step.sectionTitle}
            summary={summarise(plan, step.key)}
            onPress={() => router.push(`/safety-plan/step/${String(i + 1)}`)}
          />
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <Button
          label="Share my plan"
          variant="secondary"
          leadingIcon={Share2}
          onPress={() => void Share.share({ message: planToText(plan, steps) })}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.page },
  content: { padding: tokens.space[6], gap: tokens.space[4] },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  center: { alignItems: 'center' },
  promises: { flexDirection: 'row', gap: tokens.space[2] },
  promise: {
    flex: 1,
    alignItems: 'center',
    gap: tokens.space[2],
    paddingVertical: tokens.space[3],
    borderRadius: tokens.radius.lg,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.mood.content,
  },
  promiseIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    padding: tokens.space[4],
    borderRadius: tokens.radius.md,
    backgroundColor: tokens.color.surface.card,
  },
  footer: {
    paddingHorizontal: tokens.space[6],
    paddingBottom: tokens.space[4],
    gap: tokens.space[3],
  },
  link: { alignSelf: 'center', padding: tokens.space[2] },
  underline: { textDecorationLine: 'underline' },
  crisis: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[3],
    padding: tokens.space[4],
    borderRadius: tokens.radius.lg,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.mood.struggling,
  },
  call: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  upper: { textTransform: 'uppercase' },
});
