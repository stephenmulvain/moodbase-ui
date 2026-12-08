import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { NoteCard, SettingsCard, SettingsHeader } from '../../components/SettingsParts';
import { Text } from '../../components/Text';
import { deletionSummary } from '../../settings/data';
import { useExport } from '../../settings/useExport';
import { useCheckIns } from '../../state/checkIns';
import { useSafetyPlan } from '../../state/safetyPlan';
import { tokens } from '../../theme/tokens';

/**
 * Delete all data, step 1 of 2 (Figma › Delete all data – 1). Names exactly what will be lost and
 * offers an export. "Keep my data" is the main button; deleting is only a link.
 */
export default function DeleteAllData() {
  const { checkIns } = useCheckIns();
  const { hasPlan } = useSafetyPlan();
  const { exportData, note } = useExport();

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <SettingsHeader />
        <Text variant="displayL" accessibilityRole="header">
          Delete all data?
        </Text>
        <Text variant="bodyM" tone="secondary">
          This removes everything Moodbase keeps on this phone:
        </Text>
        <SettingsCard>
          <View style={styles.list}>
            {deletionSummary(checkIns, hasPlan).map((line) => (
              <View key={line} style={styles.bullet}>
                <Text variant="labelM">•</Text>
                <Text variant="labelM" style={{ flex: 1 }}>
                  {line}
                </Text>
              </View>
            ))}
          </View>
        </SettingsCard>
        <NoteCard>
          <Text variant="bodyS" tone="secondary">
            Want a copy first? Export your data before you delete it.
          </Text>
        </NoteCard>
        {note && (
          <Text variant="bodyS" accessibilityRole="alert">
            {note}
          </Text>
        )}
      </ScrollView>
      <View style={styles.footer}>
        <Button
          label="Export my data first"
          variant="secondary"
          onPress={() => void exportData()}
        />
        <Button label="Keep my data" onPress={() => router.back()} />
        <Pressable
          accessibilityRole="link"
          onPress={() => router.push('/settings/delete-confirm')}
          style={styles.link}
        >
          <Text variant="labelS" tone="secondary" style={styles.underline}>
            Continue to delete
          </Text>
        </Pressable>
      </View>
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
  list: { padding: tokens.space[4], gap: tokens.space[2] },
  bullet: { flexDirection: 'row', gap: tokens.space[2] },
  link: { alignSelf: 'center', padding: tokens.space[2] },
  underline: { textDecorationLine: 'underline' },
});
