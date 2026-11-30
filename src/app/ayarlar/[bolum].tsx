import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ShortNapSettings, WakeWindowSettings } from '@/features/day/ShortNapSettings';
import { NotificationSettings } from '@/features/notifications/NotificationSettings';
import { AboutSection } from '@/features/settings/AboutSection';
import { AppearanceSettings } from '@/features/settings/AppearanceSettings';
import { DataSection } from '@/features/settings/DataSection';
import { isSettingsSection, type SettingsSectionId } from '@/features/settings/sections';
import { tr } from '@/i18n/tr';
import { EmptyState, IconButton, Screen, spacing } from '@/ui';

const CONTENT: Record<SettingsSectionId, () => React.ReactNode> = {
  bildirimler: () => <NotificationSettings />,
  uyku: () => (
    <>
      <WakeWindowSettings />
      <ShortNapSettings />
    </>
  ),
  gorunum: () => <AppearanceSettings />,
  veriler: () => <DataSection />,
  hakkinda: () => <AboutSection />,
};

/** Profil'deki bir ayar başlığının kendi sayfası (normal sayfa, alt sayfa değil) */
export default function SettingsSectionScreen() {
  const { bolum } = useLocalSearchParams<{ bolum: string }>();
  const topBar = (
    <View style={styles.topBar}>
      <IconButton
        icon={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
        label={tr.guide.back}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/profilim'))}
      />
    </View>
  );
  if (!bolum || !isSettingsSection(bolum)) {
    return (
      <Screen topBar={topBar} centered>
        <EmptyState title={tr.guide.notFoundTitle} description={tr.guide.notFoundBody} />
      </Screen>
    );
  }
  return (
    <Screen topBar={topBar} title={tr.settings.sections[bolum].title}>
      {CONTENT[bolum]()}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { paddingHorizontal: spacing.sm, paddingTop: spacing.sm },
});
