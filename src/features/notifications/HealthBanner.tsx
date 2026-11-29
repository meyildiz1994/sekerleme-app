import { StyleSheet, View } from 'react-native';

import { healthNeedsAttention } from '@/core';
import { tr } from '@/i18n/tr';
import { AppText, Button, Card, spacing } from '@/ui';

import { useNotifications } from './NotificationsProvider';

/** Hatırlatmalar gelmeyecekse ya da gecikebilecekse Şimdi ekranında bunu söyler ve tek dokunuşla düzeltir. */
export function HealthBanner() {
  const { health, fix, bannerDismissed, dismissBanner } = useNotifications();
  if (bannerDismissed || !healthNeedsAttention(health)) return null;
  const text = tr.notifications.health[health as 'needsPermission' | 'blocked' | 'mayBeLate'];

  return (
    <Card tone="soft" style={styles.card} accessibilityRole="alert">
      <AppText variant="label">{text.title}</AppText>
      <AppText tone="secondary">{text.body}</AppText>
      <View style={styles.row}>
        <View style={styles.flex}>
          <Button label={text.action} onPress={() => void fix()} />
        </View>
        <Button variant="text" label={tr.notifications.health.dismiss} onPress={dismissBanner} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs },
  flex: { flex: 1 },
});
