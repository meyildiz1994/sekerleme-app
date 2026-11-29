/**
 * Tam ekran reklam kuralları. Uygulama ücretsiz; reklam geliri bunu mümkün kılar,
 * ama uyuyan bir bebeğin yanında ses çıkarabilecek bir reklam asla gösterilmez.
 *
 * Reklam sadece gezinme sırasında (makale kapatıldı, Günlük açıldı) ve
 * aşağıdaki tüm koşullar sağlanınca gösterilir.
 */
import type { DayPhase } from '../day/day';

/** Gezinme anları; kayıt düğmelerine basıldığı an asla reklam tetiklemez */
export type AdTrigger = 'articleClosed' | 'logOpened';

export type AdState = {
  /** Uygulamanın bu cihazda ilk açıldığı an (ms) */
  firstLaunchAt: number;
  /** Son reklamın gösterildiği an (ms) */
  lastShownAt: number | null;
  /** Son reklamın gösterildiği gün ("YYYY-AA-GG") ve o gün gösterilen sayı */
  shownDayKey: string | null;
  shownCount: number;
};

export type AdContext = {
  now: Date;
  adsRemoved: boolean;
  /** Reklam izni alınmış ve reklam yüklenmiş mi */
  adReady: boolean;
  phase: DayPhase;
  /** Müzik sekmesinde ses çalıyor mu */
  soundPlaying: boolean;
};

export const AD_RULES = {
  /** Kurulumdan sonraki ilk gün reklam yok */
  graceMs: 24 * 60 * 60 * 1000,
  /** İki reklam arası en az */
  minGapMs: 15 * 60 * 1000,
  /** Günde en fazla */
  maxPerDay: 4,
  /** Gece sessiz saatleri: bu saatler arasında reklam yok (yerel saat) */
  quietFromHour: 19,
  quietUntilHour: 8,
} as const;

export type AdDecision =
  | { show: true }
  | {
      show: false;
      reason:
        | 'adsRemoved'
        | 'notReady'
        | 'babySleeping'
        | 'soundPlaying'
        | 'quietHours'
        | 'grace'
        | 'tooSoon'
        | 'dailyLimit';
    };

export function localDayKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

export function shouldShowAd(context: AdContext, state: AdState): AdDecision {
  const { now } = context;
  const t = now.getTime();
  if (context.adsRemoved) return { show: false, reason: 'adsRemoved' };
  // Bebek uyurken ya da uyumaya çalışırken telefondan ses gelmemeli
  if (context.phase === 'settling' || context.phase === 'napping' || context.phase === 'night') {
    return { show: false, reason: 'babySleeping' };
  }
  if (context.soundPlaying) return { show: false, reason: 'soundPlaying' };
  const hour = now.getHours();
  if (hour >= AD_RULES.quietFromHour || hour < AD_RULES.quietUntilHour) return { show: false, reason: 'quietHours' };
  if (t - state.firstLaunchAt < AD_RULES.graceMs) return { show: false, reason: 'grace' };
  if (state.lastShownAt !== null && t - state.lastShownAt < AD_RULES.minGapMs && t >= state.lastShownAt) {
    return { show: false, reason: 'tooSoon' };
  }
  if (state.shownDayKey === localDayKey(now) && state.shownCount >= AD_RULES.maxPerDay) {
    return { show: false, reason: 'dailyLimit' };
  }
  if (!context.adReady) return { show: false, reason: 'notReady' };
  return { show: true };
}

/** Reklam gösterildikten sonraki durum */
export function recordAdShown(state: AdState, now: Date): AdState {
  const key = localDayKey(now);
  return {
    ...state,
    lastShownAt: now.getTime(),
    shownDayKey: key,
    shownCount: state.shownDayKey === key ? state.shownCount + 1 : 1,
  };
}

