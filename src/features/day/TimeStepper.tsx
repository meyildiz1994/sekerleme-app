import { Pressable, StyleSheet, View } from 'react-native';

import { addMinutes } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, radius, spacing, touch, useAppTheme } from '@/ui';

const STEPS = [-15, -5, 5, 15];

/** Büyük saat ve ±5/±15 dk butonları. İleri saat seçilemez. */
export function TimeStepper({ value, onChange }: { value: Date; onChange: (value: Date) => void }) {
  const { colors } = useAppTheme();
  return (
    <>
      <AppText variant="hero" style={styles.center} accessibilityLiveRegion="polite">
        {tr.clock(value)}
      </AppText>
      <View style={styles.steps}>
        {STEPS.map((step) => {
          const candidate = addMinutes(value, step);
          const disabled = candidate > new Date();
          return (
            <Pressable
              key={step}
              accessibilityRole="button"
              accessibilityLabel={`${step > 0 ? '+' : ''}${step} dk`}
              disabled={disabled}
              onPress={() => onChange(candidate)}
              style={[styles.step, { backgroundColor: colors.surface, borderColor: colors.border }, disabled && styles.disabled]}>
              <AppText variant="label">{`${step > 0 ? '+' : '−'}${Math.abs(step)}`}</AppText>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  steps: { flexDirection: 'row', gap: spacing.sm },
  step: {
    flex: 1,
    minHeight: touch.button,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.35 },
});
