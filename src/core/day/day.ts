/**
 * Gün durum makinesi (Uykumetre).
 *
 * Bebeğin "günü" takvim gece yarısında değil, sabah uyanışıyla başlar:
 *   Sabah uyandı → [Yatırdım → Uyudu → Uyandı] × gündüz uykuları → Gece için yatırdım → Uyudu
 *
 * Tüm fonksiyonlar saftır: aynı girdi her zaman aynı çıktıyı verir. Kayıtlar sonradan düzeltildiğinde
 * süreler, sıradaki aksiyon ve bildirimler bu kayıtlardan yeniden hesaplanır.
 */

export type SessionKind = 'nap' | 'night';

export type SleepSession = {
  id: string;
  kind: SessionKind;
  /** "Yatırdım" */
  putDownAt: Date | null;
  /** "Uyudu" */
  asleepAt: Date | null;
  /** "Uyandı" */
  wokeAt: Date | null;
};

export type DayLog = {
  morningWakeAt: Date | null;
  /** Zaman sırasına göre */
  sessions: SleepSession[];
};

export type DayPhase =
  /** Sabah uyanışı henüz kaydedilmedi */
  | 'notStarted'
  /** Bebek uyanık */
  | 'awake'
  /** Yatırıldı, henüz uyumadı */
  | 'settling'
  /** Gündüz uykusunda */
  | 'napping'
  /** Gece uykusu başladı (yatırıldı veya uyudu) */
  | 'night';

export type DayEvent =
  | { type: 'morningWoke'; at: Date }
  | { type: 'putDown'; at: Date; kind: SessionKind; id: string }
  | { type: 'fellAsleep'; at: Date; id?: string }
  | { type: 'wokeUp'; at: Date }
  /** Yatırıldı ama uyumadı, kalktı */
  | { type: 'cancelPutDown' }
  /**
   * Kısa uykudan uyandı ama beklerken tekrar daldı: aynı uyku devam eder.
   * Aradaki birkaç dakikalık uyanıklık ayrıca tutulmaz, uyku süresine dahil sayılır.
   */
  | { type: 'resumeNap'; at: Date };

export class DayTransitionError extends Error {
  constructor(
    public readonly code: 'invalidTransition' | 'timeBeforePrevious',
    message: string,
  ) {
    super(message);
    this.name = 'DayTransitionError';
  }
}

export const emptyDay = (): DayLog => ({ morningWakeAt: null, sessions: [] });

export function lastSession(day: DayLog): SleepSession | undefined {
  return day.sessions[day.sessions.length - 1];
}

export function getPhase(day: DayLog): DayPhase {
  if (!day.morningWakeAt) return 'notStarted';
  const last = lastSession(day);
  if (!last || last.wokeAt) return 'awake';
  if (last.kind === 'night') return 'night';
  return last.asleepAt ? 'napping' : 'settling';
}

/** Tamamlanmış gündüz uykuları */
export function completedNaps(day: DayLog): SleepSession[] {
  return day.sessions.filter((s) => s.kind === 'nap' && s.asleepAt && s.wokeAt);
}

/** Bebeğin en son uyandığı an (gündüz uykusundan ya da sabah) */
export function lastWakeAt(day: DayLog): Date | null {
  const last = lastSession(day);
  if (last?.wokeAt) return last.wokeAt;
  return last ? null : day.morningWakeAt;
}

/** Uyku süresi (dk). Bitmemişse null. */
export function sessionSleepMinutes(session: SleepSession): number | null {
  if (!session.asleepAt || !session.wokeAt) return null;
  return Math.round((session.wokeAt.getTime() - session.asleepAt.getTime()) / 60_000);
}

/** Uykuya dalma süresi (dk): yatırdım → uyudu */
export function settlingMinutes(session: SleepSession): number | null {
  if (!session.putDownAt || !session.asleepAt) return null;
  return Math.round((session.asleepAt.getTime() - session.putDownAt.getTime()) / 60_000);
}

function latestTime(day: DayLog): Date | null {
  const last = lastSession(day);
  return last?.wokeAt ?? last?.asleepAt ?? last?.putDownAt ?? day.morningWakeAt;
}

function assertAfter(day: DayLog, at: Date) {
  const latest = latestTime(day);
  if (latest && at < latest) {
    throw new DayTransitionError('timeBeforePrevious', 'Bu saat bir önceki kayıttan önce olamaz.');
  }
}

function replaceLast(day: DayLog, session: SleepSession): DayLog {
  return { ...day, sessions: [...day.sessions.slice(0, -1), session] };
}

export function applyEvent(day: DayLog, event: DayEvent): DayLog {
  const phase = getPhase(day);
  const last = lastSession(day);
  const invalid = () => new DayTransitionError('invalidTransition', `${phase} durumunda ${event.type} yapılamaz.`);

  switch (event.type) {
    case 'morningWoke':
      if (phase !== 'notStarted') throw invalid();
      return { ...day, morningWakeAt: event.at };

    case 'putDown':
      if (phase !== 'awake') throw invalid();
      assertAfter(day, event.at);
      return {
        ...day,
        sessions: [...day.sessions, { id: event.id, kind: event.kind, putDownAt: event.at, asleepAt: null, wokeAt: null }],
      };

    case 'fellAsleep':
      // "Yatırdım"a basmadan doğrudan "Uyudu" denebilir (ör. kucakta ya da arabada uyudu)
      if (phase === 'awake') {
        assertAfter(day, event.at);
        return {
          ...day,
          sessions: [
            ...day.sessions,
            { id: event.id ?? `nap-${day.sessions.length + 1}`, kind: 'nap', putDownAt: event.at, asleepAt: event.at, wokeAt: null },
          ],
        };
      }
      if ((phase === 'settling' || phase === 'night') && last && !last.asleepAt) {
        assertAfter(day, event.at);
        return replaceLast(day, { ...last, asleepAt: event.at });
      }
      throw invalid();

    case 'wokeUp':
      if (phase !== 'napping' || !last) throw invalid();
      assertAfter(day, event.at);
      return replaceLast(day, { ...last, wokeAt: event.at });

    case 'cancelPutDown':
      if ((phase !== 'settling' && phase !== 'night') || !last || last.asleepAt) throw invalid();
      return { ...day, sessions: day.sessions.slice(0, -1) };

    case 'resumeNap':
      if (phase !== 'awake' || !last || last.kind !== 'nap' || !last.wokeAt) throw invalid();
      assertAfter(day, event.at);
      return replaceLast(day, { ...last, wokeAt: null });
  }
}
