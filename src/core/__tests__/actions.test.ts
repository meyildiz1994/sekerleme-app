import { dayKeyFor, getActions, resolveCurrentDay, startsNewDay, toEvent } from '../day/actions';
import { applyEvent, emptyDay, type DayEvent, type DayLog } from '../day/day';
import { at } from '../test-utils';

const run = (events: DayEvent[]) => events.reduce(applyEvent, emptyDay());
const awakeNext = { type: 'nextNap', napIndex: 1, minutesUntil: 30, target: at('09:00'), windowStart: at('08:45'), windowEnd: at('09:15') } as const;
const bedtimeNext = { type: 'bedtime', minutesUntil: 30, target: at('19:00'), windowStart: at('18:45'), windowEnd: at('19:15') } as const;

describe('Şimdi butonları', () => {
  it('her durum için doğru ana buton', () => {
    expect(getActions(emptyDay(), { type: 'logMorningWake' }).primary).toBe('morningWoke');
    const awake = run([{ type: 'morningWoke', at: at('07:00') }]);
    expect(getActions(awake, awakeNext)).toEqual({ primary: 'putDownNap', secondary: ['fellAsleep', 'putDownNight'] });
    expect(getActions(awake, bedtimeNext).primary).toBe('putDownNight');

    const settling = applyEvent(awake, { type: 'putDown', at: at('09:00'), kind: 'nap', id: 'nap-1' });
    expect(getActions(settling, awakeNext)).toEqual({ primary: 'fellAsleep', secondary: ['cancelPutDown'] });

    const napping = applyEvent(settling, { type: 'fellAsleep', at: at('09:10') });
    expect(getActions(napping, awakeNext).primary).toBe('wokeUp');

    const nightDown = applyEvent(applyEvent(napping, { type: 'wokeUp', at: at('10:00') }), {
      type: 'putDown',
      at: at('19:00'),
      kind: 'night',
      id: 'night-2',
    });
    expect(getActions(nightDown, bedtimeNext).primary).toBe('fellAsleep');
    const nightAsleep = applyEvent(nightDown, { type: 'fellAsleep', at: at('19:15') });
    // Gece uyanışları kaydedilmiyor: gece uykusunda tek buton sabah uyanışı
    expect(getActions(nightAsleep, bedtimeNext)).toEqual({ primary: 'morningWoke', secondary: [] });
    expect(startsNewDay('morningWoke', nightAsleep)).toBe(true);
    expect(startsNewDay('morningWoke', emptyDay())).toBe(false);
  });

  it('butonlardan üretilen olaylar durum makinesinde geçerli; oturum kimlikleri gün içinde benzersiz', () => {
    let day: DayLog = emptyDay();
    const steps: [Parameters<typeof toEvent>[0], string][] = [
      ['morningWoke', '07:00'],
      ['putDownNap', '09:00'],
      ['fellAsleep', '09:10'],
      ['wokeUp', '10:10'],
      ['fellAsleep', '13:00'],
      ['wokeUp', '13:40'],
      ['putDownNight', '19:00'],
      ['fellAsleep', '19:20'],
    ];
    for (const [action, time] of steps) day = applyEvent(day, toEvent(action, at(time), day));
    expect(day.sessions.map((s) => s.id)).toEqual(['nap-1', 'nap-2', 'night-3']);
  });
});

describe('günün seçimi', () => {
  const nightDay = run([
    { type: 'morningWoke', at: at('07:00') },
    { type: 'putDown', at: at('19:00'), kind: 'night', id: 'night-1' },
    { type: 'fellAsleep', at: at('19:20') },
  ]);

  it('gece yarısından sonra 04:00e kadar önceki gün sayılır', () => {
    expect(dayKeyFor(at('03:59', 1))).toBe('2026-11-30');
    expect(dayKeyFor(at('04:00', 1))).toBe('2026-12-01');
  });

  it('kayıt yoksa bugün için boş gün', () => {
    expect(resolveCurrentDay(null, at('08:00'))).toEqual({ dayKey: '2026-11-30', log: emptyDay() });
  });

  it('gece uykusu ertesi sabah da sürer', () => {
    const latest = { dayKey: '2026-11-30', log: nightDay };
    expect(resolveCurrentDay(latest, at('06:30', 1))).toBe(latest);
  });

  it('eskide kalmış, kapanmamış gün yerine bugün için boş gün açılır', () => {
    const awake = run([{ type: 'morningWoke', at: at('07:00') }]);
    expect(resolveCurrentDay({ dayKey: '2026-11-30', log: awake }, at('08:00', 1)).dayKey).toBe('2026-12-01');
    expect(resolveCurrentDay({ dayKey: '2026-11-30', log: nightDay }, at('08:00', 3)).log).toEqual(emptyDay());
  });
});
