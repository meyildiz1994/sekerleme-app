/**
 * Geçmiş kayıtları düzeltme (Günlük ekranı). Her düzeltmeden sonra günün sırası yeniden doğrulanır:
 * sabah uyanışı ≤ yatırdım ≤ uyudu ≤ uyandı ≤ sonraki yatırdım ...
 */
import { nextSessionNumber } from './actions';
import {
  DayTransitionError,
  SLEEP_TAGS,
  type DayLog,
  type NightWaking,
  type SleepPlace,
  type SleepSession,
  type SleepTag,
} from './day';

export type SessionTimeField = 'putDownAt' | 'asleepAt' | 'wokeAt';

function orderedTimes(day: DayLog): Date[] {
  const times: Date[] = [];
  if (day.morningWakeAt) times.push(day.morningWakeAt);
  for (const s of day.sessions) {
    if (s.putDownAt) times.push(s.putDownAt);
    if (s.asleepAt) times.push(s.asleepAt);
    for (const w of s.wakings ?? []) {
      times.push(w.at);
      if (w.backAsleepAt) times.push(w.backAsleepAt);
    }
    if (s.wokeAt) times.push(s.wokeAt);
  }
  return times;
}

/** Günün kayıtları kendi içinde tutarlı mı? Tutarsızsa DayTransitionError. */
export function assertValidDay(day: DayLog): void {
  const times = orderedTimes(day);
  for (let i = 1; i < times.length; i++) {
    if (times[i] < times[i - 1]) {
      throw new DayTransitionError('timeBeforePrevious', 'Saatler sırayla ilerlemeli.');
    }
  }
  day.sessions.forEach((s, i) => {
    const isLast = i === day.sessions.length - 1;
    if (!isLast && s.kind === 'night') {
      throw new DayTransitionError('invalidTransition', 'Gece uykusu günün son kaydı olmalı.');
    }
    if (!isLast && s.kind === 'nap' && !s.wokeAt) {
      throw new DayTransitionError('invalidTransition', 'Sonraki uykudan önce bu uykunun bittiği saat gerekli.');
    }
  });
  day.sessions.forEach((s) => {
    if (s.wakings?.length && (s.kind !== 'night' || !s.asleepAt)) {
      throw new DayTransitionError('invalidTransition', 'Gece uyanması yalnızca gece uykusunda olur.');
    }
    s.wakings?.forEach((w, i) => {
      if (!w.backAsleepAt && i < s.wakings!.length - 1) {
        throw new DayTransitionError('invalidTransition', 'Bu uyanmanın tekrar uyuduğu saat gerekli.');
      }
    });
  });
  if (!day.morningWakeAt && day.sessions.length > 0) {
    throw new DayTransitionError('invalidTransition', 'Sabah uyanışı silinemez, önce uykuları silin.');
  }
}

export function setMorningWake(day: DayLog, at: Date): DayLog {
  const next = { ...day, morningWakeAt: at };
  assertValidDay(next);
  return next;
}

export function updateSessionTime(day: DayLog, sessionId: string, field: SessionTimeField, at: Date): DayLog {
  const index = day.sessions.findIndex((s) => s.id === sessionId);
  if (index < 0) throw new DayTransitionError('invalidTransition', 'Kayıt bulunamadı.');
  const current = day.sessions[index];
  if (!current[field]) throw new DayTransitionError('invalidTransition', 'Bu saat henüz girilmemiş.');
  const updated: SleepSession = { ...current, [field]: at };
  const next = { ...day, sessions: day.sessions.map((s, i) => (i === index ? updated : s)) };
  assertValidDay(next);
  return next;
}

export function removeSession(day: DayLog, sessionId: string): DayLog {
  const next = { ...day, sessions: day.sessions.filter((s) => s.id !== sessionId) };
  assertValidDay(next);
  return next;
}

export type WakingTimeField = 'at' | 'backAsleepAt';

function withWakings(day: DayLog, sessionId: string, change: (w: NightWaking[]) => NightWaking[]): DayLog {
  const index = day.sessions.findIndex((s) => s.id === sessionId);
  if (index < 0) throw new DayTransitionError('invalidTransition', 'Kayıt bulunamadı.');
  const current = day.sessions[index];
  const wakings = change(current.wakings ?? []);
  const updated: SleepSession = { ...current, wakings: wakings.length ? wakings : undefined };
  const next = { ...day, sessions: day.sessions.map((s, i) => (i === index ? updated : s)) };
  assertValidDay(next);
  return next;
}

export function updateWakingTime(day: DayLog, sessionId: string, wakingIndex: number, field: WakingTimeField, at: Date): DayLog {
  return withWakings(day, sessionId, (wakings) => {
    const w = wakings[wakingIndex];
    if (!w || !w[field]) throw new DayTransitionError('invalidTransition', 'Bu saat henüz girilmemiş.');
    return wakings.map((x, i) => (i === wakingIndex ? { ...x, [field]: at } : x));
  });
}

export function removeWaking(day: DayLog, sessionId: string, wakingIndex: number): DayLog {
  return withWakings(day, sessionId, (wakings) => wakings.filter((_, i) => i !== wakingIndex));
}

/**
 * Unutulan bir gündüz uykusunu sonradan ekler. Kayıt, başladığı saate göre doğru sıraya yerleşir;
 * sabah uyanışından önce, başka bir uykunun içinde ya da gece uykusundan sonra olamaz.
 */
export function insertNap(day: DayLog, nap: { id: string; asleepAt: Date; wokeAt: Date }): DayLog {
  if (!day.morningWakeAt) throw new DayTransitionError('invalidTransition', 'Önce sabah uyanışı girilmeli.');
  if (nap.wokeAt <= nap.asleepAt) throw new DayTransitionError('timeBeforePrevious', 'Uyandığı saat uyuduğu saatten sonra olmalı.');
  const session: SleepSession = { id: nap.id, kind: 'nap', putDownAt: nap.asleepAt, asleepAt: nap.asleepAt, wokeAt: nap.wokeAt };
  const start = (s: SleepSession) => s.putDownAt ?? s.asleepAt;
  const index = day.sessions.findIndex((s) => {
    const t = start(s);
    return t !== null && t > nap.asleepAt;
  });
  const sessions = [...day.sessions];
  sessions.splice(index < 0 ? sessions.length : index, 0, session);
  const next = { ...day, sessions };
  assertValidDay(next);
  return next;
}

/** Eklenen kayıt için günde kullanılmamış kimlik */
export function addedNapId(day: DayLog): string {
  return `added-${nextSessionNumber(day)}`;
}

/** Uykunun yerini ve etiketlerini değiştirir; saatlere dokunmaz. */
export function setSessionDetails(
  day: DayLog,
  sessionId: string,
  details: { place: SleepPlace | null; tags: readonly SleepTag[] },
): DayLog {
  const index = day.sessions.findIndex((s) => s.id === sessionId);
  if (index === -1) throw new DayTransitionError('invalidTransition', `Uyku bulunamadı: ${sessionId}`);
  const updated: SleepSession = { ...day.sessions[index] };
  delete updated.place;
  delete updated.tags;
  if (details.place) updated.place = details.place;
  const tags = SLEEP_TAGS.filter((t) => details.tags.includes(t));
  if (tags.length) updated.tags = tags;
  return { ...day, sessions: day.sessions.map((s, i) => (i === index ? updated : s)) };
}
