import { router } from 'expo-router';
import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';

import { hasPremiumFeature, type PremiumFeature } from '@/content/premium';
import { useData } from '@/data/DatabaseProvider';

type PremiumContextValue = {
  /** Tek seferlik Premium satın alındı mı (reklamları da kaldırır) */
  isPremium: boolean;
  /** Bu özellik şu an açık mı (Premium ya da kilitler kapalı) */
  has: (feature: PremiumFeature) => boolean;
  /** Mağaza sonucu geldiğinde sahipliği kaydeder */
  setOwned: (owned: boolean) => void;
  /** Satın alma ekranını açar */
  openPaywall: () => void;
};

const PremiumContext = createContext<PremiumContextValue | null>(null);

/**
 * Premium sahipliği. Satın alma akışı MonetizationProvider'da; burası sadece "açık mı" sorusunu cevaplar,
 * böylece bildirimler ve müzik gibi daha üstteki sağlayıcılar da kilide bakabilir.
 */
export function PremiumProvider({ children }: PropsWithChildren) {
  const { settings } = useData();
  const [isPremium, setIsPremium] = useState(() => settings.getAdsRemoved());

  const setOwned = useCallback(
    (owned: boolean) => {
      settings.setAdsRemoved(owned);
      setIsPremium(owned);
    },
    [settings],
  );

  const value = useMemo(
    () => ({
      isPremium,
      has: (feature: PremiumFeature) => hasPremiumFeature(feature, isPremium),
      setOwned,
      openPaywall: () => router.push('/premium'),
    }),
    [isPremium, setOwned],
  );
  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}

export function usePremium(): PremiumContextValue {
  const value = useContext(PremiumContext);
  if (!value) throw new Error('usePremium, PremiumProvider içinde kullanılmalı.');
  return value;
}
