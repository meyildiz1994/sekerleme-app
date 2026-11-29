import {
  applyEvent,
  completedNaps,
  DayTransitionError,
  emptyDay,
  getPhase,
  sessionSleepMinutes,
  settlingMinutes,
  type DayEvent,
  type DayLog,
} from '../day/day';
import { at } from '../test-utils';

const run = (events: DayEvent[], day: DayLog = emptyDay()) => events.reduce(applyEvent, day);

describe('gün durum makinesi', () => {
  it('sabah uyandı → yatırdım → uyudu → uyandı akışını izler', () => {
    let day = emptyDay();
    expect(getPhase(day)).toBe('notStarted');

    day = applyEvent(day, { type: 'morningWoke', at: at('07:00') });
    expect(getPhase(day)).toBe('awake');

    day = applyEvent(day, { type: 'putDown', at: at('09:10'), kind: 'nap', id: 'n1' });
    expect(getPhase(day)).toBe('settling');

    day = applyEvent(day, { type: 'fellAsleep', at: at('09:22') });
    expect(getPhase(day)).toBe('napping');

    day = applyEvent(day, { type: 'wokeUp', at: at('10:37') });
    expect(getPhase(day)).toBe('awake');

    const [nap] = completedNaps(day);
    expect(settlingMinutes(nap)).toBe(12);
    expect(sessionSleepMinutes(nap)).toBe(75);
  });

  it('"Yatırdım" demeden doğrudan "Uyudu" denebilir', () => {
    const day = run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'fellAsleep', at: at('09:30'), id: 'car' },
    ]);
    expect(getPhase(day)).toBe('napping');
    expect(day.sessions[0].putDownAt).toEqual(at('09:30'));
  });

  it('gece için yatırılınca gün "gece" durumuna geçer', () => {
    const day = run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'putDown', at: at('19:15'), kind: 'night', id: 'night' },
      { type: 'fellAsleep', at: at('19:30') },
    ]);
    expect(getPhase(day)).toBe('night');
  });

  it('yatırılıp uyumayan bebekte kayıt geri alınabilir', () => {
    const day = run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'putDown', at: at('09:10'), kind: 'nap', id: 'n1' },
      { type: 'cancelPutDown' },
    ]);
    expect(getPhase(day)).toBe('awake');
    expect(day.sessions).toHaveLength(0);
  });

  it('sıra dışı butonu reddeder', () => {
    expect(() => applyEvent(emptyDay(), { type: 'wokeUp', at: at('08:00') })).toThrow(DayTransitionError);
    const awake = run([{ type: 'morningWoke', at: at('07:00') }]);
    expect(() => applyEvent(awake, { type: 'morningWoke', at: at('07:05') })).toThrow(/morningWoke/);
  });

  it('önceki kayıttan daha erken saati reddeder', () => {
    const awake = run([{ type: 'morningWoke', at: at('07:00') }]);
    try {
      applyEvent(awake, { type: 'putDown', at: at('06:30'), kind: 'nap', id: 'x' });
      throw new Error('hata bekleniyordu');
    } catch (error) {
      expect((error as DayTransitionError).code).toBe('timeBeforePrevious');
    }
  });

  it('orijinal günü değiştirmez (saf fonksiyon)', () => {
    const day = run([{ type: 'morningWoke', at: at('07:00') }]);
    const snapshot = JSON.stringify(day);
    applyEvent(day, { type: 'putDown', at: at('09:00'), kind: 'nap', id: 'n1' });
    expect(JSON.stringify(day)).toBe(snapshot);
  });
});
