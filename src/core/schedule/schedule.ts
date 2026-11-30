/**
 * Takvim hesaplayıcı: günün planı, sıradaki aksiyon ve kurulacak bildirimler.
 *
 * Ana ekrandaki "Şu an ne yapmalıyım?" kartı ve bildirim planlayıcısı AYNI fonksiyonları kullanır;
 * bu yüzden ekranda yazan saat ile bildirimin çaldığı saat hiçbir zaman ayrışmaz.
 */

import { completedNaps, getPhase, lastSession, sessionSleepMinutes, type DayLog, type SleepSession } from '../day/day';
import type { PlanBand } from '../plan/schema';
import { addMinutes, atLocalTime, clampDate, localDateKey, minutesBetween, roundToMinutes } from '../time';

export type TimeWindow = {
  /** Önerilen saat (5 dakikaya yuvarlanmış) */
  target: Date;
  windowStart: Date;
  windowEnd: Date;
};

export type PlannedNap = TimeWindow & {
  kind: 'nap';
  /** 1'den başlar */
  index: number;
  status: 'done' | 'inProgress' | 'upcoming';
  /** Akşama kadar uyanıklık çok uzayacaksa önerilen kısa "köprü" uykusu */
  isCatnap: boolean;
  /** Tahmini ya da gerçek uyanış */
  expectedWake: Date;
  session?: SleepSession;
};

export type PlannedDay = {
  /** Günün başladığı an (sabah uyanışı ya da tahmini) */
  dayStart: Date;
  /** Sabah uyanışı henüz girilmediyse tüm saatler plana göre tahmindir */
  isEstimate: boolean;
  /** Planlanan sabah uyanma saati: bebek bundan geç uyumamalı (o günün takviminde) */
  morningWakeBy: Date;
  naps: PlannedNap[];
  /** Akşam yatışı her zaman doludur */
  bedtime: TimeWindow;
};

export type NextAction =
  | { type: 'logMorningWake' }
  | ({ type: 'nextNap'; napIndex: number; minutesUntil: number } & TimeWindow)
  | ({ type: 'bedtime'; minutesUntil: number } & TimeWindow)
  | { type: 'settling'; napIndex: number | null; since: Date }
  | { type: 'napInProgress'; napIndex: number; asleepAt: Date; wakeBy: Date; minutesUntilWakeBy: number }
  | { type: 'nightSleep'; since: Date };

export type ShortNapWait = { napIndex: number; sessionId: string; napMinutes: number; until: Date };

export type NowState = {
  next: NextAction;
  /** Son gündüz uykusu kısa sürdüyse: bebeği kaldırmadan önce beklenecek süre */
  shortNapWait: ShortNapWait | null;
  plan: PlannedDay;
};

export type ScheduleOptions = {
  /** Kısa uykudan sonra bekleme zamanlayıcısı (dk). Ayarlardan değiştirilebilir. */
  shortNapWaitMin: number;
  /** Kullanıcı "Kaldırdım" dediyse o uykunun beklemesi gösterilmez */
  dismissedShortNapId?: string | null;
};

/** Köprü uykusu süresi (dk) */
export const CATNAP_MIN = 30;

export const DEFAULT_SCHEDULE_OPTIONS: ScheduleOptions = { shortNapWaitMin: 10, dismissedShortNapId: null };

/** Ayarlardan seçilebilen bekleme süreleri (dk) */
export const SHORT_NAP_WAIT_OPTIONS = [5, 10, 15, 20] as const;

/**
 * Uyanıklık penceresi: önerilen saat aralığın başıdır. Uyanıklık bundan kısa olmamalı,
 * gerekirse aralığın sonuna kadar (en fazla 30 dk) uzayabilir.
 */
function windowFrom(from: Date, range: { min: number; max: number }): TimeWindow {
  return {
    target: roundToMinutes(addMinutes(from, range.min)),
    windowStart: addMinutes(from, range.min),
    windowEnd: addMinutes(from, range.max),
  };
}

function bedtimeWindow(band: PlanBand, lastWake: Date, dayDate: Date): TimeWindow {
  const earliest = atLocalTime(dayDate, band.bedtime.earliest);
  const latest = atLocalTime(dayDate, band.bedtime.latest);
  const raw = windowFrom(lastWake, band.bedtimeWakeWindowMin);
  return {
    target: clampDate(raw.target, earliest, latest),
    windowStart: clampDate(raw.windowStart, earliest, latest),
    windowEnd: clampDate(raw.windowEnd, earliest, latest),
  };
}

/** n. gündüz uykusunun en uzun süresi (dk). Bantta uyku başına süre yoksa genel en uzun süre. */
export function napMaxFor(band: PlanBand, napIndex: number): number {
  const list = band.napMaxMin;
  if (!list || list.length === 0) return band.maxNapMin;
  return list[Math.min(napIndex - 1, list.length - 1)];
}

/** Planlanan uykunun tahmini süresi: uyku başına süre varsa onun tamamı, yoksa tipik süre */
function plannedNapMin(band: PlanBand, napIndex: number): number {
  return band.napMaxMin ? napMaxFor(band, napIndex) : Math.min(band.typicalNapMin, band.maxNapMin);
}

function wakeWindowFor(band: PlanBand, napIndex: number) {
  const list = band.wakeWindowsMin;
  return list[Math.min(napIndex - 1, list.length - 1)] ?? band.bedtimeWakeWindowMin;
}

/** Günün planı: tamamlanan uykular gerçek saatleriyle, kalanlar tahminle. */
export function planDay(day: DayLog, band: PlanBand, now: Date): PlannedDay {
  const isEstimate = !day.morningWakeAt;
  const dayStart =
    day.morningWakeAt ??
    roundToMinutes(
      addMinutes(
        atLocalTime(now, band.morningWake.earliest),
        minutesBetween(atLocalTime(now, band.morningWake.earliest), atLocalTime(now, band.morningWake.latest)) / 2,
      ),
    );

  const naps: PlannedNap[] = [];
  let cursor = dayStart;
  let napIndex = 0;

  for (const session of day.sessions) {
    if (session.kind !== 'nap') continue;
    napIndex += 1;
    const window = windowFrom(cursor, wakeWindowFor(band, napIndex));
    const start = session.asleepAt ?? session.putDownAt ?? window.target;
    const expectedWake = session.wokeAt ?? addMinutes(start, plannedNapMin(band, napIndex));
    naps.push({
      kind: 'nap',
      index: napIndex,
      ...window,
      status: session.wokeAt ? 'done' : 'inProgress',
      isCatnap: false,
      expectedWake,
      session,
    });
    cursor = expectedWake;
  }

  const nightStarted = day.sessions.some((s) => s.kind === 'night');
  if (!nightStarted) {
    const latestBedtime = atLocalTime(dayStart, band.bedtime.latest);
    const earliestBedtime = atLocalTime(dayStart, band.bedtime.earliest);
    while (napIndex < band.napCount.max) {
      let window = windowFrom(cursor, wakeWindowFor(band, napIndex + 1));
      const fits = (start: Date, napMinutes: number) =>
        addMinutes(start, napMinutes + band.bedtimeWakeWindowMin.min) <= latestBedtime;

      let napMinutes: number;
      let isCatnap = false;
      const planned = plannedNapMin(band, napIndex + 1);
      if (fits(window.target, planned)) {
        napMinutes = planned;
      } else if (
        // Uyku yapılmazsa akşama kadar uyanıklık önerilen en uzun süreyi aşıyor:
        // uyanıklık penceresinin başında kısa bir köprü uykusu önerilir.
        addMinutes(cursor, band.bedtimeWakeWindowMin.max) < earliestBedtime &&
        fits(window.windowStart, CATNAP_MIN)
      ) {
        napMinutes = CATNAP_MIN;
        isCatnap = true;
        window = { ...window, target: roundToMinutes(window.windowStart) };
      } else {
        // Bu uyku akşam yatışını en geç saatin ötesine iter: planlanmaz, sıradaki adım yatış olur.
        break;
      }

      const expectedWake = addMinutes(window.target, napMinutes);
      napIndex += 1;
      naps.push({ kind: 'nap', index: napIndex, ...window, status: 'upcoming', isCatnap, expectedWake });
      cursor = expectedWake;
      if (isCatnap) break;
    }
  }

  const night = day.sessions.find((s) => s.kind === 'night');
  const bedtime = night?.putDownAt
    ? { target: night.putDownAt, windowStart: night.putDownAt, windowEnd: night.putDownAt }
    : bedtimeWindow(band, cursor, dayStart);

  const morningWakeBy = atLocalTime(dayStart, band.morningWake.latest);
  return { dayStart, isEstimate, morningWakeBy, naps, bedtime };
}

function findShortNapWait(day: DayLog, band: PlanBand, now: Date, options: ScheduleOptions): ShortNapWait | null {
  const last = lastSession(day);
  if (!last || last.kind !== 'nap' || !last.wokeAt) return null;
  if (options.dismissedShortNapId === last.id) return null;
  const napMinutes = sessionSleepMinutes(last);
  if (napMinutes === null || napMinutes >= band.shortNapThresholdMin) return null;
  const until = addMinutes(last.wokeAt, options.shortNapWaitMin);
  if (now >= until) return null;
  return { napIndex: completedNaps(day).length, sessionId: last.id, napMinutes, until };
}

export function computeNow(
  day: DayLog,
  band: PlanBand,
  now: Date,
  options: ScheduleOptions = DEFAULT_SCHEDULE_OPTIONS,
): NowState {
  const plan = planDay(day, band, now);
  const phase = getPhase(day);
  const last = lastSession(day);
  const shortNapWait = phase === 'awake' ? findShortNapWait(day, band, now, options) : null;

  let next: NextAction;
  switch (phase) {
    case 'notStarted':
      next = { type: 'logMorningWake' };
      break;
    case 'night':
      next = { type: 'nightSleep', since: last!.asleepAt ?? last!.putDownAt! };
      break;
    case 'settling':
      next = {
        type: 'settling',
        napIndex: plan.naps.find((n) => n.status === 'inProgress')?.index ?? null,
        since: last!.putDownAt!,
      };
      break;
    case 'napping': {
      const napIndex = plan.naps.find((n) => n.status === 'inProgress')?.index ?? completedNaps(day).length + 1;
      const wakeBy = addMinutes(last!.asleepAt!, napMaxFor(band, napIndex));
      next = {
        type: 'napInProgress',
        napIndex,
        asleepAt: last!.asleepAt!,
        wakeBy,
        minutesUntilWakeBy: minutesBetween(now, wakeBy),
      };
      break;
    }
    case 'awake': {
      const upcoming = plan.naps.find((n) => n.status === 'upcoming');
      next = upcoming
        ? {
            type: 'nextNap',
            napIndex: upcoming.index,
            target: upcoming.target,
            windowStart: upcoming.windowStart,
            windowEnd: upcoming.windowEnd,
            minutesUntil: minutesBetween(now, upcoming.target),
          }
        : { type: 'bedtime', ...plan.bedtime, minutesUntil: minutesBetween(now, plan.bedtime.target) };
      break;
    }
  }

  return { next, shortNapWait, plan };
}

// ---------------------------------------------------------------------------
// Bildirimler
// ---------------------------------------------------------------------------

export type NotificationKind =
  | 'putDownSoon'
  | 'wakeUpDue'
  | 'bedtimeSoon'
  | 'shortNapRetry'
  | 'forgotLog'
  /** Premium: uykudan önce son beslenme zamanı */
  | 'feedBeforeSleep'
  /** Premium: uykudan önce hareket/oyun zamanı */
  | 'activityBeforeSleep';

/** Premium ile açılan akıllı hatırlatmalar */
export const PREMIUM_NOTIFICATION_KINDS: readonly NotificationKind[] = [
  'feedBeforeSleep',
  'activityBeforeSleep',
  'wakeUpDue',
];

export type PlannedNotification = {
  /** Aynı bildirim için her hesaplamada aynı kalır; planlayıcı değişmeyeni yeniden kurmaz */
  id: string;
  kind: NotificationKind;
  fireAt: Date;
  /** Metin çekirdekte değil, arayüz katmanında üretilir; burada sadece parametreler var */
  params: {
    napIndex?: number;
    target: Date;
    reason?: ForgotLogReason;
    /** Gece yatışı için mi (uyku öncesi hatırlatmalarda) */
    bedtime?: boolean;
    /** Sabah uyandırma hatırlatması mı */
    morning?: boolean;
    /** Uyku öncesi hatırlatmalarda uykuya kalan süre (dk) */
    leadMin?: number;
    /** Arayüz katmanı ekler: bildirim metninde bebeğin adı */
    babyName?: string;
  };
};

/** "Kaydetmeyi unuttun mu?" hatırlatmasının nedeni */
export type ForgotLogReason = 'stillSettling' | 'stillNapping' | 'noNapLogged' | 'noMorningLog';

/** Unutulan kayıt hatırlatmaları için bekleme süreleri (dk) */
export const FORGOT_LOG_AFTER = { settling: 45, napping: 60, awake: 60, morning: 60 } as const;

export type NotificationPrefs = {
  enabled: Record<NotificationKind, boolean>;
  /** Yatırma zamanından kaç dk önce */
  putDownLeadMin: number;
  /** Akşam yatışından kaç dk önce */
  bedtimeLeadMin: number;
  /** Uykudan kaç dk önce son beslenme hatırlatması */
  feedLeadMin: number;
  /** Uykudan kaç dk önce hareket zamanı hatırlatması */
  activityLeadMin: number;
};

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  enabled: {
    putDownSoon: true,
    wakeUpDue: true,
    bedtimeSoon: true,
    shortNapRetry: true,
    forgotLog: true,
    feedBeforeSleep: true,
    activityBeforeSleep: true,
  },
  putDownLeadMin: 10,
  bedtimeLeadMin: 15,
  feedLeadMin: 45,
  activityLeadMin: 30,
};

/** Ayarlardan seçilebilen süreler (dk) */
export const FEED_LEAD_OPTIONS = [45, 60, 90] as const;
export const ACTIVITY_LEAD_OPTIONS = [20, 30, 45] as const;

/** iOS en fazla 64 bekleyen bildirime izin verir; biz sadece önümüzdeki 24 saati kurarız. */
export const NOTIFICATION_HORIZON_MIN = 24 * 60;

export function buildNotifications(
  state: NowState,
  now: Date,
  prefs: NotificationPrefs = DEFAULT_NOTIFICATION_PREFS,
): PlannedNotification[] {
  const { next, plan, shortNapWait } = state;
  const dayKey = localDateKey(plan.dayStart);
  const out: PlannedNotification[] = [];

  const push = (kind: NotificationKind, key: string, fireAt: Date, params: PlannedNotification['params']) => {
    if (!prefs.enabled[kind]) return;
    if (fireAt <= now || minutesBetween(now, fireAt) > NOTIFICATION_HORIZON_MIN) return;
    out.push({ id: `${kind}:${dayKey}:${key}`, kind, fireAt, params });
  };

  if (next.type === 'logMorningWake' || next.type === 'nightSleep') {
    // Sabah planlanan uyanma saati en geç saattir: hâlâ uyuyorsa uyandırma hatırlatması.
    const wakeBy = next.type === 'nightSleep' ? addMinutes(plan.morningWakeBy, 24 * 60) : plan.morningWakeBy;
    if (prefs.enabled.wakeUpDue && wakeBy > now && minutesBetween(now, wakeBy) <= NOTIFICATION_HORIZON_MIN) {
      out.push({
        id: `wakeUpDue:${localDateKey(wakeBy)}:morning`,
        kind: 'wakeUpDue',
        fireAt: wakeBy,
        params: { target: wakeBy, morning: true },
      });
    }
    // Sabah uyanışı girilmeden günün planı kurulamaz: tahmini uyanıştan bir saat sonra hatırlat.
    // Gece sürerken bu, ertesi sabahın hatırlatmasıdır.
    const wake = next.type === 'nightSleep' ? addMinutes(plan.dayStart, 24 * 60) : plan.dayStart;
    const at = addMinutes(wake, FORGOT_LOG_AFTER.morning);
    if (prefs.enabled.forgotLog && at > now && minutesBetween(now, at) <= NOTIFICATION_HORIZON_MIN) {
      out.push({
        id: `forgotLog:${localDateKey(wake)}:morning`,
        kind: 'forgotLog',
        fireAt: at,
        params: { target: at, reason: 'noMorningLog' },
      });
    }
    return out.sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime());
  }

  if (shortNapWait) {
    push('shortNapRetry', `nap${shortNapWait.napIndex}`, shortNapWait.until, {
      napIndex: shortNapWait.napIndex,
      target: shortNapWait.until,
    });
  }

  // Sıradaki VE sonraki tüm planlı uykular kurulur. Uygulama kapalıyken yeni bildirim hesaplanamaz;
  // bir kayıt (ör. "Uyandı") unutulsa bile hatırlatmalar plana göre gelmeye devam etmeli.
  // Sıradaki uykunun saati ekrandaki karttan alınır ki ikisi hiç ayrışmasın.
  const upcomingNaps = plan.naps
    .filter((nap) => nap.status === 'upcoming')
    .map((nap) => ({
      index: nap.index,
      target: next.type === 'nextNap' && next.napIndex === nap.index ? next.target : nap.target,
    }));

  for (const nap of upcomingNaps) {
    push('putDownSoon', `nap${nap.index}`, addMinutes(nap.target, -prefs.putDownLeadMin), {
      napIndex: nap.index,
      target: nap.target,
    });
  }

  if (next.type === 'napInProgress') {
    push('wakeUpDue', `nap${next.napIndex}`, next.wakeBy, { napIndex: next.napIndex, target: next.wakeBy });
    // Uyandırma saatinden bir saat sonra hâlâ "uyuyor" görünüyorsa büyük ihtimalle "Uyandı" unutuldu
    const at = addMinutes(next.wakeBy, FORGOT_LOG_AFTER.napping);
    push('forgotLog', `napping${next.napIndex}`, at, { napIndex: next.napIndex, target: at, reason: 'stillNapping' });
  }

  if (next.type === 'settling') {
    const at = addMinutes(next.since, FORGOT_LOG_AFTER.settling);
    push('forgotLog', `settling${next.since.getTime()}`, at, { target: at, reason: 'stillSettling' });
  }

  if (next.type === 'nextNap') {
    // Önerilen aralık geçti ve bir saat daha hiçbir şey kaydedilmedi: uyku kaydı unutulmuş olabilir
    const at = addMinutes(next.windowEnd, FORGOT_LOG_AFTER.awake);
    push('forgotLog', `nap${next.napIndex}`, at, { napIndex: next.napIndex, target: at, reason: 'noNapLogged' });
  }

  push('bedtimeSoon', 'bed', addMinutes(plan.bedtime.target, -prefs.bedtimeLeadMin), { target: plan.bedtime.target });

  // Uyku öncesi akıllı hatırlatmalar: sıradaki gündüz uykusu ve gece yatışı için.
  // Saatler plandan gelir; kayıt girildikçe plan kayar, bildirimler de yeniden kurulur.
  const beforeSleep = (key: string, target: Date, extra: Partial<PlannedNotification['params']>) => {
    push('feedBeforeSleep', key, addMinutes(target, -prefs.feedLeadMin), {
      target,
      leadMin: prefs.feedLeadMin,
      ...extra,
    });
    push('activityBeforeSleep', key, addMinutes(target, -prefs.activityLeadMin), {
      target,
      leadMin: prefs.activityLeadMin,
      ...extra,
    });
  };
  for (const nap of upcomingNaps) beforeSleep(`nap${nap.index}`, nap.target, { napIndex: nap.index });
  beforeSleep('bed', plan.bedtime.target, { bedtime: true });

  return out.sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime());
}
