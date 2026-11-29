import { StyleSheet, View } from 'react-native';

import { averageTotal, type PlanBand, type WeekEntry } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, Card, radius, spacing, useAppTheme } from '@/ui';

import { weekdayShort } from './format';

const CHART_HEIGHT = 180;
/** Grafiğin üst sınırı (saat) */
const MAX_HOURS = 18;

/** Gün adı satırı: yazı satırı (18) + boşluk (4) */
const LABEL_HEIGHT = 22;

const heightFor = (minutes: number) => Math.min(CHART_HEIGHT, (minutes / (MAX_HOURS * 60)) * CHART_HEIGHT);

/** Son 7 günün toplam uykusu: gece + gündüz yığılı çubuk, arkada önerilen aralık bandı. */
export function WeekView({ entries, band, selectedKey }: { entries: WeekEntry[]; band: PlanBand; selectedKey: string }) {
  const { colors } = useAppTheme();
  const { min, max } = band.totalSleepHours;
  const average = averageTotal(entries);

  return (
    <Card style={styles.card}>
      <AppText tone="secondary" style={styles.center}>
        {tr.log.weekAverageLabel}
      </AppText>
      <AppText variant="display" style={styles.center}>
        {average === null ? tr.log.none : tr.duration(average)}
      </AppText>
      <AppText tone="secondary" style={styles.center}>
        {average === null ? tr.log.weekAverageNone : tr.log.recommended(min, max)}
      </AppText>

      <View style={styles.chart} accessibilityRole="image" accessibilityLabel={tr.log.views.week}>
        <View
          style={[
            styles.range,
            { backgroundColor: colors.primarySoft, bottom: LABEL_HEIGHT + heightFor(min * 60), height: heightFor(max * 60) - heightFor(min * 60) },
          ]}
        />
        {entries.map(({ dayKey, summary }) => {
          const night = summary?.nightSleepMin ?? 0;
          const day = summary?.daySleepMin ?? 0;
          const selected = dayKey === selectedKey;
          return (
            <View key={dayKey} style={styles.column}>
              <AppText variant="caption" tone="secondary">
                {summary ? tr.log.hoursShort(summary.totalSleepMin) : ''}
              </AppText>
              <View style={styles.barArea}>
                <View style={[styles.bar, { height: heightFor(day), backgroundColor: colors.accent }]} />
                <View style={[styles.bar, styles.barBottom, { height: heightFor(night), backgroundColor: colors.primary }]} />
              </View>
              <AppText variant="caption" tone={selected ? 'default' : 'secondary'}>
                {weekdayShort(dayKey)}
              </AppText>
            </View>
          );
        })}
      </View>

      <View style={styles.legend}>
        <Legend color={colors.primary} label={tr.log.legendNight} />
        <Legend color={colors.accent} label={tr.log.legendDay} />
        <Legend color={colors.primarySoft} label={tr.log.legendRange} />
      </View>
      <AppText variant="caption" tone="secondary" style={styles.center}>
        {tr.medicalDisclaimer}
      </AppText>
    </Card>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <AppText variant="caption" tone="secondary">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  center: { textAlign: 'center' },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: CHART_HEIGHT + 44, marginTop: spacing.sm },
  range: { position: 'absolute', left: 0, right: 0, borderRadius: radius.md },
  column: { flex: 1, alignItems: 'center', gap: 4 },
  barArea: { height: CHART_HEIGHT, justifyContent: 'flex-end', width: '60%' },
  bar: { width: '100%', borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  barBottom: { borderTopLeftRadius: 0, borderTopRightRadius: 0, borderBottomLeftRadius: 6, borderBottomRightRadius: 6 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md, flexWrap: 'wrap' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 12, height: 12, borderRadius: 3 },
});
