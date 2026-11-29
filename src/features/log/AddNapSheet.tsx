import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { addMinutes, addedNapId, DayTransitionError, insertNap, type DayLog } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, Button, radius, spacing, TimeField, useAppTheme } from '@/ui';

type Props = {
  visible: boolean;
  log: DayLog;
  onSave: (log: DayLog) => void;
  onClose: () => void;
};

/** Önerilen başlangıç: son kaydın 2 saat sonrası, ama şu andan ileri değil */
function suggestedStart(log: DayLog): Date {
  const last = log.sessions.at(-1);
  const base = last?.wokeAt ?? log.morningWakeAt ?? new Date();
  const now = new Date();
  const start = addMinutes(base, 120);
  return start > addMinutes(now, -45) ? addMinutes(now, -45) : start;
}

/** Unutulan bir gündüz uykusunu sonradan ekleme */
export function AddNapSheet({ visible, log, onSave, onClose }: Props) {
  const { colors } = useAppTheme();
  const [asleepAt, setAsleepAt] = useState(() => suggestedStart(log));
  const [wokeAt, setWokeAt] = useState(() => addMinutes(suggestedStart(log), 45));
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    const start = suggestedStart(log);
    setAsleepAt(start);
    setWokeAt(addMinutes(start, 45));
    setError(null);
  };

  const save = () => {
    try {
      onSave(insertNap(log, { id: addedNapId(log), asleepAt, wokeAt }));
      onClose();
    } catch (e) {
      setError(e instanceof DayTransitionError ? e.message : tr.now.errors.invalidTransition);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} onShow={reset}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={tr.log.close} />
      <View style={[styles.sheet, { backgroundColor: colors.background }]}>
        <AppText variant="title" style={styles.center} accessibilityRole="header">
          {tr.log.addNapTitle}
        </AppText>
        <AppText tone="secondary" style={styles.center}>
          {tr.log.addNapHint}
        </AppText>
        {visible ? (
          <>
            <TimeField
              key={`a-${asleepAt.getTime()}`}
              label={tr.log.fields.asleepAt}
              value={asleepAt}
              onChange={(v) => {
                setAsleepAt(v);
                setError(null);
              }}
            />
            <TimeField
              key={`w-${wokeAt.getTime()}`}
              label={tr.log.fields.wokeAt}
              value={wokeAt}
              onChange={(v) => {
                setWokeAt(v);
                setError(null);
              }}
            />
          </>
        ) : null}
        {error ? (
          <AppText tone="caution" style={styles.center} accessibilityLiveRegion="polite">
            {error}
          </AppText>
        ) : null}
        <Button label={tr.log.addNapSave} onPress={save} />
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
