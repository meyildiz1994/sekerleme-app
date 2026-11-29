import { AD_RULES, recordAdShown, shouldShowAd, type AdContext, type AdState } from '..';

const day = (h: number, m = 0) => new Date(2026, 11, 3, h, m);
const installed = new Date(2026, 11, 1, 9, 0).getTime();

const fresh: AdState = { firstLaunchAt: installed, lastShownAt: null, shownDayKey: null, shownCount: 0 };
const ctx = (over: Partial<AdContext> = {}): AdContext => ({
  now: day(11),
  adsRemoved: false,
  adReady: true,
  phase: 'awake',
  soundPlaying: false,
  ...over,
});

describe('tam ekran reklam kuralları', () => {
  it('uygun bir anda gösterir', () => {
    expect(shouldShowAd(ctx(), fresh)).toEqual({ show: true });
  });

  it('reklamlar kaldırıldıysa asla göstermez', () => {
    expect(shouldShowAd(ctx({ adsRemoved: true }), fresh)).toEqual({ show: false, reason: 'adsRemoved' });
  });

  it('bebek uyurken, yatırılırken ya da ses çalarken göstermez', () => {
    for (const phase of ['settling', 'napping', 'night'] as const) {
      expect(shouldShowAd(ctx({ phase }), fresh)).toEqual({ show: false, reason: 'babySleeping' });
    }
    expect(shouldShowAd(ctx({ soundPlaying: true }), fresh)).toEqual({ show: false, reason: 'soundPlaying' });
  });

  it('akşam 19:00 ile sabah 08:00 arasında göstermez', () => {
    expect(shouldShowAd(ctx({ now: day(19) }), fresh)).toMatchObject({ reason: 'quietHours' });
    expect(shouldShowAd(ctx({ now: day(3) }), fresh)).toMatchObject({ reason: 'quietHours' });
    expect(shouldShowAd(ctx({ now: day(7, 59) }), fresh)).toMatchObject({ reason: 'quietHours' });
    expect(shouldShowAd(ctx({ now: day(8) }), fresh)).toEqual({ show: true });
    expect(shouldShowAd(ctx({ now: day(18, 59) }), fresh)).toEqual({ show: true });
  });

  it('kurulumdan sonraki ilk 24 saatte göstermez', () => {
    const justInstalled = { ...fresh, firstLaunchAt: day(10).getTime() };
    expect(shouldShowAd(ctx(), justInstalled)).toMatchObject({ reason: 'grace' });
  });

  it('iki reklam arasında en az 15 dakika, günde en fazla 4', () => {
    let state = recordAdShown(fresh, day(10));
    expect(shouldShowAd(ctx({ now: day(10, 10) }), state)).toMatchObject({ reason: 'tooSoon' });
    expect(shouldShowAd(ctx({ now: day(10, 15) }), state)).toEqual({ show: true });
    state = recordAdShown(state, day(11));
    state = recordAdShown(state, day(12));
    state = recordAdShown(state, day(13));
    expect(state.shownCount).toBe(AD_RULES.maxPerDay);
    expect(shouldShowAd(ctx({ now: day(15) }), state)).toMatchObject({ reason: 'dailyLimit' });
    // Ertesi gün sayaç sıfırlanır
    const nextDay = new Date(2026, 11, 4, 10, 0);
    expect(shouldShowAd(ctx({ now: nextDay }), state)).toEqual({ show: true });
    expect(recordAdShown(state, nextDay).shownCount).toBe(1);
  });

  it('reklam hazır değilse göstermez', () => {
    expect(shouldShowAd(ctx({ adReady: false }), fresh)).toMatchObject({ reason: 'notReady' });
  });
});
