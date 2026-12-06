import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useData } from '@/data/DatabaseProvider';
import { adService } from '@/services/ads';
import { PremiumBadge } from '@/features/monetization/PremiumLock';
import { useNotifications } from '@/features/notifications/NotificationsProvider';
import { tr } from '@/i18n/tr';
import { AppText, Button, Mascot, radius, spacing, useAppTheme } from '@/ui';

/** Kurulumdan sonra kısa tanıtım: 4 ekran, atlanabilir, Ayarlar'dan tekrar açılır. */
export default function TourScreen() {
  const { colors } = useAppTheme();
  const { settings } = useData();
  const { askIfNeeded } = useNotifications();
  const [index, setIndex] = useState(0);
  const pages = tr.tour.pages;
  const page = pages[index];
  const last = index === pages.length - 1;

  const close = () => {
    settings.setTourSeen();
    if (router.canGoBack()) router.back();
    else router.replace('/');
    // Tanıtım bitince önce izleme izni (ATT), o cevaplanınca bildirim izni sorulur; iki sistem
    // penceresi aynı anda istenirse iOS birini göstermez. Bildirim reddedilirse Şimdi ekranı ve Ayarlar uyarır.
    void adService.requestTracking().then(() => askIfNeeded());
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={styles.root}>
        <View style={styles.topBar}>
          <AppText variant="caption" tone="secondary">
            {tr.tour.step(index + 1, pages.length)}
          </AppText>
          {last ? null : (
            <Pressable accessibilityRole="button" onPress={close} hitSlop={12}>
              <AppText variant="label" style={styles.link}>
                {tr.tour.skip}
              </AppText>
            </Pressable>
          )}
        </View>

        <View style={styles.content}>
          <View style={[styles.halo, { backgroundColor: colors.surfaceRaised }]}>
            <Mascot mood={page.mood} size={190} />
          </View>
          {page.premium ? <PremiumBadge /> : null}
          <AppText variant="display" style={styles.center} accessibilityRole="header">
            {page.title}
          </AppText>
          <AppText tone="secondary" style={[styles.center, styles.body]}>
            {page.body}
          </AppText>
        </View>

        <View style={styles.footer}>
          <View style={styles.dots} accessible={false}>
            {pages.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  { backgroundColor: i === index ? colors.primary : colors.border },
                  i === index && styles.dotActive,
                ]}
              />
            ))}
          </View>
          <Button label={last ? tr.tour.done : tr.tour.next} onPress={() => (last ? close() : setIndex(index + 1))} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    minHeight: 44,
  },
  link: { textDecorationLine: 'underline' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, paddingHorizontal: spacing.lg },
  halo: { width: 240, height: 240, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  body: { fontSize: 17, lineHeight: 25, maxWidth: 340 },
  footer: { gap: spacing.lg, paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { width: 24 },
});
