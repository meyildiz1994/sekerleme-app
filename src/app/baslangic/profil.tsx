import { ProfileForm } from '@/features/profile/ProfileForm';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppText, Screen } from '@/ui';

/** Kaydedince açılış akışı biter; yönlendirmeyi kök düzendeki koruma yapar. */
export default function OnboardingProfileScreen() {
  const { baby, saveProfile } = useProfile();
  return (
    <Screen title={tr.onboarding.profileTitle}>
      <AppText tone="secondary">{tr.onboarding.profileIntro}</AppText>
      <ProfileForm initial={baby} submitLabel={tr.onboarding.finish} onSubmit={saveProfile} />
    </Screen>
  );
}
