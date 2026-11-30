/** Çekirdekte kullanılan küçük zaman yardımcıları. Saatler cihazın yerel saat dilimindedir. */

export const MINUTE_MS = 60_000;

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * MINUTE_MS);
}

export function minutesBetween(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / MINUTE_MS);
}

/** "HH:MM" metnini, verilen tarihin yerel gününde o saate çevirir. */
export function atLocalTime(day: Date, hhmm: string): Date {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm);
  if (!match) {
    throw new Error(`Geçersiz saat: ${hhmm}`);
  }
  const result = new Date(day);
  result.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return result;
}

export function clampDate(value: Date, min: Date, max: Date): Date {
  if (value < min) return new Date(min);
  if (value > max) return new Date(max);
  return value;
}

/** En yakın `step` dakikaya yuvarlar (ekranda 10:13 yerine 10:15 göstermek için). */
export function roundToMinutes(date: Date, step = 5): Date {
  const stepMs = step * MINUTE_MS;
  return new Date(Math.round(date.getTime() / stepMs) * stepMs);
}

export function midpoint(range: { min: number; max: number }): number {
  return (range.min + range.max) / 2;
}

/** Yerel tarih anahtarı: "2026-11-30" */
export function localDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Saat seçiciden gelen saat:dakikayı, eski değere en yakın geçmiş ana yerleştirir.
 * Gece yarısını geçen kayıtlarda (ör. 23:50 → 00:10) gün kendiliğinden kayar; ileri saat seçilemez.
 */
export function placeClockTime(original: Date, hours: number, minutes: number, now: Date): Date {
  const candidates = [-1, 0, 1].map((offset) => {
    const d = new Date(original);
    d.setDate(d.getDate() + offset);
    d.setHours(hours, minutes, 0, 0);
    return d;
  });
  const past = candidates.filter((d) => d <= now);
  const pool = past.length ? past : [candidates[1]];
  return pool.reduce((best, d) =>
    Math.abs(d.getTime() - original.getTime()) < Math.abs(best.getTime() - original.getTime()) ? d : best,
  );
}
