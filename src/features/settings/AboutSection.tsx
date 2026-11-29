import * as Application from 'expo-application';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { StyleSheet } from 'react-native';

import { PRIVACY_POLICY_URL, SUPPORT_URL } from '@/content/legal';
import { tr } from '@/i18n/tr';
import { AppText, Card, ListRow, spacing, useAppTheme } from '@/ui';

function appVersion(): string {
  const version = Application.nativeApplicationVersion ?? Constants.expoConfig?.version ?? '';
  const build = Application.nativeBuildVersion;
  return build ? `${version} (${build})` : version;
}

export function AboutSection() {
  const { colors } = useAppTheme();
  const open = (url: string) => WebBrowser.openBrowserAsync(url, { controlsColor: colors.primary }).catch(() => undefined);

  return (
    <>
      <AppText variant="heading" style={styles.sectionTitle} accessibilityRole="header">
        {tr.settings.about.title}
      </AppText>
      <Card style={styles.card}>
        <ListRow
          icon={{ ios: 'doc.text', android: 'description', web: 'description' }}
          label={tr.settings.about.privacyNotice}
          onPress={() => router.push('/yasal')}
          divider
        />
        <ListRow
          icon={{ ios: 'lock.shield', android: 'shield', web: 'shield' }}
          label={tr.settings.about.privacyPolicy}
          kind="external"
          onPress={() => open(PRIVACY_POLICY_URL)}
          divider
        />
        <ListRow
          icon={{ ios: 'questionmark.circle', android: 'help', web: 'help' }}
          label={tr.settings.about.support}
          kind="external"
          onPress={() => open(SUPPORT_URL)}
          divider
        />
        <ListRow
          icon={{ ios: 'music.note.list', android: 'library_music', web: 'library_music' }}
          label={tr.settings.about.licenses}
          onPress={() => router.push('/lisanslar')}
          divider
        />
        <ListRow icon={{ ios: 'info.circle', android: 'info', web: 'info' }} label={tr.settings.about.version} value={appVersion()} />
      </Card>
      <AppText variant="caption" tone="secondary" style={styles.disclaimer}>
        {tr.medicalDisclaimer}
      </AppText>
    </>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { paddingHorizontal: spacing.sm, marginTop: spacing.sm },
  card: { paddingVertical: spacing.xs, gap: 0 },
  disclaimer: { textAlign: 'center', paddingHorizontal: spacing.lg },
});
