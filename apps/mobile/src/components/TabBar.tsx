import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import { ChartNetwork, House, NotebookPen, Wind, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { hardShadow } from '../theme/shadow';
import { tokens } from '../theme/tokens';
import { MoodFace } from './MoodFace';
import { Text } from './Text';

const tabs: Record<string, { label: string; icon: LucideIcon }> = {
  index: { label: 'Home', icon: House },
  diary: { label: 'Diary', icon: NotebookPen },
  insights: { label: 'Insights', icon: ChartNetwork },
  breathe: { label: 'Breathe', icon: Wind },
};

/**
 * Figma › Tab bar. Active tab = green pill + bold label. "Check in" in the middle is an action,
 * not a tab: a raised button with a + badge that opens the check-in flow.
 */
export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const items = state.routes.map((route, index) => ({ route, focused: state.index === index }));
  const half = Math.ceil(items.length / 2);

  const renderTab = ({ route, focused }: (typeof items)[number]) => {
    const tab = tabs[route.name];
    if (!tab) return null;
    const Icon = tab.icon;
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={tab.label}
        onPress={() => {
          if (!focused) navigateToTab(route.key);
        }}
        style={styles.tab}
      >
        <View style={[styles.pill, focused && { backgroundColor: tokens.color.action.activePill }]}>
          <Icon size={24} color={tokens.color.icon.default} strokeWidth={2} />
        </View>
        <Text variant={focused ? 'overline' : 'labelXs'} tone={focused ? 'primary' : 'tertiary'}>
          {tab.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom, tokens.space[3]) }]}
    >
      {items.slice(0, half).map(renderTab)}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Check in"
        accessibilityHint="Record how you're feeling"
        onPress={() => router.push('/check-in')}
        style={styles.tab}
      >
        {({ pressed }) => (
          <>
            <View style={[styles.checkIn, hardShadow('m', 2, pressed)]}>
              <MoodFace mood={3} size={40} accessible={false} />
              <View style={styles.plus}>
                <Text variant="labelM" style={styles.plusText}>
                  +
                </Text>
              </View>
            </View>
            <Text variant="labelXs" tone="tertiary">
              Check in
            </Text>
          </>
        )}
      </Pressable>
      {items.slice(half).map(renderTab)}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingTop: 10,
    paddingHorizontal: tokens.space[4],
    backgroundColor: tokens.color.surface.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: tokens.color.border.subtle,
  },
  tab: { alignItems: 'center', gap: tokens.space[1], minWidth: tokens.size.touchTarget },
  pill: {
    paddingHorizontal: tokens.space[4],
    paddingVertical: tokens.space[1],
    borderRadius: tokens.radius.full,
  },
  checkIn: {
    width: 56,
    height: 56,
    marginTop: -24,
    borderRadius: tokens.radius.full,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.surface.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plus: {
    position: 'absolute',
    top: -6,
    right: -4,
    width: 22,
    height: 22,
    borderRadius: tokens.radius.full,
    borderWidth: tokens.borderWidth.default,
    borderColor: tokens.color.border.strong,
    backgroundColor: tokens.color.action.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusText: { lineHeight: 18 },
});
