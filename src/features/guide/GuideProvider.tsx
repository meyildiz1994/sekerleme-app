import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';

import { newestPack, shouldRefreshGuide, type GuidePack } from '@/core';
import { BUNDLED_GUIDE, GUIDE_PACK_URL } from '@/content/guide';
import { useData } from '@/data/DatabaseProvider';
import { fetchGuidePack } from '@/services/guidePack';

const GuideContext = createContext<GuidePack>(BUNDLED_GUIDE);

/**
 * Rehber içeriğini sağlar: paketle gelen ile cihazda saklanan arasından en yenisi.
 * Açılışta, son kontrolün üzerinden bir gün geçtiyse sunucudaki pakete arka planda bakar.
 */
export function GuideProvider({ children }: PropsWithChildren) {
  const { settings } = useData();
  const [pack, setPack] = useState<GuidePack>(() => newestPack(BUNDLED_GUIDE, settings.getGuidePack()) ?? BUNDLED_GUIDE);

  useEffect(() => {
    const now = Date.now();
    if (!shouldRefreshGuide(settings.getGuideCheckedAt(), now)) return;
    let cancelled = false;
    fetchGuidePack(GUIDE_PACK_URL).then((remote) => {
      if (cancelled) return;
      settings.setGuideCheckedAt(now);
      const known = newestPack(BUNDLED_GUIDE, settings.getGuidePack());
      if (!remote || (known && remote.version <= known.version)) return;
      settings.setGuidePack(remote);
      setPack(remote);
    });
    return () => {
      cancelled = true;
    };
  }, [settings]);

  return <GuideContext.Provider value={pack}>{children}</GuideContext.Provider>;
}

export function useGuide(): GuidePack {
  return useContext(GuideContext);
}
