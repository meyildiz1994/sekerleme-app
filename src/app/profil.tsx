import { router } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { ProfileForm } from '@/features/profile/ProfileForm';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { spacing, useAppTheme } from '@/ui';

export default function EditProfileScreen() {
  const { colors } = useAppTheme();
  const { baby, saveProfile } = useProfile();
  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
      <ProfileForm
        initial={baby}
        submitLabel={tr.profile.save}
        onSubmit={(value) => {
          saveProfile(value);
          router.back();
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({ content: { padding: spacing.lg } });
