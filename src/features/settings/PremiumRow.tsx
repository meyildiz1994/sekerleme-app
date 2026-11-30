import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { PREMIUM_PRICE_FALLBACK } from '@/content/monetization';
import { useMonetization } from '@/features/monetization/MonetizationProvider';
import { tr } from '@/i18n/tr';
import { AppText, Card, ListRow, spacing } from '@/ui';

/** Ayarlar'ın üstünde: reklamları kaldır (ya da satın alındıysa teşekkür) ve reklam kuralları */
export function PremiumRow() {
  const { adsRemoved, price, privacyOptionsRequired, showPrivacyOptions } = useMonetization();
  return (
    <>
      <Card tone="soft" style={styles.card}>
        <ListRow
          icon={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }}
          label={adsRemoved ? tr.premium.settingsOwned : tr.premium.settingsRow}
          description={adsRemoved ? tr.premium.owned : `${tr.premium.settingsRowHint} · ${price ?? PREMIUM_PRICE_FALLBACK}`}
          onPress={() => router.push('/premium')}
          divider={!adsRemoved && privacyOptionsRequired}
        />
        {!adsRemoved && privacyOptionsRequired ? (
          <ListRow
            icon={{ ios: 'hand.raised', android: 'privacy_tip', web: 'privacy_tip' }}
            label={tr.premium.adPrivacy}
            description={tr.premium.adPrivacyHint}
            onPress={showPrivacyOptions}
          />
        ) : null}
      </Card>
      {adsRemoved ? null : (
        <AppText variant="caption" tone="secondary" style={styles.note}>
          {tr.premium.adsNote}
        </AppText>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: spacing.xs, gap: 0 },
  note: { paddingHorizontal: spacing.sm },
});
