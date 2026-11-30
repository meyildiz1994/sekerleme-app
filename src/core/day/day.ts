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

/** Gece uykusu sırasında uyanma: "Gece uyandı" → "Tekrar uyudu" */
export type NightWaking = {
  at: Date;
  /** Henüz tekrar uyumadıysa null */
  backAsleepAt: Date | null;
};

/** Uykunun nerede olduğu (tek seçim) */
export const SLEEP_PLACES = ['bed', 'parentBed', 'arms', 'stroller', 'car'] as const;
export type SleepPlace = (typeof SLEEP_PLACES)[number];

/** Nasıl daldığı ve o günkü durum (çoklu seçim) */
export const SLEEP_TAGS = ['nursing', 'rocking', 'selfSettled', 'sick', 'teething', 'vaccine'] as const;
export type SleepTag = (typeof SLEEP_TAGS)[number];
/** Nasıl daldı: tek seçim */
export const SETTLE_TAGS = ['nursing', 'rocking', 'selfSettled'] as const satisfies readonly SleepTag[];
/** O günkü durum: çoklu seçim */
export const CONDITION_TAGS = ['sick', 'teething', 'vaccine'] as const satisfies readonly SleepTag[];

export type SleepSession = {
  id: string;
  kind: SessionKind;
  /** "Yatırdım" */
  putDownAt: Date | null;
  /** "Uyudu" */
  asleepAt: Date | null;
  /** "Uyandı" */
  wokeAt: Date | null;
  /** Sadece gece uykusunda; zaman sırasına göre. Eski kayıtlarda olmayabilir. */
  wakings?: NightWaking[];
  /** İsteğe bağlı: nerede uyudu */
  place?: SleepPlace;
  /** İsteğe bağlı etiketler; boşsa alan yok */
  tags?: SleepTag[];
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
  | { type: 'resumeNap'; at: Date }
  /** Gece uykusunda uyandı (sabah değil) */
  | { type: 'nightWoke'; at: Date }
  /** Gece uyanmasından sonra tekrar uyudu */
  | { type: 'backAsleep'; at: Date };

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

/** Gece uykusunda şu an süren uyanma (henüz tekrar uyumadı) */
export function openNightWaking(day: DayLog): NightWaking | undefined {
  const last = lastSession(day);
  if (!last || last.kind !== 'night' || last.wokeAt) return undefined;
  const w = last.wakings?.[last.wakings.length - 1];
  return w && !w.backAsleepAt ? w : undefined;
}

/** Uyanık geçen dakikalar: [from, until] aralığına düşen gece uyanmalarının toplamı */
export function wakingMinutes(session: SleepSession, until: Date): number {
  let total = 0;
  for (const w of session.wakings ?? []) {
    if (w.at >= until) continue;
    const end = w.backAsleepAt && w.backAsleepAt < until ? w.backAsleepAt : until;
    total += Math.max(0, Math.round((end.getTime() - w.at.getTime()) / 60_000));
  }
  return total;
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

/** Uyku süresi (dk), gece uyanmaları düşülmüş. Bitmemişse null. */
export function sessionSleepMinutes(session: SleepSession): number | null {
  if (!session.asleepAt || !session.wokeAt) return null;
  const total = Math.round((session.wokeAt.getTime() - session.asleepAt.getTime()) / 60_000);
  return Math.max(0, total - wakingMinutes(session, session.wokeAt));
}

/** Uykuya dalma süresi (dk): yatırdım → uyudu */
export function settlingMinutes(session: SleepSession): number | null {
  if (!session.putDownAt || !session.asleepAt) return null;
  return Math.round((session.asleepAt.getTime() - session.putDownAt.getTime()) / 60_000);
}

function latestTime(day: DayLog): Date | null {
  const last = lastSession(day);
  const w = last?.wakings?.[last.wakings.length - 1];
  return last?.wokeAt ?? w?.backAsleepAt ?? w?.at ?? last?.asleepAt ?? last?.putDownAt ?? day.morningWakeAt;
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

    case 'nightWoke':
      if (phase !== 'night' || !last?.asleepAt || openNightWaking(day)) throw invalid();
      assertAfter(day, event.at);
      return replaceLast(day, { ...last, wakings: [...(last.wakings ?? []), { at: event.at, backAsleepAt: null }] });

    case 'backAsleep': {
      const open = openNightWaking(day);
      if (!open || !last) throw invalid();
      assertAfter(day, event.at);
      const wakings = last.wakings ?? [];
      return replaceLast(day, {
        ...last,
        wakings: [...wakings.slice(0, -1), { ...open, backAsleepAt: event.at }],
      });
    }
  }
}
