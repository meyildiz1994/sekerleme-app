/**
 * Doktor için özet: son günlerin uyku kayıtlarından tek sayfalık rapor verisi.
 * Sadece hesap yapar; görünüm (PDF/HTML) features katmanında.
 */
import type { DayLog } from '../day/day';
import type { DaySummary } from './stats';

export type ReportDay = {
  dayKey: string;
  morningWakeAt: Date | null;
  napCount: number;
  daySleepMin: number;
  /** Gece uykusuna dalma (yoksa yatırma) */
  bedtimeAt: Date | null;
  nightSleepMin: number | null;
  nightWakings: number;
  totalSleepMin: number;
  /** Gece ertesi sabahla kapandı mı (toplam güvenilir mi) */
  complete: boolean;
};

export type DoctorReport = {
  fromKey: string;
  toKey: string;
  /** Kaydı olan gün sayısı */
  daysLogged: number;
  /** Gecesi kapanmış (toplamı tam) gün sayısı */
  completeDays: number;
  averages: {
    totalSleepMin: number | null;
    nightSleepMin: number | null;
    daySleepMin: number | null;
    naps: number | null;
    nightWakings: number | null;
    /** Gece yarısından dakika; gece yarısını geçen yatışlar 1440+ */
    bedtime: number | null;
    morningWake: number | null;
  };
  longestNightMin: number | null;
  recommendedTotalHours: { min: number; max: number } | null;
  days: ReportDay[];
};

const avg = (values: number[], digits = 0): number | null => {
  if (values.length === 0) return null;
  const f = 10 ** digits;
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * f) / f;
};

const minutesOfDay = (d: Date, evening: boolean) => {
  const m = d.getHours() * 60 + d.getMinutes();
  return evening && m < 12 * 60 ? m + 1440 : m;
};

/**
 * @param summaries summarizeDays çıktısı (eskiden yeniye)
 * @param logs Aynı günlerin kayıtları (gece uyanması sayısı ve yatış saati için)
 */
export function buildDoctorReport(
  summaries: DaySummary[],
  logs: { dayKey: string; log: DayLog }[],
  range: { fromKey: string; toKey: string },
): DoctorReport {
  const logByKey = new Map(logs.map((l) => [l.dayKey, l.log]));
  const inRange = summaries.filter((s) => s.dayKey >= range.fromKey && s.dayKey <= range.toKey);

  const days: ReportDay[] = inRange.map((s) => {
    const night = logByKey.get(s.dayKey)?.sessions.find((x) => x.kind === 'night');
    return {
      dayKey: s.dayKey,
      morningWakeAt: s.morningWakeAt,
      napCount: s.napCount,
      daySleepMin: s.daySleepMin,
      bedtimeAt: night?.asleepAt ?? night?.putDownAt ?? null,
      nightSleepMin: s.nightSleepMin,
      nightWakings: night?.wakings?.length ?? 0,
      totalSleepMin: s.totalSleepMin,
      complete: s.nightComplete,
    };
  });

  const complete = days.filter((d) => d.complete);
  const nights = complete.map((d) => d.nightSleepMin).filter((m): m is number => m !== null);

  return {
    ...range,
    daysLogged: days.length,
    completeDays: complete.length,
    averages: {
      totalSleepMin: avg(complete.map((d) => d.totalSleepMin)),
      nightSleepMin: avg(nights),
      // Gündüz uykusu: sabahı kaydedilmiş günler (gün içinde yarım kalan bugün hariç)
      daySleepMin: avg(complete.map((d) => d.daySleepMin)),
      naps: avg(complete.map((d) => d.napCount), 1),
      nightWakings: avg(complete.map((d) => d.nightWakings), 1),
      bedtime: avg(days.flatMap((d) => (d.bedtimeAt ? [minutesOfDay(d.bedtimeAt, true)] : []))),
      morningWake: avg(days.flatMap((d) => (d.morningWakeAt ? [minutesOfDay(d.morningWakeAt, false)] : []))),
    },
    longestNightMin: nights.length ? Math.max(...nights) : null,
    recommendedTotalHours: inRange.at(-1)?.recommendedTotalHours ?? null,
    days,
  };
}
