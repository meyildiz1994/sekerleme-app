import { Pressable, StyleSheet, View } from 'react-native';

import { SHORT_NAP_WAIT_OPTIONS, WAKE_WINDOW_OFFSETS } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, Card, radius, spacing, useAppTheme } from '@/ui';

import { useDay } from './DayProvider';

/** Ayarlar: kısa uykudan sonra kaldırmadan önce kaç dakika beklenecek. */
export function ShortNapSettings() {
  const { colors } = useAppTheme();
  const { shortNapWaitMin, setShortNapWaitMin } = useDay();

  return (
    <View style={styles.section}>
      <AppText variant="heading" style={styles.title}>
        {tr.notifications.shortNapSection}
      </AppText>
      <Card style={styles.card}>
        <AppText variant="label">{tr.notifications.shortNapWaitLabel}</AppText>
        <View style={styles.options} accessibilityRole="radiogroup">
          {SHORT_NAP_WAIT_OPTIONS.map((value) => {
            const selected = value === shortNapWaitMin;
            return (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setShortNapWaitMin(value)}
                style={[styles.option, { backgroundColor: selected ? colors.primary : colors.surfaceRaised }]}>
                <AppText variant="caption" style={{ color: selected ? colors.onPrimary : colors.text }}>
                  {tr.notifications.shortNapWaitOption(value)}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </Card>
    </View>
  );
}

const windowText = (r: { min: number; max: number }) => {
  const h = (m: number) => `${Math.round((m / 60) * 10) / 10}`.replace('.', ',');
  return `${h(r.min)}–${h(r.max)} sa`;
};

/** Ayarlar: uyanıklık pencerelerini ebeveyn bebeğine göre uzatıp kısaltır. */
export function WakeWindowSettings() {
  const { colors } = useAppTheme();
  const { band, wakeWindowOffsetMin, setWakeWindowOffsetMin } = useDay();
  const windows = band.wakeWindowsMin;
  const last = windows.length > 1 ? windows[windows.length - 1] : band.bedtimeWakeWindowMin;

  return (
    <View style={styles.section}>
      <AppText variant="heading" style={styles.title}>
        {tr.notifications.wakeWindowSection}
      </AppText>
      <Card style={styles.card}>
        <AppText tone="secondary">{tr.notifications.wakeWindowLabel}</AppText>
        <View style={styles.options} accessibilityRole="radiogroup">
          {WAKE_WINDOW_OFFSETS.map((value) => {
            const selected = value === wakeWindowOffsetMin;
            return (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => setWakeWindowOffsetMin(value)}
                style={[styles.option, { backgroundColor: selected ? colors.primary : colors.surfaceRaised }]}>
                <AppText variant="caption" style={{ color: selected ? colors.onPrimary : colors.text }}>
                  {tr.notifications.wakeWindowOption(value)}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        {windows.length ? (
          <AppText variant="caption" tone="secondary">
            {tr.notifications.wakeWindowNow(windowText(windows[0]), windowText(last))}
          </AppText>
        ) : null}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  title: { paddingHorizontal: spacing.sm, marginTop: spacing.sm },
  card: { gap: spacing.sm },
  options: { flexDirection: 'row', gap: spacing.xs },
  option: { flex: 1, minHeight: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
