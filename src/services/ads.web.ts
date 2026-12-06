import type { AdService } from './ads.types';

/** Web önizlemesinde reklam yok */
export const adService: AdService = {
  requestTracking: async () => undefined,
  prepare: async () => false,
  createInterstitial: () => ({ loaded: false, load: () => undefined, show: async () => undefined, dispose: () => undefined }),
  privacyOptionsRequired: async () => false,
  showPrivacyOptions: async () => undefined,
};
