import { Stack } from 'expo-router';

import { tokens } from '../../theme/tokens';

/** Settings, and the two-step "Delete all data" (spec §6.8, Figma › Settings). */
export default function SettingsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: tokens.color.surface.page },
      }}
    />
  );
}
