/**
 * Reklam ve satın alma kimlikleri.
 *
 * Gerçek AdMob kimlikleri AdMob hesabı açılınca buraya ve app.json'daki
 * react-native-google-mobile-ads eklentisine yazılır. Boş kaldıkça Google'ın test
 * reklamları gösterilir; geliştirme derlemesinde her zaman test reklamı kullanılır.
 */
import { Platform } from 'react-native';

/** Tam ekran (interstitial) reklam birimi */
export const INTERSTITIAL_UNIT_ID = Platform.select({
  ios: '',
  android: '',
  default: '',
});

/** App Store Connect ve Google Play Console'da açılacak tek seferlik ürün (non-consumable) */
export const REMOVE_ADS_PRODUCT_ID = 'com.sekerleme.app.reklamsiz';
