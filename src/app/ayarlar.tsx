import { Link, router } from 'expo-router';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { getAge, splitAge } from '@/core';
import { toBirthInfo } from '@/data';
import { ShortNapSettings, WakeWindowSettings } from '@/features/day/ShortNapSettings';
import { NotificationSettings } from '@/features/notifications/NotificationSettings';
import { useProfile } from '@/features/profile/ProfileProvider';
import { AboutSection } from '@/features/settings/AboutSection';
import { DataSection } from '@/features/settings/DataSection';
import { PremiumRow } from '@/features/settings/PremiumRow';
import { tr } from '@/i18n/tr';
import { AppText, Card, IconButton, ListRow, Mascot, radius, Screen, spacing, touch, useAppTheme, type ThemePreference } from '@/ui';

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: tr.settings.themeLight },
  { value: 'dark', label: tr.settings.themeDark },
  { value: 'system', label: tr.settings.themeSystem },
];

export default function SettingsScreen() {
  const { colors, preference, setPreference, autoNight, setAutoNight } = useAppTheme();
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

      <Card style={styles.tourCard}>
        <ListRow
          icon={{ ios: 'play.rectangle', android: 'slideshow', web: 'slideshow' }}
          label={tr.tour.settingsRow}
          description={tr.tour.settingsRowHint}
          onPress={() => router.push('/tanitim')}
        />
      </Card>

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

      <View style={[styles.autoNight, { backgroundColor: colors.surface }]}>
        <View style={styles.flex}>
          <AppText variant="label">{tr.settings.autoNight}</AppText>
          <AppText variant="caption" tone="secondary">
            {tr.settings.autoNightHint}
          </AppText>
        </View>
        <Switch
          value={autoNight}
          onValueChange={setAutoNight}
          accessibilityLabel={tr.settings.autoNight}
          trackColor={{ true: colors.primary, false: colors.border }}
          thumbColor={colors.surface}
        />
      </View>

      <WakeWindowSettings />
      <ShortNapSettings />

      <NotificationSettings />

      <DataSection />

      <AboutSection />
    </Screen>
  );
}

const styles = StyleSheet.create({
  tourCard: { paddingVertical: spacing.xs, gap: 0 },
  babyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  babyText: { flex: 1, gap: 2 },
  sectionTitle: { paddingHorizontal: spacing.sm, marginTop: spacing.sm },
  autoNight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  flex: { flex: 1, gap: 2 },
  segment: { flexDirection: 'row', borderRadius: radius.pill, padding: spacing.xs, gap: spacing.xs },
  option: {
    flex: 1,
    minHeight: touch.button - spacing.sm,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
