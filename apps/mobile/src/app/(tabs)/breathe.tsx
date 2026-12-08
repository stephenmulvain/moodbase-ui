import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '../../components/Text';
import { tokens } from '../../theme/tokens';

/** Placeholder until the Breathe flow (spec §6.6, build step 8). */
export default function Breathe() {
  return (
    <SafeAreaView style={styles.page} edges={['top', 'left', 'right']}>
      <View style={styles.body}>
        <Text variant="displayL" accessibilityRole="header">
          Box breathing
        </Text>
        <Text variant="bodyL" tone="secondary">
          Breathe in for 4, hold for 4, breathe out for 4, hold for 4. The guided version is coming
          in a later build.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: tokens.space[6], backgroundColor: tokens.color.surface.page },
  body: { gap: tokens.space[3] },
});
