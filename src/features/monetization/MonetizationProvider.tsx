import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { AD_RULES, recordAdShown, shouldShowAd, type AdTrigger } from '@/core';
import { PREMIUM_PRODUCT_ID } from '@/content/monetization';
import { useData } from '@/data/DatabaseProvider';
import { useDay } from '@/features/day/DayProvider';
import { usePlayer } from '@/features/music/PlayerProvider';
import { useProfile } from '@/features/profile/ProfileProvider';
import { adService } from '@/services/ads';
import type { InterstitialController } from '@/services/ads.types';
import { purchaseService } from '@/services/purchases';

import { usePremium } from './PremiumProvider';

export type PurchaseStatus = 'idle' | 'buying' | 'pending' | 'restoring' | 'failed' | 'notFound';

type MonetizationContextValue = {
  /** Premium satın alındıysa reklam yok (isPremium ile aynı) */
  adsRemoved: boolean;
  /** Mağazadaki yerel fiyat; henüz bilinmiyorsa null */
  price: string | null;
  status: PurchaseStatus;
  buy: () => void;
  restore: () => void;
  /** Gezinme anında, kurallar uygunsa tam ekran reklam gösterir */
  maybeShowAd: (trigger: AdTrigger) => void;
  privacyOptionsRequired: boolean;
  showPrivacyOptions: () => void;
};

const MonetizationContext = createContext<MonetizationContextValue | null>(null);

export function MonetizationProvider({ children }: PropsWithChildren) {
  const { settings } = useData();
  const { isReady } = useProfile();
  const { phase } = useDay();
  const { playing } = usePlayer();

  const { isPremium: adsRemoved, setOwned: setAdsRemoved } = usePremium();
  const [price, setPrice] = useState<string | null>(null);
  const [status, setStatus] = useState<PurchaseStatus>('idle');
  const [adReady, setAdReady] = useState(false);
  const [privacyOptionsRequired, setPrivacyOptionsRequired] = useState(false);
  const interstitial = useRef<InterstitialController | null>(null);
  const showing = useRef(false);

  // Mağaza bağlantısı: fiyat, satın alma olayları ve açılışta sahiplik kontrolü
  useEffect(() => {
    let active = true;
    const unsubscribe = purchaseService.listen(PREMIUM_PRODUCT_ID, {
      onOwned: () => {
        if (!active) return;
        setAdsRemoved(true);
        setStatus('idle');
      },
      onPending: () => active && setStatus('pending'),
      onError: (cancelled) => active && setStatus(cancelled ? 'idle' : 'failed'),
    });
    purchaseService.connect().then(async (connected) => {
      if (!active || !connected) return;
      const [storePrice, owned] = await Promise.all([
        purchaseService.getPrice(PREMIUM_PRODUCT_ID),
        purchaseService.isOwned(PREMIUM_PRODUCT_ID),
      ]);
      if (!active) return;
      setPrice(storePrice);
      // Mağaza cevap veremezse (çevrimdışı) son bilinen durum korunur
      if (owned !== null) setAdsRemoved(owned);
    });
    return () => {
      active = false;
      unsubscribe();
      purchaseService.disconnect();
    };
  }, [setAdsRemoved]);

  // iOS izleme izni (ATT): profil kurulur kurulmaz, reklam SDK'sı başlamadan önce sorulur.
  // (Önceden ilk 24 saat beklendiği için App Review pencereyi göremedi.)
  // Premium'da da sorulur: cevap verilmeden kalmasın, inceleme her cihazda görebilsin.
  useEffect(() => {
    if (!isReady) return;
    adService.requestTracking();
  }, [isReady]);

  // Reklamlar: profil tamamlandıktan ve ilk gün geçtikten sonra izin sorulur ve yüklenir
  useEffect(() => {
    if (adsRemoved || !isReady) return;
    const state = settings.getAdState(Date.now());
    if (Date.now() - state.firstLaunchAt < AD_RULES.graceMs) return;
    let active = true;
    adService
      .prepare()
      .then(async (canRequest) => {
        if (!active) return;
        setPrivacyOptionsRequired(await adService.privacyOptionsRequired());
        if (!canRequest || !active) return;
        const controller = adService.createInterstitial((loaded) => active && setAdReady(loaded));
        interstitial.current = controller;
        controller.load();
      })
      .catch(() => undefined);
    return () => {
      active = false;
      interstitial.current?.dispose();
      interstitial.current = null;
      setAdReady(false);
    };
  }, [adsRemoved, isReady, settings]);

  // Reklam kararı anlık durumu okur; maybeShowAd sabit kalır ki ekranlar onu sadece gezinmede çağırsın
  const live = useRef({ adsRemoved, adReady, phase, playing });
  useEffect(() => {
    live.current = { adsRemoved, adReady, phase, playing };
  }, [adsRemoved, adReady, phase, playing]);

  const maybeShowAd = useCallback(
    (_trigger: AdTrigger) => {
      const controller = interstitial.current;
      if (!controller || showing.current) return;
      const now = new Date();
      const state = settings.getAdState(now.getTime());
      const { adsRemoved: removed, adReady: ready, phase: currentPhase, playing: soundPlaying } = live.current;
      const decision = shouldShowAd(
        {
          now,
          adsRemoved: removed,
          adReady: ready && controller.loaded,
          phase: currentPhase,
          soundPlaying,
        },
        state,
      );
      if (!decision.show) return;
      showing.current = true;
      settings.setAdState(recordAdShown(state, now));
      controller.show().finally(() => {
        showing.current = false;
        controller.load();
      });
    },
    [settings],
  );

  const buy = useCallback(() => {
    setStatus('buying');
    purchaseService.buy(PREMIUM_PRODUCT_ID).catch(() => setStatus('failed'));
  }, []);

  const restore = useCallback(() => {
    setStatus('restoring');
    purchaseService.restore(PREMIUM_PRODUCT_ID).then((owned) => {
      if (owned) setAdsRemoved(true);
      setStatus(owned === null ? 'failed' : owned ? 'idle' : 'notFound');
    });
  }, [setAdsRemoved]);

  const showPrivacyOptions = useCallback(() => {
    adService.showPrivacyOptions().catch(() => undefined);
  }, []);

  const value = useMemo(
    () => ({
      adsRemoved,
      price,
      status,
      buy,
      restore,
      maybeShowAd,
      privacyOptionsRequired,
      showPrivacyOptions,
    }),
    [adsRemoved, price, status, buy, restore, maybeShowAd, privacyOptionsRequired, showPrivacyOptions],
  );
  return <MonetizationContext.Provider value={value}>{children}</MonetizationContext.Provider>;
}

export function useMonetization(): MonetizationContextValue {
  const value = useContext(MonetizationContext);
  if (!value) throw new Error('useMonetization, MonetizationProvider içinde kullanılmalı.');
  return value;
}
