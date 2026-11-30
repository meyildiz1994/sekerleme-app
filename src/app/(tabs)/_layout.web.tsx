import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { tr } from '@/i18n/tr';
import { AppText, spacing, useAppTheme } from '@/ui';

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TABS: Record<string, { label: string; icon: SymbolViewProps['name'] }> = {
  index: { label: tr.tabs.now, icon: { ios: 'moon.stars', android: 'bedtime', web: 'bedtime' } },
  gunluk: { label: tr.tabs.log, icon: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' } },
  muzik: { label: tr.tabs.music, icon: { ios: 'music.note', android: 'music_note', web: 'music_note' } },
  rehber: { label: tr.tabs.guide, icon: { ios: 'book', android: 'menu_book', web: 'menu_book' } },
  profilim: { label: tr.tabs.profile, icon: { ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' } },
};

/**
 * Yalnızca web önizlemesi: iOS 26 Liquid Glass sekme çubuğunun benzeri (yüzen cam kapsül,
 * seçili sekme hafif dolgu). Telefonda `_layout.tsx` ile sistemin kendi sekme çubuğu kullanılır.
 */
function GlassTabBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  const { colors, name } = useAppTheme();
  const glass = name === 'light' ? 'rgba(255,255,255,0.72)' : 'rgba(35,23,56,0.72)';

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
      <View
        accessibilityRole="tablist"
        style={[
          styles.capsule,
          {
            backgroundColor: glass,
            borderColor: name === 'light' ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.12)',
            // Web'de buzlu cam
            backdropFilter: 'blur(24px) saturate(180%)',
          } as object,
        ]}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const tab = TABS[route.name];
          const color = focused ? colors.primary : colors.text;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={tab?.label}
              onPress={() => !focused && navigateToTab(route.key)}
              style={[styles.tab, focused && { backgroundColor: name === 'light' ? 'rgba(42,27,61,0.10)' : 'rgba(255,255,255,0.14)' }]}>
              {tab ? <SymbolView name={tab.icon} size={24} tintColor={color} /> : null}
              <AppText variant="caption" style={{ color, fontSize: 11, lineHeight: 14 }}>
                {tab?.label ?? route.name}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function WebTabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, sceneStyle: { paddingBottom: 92 } }} tabBar={(props) => <GlassTabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="gunluk" />
      <Tabs.Screen name="muzik" />
      <Tabs.Screen name="rehber" />
      <Tabs.Screen name="profilim" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: spacing.md },
  capsule: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    borderRadius: 999,
    borderWidth: 1,
    padding: 4,
    shadowColor: '#2A1B3D',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, paddingVertical: 8, borderRadius: 999 },
});
