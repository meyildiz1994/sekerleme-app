import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { bandChange, getAge, type BandChange } from '@/core';
import { bundledSleepPlan } from '@/core/plan/default-plan';
import { settings } from '@/data/DatabaseProvider';
import { toBirthInfo } from '@/data';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, spacing } from '@/ui';

function details(change: BandChange): string[] {
  const t = tr.bandChange;
  const { from, to } = change;
  const lines: string[] = [];
  if (from.napCount.max !== to.napCount.max) lines.push(t.naps(from.napCount.max, to.napCount.max));
  const ww = to.wakeWindowsMin[0];
  if (ww && ww.min !== from.wakeWindowsMin[0]?.min) lines.push(t.wakeWindow(ww.min, ww.max));
  if (from.bedtime.earliest !== to.bedtime.earliest || from.bedtime.latest !== to.bedtime.latest) {
    lines.push(t.bedtime(to.bedtime.earliest, to.bedtime.latest));
  }
  return lines;
}

/** Yaş bandı değişirken (bir hafta önce ve sonra) Şimdi ekranında bilgi kartı. Kapatılınca o geçiş için bir daha çıkmaz. */
export function BandChangeCard({ dayKey }: { dayKey: string }) {
  const { baby } = useProfile();
  const [dismissed, setDismissed] = useState(() => settings.getBandNoticeDismissed());
  const change = useMemo(() => {
    if (!baby) return null;
    const info = toBirthInfo(baby);
    return bandChange(bundledSleepPlan, (d) => getAge(info, d).planAgeMonths, new Date(`${dayKey}T12:00:00`));
  }, [baby, dayKey]);

  if (!change || dismissed === change.to.id) return null;
  const t = tr.bandChange;
  const name = baby?.name ?? '';
  const range = [change.to.ageMonths.from, change.to.ageMonths.to - 1] as const;

  return (
    <Card tone="soft" style={styles.card}>
      <AppText variant="heading">{change.when === 'upcoming' ? t.upcomingTitle : t.recentTitle}</AppText>
      <AppText>{change.when === 'upcoming' ? t.upcomingBody(name, ...range) : t.recentBody(name, ...range)}</AppText>
      <View style={styles.list}>
        {details(change).map((line) => (
          <AppText key={line} variant="label">
            • {line}
          </AppText>
        ))}
      </View>
      <AppText variant="caption" tone="secondary">
        {t.advice} {tr.medicalDisclaimer}
      </AppText>
      <Button
        variant="text"
        label={t.dismiss}
        onPress={() => {
          settings.setBandNoticeDismissed(change.to.id);
          setDismissed(change.to.id);
        }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  list: { gap: 2 },
});
