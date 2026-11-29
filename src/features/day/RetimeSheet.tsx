import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { DayTransitionError } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, Button, radius, spacing, useAppTheme } from '@/ui';

import { TimeStepper } from './TimeStepper';

type Props = {
  visible: boolean;
  initial: Date;
  onSave: (at: Date) => void;
  onClose: () => void;
  title?: string;
};

/** Son kaydın saatini tek elle düzeltme: ±5 ve ±15 dakika. İleri saat seçilemez. */
export function RetimeSheet({ visible, initial, onSave, onClose, title = tr.now.retimeTitle }: Props) {
  const { colors } = useAppTheme();
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} onShow={() => { setValue(initial); setError(null); }}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={tr.now.cancel} />
      <View style={[styles.sheet, { backgroundColor: colors.background }]}>
        <AppText variant="title" style={styles.center} accessibilityRole="header">
          {title}
        </AppText>
        <TimeStepper
          value={value}
          onChange={(v) => {
            setValue(v);
            setError(null);
          }}
        />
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
});
