import { router } from 'expo-router';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { hardShadow } from '../theme/shadow';
import { tokens } from '../theme/tokens';
import { Button } from './Button';
import { Text } from './Text';

/**
 * Figma › Support now: shown as soon as "Suicidal thoughts" is picked, and first on the Saved
 * screen. 988 is one tap away; the safety plan is the next step.
 */
export function SupportNow() {
  return (
    <View
      style={[styles.card, hardShadow('m', 2)]}
      accessibilityRole="summary"
      accessibilityLiveRegion="polite"
    >
      <Text variant="headingM" accessibilityRole="header">
        You don’t have to go through this alone
      </Text>
      <Text variant="bodyS">
        Talking to someone now can help. 988 is free, private and open any time.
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
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push('/safety-plan')}
        style={styles.link}
        hitSlop={8}
      >
        <Text variant="labelS" style={styles.underline}>
          Open my safety plan
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: tokens.space[2],
    padding: tokens.space[4],
    borderRadius: tokens.radius.lg,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.mood.struggling,
  },
  actions: { flexDirection: 'row', gap: 10, paddingTop: tokens.space[1] },
  link: { alignSelf: 'flex-start', paddingVertical: tokens.space[1] },
  underline: { textDecorationLine: 'underline' },
});
