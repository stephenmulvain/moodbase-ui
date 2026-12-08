import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '../../components/Text';
import { tokens } from '../../theme/tokens';

/** Placeholder until Insights (spec §6.5, build step 9). */
export default function Insights() {
  return (
    <SafeAreaView style={styles.page} edges={['top', 'left', 'right']}>
      <Text variant="displayL" accessibilityRole="header">
        Insights
      </Text>
      <Text variant="bodyM" tone="secondary">
        Patterns in your sleep, meds, weather and more will show up here in a later build.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    padding: tokens.space[6],
    gap: tokens.space[2],
    backgroundColor: tokens.color.surface.page,
  },
});
