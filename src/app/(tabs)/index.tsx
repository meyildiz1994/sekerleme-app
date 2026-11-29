import { Link } from 'expo-router';

import { tr } from '@/i18n/tr';
import { AppText, Button, Card, Screen } from '@/ui';

/**
 * Ana ekran: "Şu an ne yapmalıyım?"
 * Adım 5'te çekirdeğin "sıradaki aksiyon" çıktısına bağlanacak; şimdilik iskelet.
 */
export default function NowScreen() {
  return (
    <Screen
      title={tr.now.title}
      headerRight={
        <Link href="/ayarlar" asChild>
          <Button label={tr.now.settings} variant="text" />
        </Link>
      }
      footer={<Button label={tr.now.morningWoke} size="big" disabled />}>
      <Card>
        <AppText variant="heading">{tr.now.noProfileTitle}</AppText>
        <AppText tone="secondary">{tr.now.noProfileBody}</AppText>
      </Card>
    </Screen>
  );
}
