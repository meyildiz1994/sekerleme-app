import { Pressable, StyleSheet, View } from 'react-native';

import { SHORT_NAP_WAIT_OPTIONS } from '@/core';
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

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  title: { paddingHorizontal: spacing.sm, marginTop: spacing.sm },
  card: { gap: spacing.sm },
  options: { flexDirection: 'row', gap: spacing.xs },
  option: { flex: 1, minHeight: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
