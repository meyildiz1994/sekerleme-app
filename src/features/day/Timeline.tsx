import { StyleSheet, View } from 'react-native';

import { sessionSleepMinutes, type DayLog, type PlannedDay } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, Card, Chip, spacing, useAppTheme } from '@/ui';

type Row = { key: string; label: string; value: string; done: boolean };

function rows(day: DayLog, plan: PlannedDay): Row[] {
  const result: Row[] = [];
  if (day.morningWakeAt) {
    result.push({ key: 'wake', label: tr.now.morningWake, value: tr.clock(day.morningWakeAt), done: true });
  }
  let napNo = 0;
  for (const s of day.sessions) {
    const start = s.asleepAt ?? s.putDownAt;
    if (!start) continue;
    if (s.kind === 'nap') {
      napNo += 1;
      const minutes = sessionSleepMinutes(s);
      result.push({
        key: s.id,
        label: tr.now.napRow(napNo),
        value: s.wokeAt && minutes !== null
          ? `${tr.clock(start)}–${tr.clock(s.wokeAt)} · ${tr.duration(minutes)}`
          : tr.now.ongoing(tr.clock(start)),
        done: true,
      });
    } else {
      const count = s.wakings?.length ?? 0;
      const value = count ? `${tr.clock(start)} · ${tr.now.status.nightWakings(count)}` : tr.clock(start);
      result.push({ key: s.id, label: tr.now.nightRow, value, done: true });
    }
  }
  if (!day.sessions.some((s) => s.kind === 'night')) {
    for (const nap of plan.naps.filter((n) => n.status === 'upcoming')) {
      result.push({
        key: `plan-${nap.index}`,
        label: nap.isCatnap ? tr.now.catnapRow : tr.now.napRow(nap.index),
        value: tr.now.planned(tr.clock(nap.target)),
        done: false,
      });
    }
    result.push({ key: 'bedtime', label: tr.now.bedtimeRow, value: tr.now.planned(tr.clock(plan.bedtime.target)), done: false });
  }
  return result;
}

/** Günün kayıtları ve plandaki sıradaki uykular */
export function Timeline({ day, plan, isSamplePlan }: { day: DayLog; plan: PlannedDay; isSamplePlan: boolean }) {
  const { colors } = useAppTheme();
  const items = rows(day, plan);
  if (items.length === 0) return null;

  return (
    <Card>
      <View style={styles.header}>
        <AppText variant="heading">{tr.now.timeline}</AppText>
        {isSamplePlan ? <Chip label={tr.now.sampleChip} dotColor={colors.caution} /> : null}
      </View>
      {items.map((row) => (
        <View key={row.key} style={styles.row}>
          <View style={[styles.dot, { backgroundColor: row.done ? colors.accent : colors.border }]} />
          <AppText tone={row.done ? 'default' : 'secondary'} style={styles.label}>
            {row.label}
          </AppText>
          <AppText variant={row.done ? 'label' : 'body'} tone={row.done ? 'default' : 'secondary'}>
            {row.value}
          </AppText>
        </View>
      ))}
      <AppText variant="caption" tone="secondary" style={styles.disclaimer}>
        {tr.medicalDisclaimer}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 32 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  label: { flex: 1 },
  disclaimer: { marginTop: spacing.sm },
});
