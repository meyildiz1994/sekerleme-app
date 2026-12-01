import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { FOOD_GUIDES } from '@/content/food/guides';
import { PremiumBadge } from '@/features/monetization/PremiumLock';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { tr } from '@/i18n/tr';
import { AppText, radius, spacing, useAppTheme } from '@/ui';

const THUMB_WIDTH = 132;
const t = tr.food.guides;

/** Ek gıda ana ekranındaki görsel rehber şeridi (Premium). Dokununca tam ekran açılır. */
export function FoodGuides() {
  const { colors } = useAppTheme();
  const { has } = usePremium();
  const unlocked = has('foodGuides');

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <AppText variant="label" accessibilityRole="header">
          {t.title}
        </AppText>
        {unlocked ? null : <PremiumBadge />}
      </View>
      <AppText variant="caption" tone="secondary">
        {t.hint}
      </AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row} contentContainerStyle={styles.items}>
        {FOOD_GUIDES.map((g) => (
          <Pressable
            key={g.id}
            accessibilityRole="button"
            accessibilityLabel={t.open(g.title)}
            onPress={() => router.push({ pathname: '/ek-gida/gorsel/[id]', params: { id: g.id } })}
            style={({ pressed }) => [styles.item, { backgroundColor: colors.surface }, pressed && styles.pressed]}>
            <Image
              source={g.image}
              style={[styles.thumb, { borderColor: colors.border, aspectRatio: g.width / g.height }]}
              contentFit="cover"
              contentPosition="top"
              blurRadius={unlocked ? 0 : 6}
              accessibilityIgnoresInvertColors
            />
            <AppText variant="caption" numberOfLines={2}>
              {g.title}
            </AppText>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  row: { marginHorizontal: -spacing.lg, flexGrow: 0, marginTop: spacing.xs },
  items: { gap: spacing.sm, paddingHorizontal: spacing.lg },
  item: { width: THUMB_WIDTH + spacing.sm * 2, padding: spacing.sm, borderRadius: radius.md, gap: spacing.xs },
  thumb: { width: THUMB_WIDTH, borderRadius: radius.md - 4, borderWidth: StyleSheet.hairlineWidth },
  pressed: { opacity: 0.6 },
});
