import { useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, Switch, TextInput, View } from 'react-native';

import { MAX_NAME_LENGTH, MAX_PREMATURITY_DAYS, splitAge, validateBabyProfile, type BabyProfileInput } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, Button, DateField, OptionPill, radius, spacing, touch, typography, useAppTheme } from '@/ui';

type Props = {
  initial: { name: string; birthDate: string | null; dueDate: string | null } | null;
  submitLabel: string;
  onSubmit: (value: { name: string; birthDate: string; dueDate: string | null }) => void;
  /** Kurulumda ad önceki adımda soruluyor */
  showName?: boolean;
  /** iOS'ta doğum tarihi çarkı hep açık (kurulum) */
  wheel?: boolean;
  /** Kaydet düğmesini ekranın altına sabitlemek için: form gövdesini ve düğmeyi ayrı yerleştirir */
  layout?: (body: ReactNode, footer: ReactNode) => ReactNode;
};

const addDays = (key: string, days: number) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d + days);
};

/** Doğum bilgileri formu: kurulumda ve Ayarlar'dan düzenlemede aynı kurallar kullanılır. */
export function ProfileForm({ initial, submitLabel, onSubmit, showName = true, wheel = false, layout }: Props) {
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
  const all = !result.ok ? result.errors : {};
  // "Seç" uyarıları yalnızca kaydet'e basınca; diğer hatalar hemen görünür
  const visible = (code: string | undefined) =>
    code && (showErrors || (code !== 'birthDateRequired' && code !== 'dueDateRequired')) ? code : undefined;
  const birthError = visible(all.birthDate) as keyof typeof tr.profile.errors | undefined;
  const dueError = visible(all.dueDate) as keyof typeof tr.profile.errors | undefined;
  const nameError = all.name;

  const set = (patch: Partial<BabyProfileInput>) => setInput((prev) => ({ ...prev, ...patch }));
  const dateProps = {
    placeholder: tr.profile.pickDate,
    inputHint: tr.profile.dateInputHint,
    invalidInputMessage: tr.profile.errors.invalidDate,
    monthNames: tr.months,
  };
  const age = result.ok ? splitAge(result.age.chronologicalDays) : null;

  const body = (
    <View style={styles.root}>
      {showName ? (
        <View style={styles.group}>
          <AppText variant="caption" tone="secondary" style={styles.label}>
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
            maxLength={MAX_NAME_LENGTH + 10}
            style={[
              styles.input,
              typography.label,
              { color: colors.text, backgroundColor: colors.surface, borderColor: nameError ? colors.caution : colors.border },
            ]}
          />
          {nameError ? (
            <AppText variant="caption" tone="caution" style={styles.center}>
              {tr.profile.errors[nameError]}
            </AppText>
          ) : null}
        </View>
      ) : null}

      <DateField
        label={showName ? tr.profile.birthDate : ''}
        value={input.birthDate}
        onChange={(birthDate) => set({ birthDate })}
        error={birthError ? tr.profile.errors[birthError] : undefined}
        maximumDate={today}
        wheel={wheel}
        {...dateProps}
      />

      <OptionPill
        label={tr.profile.preterm}
        description={tr.profile.pretermHint}
        selected={input.isPreterm}
        onPress={() => set({ isPreterm: !input.isPreterm })}
        role="switch"
        right={
          <Switch
            accessibilityLabel={tr.profile.preterm}
            value={input.isPreterm}
            onValueChange={(isPreterm) => set({ isPreterm })}
            trackColor={{ true: colors.primary, false: colors.border }}
          />
        }
      />

      {input.isPreterm ? (
        <DateField
          label={tr.profile.dueDate}
          hint={tr.profile.dueDateHint}
          value={input.dueDate}
          minimumDate={input.birthDate ? addDays(input.birthDate, 1) : undefined}
          maximumDate={input.birthDate ? addDays(input.birthDate, MAX_PREMATURITY_DAYS) : undefined}
          onChange={(dueDate) => set({ dueDate })}
          error={dueError ? tr.profile.errors[dueError] : undefined}
          {...dateProps}
        />
      ) : null}

      {result.ok && age ? (
        <View style={styles.preview} accessibilityLiveRegion="polite">
          <AppText variant="title" style={styles.center}>
            {tr.profile.ageMonthsDays(age.months, age.days)}
          </AppText>
          {result.age.isCorrected ? (
            <AppText tone="secondary" style={styles.center}>
              {tr.profile.planAge(result.age.planAgeMonths)}
            </AppText>
          ) : null}
        </View>
      ) : null}
    </View>
  );

  const footer = (
    <View style={styles.footer}>
      <Button
        label={submitLabel}
        onPress={() => {
          if (result.ok) onSubmit(result.value);
          else setShowErrors(true);
        }}
      />
      <AppText variant="caption" tone="secondary" style={styles.center}>
        {tr.medicalDisclaimer}
      </AppText>
    </View>
  );

  if (layout) return <>{layout(body, footer)}</>;
  return (
    <View style={styles.root}>
      {body}
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.md },
  footer: { gap: spacing.xs },
  group: { gap: spacing.xs },
  label: { paddingHorizontal: spacing.md },
  input: {
    minHeight: touch.button,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    paddingHorizontal: spacing.lg,
    textAlign: 'center',
  },
  preview: { gap: spacing.xs, paddingVertical: spacing.sm },
  center: { textAlign: 'center' },
});
