import { Link } from 'expo-router';

import { getAge, splitAge } from '@/core';
import { toBirthInfo } from '@/data';
import { useProfile } from '@/features/profile/ProfileProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, Screen } from '@/ui';

/**
 * Ana ekran: "Şu an ne yapmalıyım?"
 * Adım 5'te çekirdeğin "sıradaki aksiyon" çıktısına bağlanacak; şimdilik iskelet.
 */
export default function NowScreen() {
  const { baby } = useProfile();
  const planAge = baby ? getAge(toBirthInfo(baby), new Date()) : null;
  const age = planAge ? splitAge(planAge.chronologicalDays) : null;
  return (
    <Screen
      title={tr.now.title}
      headerRight={
        <Link href="/ayarlar" asChild>
          <Button label={tr.now.settings} variant="text" />
        </Link>
      }
      footer={<Button label={tr.now.morningWoke} size="big" disabled />}>
      {planAge && age ? (
        <Card>
          <AppText variant="heading">
            {[baby?.name, tr.profile.ageMonthsDays(age.months, age.days)].filter(Boolean).join(' · ')}
          </AppText>
          <AppText tone="secondary">{tr.profile.planAge(planAge.planAgeMonths, planAge.isCorrected)}</AppText>
        </Card>
      ) : null}
      <Card>
        <AppText variant="heading">{tr.now.planComingTitle}</AppText>
        <AppText tone="secondary">{tr.now.planComingBody}</AppText>
      </Card>
    </Screen>
  );
}
