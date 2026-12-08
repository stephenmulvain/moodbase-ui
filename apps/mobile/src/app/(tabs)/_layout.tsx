import { Tabs } from 'expo-router';

import { TabBar } from '../../components/TabBar';
import { tokens } from '../../theme/tokens';

export default function TabsLayout() {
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
