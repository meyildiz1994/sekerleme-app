import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import {
  DayTransitionError,
  removeSession,
  removeWaking,
  setMorningWake,
  updateSessionTime,
  updateWakingTime,
  type DayLog,
  type SessionTimeField,
  type WakingTimeField,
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

type Field = 'morning' | SessionTimeField | WakingTimeField;
const SESSION_FIELDS: SessionTimeField[] = ['putDownAt', 'asleepAt', 'wokeAt'];
const WAKING_FIELDS: WakingTimeField[] = ['at', 'backAsleepAt'];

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
    else if (target.kind === 'session' && field !== 'at' && field !== 'backAsleepAt') {
      apply(() => updateSessionTime(log, target.session.id, field, value));
    } else if (target.kind === 'waking' && (field === 'at' || field === 'backAsleepAt')) {
      apply(() => updateWakingTime(log, target.sessionId, target.index, field, value));
    }
  };

  const title = target && target.kind !== 'morning' ? target.label : tr.log.fields.morning;
  const fieldRows: { key: Field; at: Date | null }[] =
    target?.kind === 'session'
      ? SESSION_FIELDS.map((f) => ({ key: f, at: target.session[f] }))
      : target?.kind === 'waking'
        ? WAKING_FIELDS.map((f) => ({ key: f, at: target.waking[f] }))
        : [];
  const remove = () => {
    if (target?.kind === 'session') apply(() => removeSession(log, target.session.id));
    else if (target?.kind === 'waking') apply(() => removeWaking(log, target.sessionId, target.index));
  };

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
        ) : fieldRows.length ? (
          <>
            {fieldRows.map(({ key: f, at }) => {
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
                else remove();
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
