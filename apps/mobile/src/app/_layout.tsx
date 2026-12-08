import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import { AppLock } from '../components/AppLock';
import { Text } from '../components/Text';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CheckInsProvider } from '../state/checkIns';
import { DatabaseProvider } from '../state/database';
import { SafetyPlanProvider } from '../state/safetyPlan';
import { SettingsProvider } from '../state/settings';
import { useMoodbaseFonts } from '../theme/fonts';
import { tokens } from '../theme/tokens';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useMoodbaseFonts();

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {fontsLoaded || fontError ? (
        <DatabaseProvider loading={<Loading />} failed={(message) => <Failed message={message} />}>
          <CheckInsProvider loading={<Loading />}>
            <SafetyPlanProvider loading={<Loading />}>
              <SettingsProvider loading={<Loading />}>
                <AppLock>
                  <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="(tabs)" />
                    <Stack.Screen
                      name="check-in"
                      options={{ presentation: 'fullScreenModal', gestureEnabled: false }}
                    />
                    <Stack.Screen name="diary/[id]" />
                    <Stack.Screen name="insights/[factor]" />
                    <Stack.Screen name="foundations" />
                    <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
                    <Stack.Screen name="safety-plan" />
                    <Stack.Screen
                      name="exercise/[id]"
                      options={{ presentation: 'fullScreenModal' }}
                    />
                    <Stack.Screen name="get-help" options={{ presentation: 'modal' }} />
                    <Stack.Screen name="settings" />
                  </Stack>
                </AppLock>
              </SettingsProvider>
            </SafetyPlanProvider>
          </CheckInsProvider>
        </DatabaseProvider>
      ) : (
        <Loading />
      )}
    </SafeAreaProvider>
  );
}

function Loading() {
  return (
    <View style={centered}>
      <ActivityIndicator color={tokens.color.icon.default} accessibilityLabel="Loading" />
    </View>
  );
}

/** Shown if the database can't be opened. Nothing is deleted; restarting usually fixes it. */
function Failed({ message }: { message: string }) {
  return (
    <View style={[centered, { padding: tokens.space[6], gap: tokens.space[3] }]}>
      <Text variant="headingM" accessibilityRole="header">
        Your check-ins couldn’t be opened
      </Text>
      <Text variant="bodyM" tone="secondary" style={{ textAlign: 'center' }}>
        Nothing has been deleted. Close Moodbase and open it again. If this keeps happening, your
        phone may need to be unlocked first.
      </Text>
      <Text variant="caption" tone="tertiary" selectable>
        {message}
      </Text>
    </View>
  );
}

const centered = {
  flex: 1,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
  backgroundColor: tokens.color.surface.page,
};
