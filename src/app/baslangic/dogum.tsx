import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ProfileForm } from '@/features/profile/ProfileForm';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { Mascot, Screen, spacing, SpeechBubble, StepHeader } from '@/ui';

/** Kaydedince kurulum biter; yönlendirmeyi kök düzendeki koruma yapar. */
export default function BirthStep() {
  const { name = '' } = useLocalSearchParams<{ name?: string }>();
  const { baby, saveProfile } = useProfile();

  return (
    <ProfileForm
      initial={{ name, birthDate: baby?.birthDate ?? null, dueDate: baby?.dueDate ?? null }}
      showName={false}
      wheel
      submitLabel={tr.onboarding.finish}
      onSubmit={saveProfile}
      layout={(body, footer) => (
        <Screen
          topBar={<StepHeader step={3} total={3} onBack={() => router.back()} backLabel={tr.onboarding.back} />}
          footer={footer}>
          <View style={styles.hero}>
            <SpeechBubble text={tr.onboarding.birthBubble(name)} />
            <Mascot mood="happy" size={88} />
          </View>
          {body}
        </Screen>
      )}
    />
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
});
