/**
 * Henüz yayında olmayan bölümler için anahtarlar.
 *
 * Ek gıda 1.1 sürümü içindir; 1.0 mağaza sürümünde kapalı kalır. Geliştirme ve ekran
 * görüntüsü için `EXPO_PUBLIC_FEATURE_FOOD=1` ile açılabilir. 1.1'de `true` yapılır.
 */
export const FEATURE_FOOD = process.env.EXPO_PUBLIC_FEATURE_FOOD === '1';
