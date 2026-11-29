import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import {
  DayTransitionError,
  removeSession,
  setMorningWake,
  updateSessionTime,
  type DayLog,
  type SessionTimeField,
} from '@/core';
import { TimeStepper } from '@/features/day/TimeStepper';
import { tr } from '@/i18n/tr';
import { AppText, Button, radius, spacing, useAppTheme } from '@/ui';

import type { EditTarget } from './DayView';

type Props = {
  target: EditTarget | null;
  log: DayLog;
  onSave: (log: DayLog) => void;
  onClose: () => void;
};

type Field = 'morning' | SessionTimeField;
const SESSION_FIELDS: SessionTimeField[] = ['putDownAt', 'asleepAt', 'wokeAt'];

/** Geçmiş bir kaydı düzeltme: önce hangi saat, sonra ±5/±15 dk. Kayıt silinebilir. */
export function EditEntrySheet({ target, log, onSave, onClose }: Props) {
  const { colors } = useAppTheme();
  const [field, setField] = useState<Field | null>(null);
  const [value, setValue] = useState<Date>(new Date());
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const reset = () => {
    setField(target?.kind === 'morning' ? 'morning' : null);
    if (target?.kind === 'morning' && log.morningWakeAt) setValue(log.morningWakeAt);
    setError(null);
    setConfirmDelete(false);
  };

  const apply = (make: () => DayLog) => {
    try {
      onSave(make());
      onClose();
    } catch (e) {
      setError(e instanceof DayTransitionError ? tr.now.errors[e.code] : tr.now.errors.invalidTransition);
    }
  };

  const save = () => {
    if (!target || !field) return;
    if (field === 'morning') apply(() => setMorningWake(log, value));
    else if (target.kind === 'session') apply(() => updateSessionTime(log, target.session.id, field, value));
  };

  const title = target?.kind === 'session' ? target.label : tr.log.fields.morning;

  return (
    <Modal visible={target !== null} transparent animationType="slide" onRequestClose={onClose} onShow={reset}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={tr.log.close} />
      <View style={[styles.sheet, { backgroundColor: colors.background }]}>
        <AppText variant="title" style={styles.center} accessibilityRole="header">
          {field ? `${title} · ${tr.log.fields[field]}` : title}
        </AppText>

        {field ? (
          <>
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
            <Button label={tr.now.retimeSave} onPress={save} />
          </>
        ) : target?.kind === 'session' ? (
          <>
            {SESSION_FIELDS.map((f) => {
              const at = target.session[f];
              if (!at) return null;
              return (
                <Pressable
                  key={f}
                  accessibilityRole="button"
                  onPress={() => {
                    setField(f);
                    setValue(at);
                  }}
                  style={[styles.fieldRow, { backgroundColor: colors.surface }]}>
                  <AppText style={styles.flex}>{tr.log.fields[f]}</AppText>
                  <AppText variant="label">{tr.clock(at)}</AppText>
                  <AppText tone="secondary">›</AppText>
                </Pressable>
              );
            })}
            {error ? (
              <AppText tone="caution" style={styles.center}>
                {error}
              </AppText>
            ) : null}
            <Button
              variant="soft"
              label={confirmDelete ? tr.log.confirmDelete : tr.log.deleteEntry}
              onPress={() => {
                if (!confirmDelete) setConfirmDelete(true);
                else apply(() => removeSession(log, target.session.id));
              }}
            />
          </>
        ) : null}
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
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
  },
  flex: { flex: 1 },
});
