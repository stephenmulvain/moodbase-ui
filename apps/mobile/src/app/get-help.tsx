import { router } from 'expo-router';
import { ListOrdered, X } from 'lucide-react-native';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { ContactRow, PlanSectionRow } from '../components/SafetyPlanParts';
import { Text } from '../components/Text';
import { steps } from '../safetyPlan/steps';
import { isFilled } from '../safetyPlan/text';
import { useSafetyPlan } from '../state/safetyPlan';
import { hardShadow } from '../theme/shadow';
import { tokens } from '../theme/tokens';

/** Safety plan 9 – Get help sheet. Always reachable from the safety plan (spec §6.7). */
export default function GetHelp() {
  const { plan, hasPlan } = useSafetyPlan();
  const people = plan.peopleToAsk.filter((p) => p.phone);
  const filled = steps.filter((s) => isFilled(plan, s.key)).length;

  return (
    <SafeAreaView style={styles.page} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text variant="headingL" accessibilityRole="header">
            Get help now
          </Text>
          <IconButton icon={X} size="m" accessibilityLabel="Close" onPress={() => router.back()} />
        </View>
        <Text variant="bodyM" tone="secondary">
          You don’t have to go through this alone. Reach out to someone now.
        </Text>

        <View style={[styles.crisis, hardShadow('m', 2)]}>
          <Text variant="labelL">988 Suicide & Crisis Lifeline</Text>
          <Text variant="bodyS">
            Free, private and open 24/7. Talk or text with a trained counselor.
          </Text>
          <View style={styles.actions}>
            <View style={{ flex: 1 }}>
              <Button
                label="Call 988"
                accessibilityLabel="Call 988, the Suicide and Crisis Lifeline"
                onPress={() => void Linking.openURL('tel:988')}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label="Text 988"
                variant="secondary"
                accessibilityLabel="Text 988, the Suicide and Crisis Lifeline"
                onPress={() => void Linking.openURL('sms:988')}
              />
            </View>
          </View>
        </View>

        {people.length > 0 && (
          <>
            <Text variant="overline" tone="secondary" style={styles.upper}>
              Your people
            </Text>
            {people.map((p, i) => (
              <ContactRow key={`${p.name}-${String(i)}`} contact={p} />
            ))}
          </>
        )}

        <Text variant="overline" tone="secondary" style={styles.upper}>
          Your plan
        </Text>
        <PlanSectionRow
          icon={ListOrdered}
          title="My safety plan"
          summary={
            hasPlan
              ? `${String(filled)} of ${String(steps.length)} steps filled in`
              : 'Not made yet. It takes a few minutes.'
          }
          onPress={() => {
            router.back();
            router.push('/safety-plan');
          }}
        />

        <Pressable
          accessibilityRole="link"
          onPress={() => void Linking.openURL('https://findahelpline.com')}
          style={styles.link}
        >
          <Text variant="labelS" tone="secondary" style={styles.underline}>
            Outside the US? Find a helpline near you
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.card },
  content: {
    paddingHorizontal: tokens.space[6],
    paddingTop: 10,
    paddingBottom: tokens.space[8],
    gap: 14,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(23,23,23,0.25)',
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  crisis: {
    gap: tokens.space[1],
    padding: tokens.space[4],
    borderRadius: tokens.radius.lg,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.mood.struggling,
  },
  actions: { flexDirection: 'row', gap: 10, paddingTop: 10 },
  upper: { textTransform: 'uppercase' },
  link: {
    alignSelf: 'center',
    minHeight: tokens.size.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: tokens.space[3],
  },
  underline: { textDecorationLine: 'underline' },
});
