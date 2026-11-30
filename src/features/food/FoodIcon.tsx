import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { FOOD_IMAGES } from '@/content/food/images';
import { AppText, radius, useAppTheme } from '@/ui';

/** Besin simgesi; yumurta sarısı yumurta simgesini kullanır. Simge yoksa baş harf gösterilir. */
export function FoodIcon({ id, name, size = 40 }: { id: string; name: string; size?: number }) {
  const { colors } = useAppTheme();
  const source = FOOD_IMAGES[id] ?? FOOD_IMAGES[id === 'yumurta-sarisi' ? 'yumurta' : ''];
  if (source) {
    return <Image source={source} style={{ width: size, height: size }} contentFit="contain" accessibilityIgnoresInvertColors />;
  }
  return (
    <View style={[styles.fallback, { width: size, height: size, backgroundColor: colors.surfaceRaised }]}>
      <AppText variant="label">{name.slice(0, 1)}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
