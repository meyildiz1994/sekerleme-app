import { router } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FEATURE_FOOD } from '@/content/features';
import { PRIVACY_POLICY_URL } from '@/content/legal';
import { PREMIUM_PRICE_FALLBACK } from '@/content/monetization';
import { Hearts } from '@/features/monetization/Hearts';
import { useMonetization } from '@/features/monetization/MonetizationProvider';
import { SunRays } from '@/features/monetization/SunRays';
import { tr } from '@/i18n/tr';
import { AppText, Button, IconButton, Mascot, radius, spacing, useAppTheme } from '@/ui';

const ICONS: Record<string, SymbolViewProps['name']> = {
  training: { ios: 'checklist', android: 'checklist', web: 'checklist' },
  bell: { ios: 'bell.badge.fill', android: 'notifications_active', web: 'notifications_active' },
  voice: { ios: 'mic.fill', android: 'mic', web: 'mic' },
  timer: { ios: 'timer', android: 'timer', web: 'timer' },
  chart: { ios: 'chart.bar.fill', android: 'bar_chart', web: 'bar_chart' },
  noAds: { ios: 'rectangle.slash', android: 'block', web: 'block' },
  once: { ios: 'checkmark.seal', android: 'verified', web: 'verified' },
  devices: { ios: 'iphone', android: 'devices', web: 'devices' },
  heart: { ios: 'heart', android: 'favorite', web: 'favorite' },
  food: { ios: 'fork.knife', android: 'restaurant', web: 'restaurant' },
  book: { ios: 'book.fill', android: 'menu_book', web: 'menu_book' },
};

const CHECK: SymbolViewProps['name'] = { ios: 'checkmark', android: 'check', web: 'check' };

/** Şekerleme Premium: tek seferlik satın alma ekranı (reklamları da kaldırır) */
export default function PremiumScreen() {
  const { colors, name } = useAppTheme();
  const { adsRemoved, price, status, buy, restore } = useMonetization();
  const busy = status === 'buying' || status === 'restoring';
  const statusText = status === 'idle' ? null : tr.premium.status[status];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={styles.rays}>
        <SunRays size={560} />
      </View>
      <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={styles.root}>
        <View style={styles.topBar}>
          <IconButton
            icon={{ ios: 'xmark', android: 'close', web: 'close' }}
            label={tr.premium.close}
            onPress={() => router.back()}
          />
          {adsRemoved ? null : (
            <Pressable accessibilityRole="button" onPress={restore} disabled={busy} hitSlop={12}>
              <AppText variant="label" style={styles.link}>
                {tr.premium.restore}
              </AppText>
            </Pressable>
          )}
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.hero}>
            <Hearts />
            <Mascot mood="happy" size={150} />
          </View>

          <View style={styles.titleRow} accessibilityRole="header">
            <AppText variant="display" style={styles.brand}>
              {tr.appName}
            </AppText>
            <View style={[styles.tag, { backgroundColor: colors.accent }]}>
              {/* Koyu temada accent ile primary aynı pembe: yazı koyu zemin rengiyle okunur */}
              <AppText variant="title" style={{ color: name === 'dark' ? colors.onPrimary : colors.primary }}>
                {tr.premium.tag}
              </AppText>
            </View>
          </View>
          <AppText tone="secondary" style={styles.center}>
            {adsRemoved ? tr.premium.owned : tr.premium.subtitle}
          </AppText>

          <View style={[styles.benefits, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {tr.premium.benefits
              .filter((benefit) => FEATURE_FOOD || benefit.icon !== 'food')
              .map((benefit, i) => (
              <View
                key={benefit.icon}
                style={[
                  styles.benefit,
                  i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
                ]}>
                <SymbolView name={ICONS[benefit.icon]} size={20} tintColor={colors.text} weight="medium" />
                <AppText style={styles.flex}>{benefit.text}</AppText>
                <SymbolView name={CHECK} size={16} tintColor={colors.text} weight="semibold" />
              </View>
            ))}
          </View>

          {adsRemoved ? null : (
            <View style={styles.planWrap}>
              <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                <AppText variant="caption" style={{ color: colors.onPrimary }}>
                  {tr.premium.planNote}
                </AppText>
              </View>
              <View
                style={[styles.plan, { backgroundColor: colors.surface, borderColor: colors.primary }]}
                accessibilityRole="radio"
                accessibilityState={{ selected: true }}>
                <View style={styles.planHead}>
                  <AppText variant="heading">{tr.premium.planTitle}</AppText>
                  <View style={[styles.check, { backgroundColor: colors.primary }]}>
                    <SymbolView name={CHECK} size={14} tintColor={colors.onPrimary} weight="bold" />
                  </View>
                </View>
                <AppText variant="display" accessibilityLabel={price ?? PREMIUM_PRICE_FALLBACK}>
                  {price ?? PREMIUM_PRICE_FALLBACK}
                </AppText>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {statusText ? (
            <AppText
              variant="caption"
              tone={status === 'failed' || status === 'notFound' ? 'caution' : 'secondary'}
              style={styles.center}
              accessibilityLiveRegion="polite">
              {statusText}
            </AppText>
          ) : null}
          {adsRemoved ? (
            <Button label={tr.premium.close} onPress={() => router.back()} />
          ) : (
            <Button
              label={tr.premium.buy(price ?? PREMIUM_PRICE_FALLBACK)}
              onPress={buy}
              disabled={busy || status === 'pending'}
            />
          )}
          <AppText variant="caption" tone="secondary" style={styles.center}>
            {tr.premium.footer}
          </AppText>
          <Pressable
            accessibilityRole="link"
            onPress={() => WebBrowser.openBrowserAsync(PRIVACY_POLICY_URL).catch(() => undefined)}
            hitSlop={8}>
            <AppText variant="caption" style={[styles.center, styles.underline]}>
              {tr.premium.terms}
            </AppText>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  rays: { position: 'absolute', top: 200, left: 0, right: 0 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  link: { textDecorationLine: 'underline' },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.md },
  hero: { height: 176, alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  brand: { fontSize: 40, lineHeight: 46 },
  tag: {
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 2,
    transform: [{ rotate: '-3deg' }],
  },
  center: { textAlign: 'center' },
  underline: { textDecorationLine: 'underline' },
  flex: { flex: 1 },
  benefits: { borderRadius: radius.lg, borderWidth: 1, paddingHorizontal: spacing.md },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 52, paddingVertical: spacing.sm },
  planWrap: { paddingTop: spacing.sm },
  badge: {
    position: 'absolute',
    top: 0,
    left: spacing.md,
    zIndex: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
  },
  plan: { borderRadius: radius.lg, borderWidth: 2.5, padding: spacing.md, paddingTop: spacing.md + 4, gap: 2 },
  planHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  check: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm, gap: spacing.sm },
});
