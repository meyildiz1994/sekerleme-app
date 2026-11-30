import {
  assessNotificationHealth,
  healthNeedsAttention,
  isOwnNotificationId,
  planNotificationSync,
} from '../notifications/notifications';
import { DEFAULT_NOTIFICATION_PREFS, type PlannedNotification } from '../schedule/schedule';
import { at } from '../test-utils';

const planned = (id: string, time: string): PlannedNotification => ({
  id,
  kind: id.split(':')[0] as PlannedNotification['kind'],
  fireAt: at(time),
  params: { target: at(time) },
});

describe('planNotificationSync', () => {
  it('cihazda hiç yoksa hepsini kurar', () => {
    const wanted = [planned('putDownSoon:2026-11-30:nap1', '09:05'), planned('bedtimeSoon:2026-11-30:bed', '19:45')];
    expect(planNotificationSync(wanted, [])).toEqual({ cancel: [], schedule: wanted });
  });

  it('aynı kimlik ve saatteki bildirimi yeniden kurmaz', () => {
    const wanted = [planned('bedtimeSoon:2026-11-30:bed', '19:45')];
    const plan = planNotificationSync(wanted, [{ id: 'bedtimeSoon:2026-11-30:bed', fireAt: at('19:45') }]);
    expect(plan).toEqual({ cancel: [], schedule: [] });
  });

  it('saati değişen bildirimi iptal edip yeniden kurar', () => {
    const wanted = [planned('bedtimeSoon:2026-11-30:bed', '20:00')];
    const plan = planNotificationSync(wanted, [{ id: 'bedtimeSoon:2026-11-30:bed', fireAt: at('19:45') }]);
    expect(plan.cancel).toEqual(['bedtimeSoon:2026-11-30:bed']);
    expect(plan.schedule).toEqual(wanted);
  });

  it('artık istenmeyen bildirimi iptal eder, başka kaynaklı bildirime dokunmaz', () => {
    const plan = planNotificationSync(
      [],
      [
        { id: 'putDownSoon:2026-11-30:nap1', fireAt: at('09:05') },
        { id: 'baska-bir-sey', fireAt: at('09:05') },
      ],
    );
    expect(plan.cancel).toEqual(['putDownSoon:2026-11-30:nap1']);
    expect(isOwnNotificationId('baska-bir-sey')).toBe(false);
  });
});

describe('assessNotificationHealth', () => {
  const base = { permission: 'granted' as const, exactAlarms: true, prefs: DEFAULT_NOTIFICATION_PREFS };
  const allOff = {
    ...DEFAULT_NOTIFICATION_PREFS,
    enabled: {
      putDownSoon: false,
      wakeUpDue: false,
      bedtimeSoon: false,
      shortNapRetry: false,
      forgotLog: false,
      feedBeforeSleep: false,
      activityBeforeSleep: false,
    },
  };

  it.each([
    [{}, 'ok'],
    [{ permission: 'undetermined' }, 'needsPermission'],
    [{ permission: 'denied' }, 'blocked'],
    [{ exactAlarms: false }, 'mayBeLate'],
    [{ permission: 'denied', prefs: allOff }, 'off'],
    [{ permission: 'unsupported' }, 'unsupported'],
  ] as const)('%o → %s', (override, expected) => {
    expect(assessNotificationHealth({ ...base, ...override })).toBe(expected);
  });

  it('sadece düzeltilebilir sorunlarda uyarı gösterir', () => {
    expect(healthNeedsAttention('blocked')).toBe(true);
    expect(healthNeedsAttention('off')).toBe(false);
    expect(healthNeedsAttention('unsupported')).toBe(false);
    expect(healthNeedsAttention('ok')).toBe(false);
  });
});
