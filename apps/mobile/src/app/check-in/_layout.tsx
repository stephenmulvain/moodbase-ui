import { Stack } from 'expo-router';

import { CheckInDraftProvider } from '../../state/checkInDraft';
import { tokens } from '../../theme/tokens';

/** The check-in flow: How are you feeling? → How did today go? → Saved. */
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
        <Stack.Screen name="today" />
        <Stack.Screen name="saved" options={{ gestureEnabled: false }} />
      </Stack>
    </CheckInDraftProvider>
  );
}
