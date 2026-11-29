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

/** App Store Connect ve Google Play Console'da açılacak tek seferlik ürün (non-consumable) */
export const REMOVE_ADS_PRODUCT_ID = 'com.sekerleme.app.reklamsiz';
