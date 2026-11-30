import { sleepPlanSchema, type PlanBand, type SleepPlan } from './schema';

export type ParsePlanResult = { ok: true; plan: SleepPlan } | { ok: false; errors: string[] };

/** Uzaktan ya da dosyadan gelen planı doğrular. Bozuksa uygulama yedeğe döner, çökmez. */
export function parseSleepPlan(input: unknown): ParsePlanResult {
  const result = sleepPlanSchema.safeParse(input);
  if (result.success) {
    return { ok: true, plan: result.data };
  }
  return {
    ok: false,
    errors: result.error.issues.map((issue) => `${issue.path.join('.') || '(kök)'}: ${issue.message}`),
  };
}

/** Önce adayı dener, geçersizse yedek planı kullanır. */
export function resolveSleepPlan(candidate: unknown, fallback: SleepPlan): { plan: SleepPlan; usedFallback: boolean } {
  const parsed = parseSleepPlan(candidate);
  return parsed.ok ? { plan: parsed.plan, usedFallback: false } : { plan: fallback, usedFallback: true };
}

export function selectBand(plan: SleepPlan, ageMonths: number): PlanBand {
  const band =
    plan.bands.find((b) => ageMonths >= b.ageMonths.from && ageMonths < b.ageMonths.to) ??
    // 36 aydan büyükse son bant
    [...plan.bands].sort((a, b) => b.ageMonths.to - a.ageMonths.to)[0];
  return band;
}

export type BandChange = {
  /** Yeni döneme girmek üzere (önümüzdeki günlerde) mi, yeni girdi mi */
  when: 'upcoming' | 'recent';
  from: PlanBand;
  to: PlanBand;
};

/** Plan, bebeğin yaşına göre bu kadar gün içinde değişecekse ya da değiştiyse kart gösterilir */
export const BAND_CHANGE_NOTICE_DAYS = 7;

/**
 * Yaş bandı değişimi: "Uyku düzeni değişebilir" kartı için.
 * `planAgeMonthsAt` verilen gün için planın seçildiği yaşı (tam ay) döner.
 */
export function bandChange(plan: SleepPlan, planAgeMonthsAt: (date: Date) => number, today: Date): BandChange | null {
  const shift = (days: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    return d;
  };
  const current = selectBand(plan, planAgeMonthsAt(today));
  const ahead = selectBand(plan, planAgeMonthsAt(shift(BAND_CHANGE_NOTICE_DAYS)));
  if (ahead.id !== current.id) return { when: 'upcoming', from: current, to: ahead };
  const before = selectBand(plan, planAgeMonthsAt(shift(-BAND_CHANGE_NOTICE_DAYS)));
  if (before.id !== current.id) return { when: 'recent', from: before, to: current };
  return null;
}

/** Ebeveynin ayarlayabildiği uyanıklık penceresi farkı (dk) */
/** Uyanıklık kısaltılmaz, yalnızca uzatılabilir (Emre, 2026-11-30) */
export const WAKE_WINDOW_OFFSETS = [0, 15, 30] as const;
/** Fark ne olursa olsun pencere bundan kısa olmaz (dk) */
const MIN_WINDOW = 20;

/** Tüm uyanıklık pencerelerini (yatış öncesi dahil) aynı dakika kadar uzatır */
export function withWakeWindowOffset(band: PlanBand, offsetMin: number): PlanBand {
  if (!offsetMin) return band;
  const shift = (r: { min: number; max: number }) => ({
    min: Math.max(MIN_WINDOW, r.min + offsetMin),
    max: Math.max(MIN_WINDOW, r.max + offsetMin),
  });
  return { ...band, wakeWindowsMin: band.wakeWindowsMin.map(shift), bedtimeWakeWindowMin: shift(band.bedtimeWakeWindowMin) };
}
