import { Pressable, StyleSheet, View } from 'react-native';

import { sessionSleepMinutes, type DayLog, type DaySummary, type NightWaking, type SleepSession } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, Chip, EmptyState, spacing, useAppTheme } from '@/ui';

import { durationOrNone } from './format';

export type EditTarget =
  | { kind: 'morning' }
  | { kind: 'session'; session: SleepSession; label: string }
  | { kind: 'waking'; sessionId: string; index: number; waking: NightWaking; label: string };

type Props = {
  log: DayLog | null;
  summary: DaySummary | null;
  onEdit: (target: EditTarget) => void;
  onAddNap: () => void;
};

/** Bir günün özeti ve kayıtları. Kayda dokununca düzeltme açılır. */
export function DayView({ log, summary, onEdit, onAddNap }: Props) {
  const { colors } = useAppTheme();
  if (!log || !summary || !log.morningWakeAt) {
    return <EmptyState title={tr.log.emptyTitle} description={tr.log.emptyBody} />;
  }

  const tone = summary.comparison === 'within' ? colors.positive : colors.caution;
  let napNo = 0;

  return (
    <View style={styles.stack}>
      <Card style={styles.summary}>
        <AppText tone="secondary">{summary.nightComplete ? tr.log.totalSleep : tr.log.totalSoFar}</AppText>
        <AppText variant="display">{tr.duration(summary.totalSleepMin)}</AppText>
        <AppText tone="secondary">
          {tr.log.recommended(summary.recommendedTotalHours.min, summary.recommendedTotalHours.max)}
        </AppText>
        {summary.comparison ? (
          <Chip label={tr.log.comparison[summary.comparison]} dotColor={tone} />
        ) : (
          <AppText variant="caption" tone="secondary">
            {tr.log.comparisonPending}
          </AppText>
        )}
        <View style={styles.stats}>
          <Stat label={tr.log.daySleep} value={durationOrNone(summary.daySleepMin)} sub={tr.log.naps(summary.napCount)} />
          <Stat label={tr.log.nightSleep} value={durationOrNone(summary.nightSleepMin)} />
          <Stat label={tr.log.longestNap} value={durationOrNone(summary.longestNapMin)} />
        </View>
      </Card>

      <Card>
        <AppText variant="heading">{tr.log.entries}</AppText>
        <AppText variant="caption" tone="secondary" style={styles.hint}>
          {tr.log.editHint}
        </AppText>
        <Row label={tr.log.fields.morning} value={tr.clock(log.morningWakeAt)} onPress={() => onEdit({ kind: 'morning' })} />
        {log.sessions.map((s) => {
          const label = s.kind === 'nap' ? tr.now.napRow(++napNo) : tr.now.nightRow;
          return (
            <View key={s.id}>
              <Row label={label} value={sessionText(s)} onPress={() => onEdit({ kind: 'session', session: s, label })} />
              {(s.wakings ?? []).map((w, i) => {
                const wakingLabel = tr.log.wakingRow(i + 1);
                return (
                  <Row
                    key={`${s.id}-w${i}`}
                    label={wakingLabel}
                    value={wakingText(w)}
                    nested
                    onPress={() => onEdit({ kind: 'waking', sessionId: s.id, index: i, waking: w, label: wakingLabel })}
                  />
                );
              })}
            </View>
          );
        })}
        <View style={styles.add}>
          <Button variant="soft" label={tr.log.addNap} onPress={onAddNap} />
        </View>
        <AppText variant="caption" tone="secondary" style={styles.disclaimer}>
          {tr.medicalDisclaimer}
        </AppText>
      </Card>
    </View>
  );
}

function sessionText(s: SleepSession): string {
  const start = s.asleepAt ?? s.putDownAt;
  if (!start) return tr.log.none;
  const minutes = sessionSleepMinutes(s);
  if (s.wokeAt && minutes !== null) return `${tr.clock(start)}–${tr.clock(s.wokeAt)} · ${tr.duration(minutes)}`;
  return tr.clock(start);
}

function wakingText(w: NightWaking): string {
  if (!w.backAsleepAt) return `${tr.clock(w.at)} · ${tr.log.wakingOpen}`;
  const min = Math.round((w.backAsleepAt.getTime() - w.at.getTime()) / 60_000);
  return `${tr.clock(w.at)}–${tr.clock(w.backAsleepAt)} · ${tr.log.awakeFor(min)}`;
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="caption" tone="secondary">
        {label}
      </AppText>
      <AppText variant="label">{value}</AppText>
      {sub ? (
        <AppText variant="caption" tone="secondary">
          {sub}
        </AppText>
      ) : null}
    </View>
  );
}

function Row({ label, value, onPress, nested }: { label: string; value: string; onPress: () => void; nested?: boolean }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${value}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, nested && styles.nested, { borderTopColor: colors.border }, pressed && styles.pressed]}>
      <View style={[styles.dot, nested && styles.smallDot, { backgroundColor: nested ? colors.caution : colors.accent }]} />
      <AppText style={styles.flex} tone={nested ? 'secondary' : undefined}>
        {label}
      </AppText>
      <AppText variant="label">{value}</AppText>
      <AppText tone="secondary">›</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  summary: { alignItems: 'center', gap: spacing.xs },
  stats: { flexDirection: 'row', alignSelf: 'stretch', marginTop: spacing.sm },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  hint: { marginBottom: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 48,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  nested: { paddingLeft: spacing.lg },
  smallDot: { width: 6, height: 6, borderRadius: 3 },
  flex: { flex: 1 },
  pressed: { opacity: 0.6 },
  disclaimer: { marginTop: spacing.sm },
  add: { marginTop: spacing.md },
});
