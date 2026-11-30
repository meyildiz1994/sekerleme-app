import { lastSession, minutesBetween, openNightWaking, type DayLog, type NowState } from '@/core';
import { tr } from '@/i18n/tr';
import type { MascotMood } from '@/ui';

export type StatusView = {
  label: string;
  hero?: string;
  unit?: string;
  body?: string;
  mood: MascotMood;
  /** Saniye saniye geri sayım gösterilecekse hedef an (hero yerine) */
  countdownTo?: Date;
};

/** Geri sayım/geçen süre: 60 dakikanın altı "45 dakika", üstü "1:20 saat" */
function amount(minutes: number, elapsed: boolean): { hero: string; unit: string } {
  const m = Math.max(0, minutes);
  const s = tr.now.status;
  if (m < 60) return { hero: String(m), unit: elapsed ? s.unitMinutesElapsed : s.unitMinutes };
  return {
    hero: `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`,
    unit: elapsed ? s.unitHoursElapsed : s.unitHours,
  };
}

/** Şimdi ekranının üst kısmı: ne yazılacağı ve Lokum'un hâli. Saf fonksiyon, test edilebilir. */
export function describeStatus(state: NowState, day: DayLog, now: Date): StatusView {
  const s = tr.now.status;
  const next = state.next;
  if (state.shortNapWait) {
    const wait = state.shortNapWait;
    return {
      label: s.shortNapWait,
      countdownTo: wait.until,
      body: s.shortNapWaitBody(wait.napMinutes, tr.clock(wait.until)),
      mood: 'yawning',
    };
  }
  switch (next.type) {
    case 'logMorningWake':
      return { label: s.morningTitle, body: s.morningBody, mood: 'waving' };
    case 'nextNap':
    case 'bedtime': {
      const isBedtime = next.type === 'bedtime';
      const nap = !isBedtime ? state.plan.naps.find((n) => n.index === next.napIndex) : undefined;
      const window = s.window(tr.clock(next.target), tr.clock(next.windowStart), tr.clock(next.windowEnd));
      const mood: MascotMood = next.minutesUntil <= 20 ? 'yawning' : 'happy';
      if (next.minutesUntil <= 0) {
        return {
          label: isBedtime ? s.bedtimeNow : s.napNow(next.napIndex),
          hero: s.dueNowHero,
          body: `${window}. ${s.dueNowBody}`,
          mood: 'yawning',
        };
      }
      const label = isBedtime ? s.bedtimeIn : nap?.isCatnap ? s.catnapIn : s.napIn(next.napIndex);
      return { label, ...amount(next.minutesUntil, false), body: window, mood };
    }
    case 'settling':
      return { label: s.settling, ...amount(minutesBetween(next.since, now), true), mood: 'yawning' };
    case 'napInProgress':
      return {
        label: s.napping(next.napIndex),
        ...amount(minutesBetween(next.asleepAt, now), true),
        body: s.wakeBy(tr.clock(next.wakeBy)),
        mood: 'sleeping',
      };
    case 'nightSleep': {
      const asleep = lastSession(day)?.asleepAt;
      if (!asleep) {
        return { label: s.settlingNight, ...amount(minutesBetween(next.since, now), true), mood: 'yawning' };
      }
      const waking = openNightWaking(day);
      if (waking) {
        const count = lastSession(day)?.wakings?.length ?? 1;
        return { label: s.nightWaking, ...amount(minutesBetween(waking.at, now), true), body: s.nightWakingBody(count), mood: 'yawning' };
      }
      return { label: s.night, ...amount(minutesBetween(asleep, now), true), body: s.nightBody(tr.clock(asleep)), mood: 'sleeping' };
    }
  }
}

/**
 * "Neden bu saat?" açıklaması: son uyanış, yaşa göre uyanıklık süresi ve önerilen saat.
 * Sadece son uyanış gerçekten kaydedildiyse gösterilir; tahmine dayalı saatte açıklama yapılmaz.
 */
export function explainTiming(state: NowState, ageMonths: number): string | null {
  const next = state.next;
  if (next.type !== 'nextNap' && next.type !== 'bedtime') return null;
  const { plan } = state;
  const before =
    next.type === 'nextNap'
      ? plan.naps.find((n) => n.index === next.napIndex - 1)
      : [...plan.naps].reverse().find((n) => n.status === 'done');
  let wokeAt: Date | null = null;
  if (before) wokeAt = before.status === 'done' ? before.expectedWake : null;
  else wokeAt = plan.isEstimate ? null : plan.dayStart;
  if (!wokeAt) return null;
  // Saniyeler ve 5 dakikalık yuvarlama "2 sa 59 dk" gibi garip süreler çıkarmasın
  const awake = Math.round(minutesBetween(wokeAt, next.target) / 5) * 5;
  if (awake <= 0) return null;
  return tr.now.explain({
    wokeAt: tr.clock(wokeAt),
    age: tr.now.explainAge(ageMonths),
    awake: tr.duration(awake),
    target: tr.clock(next.target),
    bedtime: next.type === 'bedtime',
  });
}
