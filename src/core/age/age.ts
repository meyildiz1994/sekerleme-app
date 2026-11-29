/**
 * Yaş ve düzeltilmiş yaş.
 *
 * Erken doğan bebeklerde plan, düzeltilmiş yaşa göre seçilir:
 * düzeltilmiş yaş = gerçek yaş − (tahmini doğum tarihi − doğum tarihi).
 * Yaygın uygulamaya uygun olarak düzeltme 24 aylık (gerçek yaş) olunca bırakılır.
 */

const DAY_MS = 86_400_000;
/** Ortalama ay uzunluğu (gün) */
export const DAYS_PER_MONTH = 30.4375;
export const CORRECTION_UNTIL_MONTHS = 24;

export type BabyBirthInfo = {
  /** "YYYY-MM-DD" */
  birthDate: string;
  /** Erken doğumda tahmini doğum tarihi, "YYYY-MM-DD" */
  dueDate?: string | null;
};

export type AgeInfo = {
  chronologicalDays: number;
  correctedDays: number;
  /** Planın seçileceği yaş (tam ay) */
  planAgeMonths: number;
  chronologicalMonths: number;
  isCorrected: boolean;
};

function parseLocalDate(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    throw new Error(`Geçersiz tarih: ${value}`);
  }
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function daysBetween(from: Date, to: Date): number {
  // Yaz saati farklarından etkilenmemek için yerel günleri UTC'de sayar
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / DAY_MS);
}

export function getAge(baby: BabyBirthInfo, now: Date): AgeInfo {
  const birth = parseLocalDate(baby.birthDate);
  const chronologicalDays = Math.max(0, daysBetween(birth, now));
  const chronologicalMonths = Math.floor(chronologicalDays / DAYS_PER_MONTH);

  const prematurityDays = baby.dueDate ? Math.max(0, daysBetween(birth, parseLocalDate(baby.dueDate))) : 0;
  const isCorrected = prematurityDays > 0 && chronologicalMonths < CORRECTION_UNTIL_MONTHS;
  const correctedDays = isCorrected ? Math.max(0, chronologicalDays - prematurityDays) : chronologicalDays;

  return {
    chronologicalDays,
    correctedDays,
    chronologicalMonths,
    planAgeMonths: Math.floor(correctedDays / DAYS_PER_MONTH),
    isCorrected,
  };
}
