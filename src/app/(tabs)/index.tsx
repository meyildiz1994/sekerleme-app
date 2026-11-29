import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { getAge, splitAge } from '@/core';
import { toBirthInfo } from '@/data';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppText, Card, Chip, IconButton, Mascot, Screen, spacing, useAppTheme } from '@/ui';

/**
 * Ana ekran: "Şu an ne yapmalıyım?"
 * Adım 5'te büyük sayı sıradaki uykuya kalan süreyi gösterecek; şimdilik bebeğin yaşı.
 */
export default function NowScreen() {
  const { colors } = useAppTheme();
  const { baby } = useProfile();
  const ageInfo = baby ? getAge(toBirthInfo(baby), new Date()) : null;
  const age = ageInfo ? splitAge(ageInfo.chronologicalDays) : null;
  const showMonths = !!age && age.months > 0;

  return (
    <Screen
      title={tr.now.greeting(baby?.name ?? '')}
      headerRight={
        <Link href="/ayarlar" asChild>
          <IconButton icon={{ ios: 'gearshape', android: 'settings', web: 'settings' }} label={tr.now.settings} />
        </Link>
      }>
      <View style={styles.center}>
        <Mascot mood="happy" size={190} />
        {ageInfo ? (
          <View style={styles.chips}>
            <Chip dotColor={colors.accent} label={tr.now.planChip(ageInfo.planAgeMonths, ageInfo.isCorrected)} />
          </View>
        ) : null}
        {age ? (
          <View style={styles.hero}>
            <AppText variant="label">{tr.now.ageLabel}</AppText>
            <AppText variant="hero">{showMonths ? age.months : age.days}</AppText>
            <AppText variant="title">{showMonths ? tr.now.unitMonths : tr.now.unitDays}</AppText>
            {showMonths && age.days > 0 ? (
              <AppText tone="secondary">{tr.now.plusDays(age.days)}</AppText>
            ) : null}
          </View>
        ) : null}
      </View>
      <Card tone="soft">
        <AppText variant="heading">{tr.now.planComingTitle}</AppText>
        <AppText tone="secondary">{tr.now.planComingBody}</AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  chips: { flexDirection: 'row', gap: spacing.sm },
  hero: { alignItems: 'center' },
});
