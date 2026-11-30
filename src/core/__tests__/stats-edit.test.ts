import { nextSessionNumber, toEvent } from '../day/actions';
import { applyEvent, emptyDay, type DayEvent, type DayLog } from '../day/day';
import { removeSession, setMorningWake, updateSessionTime } from '../day/edit';
import { bundledSleepPlan } from '../plan/default-plan';
import { selectBand } from '../plan/plan';
import { addDays, averageTotal, lastSevenDays, summarizeDay, summarizeDays, timeConsistency, type WeekEntry } from '../stats/stats';
import { at } from '../test-utils';

const band6m = selectBand(bundledSleepPlan, 6);
const run = (events: DayEvent[]) => events.reduce(applyEvent, emptyDay() as DayLog);

// 30 Kasım: 07:00 uyanış, iki gündüz uykusu (60 + 45 dk), 19:30'da uyudu
const fullDay = run([
  { type: 'morningWoke', at: at('07:00') },
  { type: 'putDown', at: at('09:00'), kind: 'nap', id: 'nap-1' },
  { type: 'fellAsleep', at: at('09:10') },
  { type: 'wokeUp', at: at('10:10') },
  { type: 'putDown', at: at('13:00'), kind: 'nap', id: 'nap-2' },
  { type: 'fellAsleep', at: at('13:15') },
  { type: 'wokeUp', at: at('14:00') },
  { type: 'putDown', at: at('19:20'), kind: 'night', id: 'night-3' },
  { type: 'fellAsleep', at: at('19:30') },
]);
const nextMorning = at('06:30', 1);

describe('gün özeti', () => {
  it('gündüz ve gece uykusunu toplar, ertesi sabahla kapanan günü önerilenle kıyaslar', () => {
    const s = summarizeDay('2026-11-30', fullDay, nextMorning, band6m, null);
    expect(s).toMatchObject({
      napCount: 2,
      daySleepMin: 105,
      longestNapMin: 60,
      nightSleepMin: 660,
      nightComplete: true,
      totalSleepMin: 765,
    });
    expect(s.comparison).toBe(
      765 < band6m.totalSleepHours.min * 60 ? 'below' : 765 > band6m.totalSleepHours.max * 60 ? 'above' : 'within',
    );
  });

  it('gece sürerken toplam şu ana kadar sayılır, kıyas yapılmaz', () => {
    const s = summarizeDay('2026-11-30', fullDay, null, band6m, at('21:30'));
    expect(s.nightSleepMin).toBe(120);
    expect(s.nightComplete).toBe(false);
    expect(s.comparison).toBeNull();
  });

  it('geçmiş günde unutulmuş "Uyandı" süreye eklenmez', () => {
    const forgotten = run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'fellAsleep', at: at('09:00') },
    ]);
    const s = summarizeDay('2026-11-30', forgotten, null, band6m, null);
    expect(s.daySleepMin).toBe(0);
    expect(s.napCount).toBe(1);
  });

  it('günleri sırayla özetler; gece sadece hemen ertesi günün sabahıyla kapanır', () => {
    const next = run([{ type: 'morningWoke', at: nextMorning }]);
    const list = summarizeDays(
      [
        { dayKey: '2026-12-01', log: next },
        { dayKey: '2026-11-30', log: fullDay },
      ],
      () => band6m,
      at('08:00', 1),
    );
    expect(list.map((s) => s.dayKey)).toEqual(['2026-11-30', '2026-12-01']);
    expect(list[0].nightComplete).toBe(true);

    const week = lastSevenDays(list, '2026-12-01');
    expect(week).toHaveLength(7);
    expect(week[0].dayKey).toBe('2026-11-25');
    expect(week.filter((w) => w.summary)).toHaveLength(2);
    expect(averageTotal(week)).toBe(765);
  });

  it('ay ve yıl geçişlerinde gün anahtarı doğru ilerler', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('kayıt düzeltme', () => {
  it('bir uykunun saatini düzeltir', () => {
    const edited = updateSessionTime(fullDay, 'nap-1', 'wokeAt', at('10:30'));
    expect(edited.sessions[0].wokeAt).toEqual(at('10:30'));
  });

  it('sırayı bozan düzeltmeyi reddeder', () => {
    expect(() => updateSessionTime(fullDay, 'nap-1', 'wokeAt', at('13:05'))).toThrow();
    expect(() => setMorningWake(fullDay, at('09:30'))).toThrow();
    expect(setMorningWake(fullDay, at('06:45')).morningWakeAt).toEqual(at('06:45'));
  });

  it('bir uykuyu siler; sonraki yeni kaydın kimliği çakışmaz', () => {
    const removed = removeSession(fullDay, 'nap-1');
    expect(removed.sessions.map((s) => s.id)).toEqual(['nap-2', 'night-3']);
    const twoNaps = removeSession(fullDay, 'night-3');
    const shorter = removeSession(twoNaps, 'nap-1');
    expect(nextSessionNumber(shorter)).toBe(3);
    const event = toEvent('putDownNap', at('16:00'), shorter);
    expect(event).toMatchObject({ id: 'nap-3' });
  });
});

describe('saat düzeni', () => {
  const entry = (dayKey: string, bed: Date | null, wake: Date | null) =>
    ({ dayKey, summary: { bedtimeAt: bed, morningWakeAt: wake } }) as unknown as WeekEntry;

  it('yatış saatlerinin yayılımını ve ortalamasını verir, gece yarısını geçeni ertesi güne sayar', () => {
    const entries = [
      entry('2026-11-27', at('19:30'), at('07:00')),
      entry('2026-11-28', at('19:50'), at('06:50')),
      entry('2026-11-29', at('00:10'), at('07:10')),
      { dayKey: '2026-11-30', summary: null },
    ];
    const bed = timeConsistency(entries, 'bedtime');
    expect(bed.points.map((p) => p.minutes)).toEqual([19 * 60 + 30, 19 * 60 + 50, 24 * 60 + 10, null]);
    expect(bed.spread).toBe(280);
    expect(bed.steadiness).toBe('irregular');
    const wake = timeConsistency(entries, 'morningWake');
    expect(wake.spread).toBe(20);
    expect(wake.average).toBe(7 * 60);
    expect(wake.steadiness).toBe('steady');
  });

  it('3 günden azsa karar vermez', () => {
    const r = timeConsistency([entry('2026-11-29', at('19:30'), null), entry('2026-11-30', at('20:15'), null)], 'bedtime');
    expect(r.spread).toBe(45);
    expect(r.steadiness).toBeNull();
    expect(timeConsistency([], 'bedtime').average).toBeNull();
  });
});

describe('dakika hassas saat seçimi', () => {
  const { placeClockTime } = jest.requireActual('../time') as typeof import('../time');
  it('aynı günde tam dakikayı yerleştirir', () => {
    expect(placeClockTime(at('09:30'), 9, 39, at('12:00'))).toEqual(at('09:39'));
  });
  it('gece yarısını geçen seçimde günü kaydırır', () => {
    expect(placeClockTime(at('23:50', -1), 0, 10, at('07:00'))).toEqual(at('00:10'));
    expect(placeClockTime(at('00:10'), 23, 55, at('07:00'))).toEqual(at('23:55', -1));
  });
  it('ileri saati geçmişe çeker', () => {
    expect(placeClockTime(at('09:00'), 10, 0, at('09:30'))).toEqual(at('10:00', -1));
  });
});
