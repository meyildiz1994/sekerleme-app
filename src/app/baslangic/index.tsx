import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, Screen, spacing } from '@/ui';

export default function WelcomeScreen() {
  const { consentsAccepted } = useProfile();
  // Onay verip profili yarıda bıraktıysa kaldığı yerden devam eder
  if (consentsAccepted) return <Redirect href="/baslangic/profil" />;

  return (
    <Screen footer={<Button label={tr.onboarding.start} size="big" onPress={() => router.push('/baslangic/onay')} />}>
      <View style={styles.hero}>
        <AppText variant="display" accessibilityRole="header">
          {tr.onboarding.welcomeTitle}
        </AppText>
        <AppText tone="secondary">{tr.onboarding.welcomeBody}</AppText>
      </View>
      <Card>
        {tr.onboarding.points.map((point) => (
          <AppText key={point}>• {point}</AppText>
        ))}
      </Card>
      <AppText variant="caption" tone="secondary">
        {tr.medicalDisclaimer}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.sm, paddingVertical: spacing.xl },
});
