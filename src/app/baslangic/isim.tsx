import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { MAX_NAME_LENGTH } from '@/core';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Mascot, radius, Screen, spacing, SpeechBubble, StepHeader, touch, typography, useAppTheme } from '@/ui';

export default function NameStep() {
  const { colors } = useAppTheme();
  const { baby } = useProfile();
  const [name, setName] = useState(baby?.name ?? '');
  const next = (value: string) => router.push({ pathname: '/baslangic/dogum', params: { name: value.trim() } });

  return (
    <Screen
      topBar={
        <StepHeader
          step={2}
          total={3}
          backLabel={tr.onboarding.back}
          rightLabel={tr.onboarding.skip}
          onRight={() => next('')}
        />
      }
      footer={<Button label={tr.onboarding.continue} disabled={!name.trim()} onPress={() => next(name)} />}>
      <View style={styles.hero}>
        <SpeechBubble text={tr.onboarding.nameBubble} />
        <Mascot mood="waving" size={110} />
      </View>
      <TextInput
        accessibilityLabel={tr.profile.name}
        value={name}
        onChangeText={setName}
        placeholder={tr.profile.namePlaceholder}
        placeholderTextColor={colors.textSecondary}
        autoCapitalize="words"
        autoCorrect={false}
        autoFocus
        maxLength={MAX_NAME_LENGTH}
        returnKeyType="next"
        onSubmitEditing={() => name.trim() && next(name)}
        style={[
          styles.input,
          typography.label,
          { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      />
      <AppText variant="caption" tone="secondary" style={styles.center}>
        {tr.onboarding.nameHint}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  input: {
    minHeight: touch.button,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    paddingHorizontal: spacing.lg,
    textAlign: 'center',
  },
  center: { textAlign: 'center' },
});
