import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { tr } from '@/i18n/tr';
import { AppText, spacing, useAppTheme } from '@/ui';

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const LABELS: Record<string, string> = {
  index: tr.tabs.now,
  gunluk: tr.tabs.log,
  muzik: tr.tabs.music,
  rehber: tr.tabs.guide,
};

/**
 * Yalnızca web önizlemesi: yazılı sekme çubuğu. Telefonda `_layout.tsx` (yerel sekme çubuğu) kullanılır.
 */
function TabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom, spacing.sm) },
      ]}
      accessibilityRole="tablist">
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            onPress={() => {
              if (!focused) navigateToTab(route.key);
            }}
            style={styles.tab}>
            <AppText variant={focused ? 'label' : 'body'} tone={focused ? 'default' : 'secondary'}>
              {LABELS[route.name] ?? route.name}
            </AppText>
            <View style={[styles.indicator, focused && { backgroundColor: colors.accent }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="gunluk" />
      <Tabs.Screen name="muzik" />
      <Tabs.Screen name="rehber" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.sm },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 48, gap: 4 },
  indicator: { width: 6, height: 6, borderRadius: 3 },
});
