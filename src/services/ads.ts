import { requestTrackingPermissionsAsync } from 'expo-tracking-transparency';
import { Platform } from 'react-native';
import mobileAds, {
  AdEventType,
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
  InterstitialAd,
  MaxAdContentRating,
  TestIds,
} from 'react-native-google-mobile-ads';

import { INTERSTITIAL_UNIT_ID } from '@/content/monetization';

import type { AdService, InterstitialController } from './ads.types';

const unitId = __DEV__ || !INTERSTITIAL_UNIT_ID ? TestIds.INTERSTITIAL : INTERSTITIAL_UNIT_ID;

export const adService: AdService = {
  async prepare() {
    const info = await AdsConsent.gatherConsent();
    if (!info.canRequestAds) return false;
    if (Platform.OS === 'ios') {
      // Kullanıcı reddetse de reklam (kişiselleştirilmemiş) gösterilebilir
      await requestTrackingPermissionsAsync().catch(() => undefined);
    }
    await mobileAds().setRequestConfiguration({
      // Ebeveynlere yönelik uygulama: sadece genel izleyiciye uygun reklamlar
      maxAdContentRating: MaxAdContentRating.G,
      tagForChildDirectedTreatment: false,
      tagForUnderAgeOfConsent: false,
    });
    await mobileAds().initialize();
    // Uyuyan bir bebeğin yanında reklamdan ses gelmesin
    mobileAds().setAppMuted(true);
    return true;
  },

  createInterstitial(onLoadedChange) {
    const ad = InterstitialAd.createForAdRequest(unitId);
    let closeWaiter: (() => void) | null = null;
    const subscriptions = [
      ad.addAdEventListener(AdEventType.LOADED, () => onLoadedChange(true)),
      ad.addAdEventListener(AdEventType.ERROR, () => onLoadedChange(false)),
      ad.addAdEventListener(AdEventType.CLOSED, () => {
        onLoadedChange(false);
        closeWaiter?.();
        closeWaiter = null;
      }),
    ];
    const controller: InterstitialController = {
      get loaded() {
        return ad.loaded;
      },
      load: () => ad.load(),
      show: () =>
        new Promise<void>((resolve) => {
          closeWaiter = resolve;
          ad.show().catch(() => {
            closeWaiter = null;
            resolve();
          });
        }),
      dispose: () => subscriptions.forEach((unsubscribe) => unsubscribe()),
    };
    return controller;
  },

  async privacyOptionsRequired() {
    const info = await AdsConsent.getConsentInfo();
    return info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
  },

  async showPrivacyOptions() {
    await AdsConsent.showPrivacyOptionsForm();
  },
};
