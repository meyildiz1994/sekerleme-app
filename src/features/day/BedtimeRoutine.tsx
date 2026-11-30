import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ROUTINE_STEPS } from '@/content/routine';
import { settings } from '@/data/DatabaseProvider';
import { tr } from '@/i18n/tr';
import { AppText, Card, radius, spacing, useAppTheme } from '@/ui';

/** Yatıştan önce işaretlenen akşam rutini. İşaretler sadece o gün için saklanır. */
export function BedtimeRoutine({ dayKey }: { dayKey: string }) {
  const { colors } = useAppTheme();
  const [done, setDone] = useState<string[]>(() => settings.getRoutineDone(dayKey));
  const toggle = (id: string) => {
    const next = done.includes(id) ? done.filter((d) => d !== id) : [...done, id];
    setDone(next);
    settings.setRoutineDone(dayKey, next);
  };
  const complete = done.length === ROUTINE_STEPS.length;

  return (
    <Card>
      <View style={styles.header}>
        <AppText variant="heading" style={styles.flex}>
          {tr.routine.title}
        </AppText>
        <AppText variant="label" tone="secondary">
          {tr.routine.progress(done.length, ROUTINE_STEPS.length)}
        </AppText>
      </View>
      {ROUTINE_STEPS.map((step) => {
        const checked = done.includes(step.id);
        return (
          <Pressable
            key={step.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked }}
            accessibilityLabel={step.title}
            onPress={() => toggle(step.id)}
            style={({ pressed }) => [styles.row, { borderTopColor: colors.border }, pressed && styles.pressed]}>
            <View
              style={[
                styles.box,
                { borderColor: checked ? colors.primary : colors.border },
                checked && { backgroundColor: colors.primary },
              ]}>
              {checked ? <AppText style={[styles.tick, { color: colors.onPrimary }]}>✓</AppText> : null}
            </View>
            <AppText style={[styles.flex, checked && styles.checked]} tone={checked ? 'secondary' : undefined}>
              {step.title}
            </AppText>
          </Pressable>
        );
      })}
      <AppText variant="caption" tone="secondary" style={styles.note}>
        {complete ? `${tr.routine.allDone} ` : ''}
        {tr.routine.safeSleep}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs },
  flex: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 48,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  box: { width: 24, height: 24, borderRadius: radius.md / 2, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  tick: { fontSize: 14, lineHeight: 18 },
  checked: { textDecorationLine: 'line-through' },
  pressed: { opacity: 0.6 },
  note: { marginTop: spacing.sm },
});
