import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { addMinutes, DayTransitionError } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, Button, radius, spacing, touch, useAppTheme } from '@/ui';

type Props = {
  visible: boolean;
  initial: Date;
  onSave: (at: Date) => void;
  onClose: () => void;
};

const STEPS = [-15, -5, 5, 15];

/** Son kaydın saatini tek elle düzeltme: ±5 ve ±15 dakika. İleri saat seçilemez. */
export function RetimeSheet({ visible, initial, onSave, onClose }: Props) {
  const { colors } = useAppTheme();
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} onShow={() => { setValue(initial); setError(null); }}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={tr.now.cancel} />
      <View style={[styles.sheet, { backgroundColor: colors.background }]}>
        <AppText variant="title" style={styles.center} accessibilityRole="header">
          {tr.now.retimeTitle}
        </AppText>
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
                onPress={() => {
                  setValue(candidate);
                  setError(null);
                }}
                style={[styles.step, { backgroundColor: colors.surface, borderColor: colors.border }, disabled && { opacity: 0.35 }]}>
                <AppText variant="label">{`${step > 0 ? '+' : '−'}${Math.abs(step)}`}</AppText>
              </Pressable>
            );
          })}
        </View>
        {error ? (
          <AppText tone="caution" style={styles.center}>
            {error}
          </AppText>
        ) : null}
        <Button
          label={tr.now.retimeSave}
          onPress={() => {
            try {
              onSave(value);
              onClose();
            } catch (e) {
              setError(e instanceof DayTransitionError ? tr.now.errors[e.code] : tr.now.errors.invalidTransition);
            }
          }}
        />
        <Button variant="text" label={tr.now.cancel} onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(23,14,41,0.35)' },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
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
});
