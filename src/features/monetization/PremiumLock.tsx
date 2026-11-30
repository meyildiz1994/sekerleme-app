import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';

import type { PremiumFeature } from '@/content/premium';
import { tr } from '@/i18n/tr';
import { AppText, radius, spacing, useAppTheme } from '@/ui';

import { usePremium } from './PremiumProvider';

const SPARKLE = { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' } as const;
const CHEVRON = { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' } as const;
const LOCK = { ios: 'lock.fill', android: 'lock', web: 'lock' } as const;

/** Küçük "Premium" etiketi: başlıkların yanında, özelliğin Premium olduğunu gösterir. */
export function PremiumBadge() {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.badge, { backgroundColor: colors.accent }]}>
      <SymbolView name={SPARKLE} size={11} tintColor={colors.text} />
      <AppText variant="caption" style={{ color: colors.text }}>
        {tr.premium.badge}
      </AppText>
    </View>
  );
}

/** Kilitli özellik kartı: ne açılacağını söyler, dokununca satın alma ekranı açılır. */
export function PremiumLock({ feature }: { feature: PremiumFeature }) {
  const { colors } = useAppTheme();
  const { openPaywall } = usePremium();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${tr.premium.locks[feature]} ${tr.premium.lockAction}`}
      onPress={openPaywall}
      style={({ pressed }) => [
        styles.lock,
        { backgroundColor: colors.surfaceRaised, borderColor: colors.border },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.lockIcon, { backgroundColor: colors.surface }]}>
        <SymbolView name={LOCK} size={16} tintColor={colors.text} />
      </View>
      <View style={styles.lockText}>
        <AppText tone="secondary">{tr.premium.locks[feature]}</AppText>
        <AppText variant="label">{tr.premium.lockAction}</AppText>
      </View>
      <SymbolView name={CHEVRON} size={14} tintColor={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    alignSelf: 'center',
  },
  lock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  lockIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  lockText: { flex: 1, gap: 2 },
  pressed: { opacity: 0.7 },
});
