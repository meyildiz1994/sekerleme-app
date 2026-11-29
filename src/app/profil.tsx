import { router } from 'expo-router';

import { ProfileForm } from '@/features/profile/ProfileForm';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { Button, Screen } from '@/ui';

export default function EditProfileScreen() {
  const { baby, saveProfile } = useProfile();
  return (
    <Screen
      title={tr.profile.title}
      headerRight={<Button variant="text" label={tr.settings.close} onPress={() => router.back()} />}>
      <ProfileForm
        initial={baby}
        submitLabel={tr.profile.save}
        onSubmit={(value) => {
          saveProfile(value);
          router.back();
        }}
      />
    </Screen>
  );
}
