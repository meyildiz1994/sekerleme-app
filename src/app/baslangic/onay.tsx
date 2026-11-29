import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { healthDataConsent } from '@/content/legal';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, CheckMark, Mascot, OptionPill, Screen, spacing, SpeechBubble, StepHeader } from '@/ui';

/**
 * KVKK: aydınlatma (bilgilendirme) ile açık rıza ayrı ayrı alınır, önceden işaretli kutu yoktur.
 */
export default function ConsentScreen() {
  const { acceptConsents } = useProfile();
  const [noticeRead, setNoticeRead] = useState(false);
  const [consent, setConsent] = useState(false);

  return (
    <Screen
      topBar={<StepHeader step={1} total={3} onBack={() => router.back()} backLabel={tr.onboarding.back} />}
      footer={
        <Button
          label={tr.onboarding.continue}
          disabled={!noticeRead || !consent}
          onPress={() => {
            acceptConsents();
            router.replace('/baslangic/isim');
          }}
        />
      }>
      <View style={styles.hero}>
        <SpeechBubble text={tr.onboarding.consentBubble} />
        <Mascot mood="happy" size={110} />
      </View>
      <Card>
        <AppText>{tr.onboarding.consentSummary}</AppText>
        <Button variant="text" label={tr.onboarding.fullNotice} onPress={() => router.push('/baslangic/aydinlatma')} />
      </Card>
      <OptionPill
        role="checkbox"
        label={tr.onboarding.readNotice}
        selected={noticeRead}
        onPress={() => setNoticeRead((v) => !v)}
        right={<CheckMark checked={noticeRead} />}
      />
      <OptionPill
        role="checkbox"
        label={tr.onboarding.giveConsent}
        description={healthDataConsent.body}
        selected={consent}
        onPress={() => setConsent((v) => !v)}
        right={<CheckMark checked={consent} />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
});
