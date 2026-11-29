import { Image } from 'expo-image';
import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Mascot, Screen, spacing } from '@/ui';

export default function WelcomeScreen() {
  const { consentsAccepted } = useProfile();
  // Onay verip profili yarıda bıraktıysa kaldığı yerden devam eder
  if (consentsAccepted) return <Redirect href="/baslangic/isim" />;

  return (
    <Screen
      centered
      footer={
        <AppText variant="caption" tone="secondary" style={styles.center}>
          {tr.medicalDisclaimer}
        </AppText>
      }>
      <Image
        source={require('../../../assets/images/wordmark.png')}
        style={styles.wordmark}
        contentFit="contain"
        accessibilityLabel={tr.appName}
      />
      <Mascot mood="waving" size={170} />
      <AppText variant="heading" tone="secondary" style={[styles.center, styles.body]}>
        {tr.onboarding.welcomeBody}
      </AppText>
      <View style={styles.cta}>
        <Button label={tr.onboarding.start} onPress={() => router.push('/baslangic/onay')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wordmark: { width: 240, height: 50, marginBottom: spacing.lg },
  center: { textAlign: 'center' },
  body: { paddingHorizontal: spacing.md, marginTop: spacing.md },
  cta: { alignSelf: 'stretch', marginTop: spacing.xl },
});
