import { Redirect, Tabs } from 'expo-router';

import { TabBar } from '../../components/TabBar';
import { useSettings } from '../../state/settings';
import { tokens } from '../../theme/tokens';

export default function TabsLayout() {
  const { settings } = useSettings();
  // First launch: onboarding before anything else (spec §6.1).
  if (!settings.onboarded) return <Redirect href="/onboarding" />;
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: tokens.color.surface.page },
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="diary" />
      <Tabs.Screen name="insights" />
      <Tabs.Screen name="breathe" />
    </Tabs>
  );
}
