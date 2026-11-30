/**
 * Günlük ve haftalık uyku özetleri, önerilen aralıkla kıyas.
 *
 * Bir "gün" sabah uyanışıyla başlar ve ertesi sabahın uyanışıyla biter: o akşam başlayan gece
 * uykusu bu güne sayılır. Böylece "toplam uyku" 24 saatlik bir dönemi kapsar.
 */
import { wakingMinutes, type DayLog, type SleepSession } from '../day/day';
import type { PlanBand } from '../plan/schema';
import { minutesBetween } from '../time';

export type Comparison = 'below' | 'within' | 'above';

export type DaySummary = {
  dayKey: string;
  morningWakeAt: Date | null;
  /** Gece uykusuna dalma (yoksa yatırma) anı */
  bedtimeAt: Date | null;
  napCount: number;
  /** Gündüz uykularının toplamı (dk). Süren uyku `now`a kadar sayılır. */
  daySleepMin: number;
  longestNapMin: number | null;
  /** Gece uykusu (dk). Ertesi sabah girilmediyse ve gece sürüyorsa `now`a kadar. */
  nightSleepMin: number | null;
  /** Gece ertesi sabah uyanışıyla kapandı mı? Kapanmadıysa toplam kıyaslanmaz. */
  nightComplete: boolean;
  totalSleepMin: number;
  /** Önerilen toplam uyku (saat), yaş bandından */
  recommendedTotalHours: { min: number; max: number };
  recommendedDaytimeHours: { min: number; max: number } | null;
  /** Sadece gün tamamlandıysa dolu */
  comparison: Comparison | null;
};

function sleptMinutes(s: SleepSession, end: Date | null): number | null {
  if (!s.asleepAt) return null;
  const until = s.wokeAt ?? end;
  if (!until || until < s.asleepAt) return null;
  // Gece uyanmaları uykudan düşülür
  return Math.max(0, minutesBetween(s.asleepAt, until) - wakingMinutes(s, until));
}

export function compareToRange(minutes: number, hours: { min: number; max: number }): Comparison {
  if (minutes < hours.min * 60) return 'below';
  if (minutes > hours.max * 60) return 'above';
  return 'within';
}

/**
 * @param nextMorningWakeAt Ertesi günün sabah uyanışı (gece uykusunun bittiği an), yoksa null
 * @param ongoingUntil Süren uykular bu ana kadar sayılır (bugün için `now`). Geçmiş günlerde null:
 *   kapanmamış bir kayıt (unutulmuş "Uyandı") süreye eklenmez.
 */
export function summarizeDay(
  dayKey: string,
  day: DayLog,
  nextMorningWakeAt: Date | null,
  band: PlanBand,
  ongoingUntil: Date | null,
): DaySummary {
  const naps = day.sessions.filter((s) => s.kind === 'nap');
  const napMinutes = naps.map((s) => sleptMinutes(s, ongoingUntil)).filter((m): m is number => m !== null);
  const night = day.sessions.find((s) => s.kind === 'night');
  const nightEnd = night?.wokeAt ?? nextMorningWakeAt;
  const nightComplete = Boolean(night?.asleepAt && nightEnd);
  const nightSleepMin = night ? sleptMinutes(night, nightEnd ?? ongoingUntil) : null;
  const daySleepMin = napMinutes.reduce((a, b) => a + b, 0);
  const totalSleepMin = daySleepMin + (nightSleepMin ?? 0);

  return {
    dayKey,
    morningWakeAt: day.morningWakeAt,
    bedtimeAt: night?.asleepAt ?? night?.putDownAt ?? null,
    napCount: naps.filter((s) => s.asleepAt).length,
    daySleepMin,
    longestNapMin: napMinutes.length ? Math.max(...napMinutes) : null,
    nightSleepMin,
    nightComplete,
    totalSleepMin,
    recommendedTotalHours: band.totalSleepHours,
    recommendedDaytimeHours: band.daytimeSleepHours,
    comparison: nightComplete ? compareToRange(totalSleepMin, band.totalSleepHours) : null,
  };
}

export type StoredDayLike = { dayKey: string; log: DayLog };

/** Kayıtlı günleri sırayla özetler; her günün gecesi ertesi günün sabahıyla kapanır. Süren uyku sadece en son günde sayılır. */
export function summarizeDays(
  days: StoredDayLike[],
  bandFor: (dayKey: string) => PlanBand,
  now: Date,
): DaySummary[] {
  const sorted = [...days].sort((a, b) => (a.dayKey < b.dayKey ? -1 : 1));
  return sorted.map((d, i) => {
    const next = sorted[i + 1];
    // Sadece hemen ertesi gün geceyi kapatır; arada kayıt yoksa gece belirsizdir
    const nextWake = next && isNextDay(d.dayKey, next.dayKey) ? next.log.morningWakeAt : null;
    const isLatest = i === sorted.length - 1;
    return summarizeDay(d.dayKey, d.log, nextWake, bandFor(d.dayKey), isLatest ? now : null);
  });
}

export function addDays(dayKey: string, days: number): string {
  const d = new Date(`${dayKey}T12:00:00`);
  d.setDate(d.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function isNextDay(a: string, b: string): boolean {
  return addDays(a, 1) === b;
}

export type WeekEntry = { dayKey: string; summary: DaySummary | null };

/** `endKey` dahil son 7 gün, eskiden yeniye. Kaydı olmayan gün null. */
export function lastSevenDays(summaries: DaySummary[], endKey: string): WeekEntry[] {
  const byKey = new Map(summaries.map((s) => [s.dayKey, s]));
  return Array.from({ length: 7 }, (_, i) => {
    const dayKey = addDays(endKey, i - 6);
    return { dayKey, summary: byKey.get(dayKey) ?? null };
  });
}

/** Haftanın ortalaması: sadece tamamlanmış günler */
export function averageTotal(entries: WeekEntry[]): number | null {
  const complete = entries.map((e) => e.summary).filter((s): s is DaySummary => Boolean(s?.nightComplete));
  if (complete.length === 0) return null;
  return Math.round(complete.reduce((a, s) => a + s.totalSleepMin, 0) / complete.length);
}

/** Düzen kararı için gereken en az gün */
export const CONSISTENCY_MIN_DAYS = 3;

export type Steadiness = 'steady' | 'varied' | 'irregular';

export type TimeConsistency = {
  /** Her gün için gece yarısından itibaren dakika; kayıt yoksa null. Gece yarısını geçen yatışlar 1440+ */
  points: { dayKey: string; minutes: number | null }[];
  average: number | null;
  /** En erken ile en geç arasındaki fark (dk) */
  spread: number | null;
  /** En az CONSISTENCY_MIN_DAYS gün varsa dolu */
  steadiness: Steadiness | null;
};

function minutesOfDay(date: Date, afterNoon: boolean): number {
  const m = date.getHours() * 60 + date.getMinutes();
  // Akşam saatleri için gece yarısından sonrası ertesi güne taşar (00:30 → 24:30)
  return afterNoon && m < 12 * 60 ? m + 24 * 60 : m;
}

/**
 * Son günlerin yatış ya da sabah uyanış saatlerinin ne kadar oynadığı.
 * 30 dk içinde: düzenli, 60 dk içinde: biraz değişken, üstü: değişken.
 */
export function timeConsistency(entries: WeekEntry[], which: 'bedtime' | 'morningWake'): TimeConsistency {
  const points = entries.map(({ dayKey, summary }) => {
    const at = which === 'bedtime' ? summary?.bedtimeAt : summary?.morningWakeAt;
    return { dayKey, minutes: at ? minutesOfDay(at, which === 'bedtime') : null };
  });
  const values = points.map((p) => p.minutes).filter((m): m is number => m !== null);
  if (values.length === 0) return { points, average: null, spread: null, steadiness: null };
  const average = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
  const spread = Math.max(...values) - Math.min(...values);
  const steadiness =
    values.length < CONSISTENCY_MIN_DAYS ? null : spread <= 30 ? 'steady' : spread <= 60 ? 'varied' : 'irregular';
  return { points, average, spread, steadiness };
}
