import { NativeTabs } from 'expo-router/native-tabs';

import { tr } from '@/i18n/tr';
import { useAppTheme } from '@/ui';

/**
 * Yerel sekme çubuğu. iOS 26'da sistemin Liquid Glass sekme çubuğu çizilir ve aşağı kaydırınca
 * küçülür; eski iOS'ta standart sekme çubuğu, Android'de Material 3 alt gezinme kullanılır.
 */
export default function TabsLayout() {
  const { colors } = useAppTheme();

  return (
    <NativeTabs
      minimizeBehavior="onScrollDown"
      tintColor={colors.primary}
      backgroundColor={colors.surface}
      indicatorColor={colors.primarySoft}
      iconColor={{ default: colors.textSecondary, selected: colors.primary }}
      labelStyle={{ default: { color: colors.textSecondary }, selected: { color: colors.primary } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{tr.tabs.now}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'moon.stars', selected: 'moon.stars.fill' }} md="bedtime" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="gunluk">
        <NativeTabs.Trigger.Label>{tr.tabs.log}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'calendar', selected: 'calendar' }} md="calendar_month" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="muzik">
        <NativeTabs.Trigger.Label>{tr.tabs.music}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'music.note', selected: 'music.note' }} md="music_note" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="rehber">
        <NativeTabs.Trigger.Label>{tr.tabs.guide}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} md="menu_book" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profilim">
        <NativeTabs.Trigger.Label>{tr.tabs.profile}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }} md="account_circle" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
