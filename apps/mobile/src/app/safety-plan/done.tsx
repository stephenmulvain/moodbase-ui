import { router } from 'expo-router';
import { House, ListChecks, Share2 } from 'lucide-react-native';
import { ScrollView, Share, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { HugIllustration } from '../../components/HugIllustration';
import { Text } from '../../components/Text';
import { steps } from '../../safetyPlan/steps';
import { planToText } from '../../safetyPlan/text';
import { useSafetyPlan } from '../../state/safetyPlan';
import { tokens } from '../../theme/tokens';

/** Safety plan 7 – Done. */
export default function SafetyPlanDone() {
  const { plan, hasPlan } = useSafetyPlan();
  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="displayL" accessibilityRole="header" style={styles.center}>
          We’re glad you’re here
        </Text>
        <Text variant="bodyL" tone="secondary" style={styles.center}>
          {hasPlan
            ? 'Your plan is saved on this phone. Find it under Get help, whenever you need it.'
            : 'You can come back and fill in your plan any time. Find it under Get help.'}
        </Text>
        <View style={styles.art}>
          <HugIllustration width={272} />
        </View>
        {hasPlan && (
          <Button
            label="Share with someone I trust"
            variant="secondary"
            leadingIcon={Share2}
            onPress={() => void Share.share({ message: planToText(plan, steps) })}
          />
        )}
      </ScrollView>
      <View style={styles.footer}>
        <Button
          label="See my plan"
          trailingIcon={ListChecks}
          onPress={() => router.replace('/safety-plan')}
        />
        <Button
          label="Back to Home"
          variant="secondary"
          leadingIcon={House}
          onPress={() => router.dismissTo('/')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: tokens.color.surface.page },
  content: { padding: tokens.space[6], gap: tokens.space[4] },
  center: { textAlign: 'center' },
  art: { alignItems: 'center', paddingVertical: tokens.space[2] },
  footer: {
    paddingHorizontal: tokens.space[6],
    paddingBottom: tokens.space[4],
    gap: tokens.space[3],
  },
});
