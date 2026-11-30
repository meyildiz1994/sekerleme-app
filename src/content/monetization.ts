/**
 * Reklam ve satın alma kimlikleri.
 *
 * AdMob uygulama kimlikleri app.json'daki react-native-google-mobile-ads eklentisinde.
 * Geliştirme derlemesinde (__DEV__) her zaman Google'ın test reklamları kullanılır;
 * gerçek birime cihazda tıklamak hesabı riske atar.
 */
import { Platform } from 'react-native';

/** Tam ekran (interstitial) reklam birimi */
export const INTERSTITIAL_UNIT_ID = Platform.select({
  ios: 'ca-app-pub-9059849179519229/8902291362',
  android: 'ca-app-pub-9059849179519229/7589209698',
  default: '',
});

/**
 * App Store Connect ve Google Play Console'daki tek seferlik ürün (non-consumable): Şekerleme Premium.
 * Reklamları kaldırır ve premium özellikleri açar. Kimlik eski "reklamları kaldır" ürünüyle aynı kalır,
 * böylece daha önce satın alanlar Premium'a otomatik geçer.
 */
export const PREMIUM_PRODUCT_ID = 'com.sekerleme.app.removeads';

/** Mağaza fiyatı yüklenemezse gösterilen fiyat (Emre, 2026-11-30). Asıl fiyat mağazada ayarlanır. */
export const PREMIUM_PRICE_FALLBACK = '99,99 TL';
