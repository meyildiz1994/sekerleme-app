import { StyleSheet, View } from 'react-native';

import { useDay } from '@/features/day/DayProvider';
import { tr } from '@/i18n/tr';
import { AppText, Card, Chip, spacing, useAppTheme } from '@/ui';

/** Bebeğin yaşına göre bugünün planı. Kayıt girildikçe saatler gerçek kayıtlara göre kayar. */
export function PlanView() {
  const { colors } = useAppTheme();
  const { state, band, isSamplePlan, day } = useDay();
  const { plan } = state;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppText variant="heading">{tr.log.planTitle}</AppText>
        {isSamplePlan ? <Chip label={tr.now.sampleChip} dotColor={colors.caution} /> : null}
      </View>
      <AppText tone="secondary">{tr.log.planIntro}</AppText>

      <PlanRow
        label={tr.log.planWake}
        value={day.log.morningWakeAt ? tr.clock(day.log.morningWakeAt) : tr.log.planWakeRange(band.morningWake.earliest, band.morningWake.latest)}
        done={Boolean(day.log.morningWakeAt)}
      />
      {plan.naps.map((nap) => (
        <PlanRow
          key={nap.index}
          label={nap.isCatnap ? tr.log.planCatnap : tr.log.planNap(nap.index)}
          value={
            nap.status === 'upcoming'
              ? `~${tr.clock(nap.target)}`
              : tr.log.planWindow(tr.clock(nap.session?.asleepAt ?? nap.target), tr.clock(nap.expectedWake))
          }
          detail={
            nap.status === 'upcoming'
              ? `${tr.log.planWindow(tr.clock(nap.windowStart), tr.clock(nap.windowEnd))} · ${tr.log.planNapLength(
                  tr.duration(band.typicalNapMin),
                  tr.duration(band.maxNapMin),
                )}`
              : nap.status === 'done'
                ? tr.log.done
                : undefined
          }
          done={nap.status !== 'upcoming'}
        />
      ))}
      <PlanRow
        label={tr.log.planBedtime}
        value={`~${tr.clock(plan.bedtime.target)}`}
        detail={
          plan.bedtime.windowStart.getTime() === plan.bedtime.windowEnd.getTime()
            ? undefined
            : tr.log.planWindow(tr.clock(plan.bedtime.windowStart), tr.clock(plan.bedtime.windowEnd))
        }
        done={false}
      />

      <AppText tone="secondary" style={styles.total}>
        {tr.log.planTotal(band.totalSleepHours.min, band.totalSleepHours.max)}
      </AppText>
      <AppText variant="caption" tone="secondary">
        {tr.medicalDisclaimer}
      </AppText>
    </Card>
  );
}

function PlanRow({ label, value, detail, done }: { label: string; value: string; detail?: string; done: boolean }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.row, { borderTopColor: colors.border }]}>
      <View style={[styles.dot, { backgroundColor: done ? colors.accent : colors.border }]} />
      <View style={styles.flex}>
        <AppText variant="label">{label}</AppText>
        {detail ? (
          <AppText variant="caption" tone="secondary">
            {detail}
          </AppText>
        ) : null}
      </View>
      <AppText variant="label" tone={done ? 'default' : 'secondary'}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  flex: { flex: 1, gap: 2 },
  total: { marginTop: spacing.xs },
});
