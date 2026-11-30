/**
 * Uyku eğitimi programının saf mantığı: yaş kapısı, programın kaçıncı gününde olunduğu,
 * duraklatma / yavaşlatma ve sabah kayıtlarının özeti. Metinler src/content/training.ts'te.
 */
import { addDays } from '../stats/stats';

export type TrainingMethod = 'chair' | 'checkIn' | 'stayClose';

export const TRAINING_METHODS: readonly TrainingMethod[] = ['chair', 'checkIn', 'stayClose'];

/** Çekirdek planın gün sayısı; sonrası "sürdürme" dönemidir */
export const TRAINING_CORE_DAYS = 14;
/** Yavaşlat: aynı günde kaç gün daha kalınır */
export const SLOW_DOWN_DAYS = 2;

export type AgeGate = 'tooYoung' | 'needsDoctor' | 'ok';

/** 4 ayın altı kapalı, 4–6 ay doktor onayıyla, 6 ay ve üzeri açık */
export function trainingAgeGate(ageMonths: number): AgeGate {
  if (ageMonths < 4) return 'tooYoung';
  if (ageMonths < 6) return 'needsDoctor';
  return 'ok';
}

/** 4–6 ayda yalnızca yanında kalma yöntemi önerilir */
export function methodsForAge(ageMonths: number): TrainingMethod[] {
  return trainingAgeGate(ageMonths) === 'ok' ? [...TRAINING_METHODS] : ['stayClose'];
}

export type FallAsleepBucket = 5 | 10 | 20 | 30;

export type MorningLog = {
  /** Uykuya dalma süresi (dk, 30 = "30+ dk") */
  fallAsleepMin: FallAsleepBucket;
  /** Gece uyanış sayısı (3 = "3+") */
  wakings: number;
};

export type TrainingState = {
  method: TrainingMethod;
  /** 1. günün takvim günü */
  startDayKey: string;
  /** Yavaşlat ile eklenen toplam gün */
  extraDays: number;
  /** Ara verilen toplam gün (bitmiş aralar) */
  pausedDays: number;
  /** Süren ara: başladığı gün; yoksa null */
  pausedSince: string | null;
  /** Program gününe göre işaretlenen adım kimlikleri: {"3": ["rutin", ...]} */
  done: Record<string, string[]>;
  /** Takvim gününe göre sabah kaydı (o sabah biten gece) */
  morning: Record<string, MorningLog>;
};

export function startTraining(method: TrainingMethod, todayKey: string): TrainingState {
  return { method, startDayKey: todayKey, extraDays: 0, pausedDays: 0, pausedSince: null, done: {}, morning: {} };
}

/** İki takvim günü arasındaki gün farkı (b - a) */
export function daysBetween(a: string, b: string): number {
  const ms = new Date(`${b}T12:00:00`).getTime() - new Date(`${a}T12:00:00`).getTime();
  return Math.round(ms / 86_400_000);
}

/**
 * Bugün programın kaçıncı günü. 1'den başlar; TRAINING_CORE_DAYS'i geçince
 * TRAINING_CORE_DAYS + 1 döner (sürdürme dönemi).
 */
export function currentTrainingDay(state: TrainingState, todayKey: string): number {
  const pausedNow = state.pausedSince ? Math.max(0, daysBetween(state.pausedSince, todayKey)) : 0;
  const elapsed = daysBetween(state.startDayKey, todayKey) - state.pausedDays - pausedNow - state.extraDays;
  return Math.min(TRAINING_CORE_DAYS + 1, Math.max(1, elapsed + 1));
}

export function isMaintenance(state: TrainingState, todayKey: string): boolean {
  return currentTrainingDay(state, todayKey) > TRAINING_CORE_DAYS;
}

export function slowDown(state: TrainingState): TrainingState {
  return { ...state, extraDays: state.extraDays + SLOW_DOWN_DAYS };
}

export function pauseTraining(state: TrainingState, todayKey: string): TrainingState {
  return state.pausedSince ? state : { ...state, pausedSince: todayKey };
}

export function resumeTraining(state: TrainingState, todayKey: string): TrainingState {
  if (!state.pausedSince) return state;
  const paused = Math.max(0, daysBetween(state.pausedSince, todayKey));
  return { ...state, pausedSince: null, pausedDays: state.pausedDays + paused };
}

/** Yöntem değişince plan 1. günden yeniden başlar; sabah kayıtları korunur */
export function changeMethod(state: TrainingState, method: TrainingMethod, todayKey: string): TrainingState {
  return { ...startTraining(method, todayKey), morning: state.morning };
}

export function toggleStep(state: TrainingState, day: number, stepId: string): TrainingState {
  const key = String(day);
  const current = state.done[key] ?? [];
  const next = current.includes(stepId) ? current.filter((s) => s !== stepId) : [...current, stepId];
  return { ...state, done: { ...state.done, [key]: next } };
}

export function isStepDone(state: TrainingState, day: number, stepId: string): boolean {
  return (state.done[String(day)] ?? []).includes(stepId);
}

export function setMorningLog(state: TrainingState, dayKey: string, log: MorningLog): TrainingState {
  return { ...state, morning: { ...state.morning, [dayKey]: log } };
}

export type MorningSummary = { nights: number; avgFallAsleepMin: number; avgWakings: number };

/** Verilen takvim günleri arasındaki (dahil) sabah kayıtlarının ortalaması; kayıt yoksa null */
export function summarizeMornings(state: TrainingState, fromKey: string, toKey: string): MorningSummary | null {
  const logs = Object.entries(state.morning)
    .filter(([k]) => k >= fromKey && k <= toKey)
    .map(([, v]) => v);
  if (logs.length === 0) return null;
  const avg = (xs: number[]) => Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10;
  return {
    nights: logs.length,
    avgFallAsleepMin: avg(logs.map((l) => l.fallAsleepMin)),
    avgWakings: avg(logs.map((l) => l.wakings)),
  };
}

/** Programın ilk 3 takvim günü ile son 3 günü: 7. ve 14. gün kıyası için */
export function comparisonRanges(state: TrainingState, todayKey: string) {
  return {
    first: { from: state.startDayKey, to: addDays(state.startDayKey, 2) },
    recent: { from: addDays(todayKey, -2), to: todayKey },
  };
}

/** Kademeli bekleme: gecelere göre kontrol aralıkları (dk) */
export const CHECK_IN_INTERVALS: readonly (readonly [number, number, number])[] = [
  [3, 5, 10],
  [5, 10, 12],
  [10, 12, 15],
  [12, 15, 20],
];

export function checkInIntervalsFor(day: number): readonly [number, number, number] {
  return CHECK_IN_INTERVALS[Math.min(CHECK_IN_INTERVALS.length - 1, Math.max(0, day - 1))];
}
