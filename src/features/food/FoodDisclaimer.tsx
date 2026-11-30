import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';

import { tr } from '@/i18n/tr';
import { AppText, Button, Card, Mascot, radius, spacing, useAppTheme } from '@/ui';

import { useFood } from './FoodProvider';

/** Kısa uyarı bandı: her ek gıda ekranının altında */
export function FoodDisclaimer() {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.band, { backgroundColor: colors.primarySoft }]} accessibilityRole="summary">
      <SymbolView name={{ ios: 'stethoscope', android: 'medical_services', web: 'medical_services' }} size={18} tintColor={colors.text} />
      <AppText variant="caption" style={styles.flex}>
        {tr.food.disclaimer.short}
      </AppText>
    </View>
  );
}

/** İlk açılışta bir kez okunup onaylanan sağlık uyarısı */
export function FoodDisclaimerGate() {
  const { acceptDisclaimer } = useFood();
  const d = tr.food.disclaimer;
  return (
    <Card style={styles.gate}>
      <View style={styles.mascot}>
        <Mascot mood="chef" size={120} />
      </View>
      <AppText variant="title" accessibilityRole="header" style={styles.center}>
        {d.title}
      </AppText>
      <AppText>{d.body}</AppText>
      <AppText variant="caption" tone="secondary">
        {tr.food.emergency}
      </AppText>
      <Button label={d.accept} onPress={acceptDisclaimer} />
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  band: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  gate: { gap: spacing.md, alignItems: 'stretch' },
  mascot: { alignItems: 'center' },
  center: { textAlign: 'center', alignSelf: 'center' },
});
