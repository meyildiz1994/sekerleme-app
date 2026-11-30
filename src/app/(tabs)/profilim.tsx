import { Link, router } from 'expo-router';
import type { SymbolViewProps } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import { getAge, splitAge } from '@/core';
import { toBirthInfo } from '@/data';
import { useProfile } from '@/features/profile/ProfileProvider';
import type { SettingsSectionId } from '@/features/settings/sections';
import { PremiumRow } from '@/features/settings/PremiumRow';
import { tr } from '@/i18n/tr';
import { AppText, Card, ListRow, Mascot, Screen, spacing } from '@/ui';

/** Profil sekmesindeki ayar başlıkları; her biri kendi sayfasında açılır */
const SECTIONS: { id: SettingsSectionId; icon: SymbolViewProps['name'] }[] = [
  { id: 'bildirimler', icon: { ios: 'bell', android: 'notifications', web: 'notifications' } },
  { id: 'uyku', icon: { ios: 'moon.zzz', android: 'bedtime', web: 'bedtime' } },
  { id: 'gorunum', icon: { ios: 'circle.lefthalf.filled', android: 'contrast', web: 'contrast' } },
  { id: 'veriler', icon: { ios: 'folder', android: 'folder', web: 'folder' } },
  { id: 'hakkinda', icon: { ios: 'info.circle', android: 'info', web: 'info' } },
];

/** Profil sekmesi: bebek profili, Premium ve ayar başlıkları */
export default function ProfileTab() {
  const { baby } = useProfile();
  const age = baby ? splitAge(getAge(toBirthInfo(baby), new Date()).chronologicalDays) : null;

  return (
    <Screen title={tr.tabs.profile}>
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

      <Card style={styles.menu}>
        <ListRow
          icon={{ ios: 'checklist', android: 'checklist', web: 'checklist' }}
          label={tr.training.row}
          description={tr.training.rowHint}
          onPress={() => router.push('/egitim')}
        />
      </Card>

      <Card style={styles.menu}>
        {SECTIONS.map((section, i) => (
          <ListRow
            key={section.id}
            icon={section.icon}
            label={tr.settings.sections[section.id].title}
            description={tr.settings.sections[section.id].hint}
            onPress={() => router.push({ pathname: '/ayarlar/[bolum]', params: { bolum: section.id } })}
            divider={i < SECTIONS.length - 1}
          />
        ))}
      </Card>

      <Card style={styles.tourCard}>
        <ListRow
          icon={{ ios: 'play.rectangle', android: 'slideshow', web: 'slideshow' }}
          label={tr.tour.settingsRow}
          description={tr.tour.settingsRowHint}
          onPress={() => router.push('/tanitim')}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tourCard: { paddingVertical: spacing.xs, gap: 0 },
  menu: { paddingVertical: spacing.xs, gap: 0 },
  babyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  babyText: { flex: 1, gap: 2 },
});
