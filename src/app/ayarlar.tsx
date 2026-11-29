import { Link, router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { getAge, splitAge } from '@/core';
import { toBirthInfo } from '@/data';
import { ShortNapSettings } from '@/features/day/ShortNapSettings';
import { NotificationSettings } from '@/features/notifications/NotificationSettings';
import { useProfile } from '@/features/profile/ProfileProvider';
import { AboutSection } from '@/features/settings/AboutSection';
import { DataSection } from '@/features/settings/DataSection';
import { PremiumRow } from '@/features/settings/PremiumRow';
import { tr } from '@/i18n/tr';
import { AppText, Card, IconButton, Mascot, radius, Screen, spacing, touch, useAppTheme, type ThemePreference } from '@/ui';

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: tr.settings.themeLight },
  { value: 'dark', label: tr.settings.themeDark },
  { value: 'system', label: tr.settings.themeSystem },
];

export default function SettingsScreen() {
  const { colors, preference, setPreference } = useAppTheme();
  const { baby } = useProfile();
  const age = baby ? splitAge(getAge(toBirthInfo(baby), new Date()).chronologicalDays) : null;

  return (
    <Screen
      title={tr.settings.title}
      headerRight={
        <IconButton icon={{ ios: 'xmark', android: 'close', web: 'close' }} label={tr.settings.close} onPress={() => router.back()} />
      }>
      <Link href="/profil" asChild>
        <Pressable accessibilityRole="button" accessibilityLabel={tr.settings.editProfile}>
          <Card style={styles.babyRow}>
            <Mascot mood="happy" size={64} />
            <View style={styles.babyText}>
              <AppText variant="heading">{baby?.name || tr.settings.profile}</AppText>
              {age ? <AppText tone="secondary">{tr.profile.ageMonthsDays(age.months, age.days)}</AppText> : null}
            </View>
            <AppText variant="display" tone="secondary">
              ›
            </AppText>
          </Card>
        </Pressable>
      </Link>

      <PremiumRow />

      <AppText variant="heading" style={styles.sectionTitle}>
        {tr.settings.appearance}
      </AppText>
      <View style={[styles.segment, { backgroundColor: colors.surface }]} accessibilityRole="radiogroup">
        {OPTIONS.map((option) => {
          const selected = option.value === preference;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => setPreference(option.value)}
              style={[styles.option, selected && { backgroundColor: colors.primary }]}>
              <AppText variant="label" style={{ color: selected ? colors.onPrimary : colors.text }}>
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <ShortNapSettings />

      <NotificationSettings />

      <DataSection />

      <AboutSection />
    </Screen>
  );
}

const styles = StyleSheet.create({
  babyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  babyText: { flex: 1, gap: 2 },
  sectionTitle: { paddingHorizontal: spacing.sm, marginTop: spacing.sm },
  segment: { flexDirection: 'row', borderRadius: radius.pill, padding: spacing.xs, gap: spacing.xs },
  option: {
    flex: 1,
    minHeight: touch.button - spacing.sm,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
