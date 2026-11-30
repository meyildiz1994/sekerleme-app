import { getActions, isNightDimTime, shouldAskParent, showBedtimeRoutine } from '../day/actions';
import {
  applyEvent,
  DayTransitionError,
  emptyDay,
  openNightWaking,
  sessionSleepMinutes,
  type DayEvent,
  type DayLog,
} from '../day/day';
import { addedNapId, insertNap, removeWaking, setSessionDetails, updateWakingTime } from '../day/edit';
import { bundledSleepPlan } from '../plan/default-plan';
import { bandChange, selectBand } from '../plan/plan';
import { getAge } from '../age/age';
import { summarizeDay } from '../stats/stats';
import { at } from '../test-utils';

const run = (events: DayEvent[], day: DayLog = emptyDay()) => events.reduce(applyEvent, day);
const bedtimeNext = { type: 'bedtime', minutesUntil: 0, target: at('19:00'), windowStart: at('18:45'), windowEnd: at('19:15') } as const;

const asleepNight = run([
  { type: 'morningWoke', at: at('07:00') },
  { type: 'putDown', at: at('19:20'), kind: 'night', id: 'night-1' },
  { type: 'fellAsleep', at: at('19:30') },
]);

describe('gece uyanmaları', () => {
  it('eski kayıtta açık kalan gece uyanması kapatılabilir', () => {
    const woke = applyEvent(asleepNight, { type: 'nightWoke', at: at('02:10', 1) });
    expect(openNightWaking(woke)).toEqual({ at: at('02:10', 1), backAsleepAt: null });
    expect(getActions(woke, bedtimeNext)).toEqual({ primary: 'backAsleep', secondary: ['morningWoke'] });

    const back = applyEvent(woke, { type: 'backAsleep', at: at('02:35', 1) });
    expect(openNightWaking(back)).toBeUndefined();
    expect(back.sessions[0].wakings).toEqual([{ at: at('02:10', 1), backAsleepAt: at('02:35', 1) }]);
    expect(getActions(back, bedtimeNext)).toEqual({ primary: 'morningWoke', secondary: [] });
  });

  it('henüz uyumadan ya da uyanma açıkken yeniden uyanma kaydedilemez', () => {
    const down = run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'putDown', at: at('19:20'), kind: 'night', id: 'night-1' },
    ]);
    expect(() => applyEvent(down, { type: 'nightWoke', at: at('20:00') })).toThrow(DayTransitionError);
    const woke = applyEvent(asleepNight, { type: 'nightWoke', at: at('23:00') });
    expect(() => applyEvent(woke, { type: 'nightWoke', at: at('23:10') })).toThrow(DayTransitionError);
    expect(() => applyEvent(asleepNight, { type: 'backAsleep', at: at('23:10') })).toThrow(DayTransitionError);
    expect(() => applyEvent(woke, { type: 'backAsleep', at: at('22:50') })).toThrow(DayTransitionError);
  });

  it('uyanık geçen süre gece uykusundan düşülür', () => {
    const day = run(
      [
        { type: 'nightWoke', at: at('23:00') },
        { type: 'backAsleep', at: at('23:30') },
        { type: 'nightWoke', at: at('03:00', 1) },
        { type: 'backAsleep', at: at('03:15', 1) },
      ],
      asleepNight,
    );
    const band = selectBand(bundledSleepPlan, 6);
    const summary = summarizeDay('2026-11-30', day, at('06:30', 1), band, null);
    // 19:30 → 06:30 = 660 dk, 45 dk uyanık
    expect(summary.nightSleepMin).toBe(615);
    expect(sessionSleepMinutes({ ...day.sessions[0], wokeAt: at('06:30', 1) })).toBe(615);
  });

  it('sabaha kadar açık kalan uyanma sabaha kadar uyanık sayılır', () => {
    const day = applyEvent(asleepNight, { type: 'nightWoke', at: at('05:30', 1) });
    const summary = summarizeDay('2026-11-30', day, at('06:30', 1), selectBand(bundledSleepPlan, 6), null);
    expect(summary.nightSleepMin).toBe(600);
  });

  it('uyanma saatleri düzeltilebilir ve silinebilir; sıra korunur', () => {
    const day = run(
      [
        { type: 'nightWoke', at: at('23:00') },
        { type: 'backAsleep', at: at('23:30') },
      ],
      asleepNight,
    );
    const moved = updateWakingTime(day, 'night-1', 0, 'backAsleepAt', at('23:20'));
    expect(moved.sessions[0].wakings?.[0].backAsleepAt).toEqual(at('23:20'));
    expect(() => updateWakingTime(day, 'night-1', 0, 'at', at('19:00'))).toThrow(DayTransitionError);
    expect(() => updateWakingTime(day, 'night-1', 0, 'backAsleepAt', at('22:50'))).toThrow(DayTransitionError);
    expect(removeWaking(day, 'night-1', 0).sessions[0].wakings).toBeUndefined();
  });
});

describe('unutulan uykuyu sonradan ekleme', () => {

  const day = run([
    { type: 'morningWoke', at: at('07:00') },
    { type: 'putDown', at: at('13:00'), kind: 'nap', id: 'nap-1' },
    { type: 'fellAsleep', at: at('13:10') },
    { type: 'wokeUp', at: at('14:00') },
  ]);

  it('uykuyu saat sırasına göre yerleştirir', () => {
    const next = insertNap(day, { id: addedNapId(day), asleepAt: at('09:30'), wokeAt: at('10:15') });
    expect(next.sessions.map((s) => s.id)).toEqual(['added-2', 'nap-1']);
    const later = insertNap(next, { id: addedNapId(next), asleepAt: at('16:00'), wokeAt: at('16:30') });
    expect(later.sessions.map((s) => s.id)).toEqual(['added-2', 'nap-1', 'added-3']);
  });

  it('çakışan, sabahtan önceki ya da ters saatli uykuyu reddeder', () => {
    expect(() => insertNap(day, { id: 'x', asleepAt: at('13:30'), wokeAt: at('14:30') })).toThrow(DayTransitionError);
    expect(() => insertNap(day, { id: 'x', asleepAt: at('06:00'), wokeAt: at('06:30') })).toThrow(DayTransitionError);
    expect(() => insertNap(day, { id: 'x', asleepAt: at('10:00'), wokeAt: at('09:30') })).toThrow(DayTransitionError);
    expect(() => insertNap(asleepNight, { id: 'x', asleepAt: at('20:00'), wokeAt: at('20:30') })).toThrow(DayTransitionError);
  });
});

describe('gece otomatik karartma', () => {
  it('gece uykusunda ve 21–05 arası karanlık, gündüz aydınlık', () => {
    expect(isNightDimTime(asleepNight, at('20:00'))).toBe(true);
    const awake = run([{ type: 'morningWoke', at: at('07:00') }]);
    expect(isNightDimTime(awake, at('14:00'))).toBe(false);
    expect(isNightDimTime(awake, at('21:30'))).toBe(true);
    expect(isNightDimTime(emptyDay(), at('06:30'))).toBe(true);
    expect(isNightDimTime(emptyDay(), at('07:30'))).toBe(false);
  });
});

describe('akşam rutini kartı', () => {
  it('yatışa 1 saat kala ve gece için yatırılıp uyumadan görünür', () => {
    expect(showBedtimeRoutine(emptyDay(), { ...bedtimeNext, minutesUntil: 45 })).toBe(true);
    expect(showBedtimeRoutine(emptyDay(), { ...bedtimeNext, minutesUntil: 90 })).toBe(false);
    const down = run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'putDown', at: at('19:20'), kind: 'night', id: 'night-1' },
    ]);
    const next = { type: 'nightSleep', since: at('19:20') } as const;
    expect(showBedtimeRoutine(down, next)).toBe(true);
    expect(showBedtimeRoutine(asleepNight, next)).toBe(false);
  });
});

describe('yaş bandı değişimi kartı', () => {
  const ageAt = (birthDate: string) => (d: Date) => getAge({ birthDate }, d).planAgeMonths;

  it('yeni banda bir hafta kala "upcoming", girdikten sonraki hafta "recent" döner', () => {
    // 30 Kasım 2026'da 6 ay dolmasına 4 gün var → m5 → m6
    const soon = bandChange(bundledSleepPlan, ageAt('2026-06-03'), at('12:00'));
    expect(soon).toMatchObject({ when: 'upcoming', from: { id: 'm5' }, to: { id: 'm6' } });
    const recent = bandChange(bundledSleepPlan, ageAt('2026-05-27'), at('12:00'));
    expect(recent).toMatchObject({ when: 'recent', from: { id: 'm5' }, to: { id: 'm6' } });
    expect(bandChange(bundledSleepPlan, ageAt('2026-04-15'), at('12:00'))).toBeNull();
  });
});

describe('Lokum "Sen nasılsın?" kartı', () => {
  const morning = run([{ type: 'morningWoke', at: at('07:00') }]);
  const roughNight = run(
    [
      { type: 'nightWoke', at: at('23:00') },
      { type: 'backAsleep', at: at('23:20') },
      { type: 'nightWoke', at: at('03:00', 1) },
      { type: 'backAsleep', at: at('03:30', 1) },
    ],
    asleepNight,
  );

  it('zor geceden sonra sabah sorar, öğleden sonra ya da cevaplanınca sormaz', () => {
    expect(shouldAskParent(morning, roughNight, '2026-12-01', at('08:00', 1), null)).toBe(true);
    expect(shouldAskParent(morning, roughNight, '2026-12-01', at('13:00', 1), null)).toBe(false);
    expect(shouldAskParent(morning, roughNight, '2026-12-01', at('08:00', 1), '2026-12-01')).toBe(false);
    expect(shouldAskParent(emptyDay(), roughNight, '2026-12-01', at('08:00', 1), null)).toBe(false);
  });

  it('sakin gecelerden sonra üç günde bir sorar', () => {
    const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'];
    const asked = days.filter((k) => shouldAskParent(morning, asleepNight, k, at('08:00'), null));
    expect(asked).toHaveLength(2);
  });
});

describe('uyku yeri ve etiketler', () => {
  it('yer ve etiketleri sabit sırayla kaydeder, boş seçim alanları kaldırır', () => {
    const withDetails = setSessionDetails(asleepNight, 'night-1', { place: 'parentBed', tags: ['sick', 'rocking'] });
    expect(withDetails.sessions[0].place).toBe('parentBed');
    expect(withDetails.sessions[0].tags).toEqual(['rocking', 'sick']);
    expect(asleepNight.sessions[0].place).toBeUndefined();

    const cleared = setSessionDetails(withDetails, 'night-1', { place: null, tags: [] });
    expect('place' in cleared.sessions[0]).toBe(false);
    expect('tags' in cleared.sessions[0]).toBe(false);
  });

  it('olmayan uyku için hata verir', () => {
    expect(() => setSessionDetails(asleepNight, 'yok', { place: 'car', tags: [] })).toThrow(DayTransitionError);
  });
});
