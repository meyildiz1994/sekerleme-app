import { useMemo, useState } from 'react';
import { StyleSheet, Switch, TextInput, View } from 'react-native';

import { splitAge, validateBabyProfile, type BabyProfileInput } from '@/core';
import type { Baby } from '@/data';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, DateField, radius, spacing, touch, typography, useAppTheme } from '@/ui';

type Props = {
  initial: Baby | null;
  submitLabel: string;
  onSubmit: (value: { name: string; birthDate: string; dueDate: string | null }) => void;
};

/** Profil formu: açılış akışında ve Ayarlar'dan düzenlemede aynı form kullanılır. */
export function ProfileForm({ initial, submitLabel, onSubmit }: Props) {
  const { colors } = useAppTheme();
  const [input, setInput] = useState<BabyProfileInput>({
    name: initial?.name ?? '',
    birthDate: initial?.birthDate ?? null,
    isPreterm: !!initial?.dueDate,
    dueDate: initial?.dueDate ?? null,
  });
  const [showErrors, setShowErrors] = useState(false);
  const today = useMemo(() => new Date(), []);
  const result = validateBabyProfile(input, today);
  const errors = !result.ok && showErrors ? result.errors : {};
  // Doğum tarihi seçilmeden "seç" uyarısı gösterilmez; diğer hatalar tarih seçilince hemen görünür
  const liveErrors = !result.ok ? result.errors : {};
  const birthError = errors.birthDate ?? (liveErrors.birthDate !== 'birthDateRequired' ? liveErrors.birthDate : undefined);
  const dueError = errors.dueDate ?? (liveErrors.dueDate !== 'dueDateRequired' ? liveErrors.dueDate : undefined);
  const nameError = liveErrors.name;

  const set = (patch: Partial<BabyProfileInput>) => setInput((prev) => ({ ...prev, ...patch }));

  const dateFieldProps = {
    placeholder: tr.profile.pickDate,
    inputHint: tr.profile.dateInputHint,
    invalidInputMessage: tr.profile.errors.invalidDate,
    monthNames: tr.months,
    maximumDate: today,
  };

  return (
    <View style={styles.root}>
      <View style={styles.group}>
        <AppText variant="caption" tone="secondary">
          {tr.profile.name}
        </AppText>
        <TextInput
          accessibilityLabel={tr.profile.name}
          value={input.name}
          onChangeText={(name) => set({ name })}
          placeholder={tr.profile.namePlaceholder}
          placeholderTextColor={colors.textSecondary}
          autoCapitalize="words"
          autoCorrect={false}
          maxLength={60}
          style={[
            styles.input,
            typography.body,
            {
              color: colors.text,
              backgroundColor: colors.surfaceRaised,
              borderColor: nameError ? colors.caution : colors.border,
            },
          ]}
        />
        {nameError ? (
          <AppText variant="caption" tone="caution">
            {tr.profile.errors[nameError]}
          </AppText>
        ) : null}
      </View>

      <DateField
        label={tr.profile.birthDate}
        value={input.birthDate}
        onChange={(birthDate) => set({ birthDate })}
        error={birthError ? tr.profile.errors[birthError] : undefined}
        {...dateFieldProps}
      />

      <View style={styles.switchRow}>
        <View style={styles.switchText}>
          <AppText>{tr.profile.preterm}</AppText>
          <AppText variant="caption" tone="secondary">
            {tr.profile.pretermHint}
          </AppText>
        </View>
        <Switch
          accessibilityLabel={tr.profile.preterm}
          value={input.isPreterm}
          onValueChange={(isPreterm) => set({ isPreterm })}
          trackColor={{ true: colors.primary, false: colors.border }}
        />
      </View>

      {input.isPreterm ? (
        <DateField
          label={tr.profile.dueDate}
          value={input.dueDate}
          onChange={(dueDate) => set({ dueDate })}
          error={dueError ? tr.profile.errors[dueError] : undefined}
          {...dateFieldProps}
          maximumDate={undefined}
        />
      ) : null}

      {result.ok ? (
        <Card accessibilityLiveRegion="polite">
          <AppText variant="heading">
            {(() => {
              const { months, days } = splitAge(result.age.chronologicalDays);
              return tr.profile.ageMonthsDays(months, days);
            })()}
          </AppText>
          <AppText tone="secondary">{tr.profile.planAge(result.age.planAgeMonths, result.age.isCorrected)}</AppText>
          <AppText variant="caption" tone="secondary">
            {tr.medicalDisclaimer}
          </AppText>
        </Card>
      ) : null}

      <Button
        label={submitLabel}
        onPress={() => {
          if (result.ok) onSubmit(result.value);
          else setShowErrors(true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.lg },
  group: { gap: spacing.xs },
  input: {
    minHeight: touch.button,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  switchText: { flex: 1, gap: spacing.xs },
});
