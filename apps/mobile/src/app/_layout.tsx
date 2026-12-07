import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CheckInsProvider } from '../state/checkIns';
import { useMoodbaseFonts } from '../theme/fonts';
import { tokens } from '../theme/tokens';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useMoodbaseFonts();

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {fontsLoaded || fontError ? (
        <CheckInsProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen
              name="check-in"
              options={{ presentation: 'fullScreenModal', gestureEnabled: false }}
            />
            <Stack.Screen name="breathe" />
            <Stack.Screen name="foundations" />
          </Stack>
        </CheckInsProvider>
      ) : (
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: tokens.color.surface.page,
          }}
        >
          <ActivityIndicator color={tokens.color.icon.default} accessibilityLabel="Loading" />
        </View>
      )}
    </SafeAreaProvider>
  );
}
