/**
 * Şimdi ekranındaki butonlar: o anki duruma göre hangi kayıtlar yapılabilir, hangi gün kullanılır.
 */
import type { NextAction, ShortNapWait } from '../schedule/schedule';
import { localDateKey } from '../time';
import { getPhase, lastSession, openNightWaking, type DayEvent, type DayLog } from './day';

export type QuickAction =
  | 'morningWoke'
  | 'putDownNap'
  | 'putDownNight'
  | 'fellAsleep'
  | 'wokeUp'
  | 'cancelPutDown'
  /** Kısa uykudan sonra beklerken tekrar daldı */
  | 'resumeNap'
  /** Beklemeyi bitir: tekrar dalmadı, kaldırıldı. Güne kayıt eklemez. */
  | 'endShortNapWait'
  /** Gece uyanması */
  | 'nightWoke'
  | 'backAsleep';

export type ActionSet = { primary: QuickAction; secondary: QuickAction[] };

/** Gece yarısından sonra bu saate kadar önceki gün sürer (geç yatış, gece uyanması) */
export const DAY_ROLLOVER_HOUR = 4;

export function getActions(day: DayLog, next: NextAction, shortNapWait: ShortNapWait | null = null): ActionSet {
  const phase = getPhase(day);
  const last = lastSession(day);
  switch (phase) {
    case 'notStarted':
      return { primary: 'morningWoke', secondary: [] };
    case 'awake':
      if (shortNapWait) return { primary: 'resumeNap', secondary: ['endShortNapWait'] };
      return next.type === 'bedtime'
        ? { primary: 'putDownNight', secondary: ['fellAsleep', 'putDownNap'] }
        : { primary: 'putDownNap', secondary: ['fellAsleep', 'putDownNight'] };
    case 'settling':
      return { primary: 'fellAsleep', secondary: ['cancelPutDown'] };
    case 'napping':
      return { primary: 'wokeUp', secondary: [] };
    case 'night':
      if (!last?.asleepAt) return { primary: 'fellAsleep', secondary: ['cancelPutDown'] };
      // Gece uyanışları artık kaydedilmiyor (1.1); eski kayıtta açık bir uyanış varsa kapatılabilsin.
      return openNightWaking(day)
        ? { primary: 'backAsleep', secondary: ['morningWoke'] }
        : { primary: 'morningWoke', secondary: [] };
  }
}

/** Yeni oturum numarası: silinen bir kayıttan sonra da kimlikler çakışmaz */
export function nextSessionNumber(day: DayLog): number {
  const used = day.sessions.map((s) => Number(/-(\d+)$/.exec(s.id)?.[1] ?? 0));
  return Math.max(day.sessions.length, ...used) + 1;
}

/** Güne kayıt eklemeyen eylemler */
export type RecordedAction = Exclude<QuickAction, 'endShortNapWait'>;

export function isRecordedAction(action: QuickAction): action is RecordedAction {
  return action !== 'endShortNapWait';
}

/** Butonun ürettiği olay. Sabah uyanışı gece uykusundayken yeni bir gün açar (bkz. startsNewDay). */
export function toEvent(action: RecordedAction, at: Date, day: DayLog): DayEvent {
  const n = nextSessionNumber(day);
  switch (action) {
    case 'morningWoke':
      return { type: 'morningWoke', at };
    case 'putDownNap':
      return { type: 'putDown', at, kind: 'nap', id: `nap-${n}` };
    case 'putDownNight':
      return { type: 'putDown', at, kind: 'night', id: `night-${n}` };
    case 'fellAsleep':
      return { type: 'fellAsleep', at, id: `nap-${n}` };
    case 'wokeUp':
      return { type: 'wokeUp', at };
    case 'cancelPutDown':
      return { type: 'cancelPutDown' };
    case 'resumeNap':
      return { type: 'resumeNap', at };
    case 'nightWoke':
      return { type: 'nightWoke', at };
    case 'backAsleep':
      return { type: 'backAsleep', at };
  }
}

/** "Sabah uyandı" mevcut günü değil, yeni bir günü mü başlatır? */
export function startsNewDay(action: QuickAction, day: DayLog): boolean {
  return action === 'morningWoke' && getPhase(day) !== 'notStarted';
}

/** Gün anahtarı: gece yarısından sonra ilk saatlerde hâlâ önceki gün sayılır. */
export function dayKeyFor(now: Date): string {
  const d = new Date(now);
  if (d.getHours() < DAY_ROLLOVER_HOUR) d.setDate(d.getDate() - 1);
  return localDateKey(d);
}

export type StoredDayRef = { dayKey: string; log: DayLog };

/**
 * Şimdi ekranında hangi gün gösterilir?
 * - Son gün bugünün günüyse ya da gece uykusu sürüyorsa: o gün devam eder.
 * - Son gün eskide kaldıysa (ör. gece kaydı unutuldu): bugün için boş gün açılır.
 */
export function resolveCurrentDay(latest: StoredDayRef | null, now: Date): StoredDayRef {
  const todayKey = dayKeyFor(now);
  if (!latest) return { dayKey: todayKey, log: { morningWakeAt: null, sessions: [] } };
  if (latest.dayKey === todayKey) return latest;
  const phase = getPhase(latest.log);
  if (phase === 'night' && latest.dayKey < todayKey) {
    // Gece uykusu ertesi sabaha kadar sürer; en fazla bir gün geriden gelebilir
    const prev = new Date(now);
    prev.setDate(prev.getDate() - 1);
    if (latest.dayKey >= dayKeyFor(prev)) return latest;
  }
  return { dayKey: todayKey, log: { morningWakeAt: null, sessions: [] } };
}

/**
 * Gece otomatik karartma: bebek gece uykusundaysa ya da saat 21:00–05:00 arasıysa.
 * Sabah uyanışı kaydedilene kadar (gün başlamadıysa) 07:00'ye kadar da karanlık kalır.
 */
export function isNightDimTime(day: DayLog, now: Date): boolean {
  const phase = getPhase(day);
  const h = now.getHours();
  if (phase === 'night') return true;
  if (h >= 21 || h < 5) return true;
  return phase === 'notStarted' && h < 7;
}

/** Akşam rutini kartı: yatışa bir saat kala ya da gece için yatırılmış ama henüz uyumamışken */
export function showBedtimeRoutine(day: DayLog, next: NextAction): boolean {
  if (next.type === 'bedtime') return next.minutesUntil <= 60;
  const last = lastSession(day);
  return getPhase(day) === 'night' && !!last && !last.asleepAt;
}

/**
 * Lokum'un "Sen nasılsın?" kartı: sabah (gün başladıktan sonra, 12:00'ye kadar), günde en fazla bir kez.
 * Zor geçen gecelerden sonra (2+ uyanma) her sabah, diğer günlerde üç günde bir sorulur.
 */
export function shouldAskParent(day: DayLog, previousNight: DayLog | null, dayKey: string, now: Date, answeredDayKey: string | null): boolean {
  if (answeredDayKey === dayKey) return false;
  if (!day.morningWakeAt || now.getHours() >= 12) return false;
  const night = previousNight?.sessions.at(-1);
  const wakings = night?.kind === 'night' ? (night.wakings?.length ?? 0) : 0;
  if (wakings >= 2) return true;
  const [y, m, d] = dayKey.split('-').map(Number);
  const dayNumber = Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
  return dayNumber % 3 === 0;
}
