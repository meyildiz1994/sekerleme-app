import { getTrackingPermissionsAsync, requestTrackingPermissionsAsync } from 'expo-tracking-transparency';
import { AppState, Platform } from 'react-native';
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

/** iOS, uygulama tam ön planda değilken ATT penceresini sessizce atlar: önce aktif olmasını bekle */
function waitUntilActive(): Promise<void> {
  if (AppState.currentState === 'active') return Promise.resolve();
  return new Promise((resolve) => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      sub.remove();
      resolve();
    });
  });
}

/** Uygulama diyalog arkasına geçip tekrar öne gelene kadar bekler (en fazla birkaç saniye) */
function waitForNextActive(maxMs: number): Promise<void> {
  return new Promise((resolve) => {
    let left = false;
    const done = () => {
      clearTimeout(timer);
      sub.remove();
      resolve();
    };
    const timer = setTimeout(done, maxMs);
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') left = true;
      else if (left) done();
    });
  });
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let trackingRequest: Promise<void> | null = null;

async function askTracking() {
  // Başka bir sistem penceresi (ör. bildirim izni) açıkken iOS isteği pencere göstermeden
  // "belirlenmedi" diye döndürür. Bu yüzden cevap gelene kadar, uygulama her öne geldiğinde tekrar dene.
  for (let attempt = 0; attempt < 5; attempt++) {
    await waitUntilActive();
    await sleep(1000);
    const current = await getTrackingPermissionsAsync();
    if (current.status !== 'undetermined' || !current.canAskAgain) return;
    const result = await requestTrackingPermissionsAsync();
    if (result.status !== 'undetermined') return;
    await waitForNextActive(3000);
  }
}

export const adService: AdService = {
  requestTracking() {
    if (Platform.OS !== 'ios') return Promise.resolve();
    trackingRequest ??= askTracking()
      .catch(() => undefined)
      .finally(() => {
        trackingRequest = null;
      });
    return trackingRequest;
  },

  async prepare() {
    // Reklam verisi toplanmadan önce izleme izni kesin sorulmuş olsun.
    // Kullanıcı reddetse de reklam (kişiselleştirilmemiş) gösterilebilir.
    await adService.requestTracking();
    const info = await AdsConsent.gatherConsent();
    if (!info.canRequestAds) return false;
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
