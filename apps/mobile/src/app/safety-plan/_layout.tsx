import { Stack } from 'expo-router';

import { SafetyPlanDraftProvider } from '../../state/safetyPlanDraft';
import { tokens } from '../../theme/tokens';

/** Safety plan: intro → six steps → done, and My safety plan (spec §6.7). */
export default function SafetyPlanLayout() {
  return (
    <SafetyPlanDraftProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: tokens.color.surface.page },
        }}
      />
    </SafetyPlanDraftProvider>
  );
}
