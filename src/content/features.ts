/**
 * Henüz yayında olmayan bölümler için anahtarlar.
 *
 * Ek gıda 1.0 ile birlikte yayında (Emre, 2026-11-30). Gerekirse `EXPO_PUBLIC_FEATURE_FOOD=0`
 * ile kapatılabilir.
 */
export const FEATURE_FOOD = process.env.EXPO_PUBLIC_FEATURE_FOOD !== '0';
