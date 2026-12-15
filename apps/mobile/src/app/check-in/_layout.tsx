import { Stack } from 'expo-router';

import { CheckInDraftProvider } from '../../state/checkInDraft';
import { tokens } from '../../theme/tokens';

/** The check-in flow: How are you feeling? → What’s behind it? → How did today go? → Saved. */
export default function CheckInLayout() {
  return (
    <CheckInDraftProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: tokens.color.surface.muted },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="feelings" />
        <Stack.Screen name="today" />
        <Stack.Screen name="saved" options={{ gestureEnabled: false }} />
      </Stack>
    </CheckInDraftProvider>
  );
}
