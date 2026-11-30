import { Pressable, StyleSheet, View } from 'react-native';

import {
  comparisonRanges,
  setMorningLog,
  summarizeMornings,
  type FallAsleepBucket,
  type MorningSummary,
  type TrainingState,
} from '@/core';
import { TRAINING_TEXT as T } from '@/content/training';
import { AppText, Card, radius, spacing, useAppTheme } from '@/ui';

/** Sayı seçenekleri için küçük hap sırası */
function Choices<V extends number>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: V; label: string }[];
  value: V | null;
  onChange: (v: V) => void;
  label: string;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.choices} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={({ pressed }) => [
              styles.choice,
              { backgroundColor: selected ? colors.primary : colors.surfaceRaised },
              pressed && styles.pressed,
            ]}>
            <AppText variant="label" style={{ color: selected ? colors.onPrimary : colors.text }}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Sabah kaydı: o sabah biten gece için iki kısa soru */
export function MorningCheck({
  state,
  dayKey,
  onChange,
}: {
  state: TrainingState;
  dayKey: string;
  onChange: (next: TrainingState) => void;
}) {
  const log = state.morning[dayKey] ?? null;
  const update = (patch: Partial<{ fallAsleepMin: FallAsleepBucket; wakings: number }>) =>
    onChange(
      setMorningLog(state, dayKey, {
        fallAsleepMin: patch.fallAsleepMin ?? log?.fallAsleepMin ?? 10,
        wakings: patch.wakings ?? log?.wakings ?? 0,
      }),
    );

  return (
    <Card>
      <View style={styles.header}>
        <AppText variant="heading" style={styles.flex}>
          {T.morningTitle}
        </AppText>
        {log ? (
          <AppText variant="caption" tone="positive">
            {T.morningSaved}
          </AppText>
        ) : null}
      </View>
      <AppText tone="secondary">{T.morningFallAsleep}</AppText>
      <Choices
        label={T.morningFallAsleep}
        options={T.fallAsleepOptions as readonly { value: FallAsleepBucket; label: string }[]}
        value={log?.fallAsleepMin ?? null}
        onChange={(v) => update({ fallAsleepMin: v })}
      />
      <AppText tone="secondary">{T.morningWakings}</AppText>
      <Choices
        label={T.morningWakings}
        options={T.wakingOptions}
        value={log?.wakings ?? null}
        onChange={(v) => update({ wakings: v })}
      />
    </Card>
  );
}

function SummaryColumn({ title, summary }: { title: string; summary: MorningSummary | null }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.column, { backgroundColor: colors.surfaceRaised }]}>
      <AppText variant="label">{title}</AppText>
      {summary ? (
        <>
          <AppText>{T.reviewFallAsleep(Math.round(summary.avgFallAsleepMin))}</AppText>
          <AppText>{T.reviewWakings(summary.avgWakings)}</AppText>
        </>
      ) : (
        <AppText tone="secondary">–</AppText>
      )}
    </View>
  );
}

/** 7. ve 14. günde ilk geceler ile son geceleri yan yana gösterir */
export function ReviewCard({ state, todayKey }: { state: TrainingState; todayKey: string }) {
  const ranges = comparisonRanges(state, todayKey);
  const first = summarizeMornings(state, ranges.first.from, ranges.first.to);
  const recent = summarizeMornings(state, ranges.recent.from, ranges.recent.to);
  return (
    <Card>
      <AppText variant="heading">{T.reviewTitle}</AppText>
      {first || recent ? (
        <View style={styles.columns}>
          <SummaryColumn title={T.reviewFirst} summary={first} />
          <SummaryColumn title={T.reviewRecent} summary={recent} />
        </View>
      ) : (
        <AppText tone="secondary">{T.reviewEmpty}</AppText>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  choices: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  choice: {
    minHeight: 44,
    minWidth: 64,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  columns: { flexDirection: 'row', gap: spacing.sm },
  column: { flex: 1, borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  pressed: { opacity: 0.7 },
});
