import { getActions } from '../day/actions';
import { applyEvent, emptyDay, getPhase, type DayEvent, type DayLog } from '../day/day';
import { bundledSleepPlan } from '../plan/default-plan';
import { selectBand } from '../plan/plan';
import { computeNow } from '../schedule/schedule';
import { at } from '../test-utils';

const band6m = selectBand(bundledSleepPlan, 6);
const run = (events: DayEvent[]) => events.reduce(applyEvent, emptyDay() as DayLog);

// 25 dk'lık kısa bir uyku (eşik bu bantta 30 dk)
const shortNap = run([
  { type: 'morningWoke', at: at('07:00') },
  { type: 'putDown', at: at('09:10'), kind: 'nap', id: 'nap-1' },
  { type: 'fellAsleep', at: at('09:20') },
  { type: 'wokeUp', at: at('09:45') },
]);

describe('kısa uyku beklemesi', () => {
  it('beklerken ana buton "Tekrar uyudu", ikincisi "Uyumadı, kaldırdım"', () => {
    const state = computeNow(shortNap, band6m, at('09:47'));
    expect(state.shortNapWait).toMatchObject({ sessionId: 'nap-1', napMinutes: 25 });
    expect(getActions(shortNap, state.next, state.shortNapWait)).toEqual({
      primary: 'resumeNap',
      secondary: ['endShortNapWait'],
    });
  });

  it('bekleme süresi ayardan gelir', () => {
    const until = computeNow(shortNap, band6m, at('09:47'), { shortNapWaitMin: 20 }).shortNapWait?.until;
    expect(until).toEqual(at('10:05'));
  });

  it('"Uyumadı, kaldırdım" denince o uykunun beklemesi kapanır, normal plana dönülür', () => {
    const state = computeNow(shortNap, band6m, at('09:47'), { shortNapWaitMin: 10, dismissedShortNapId: 'nap-1' });
    expect(state.shortNapWait).toBeNull();
    expect(getActions(shortNap, state.next, state.shortNapWait).primary).toBe('putDownNap');
  });

  it('"Tekrar uyudu" aynı uykuyu sürdürür', () => {
    const resumed = applyEvent(shortNap, { type: 'resumeNap', at: at('09:50') });
    expect(getPhase(resumed)).toBe('napping');
    expect(resumed.sessions).toHaveLength(1);
    expect(resumed.sessions[0]).toMatchObject({ id: 'nap-1', asleepAt: at('09:20'), wokeAt: null });

    const woke = applyEvent(resumed, { type: 'wokeUp', at: at('10:40') });
    expect(computeNow(woke, band6m, at('10:41')).shortNapWait).toBeNull();
  });

  it('"Tekrar uyudu" sadece gündüz uykusundan sonra ve uyanıştan önceki bir saatle yapılamaz', () => {
    const awake = run([{ type: 'morningWoke', at: at('07:00') }]);
    expect(() => applyEvent(awake, { type: 'resumeNap', at: at('08:00') })).toThrow();
    expect(() => applyEvent(shortNap, { type: 'resumeNap', at: at('09:40') })).toThrow();
  });
});
