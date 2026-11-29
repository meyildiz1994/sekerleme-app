import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { privacyNotice } from '@/content/legal';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, Screen, spacing } from '@/ui';

export default function PrivacyNoticeScreen() {
  return (
    <Screen footer={<Button variant="soft" label={tr.settings.close} onPress={() => router.back()} />}>
      <AppText variant="title" accessibilityRole="header" style={styles.title}>
        {privacyNotice.title}
      </AppText>
      <Card>
        {privacyNotice.sections.map((section) => (
          <View key={section.heading} style={styles.section}>
            <AppText variant="heading">{section.heading}</AppText>
            <AppText tone="secondary">{section.body}</AppText>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { textAlign: 'center', paddingTop: spacing.md },
  section: { gap: spacing.xs, paddingVertical: spacing.xs },
});
