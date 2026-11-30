import { StyleSheet, View } from 'react-native';

import { CONSISTENCY_MIN_DAYS, timeConsistency, type TimeConsistency, type WeekEntry } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, Card, spacing, useAppTheme } from '@/ui';

import { weekdayShort } from './format';

const PLOT_HEIGHT = 96;
const DOT = 14;
/** Eksenin en dar aralığı (dk): az oynayan saatler de okunur kalsın */
const MIN_SPAN = 90;

const t = tr.log.consistency;

const clockOf = (minutes: number) => {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

/** Son 7 günün gece uyuma ve sabah uyanma saatleri: her gün bir nokta, ortalama çizgisi. */
export function ConsistencyChart({ entries }: { entries: WeekEntry[] }) {
  const bedtime = timeConsistency(entries, 'bedtime');
  const wake = timeConsistency(entries, 'morningWake');

  return (
    <Card style={styles.card}>
      <AppText variant="heading">{t.title}</AppText>
      <Plot title={t.bedtime} data={bedtime} />
      <Plot title={t.morningWake} data={wake} />
      <AppText variant="caption" tone="secondary">
        {t.hint}
      </AppText>
    </Card>
  );
}

function Plot({ title, data }: { title: string; data: TimeConsistency }) {
  const { colors } = useAppTheme();
  const values = data.points.map((p) => p.minutes).filter((m): m is number => m !== null);

  // Eksen: verinin çevresinde en az MIN_SPAN, 15 dk'ya yuvarlı
  const lo = values.length ? Math.min(...values) : 0;
  const hi = values.length ? Math.max(...values) : 0;
  const mid = (lo + hi) / 2;
  const span = Math.max(MIN_SPAN, hi - lo + 30);
  const top = Math.ceil((mid + span / 2) / 15) * 15;
  const bottom = Math.floor((mid - span / 2) / 15) * 15;
  const y = (m: number) => ((top - m) / (top - bottom)) * (PLOT_HEIGHT - DOT);

  const status =
    data.steadiness && data.spread !== null
      ? `${t.steadiness[data.steadiness]} · ${t.spread(tr.duration(data.spread))}`
      : t.needMore(CONSISTENCY_MIN_DAYS);
  const tone = data.steadiness === 'steady' ? 'positive' : data.steadiness ? 'caution' : 'secondary';

  return (
    <View style={styles.plotBlock} accessibilityRole="image" accessibilityLabel={`${title}. ${status}`}>
      <View style={styles.plotHeader}>
        <AppText variant="label">{title}</AppText>
        {data.average !== null ? (
          <AppText variant="label">{t.average(clockOf(data.average))}</AppText>
        ) : null}
      </View>
      <AppText variant="caption" tone={tone}>
        {status}
      </AppText>

      <View style={styles.plotRow}>
        <View style={styles.axis}>
          <AppText variant="caption" tone="secondary">
            {clockOf(top)}
          </AppText>
          <AppText variant="caption" tone="secondary">
            {clockOf(bottom)}
          </AppText>
        </View>
        <View style={[styles.plot, { borderColor: colors.border }]}>
          {data.average !== null ? (
            <View style={[styles.avgLine, { top: y(data.average) + DOT / 2 - 1, backgroundColor: colors.textSecondary }]} />
          ) : null}
          {data.points.map((p) => (
            <View key={p.dayKey} style={styles.column}>
              {p.minutes !== null ? (
                <View style={[styles.dot, { top: y(p.minutes), backgroundColor: colors.primary }]} />
              ) : (
                <View style={[styles.empty, { top: PLOT_HEIGHT / 2 - 3, backgroundColor: colors.border }]} />
              )}
            </View>
          ))}
        </View>
      </View>
      <View style={styles.days}>
        {data.points.map((p) => (
          <AppText key={p.dayKey} variant="caption" tone="secondary" style={styles.dayLabel}>
            {weekdayShort(p.dayKey)}
          </AppText>
        ))}
      </View>
    </View>
  );
}

const AXIS_WIDTH = 44;

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  plotBlock: { gap: spacing.xs },
  plotHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  plotRow: { flexDirection: 'row', marginTop: spacing.sm },
  axis: { width: AXIS_WIDTH, height: PLOT_HEIGHT, justifyContent: 'space-between' },
  plot: { flex: 1, height: PLOT_HEIGHT, flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth },
  avgLine: { position: 'absolute', left: 0, right: 0, height: 2, borderRadius: 1, opacity: 0.35 },
  column: { flex: 1, alignItems: 'center' },
  dot: { position: 'absolute', width: DOT, height: DOT, borderRadius: DOT / 2 },
  empty: { position: 'absolute', width: 6, height: 6, borderRadius: 3 },
  days: { flexDirection: 'row', paddingLeft: AXIS_WIDTH },
  dayLabel: { flex: 1, textAlign: 'center' },
});
