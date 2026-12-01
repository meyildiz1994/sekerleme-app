import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { FOOD_GUIDE_BY_ID } from '@/content/food/guides';
import { BackBar } from '@/features/food/BackBar';
import { PremiumLock } from '@/features/monetization/PremiumLock';
import { usePremium } from '@/features/monetization/PremiumProvider';
import { tr } from '@/i18n/tr';
import { shareBundledImage } from '@/services/share';
import { AppText, Button, EmptyState, radius, Screen, spacing } from '@/ui';

const t = tr.food.guides;

/** Ek gıda görsel rehberi: tam ekran, iki parmakla yakınlaştırma, paylaş ya da Fotoğraflar'a kaydet (Premium) */
export default function FoodGuideScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const { has } = usePremium();
  const [unavailable, setUnavailable] = useState(false);
  const guide = FOOD_GUIDE_BY_ID.get(id);

  if (!guide) {
    return (
      <Screen topBar={<BackBar />} centered>
        <EmptyState title={t.notFound} description="" />
      </Screen>
    );
  }

  if (!has('foodGuides')) {
    return (
      <Screen topBar={<BackBar />}>
        <AppText variant="title" accessibilityRole="header">
          {guide.title}
        </AppText>
        <Image source={guide.image} style={[styles.locked, { aspectRatio: guide.width / guide.height }]} contentFit="cover" blurRadius={12} accessibilityIgnoresInvertColors />
        <PremiumLock feature="foodGuides" />
      </Screen>
    );
  }

  const imageWidth = width - spacing.md * 2;
  const share = async () => {
    const result = await shareBundledImage(guide.image, guide.fileName, guide.title);
    setUnavailable(result === 'unavailable');
  };

  return (
    <Screen
      topBar={<BackBar />}
      scroll={false}
      footer={
        <View style={styles.footer}>
          {unavailable ? (
            <AppText variant="caption" tone="secondary">
              {t.shareUnavailable}
            </AppText>
          ) : null}
          <Button label={t.share} onPress={share} />
        </View>
      }>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        maximumZoomScale={3}
        minimumZoomScale={1}
        bouncesZoom
        centerContent>
        <Image
          source={guide.image}
          style={[styles.image, { width: imageWidth, height: (imageWidth * guide.height) / guide.width }]}
          contentFit="contain"
          accessibilityLabel={guide.title}
          accessibilityIgnoresInvertColors
        />
        <AppText variant="caption" tone="secondary" style={styles.hint}>
          {t.zoomHint}
        </AppText>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { alignItems: 'center', paddingBottom: spacing.md },
  image: { borderRadius: radius.md },
  hint: { marginTop: spacing.sm, textAlign: 'center' },
  locked: { width: '100%', borderRadius: radius.md, opacity: 0.6 },
  footer: { gap: spacing.xs },
});
