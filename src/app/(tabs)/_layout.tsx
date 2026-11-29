import { NativeTabs } from 'expo-router/native-tabs';

import { tr } from '@/i18n/tr';
import { useAppTheme } from '@/ui';

export default function TabsLayout() {
  const { colors } = useAppTheme();

  return (
    <NativeTabs
      backgroundColor={colors.surface}
      indicatorColor={colors.primarySoft}
      iconColor={{ default: colors.textSecondary, selected: colors.primary }}
      labelStyle={{ default: { color: colors.textSecondary }, selected: { color: colors.primary } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{tr.tabs.now}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'moon', selected: 'moon.fill' }} md="bedtime" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="gunluk">
        <NativeTabs.Trigger.Label>{tr.tabs.log}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="muzik">
        <NativeTabs.Trigger.Label>{tr.tabs.music}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="music.note" md="music_note" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="rehber">
        <NativeTabs.Trigger.Label>{tr.tabs.guide}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="book" md="menu_book" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
