import { applyEvent, emptyDay, type DayEvent, type DayLog } from '../day/day';
import { bundledSleepPlan } from '../plan/default-plan';
import { selectBand, WAKE_WINDOW_OFFSETS, withWakeWindowOffset } from '../plan/plan';
import { buildNotifications, computeNow, DEFAULT_NOTIFICATION_PREFS } from '../schedule/schedule';
import { addMinutes, atLocalTime } from '../time';
import { at, hhmm } from '../test-utils';

const band6m = selectBand(bundledSleepPlan, 6);
const run = (events: DayEvent[], day: DayLog = emptyDay()) => events.reduce(applyEvent, day);

describe('computeNow: 6 aylık bebek (örnek veri, bant m6)', () => {
  const morning = run([{ type: 'morningWoke', at: at('07:00') }]);

  it('sabah uyanışı yoksa önce onu ister, ama plan ve akşam yatışı yine dolu', () => {
    const state = computeNow(emptyDay(), band6m, at('06:30'));
    expect(state.next.type).toBe('logMorningWake');
    expect(state.plan.isEstimate).toBe(true);
    expect(state.plan.naps.length).toBeGreaterThan(0);
    expect(state.plan.bedtime.target).toBeInstanceOf(Date);
  });

  it('sabah 07:00 uyanınca 1. uyku için yatırma zamanını verir', () => {
    const state = computeNow(morning, band6m, at('08:52'));
    // Uyanıklık 135 dk (kısalmaz), en fazla +30 dk → 09:15, aralık 09:15–09:45
    expect(state.next).toMatchObject({ type: 'nextNap', napIndex: 1, minutesUntil: 23 });
    if (state.next.type === 'nextNap') {
      expect(hhmm(state.next.target)).toBe('09:15');
      expect(hhmm(state.next.windowStart)).toBe('09:15');
      expect(hhmm(state.next.windowEnd)).toBe('09:45');
    }
  });

  it('gündüz uykusunda en geç uyandırma saatini verir', () => {
    const day = run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'putDown', at: at('09:10'), kind: 'nap', id: 'n1' },
      { type: 'fellAsleep', at: at('09:20') },
    ]);
    const state = computeNow(day, band6m, at('10:00'));
    expect(state.next).toMatchObject({ type: 'napInProgress', napIndex: 1 });
    if (state.next.type === 'napInProgress') {
      // 6 ayda 1. uyku en fazla 1,5 saat: 09:20 + 1:30 = 10:50
      expect(hhmm(state.next.wakeBy)).toBe('10:50');
      expect(state.next.minutesUntilWakeBy).toBe(50);
    }
  });

  it('gerçek kayıtlara göre sonraki uyku saatini yeniden hesaplar', () => {
    const day = run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'putDown', at: at('09:10'), kind: 'nap', id: 'n1' },
      { type: 'fellAsleep', at: at('09:20') },
      { type: 'wokeUp', at: at('10:40') },
    ]);
    const state = computeNow(day, band6m, at('11:00'));
    // 6 ayda 1. uykudan sonra 2 sa 15 dk uyanıklık → 10:40 + 2:15 = 12:55
    expect(state.next).toMatchObject({ type: 'nextNap', napIndex: 2 });
    if (state.next.type === 'nextNap') expect(hhmm(state.next.target)).toBe('12:55');
  });

  it('kalan uyku sığmıyorsa sıradaki adım akşam yatışıdır ve yatış aralık içindedir', () => {
    const day = run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'putDown', at: at('09:15'), kind: 'nap', id: 'n1' },
      { type: 'fellAsleep', at: at('09:15') },
      { type: 'wokeUp', at: at('10:30') },
      { type: 'putDown', at: at('13:15'), kind: 'nap', id: 'n2' },
      { type: 'fellAsleep', at: at('13:20') },
      { type: 'wokeUp', at: at('14:50') },
      { type: 'putDown', at: at('17:20'), kind: 'nap', id: 'n3' },
      { type: 'fellAsleep', at: at('17:20') },
      { type: 'wokeUp', at: at('17:50') },
    ]);
    const state = computeNow(day, band6m, at('18:00'));
    expect(state.next.type).toBe('bedtime');
    const bed = state.plan.bedtime.target;
    expect(bed >= atLocalTime(bed, band6m.bedtime.earliest)).toBe(true);
    expect(bed <= atLocalTime(bed, band6m.bedtime.latest)).toBe(true);
  });

  it('kısa uykudan sonra bekleme zamanlayıcısını önerir', () => {
    const day = run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'putDown', at: at('09:15'), kind: 'nap', id: 'n1' },
      { type: 'fellAsleep', at: at('09:20') },
      { type: 'wokeUp', at: at('09:45') },
    ]);
    const state = computeNow(day, band6m, at('09:47'), { shortNapWaitMin: 10 });
    expect(state.shortNapWait).toMatchObject({ napIndex: 1, napMinutes: 25 });
    expect(hhmm(state.shortNapWait!.until)).toBe('09:55');

    // Bekleme süresi geçince öneri kalkar
    expect(computeNow(day, band6m, at('09:56')).shortNapWait).toBeNull();
  });

  it('gece uykusu başladıysa yeni aksiyon önermez', () => {
    const day = run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'putDown', at: at('19:00'), kind: 'night', id: 'night' },
    ]);
    const state = computeNow(day, band6m, at('19:05'));
    expect(state.next.type).toBe('nightSleep');
    expect(hhmm(state.plan.bedtime.target)).toBe('19:00');
  });
});

describe('buildNotifications', () => {
  const morning = run([{ type: 'morningWoke', at: at('07:00') }]);

  it('yatırma zamanından 10 dk önce ve akşam yatışından 15 dk önce bildirim kurar', () => {
    const now = at('08:00');
    const list = buildNotifications(computeNow(morning, band6m, now), now);
    const putDown = list.find((n) => n.kind === 'putDownSoon');
    const bedtime = list.find((n) => n.kind === 'bedtimeSoon');
    expect(putDown && hhmm(putDown.fireAt)).toBe('09:05');
    expect(bedtime).toBeDefined();
    expect(list.every((n) => n.fireAt > now)).toBe(true);
  });

  it('aynı durum için kimlikler değişmez', () => {
    const a = buildNotifications(computeNow(morning, band6m, at('08:00')), at('08:00'));
    const b = buildNotifications(computeNow(morning, band6m, at('08:10')), at('08:10'));
    expect(a.map((n) => n.id)).toEqual(b.map((n) => n.id));
  });

  it('uyurken "uyandırma zamanı" bildirimi kurar', () => {
    const day = run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'fellAsleep', at: at('09:20'), id: 'n1' },
    ]);
    const now = at('09:30');
    const wake = buildNotifications(computeNow(day, band6m, now), now).find((n) => n.kind === 'wakeUpDue');
    expect(wake && hhmm(wake.fireAt)).toBe('10:50');
  });

  it('kapatılan bildirim türünü kurmaz, geçmiş saate kurmaz', () => {
    const now = at('09:10');
    const list = buildNotifications(computeNow(morning, band6m, now), now, {
      ...DEFAULT_NOTIFICATION_PREFS,
      enabled: {
        putDownSoon: true,
        wakeUpDue: true,
        bedtimeSoon: false,
        shortNapRetry: true,
        forgotLog: false,
        feedBeforeSleep: false,
        activityBeforeSleep: false,
      },
    });
    // 09:05 geçti (1. uyku kurulmaz), yatış kapalı; sonraki uykular kurulur
    expect(list.every((n) => n.kind === 'putDownSoon' && n.fireAt > now)).toBe(true);
    expect(list.some((n) => n.params.napIndex === 1)).toBe(false);
    expect(list.length).toBeGreaterThan(0);
  });

  it('"Uyandı" girilmese de sonraki uykuların ve yatışın hatırlatmaları kurulu kalır', () => {
    const napping = run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'putDown', at: at('09:10'), kind: 'nap', id: 'n1' },
      { type: 'fellAsleep', at: at('09:20') },
    ]);
    const now = at('09:30');
    const list = buildNotifications(computeNow(napping, band6m, now), now);
    const later = list.filter((n) => n.kind === 'putDownSoon');
    expect(later.length).toBeGreaterThan(0);
    expect(later.every((n) => (n.params.napIndex ?? 0) >= 2)).toBe(true);
    expect(list.some((n) => n.kind === 'feedBeforeSleep' && n.params.napIndex === 2)).toBe(true);
    expect(list.some((n) => n.kind === 'feedBeforeSleep' && n.params.bedtime)).toBe(true);
    expect(list.some((n) => n.kind === 'bedtimeSoon')).toBe(true);
  });

  it('kayıt unutulmuş olabilecek anlar için hatırlatma kurar', () => {
    const forgot = (day: DayLog, now: Date) =>
      buildNotifications(computeNow(day, band6m, now), now).find((n) => n.kind === 'forgotLog');

    // Uyanık: önerilen aralığın sonundan 1 saat sonra
    const awake = forgot(morning, at('08:00'));
    const next = computeNow(morning, band6m, at('08:00')).next;
    expect(awake?.params.reason).toBe('noNapLogged');
    expect(next.type === 'nextNap' && awake?.fireAt.getTime()).toBe(
      next.type === 'nextNap' && next.windowEnd.getTime() + 60 * 60_000,
    );

    // Yatırıldı ama "Uyudu" yok: 45 dk sonra
    const settling = run([{ type: 'putDown', at: at('09:10'), kind: 'nap', id: 'n1' }], morning);
    const s = forgot(settling, at('09:15'));
    expect(s?.params.reason).toBe('stillSettling');
    expect(s && hhmm(s.fireAt)).toBe('09:55');

    // Uyuyor: uyandırma saatinden 1 saat sonra
    const napping = run([{ type: 'fellAsleep', at: at('09:20') }], settling);
    const n = forgot(napping, at('09:30'));
    expect(n?.params.reason).toBe('stillNapping');
    const wake = buildNotifications(computeNow(napping, band6m, at('09:30')), at('09:30')).find(
      (x) => x.kind === 'wakeUpDue',
    );
    expect(n && wake && n.fireAt.getTime() - wake.fireAt.getTime()).toBe(60 * 60_000);
  });

  it('gün başlamadıysa sabah uyandırma ve uyanışı kaydet hatırlatmalarını kurar', () => {
    const now = at('06:00');
    const state = computeNow(emptyDay(), band6m, now);
    const list = buildNotifications(state, now);
    expect(list.map((n) => n.kind)).toEqual(['wakeUpDue', 'forgotLog']);
    // Planlanan sabah saati en geç saattir (m6: 07:00)
    expect(hhmm(list[0].fireAt)).toBe('07:00');
    expect(list[0].params.morning).toBe(true);
    expect(list[1].params.reason).toBe('noMorningLog');
    expect(list[1].fireAt.getTime() - state.plan.dayStart.getTime()).toBe(60 * 60_000);
  });

  it('gece uykusundayken ertesi sabah için tek hatırlatma kurar', () => {
    const day = run([
      { type: 'morningWoke', at: at('07:00') },
      { type: 'putDown', at: at('19:00'), kind: 'night', id: 'night' },
    ]);
    const now = at('19:05');
    const list = buildNotifications(computeNow(day, band6m, now), now);
    expect(list.map((n) => n.kind)).toEqual(['wakeUpDue', 'forgotLog']);
    // Ertesi sabah en geç 07:00'de uyandırma hatırlatması
    expect(list[0].fireAt.getTime() - at('07:00').getTime()).toBe(24 * 60 * 60_000);
    expect(list[0].id).toBe('wakeUpDue:2026-12-01:morning');
    expect(list[1].params.reason).toBe('noMorningLog');
    expect(list[1].fireAt.getTime() - at('07:00').getTime()).toBe(25 * 60 * 60_000);
  });

  it('kayıt unutma hatırlatması kapalıysa sabah hatırlatması da kurulmaz', () => {
    const now = at('06:00');
    const prefs = {
      ...DEFAULT_NOTIFICATION_PREFS,
      enabled: { ...DEFAULT_NOTIFICATION_PREFS.enabled, forgotLog: false },
    };
    expect(buildNotifications(computeNow(emptyDay(), band6m, now), now, prefs).map((n) => n.kind)).toEqual([
      'wakeUpDue',
    ]);
  });
});

describe('her yaş bandında "ideal gün" simülasyonu', () => {
  const cases = bundledSleepPlan.bands.flatMap((b) => [30, 90].map((offset) => [b.id, offset, b] as const));
  it.each(cases)(
    '%s, en erken uyanıştan %i dk sonra: uyku sayısı aralıkta, akşam yatışı dolu ve aralık içinde',
    (_id, offset, band) => {
      const wake = addMinutes(atLocalTime(at('00:00'), band.morningWake.earliest), offset);
      let day = applyEvent(emptyDay(), { type: 'morningWoke', at: wake });
      let now = addMinutes(wake, 1);

      for (let guard = 0; guard < 10; guard++) {
        const state = computeNow(day, band, now);
        if (state.next.type !== 'nextNap') break;
        const planned = state.plan.naps.find((n) => n.index === (state.next as { napIndex: number }).napIndex)!;
        day = applyEvent(day, { type: 'fellAsleep', at: planned.target, id: `n${planned.index}` });
        day = applyEvent(day, { type: 'wokeUp', at: planned.expectedWake });
        now = addMinutes(planned.expectedWake, 1);
      }

      const final = computeNow(day, band, now);
      expect(final.next.type).toBe('bedtime');
      const napCount = day.sessions.length;
      expect(napCount).toBeGreaterThanOrEqual(band.napCount.min);
      expect(napCount).toBeLessThanOrEqual(band.napCount.max);

      const bed = final.plan.bedtime.target;
      expect(bed >= atLocalTime(bed, band.bedtime.earliest)).toBe(true);
      expect(bed <= atLocalTime(bed, band.bedtime.latest)).toBe(true);

      // Son uyanıştan yatışa kadar süre, önerilen uyanıklık aralığından en fazla 15 dk sapar
      const lastWake = day.sessions.at(-1)?.wokeAt ?? day.morningWakeAt!;
      const gap = (bed.getTime() - lastWake.getTime()) / 60_000;
      expect(gap).toBeGreaterThanOrEqual(band.bedtimeWakeWindowMin.min - 15);
      expect(gap).toBeLessThanOrEqual(band.bedtimeWakeWindowMin.max + 15);
    },
  );
});

describe('uyanıklık pencereleri (test kullanıcısı geri bildirimi)', () => {
  it('9 aylıkta 11:26 uyanışından sonra 2. uyku 3,5 saat sonra: 14:55 (eğitmen tablosu)', () => {
    const band = selectBand(bundledSleepPlan, 9);
    const day = run([
      { type: 'morningWoke', at: at('06:50') },
      { type: 'putDown', at: at('09:50'), kind: 'nap', id: 'n1' },
      { type: 'fellAsleep', at: at('10:00') },
      { type: 'wokeUp', at: at('11:26') },
    ]);
    const state = computeNow(day, band, at('11:30'));
    expect(state.next).toMatchObject({ type: 'nextNap', napIndex: 2 });
    if (state.next.type === 'nextNap') expect(hhmm(state.next.target)).toBe('14:55');
  });

  it('pencereler gün içinde uzar ve yaşla birlikte kısalmaz', () => {
    for (const band of bundledSleepPlan.bands) {
      const mids = [...band.wakeWindowsMin, band.bedtimeWakeWindowMin].map((r) => r.min + r.max);
      for (let i = 1; i < mids.length; i++) expect(mids[i]).toBeGreaterThanOrEqual(mids[i - 1]);
    }
    // 3. aydan itibaren eğitmen tablosu; 0–3 ay eski verisiyle aralarında kopukluk var (Emre'ye soruldu)
    const sorted = [...bundledSleepPlan.bands]
      .filter((b) => b.ageMonths.from >= 3)
      .sort((a, b) => a.ageMonths.from - b.ageMonths.from);
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].wakeWindowsMin[0].min).toBeGreaterThanOrEqual(sorted[i - 1].wakeWindowsMin[0].min);
    }
  });

  it('ebeveynin farkı tüm pencerelere eklenir', () => {
    const band = selectBand(bundledSleepPlan, 9);
    const longer = withWakeWindowOffset(band, 15);
    expect(longer.wakeWindowsMin[1]).toEqual({
      min: band.wakeWindowsMin[1].min + 15,
      max: band.wakeWindowsMin[1].max + 15,
    });
    expect(longer.bedtimeWakeWindowMin.min).toBe(band.bedtimeWakeWindowMin.min + 15);
    expect(withWakeWindowOffset(band, 0)).toBe(band);
  });
});

describe('akıllı hatırlatmalar (premium)', () => {
  const band9 = selectBand(bundledSleepPlan, 9);

  it('uykudan 45 dk önce beslenme (yarım saat önce bitsin), 30 dk önce hareket hatırlatması kurar; gece yatışı için de', () => {
    const day = run([{ type: 'morningWoke', at: at('07:00') }]);
    const now = at('07:05');
    const list = buildNotifications(computeNow(day, band9, now), now);
    // 9 ay: 07:00 + 3 sa = 10:00 → beslenme 09:15, hareket 09:30
    const nap = list.filter((n) => n.id.endsWith(':nap1') && n.kind !== 'putDownSoon' && n.kind !== 'forgotLog');
    expect(nap.map((n) => [n.kind, hhmm(n.fireAt)])).toEqual([
      ['feedBeforeSleep', '09:15'],
      ['activityBeforeSleep', '09:30'],
    ]);
    expect(nap[0].params).toMatchObject({ napIndex: 1, leadMin: 45 });
    const bed = list.filter((n) => n.id.endsWith(':bed') && n.kind !== 'bedtimeSoon');
    expect(bed.map((n) => n.kind)).toEqual(['feedBeforeSleep', 'activityBeforeSleep']);
    expect(bed[0].params.bedtime).toBe(true);
  });

  it('uyanış saati değişince saatler yeniden hesaplanır, kimlik aynı kalır', () => {
    const now = at('07:40');
    const a = buildNotifications(computeNow(run([{ type: 'morningWoke', at: at('07:00') }]), band9, now), now);
    const b = buildNotifications(computeNow(run([{ type: 'morningWoke', at: at('07:30') }]), band9, now), now);
    const feedA = a.find((n) => n.kind === 'feedBeforeSleep' && n.id.endsWith(':nap1'));
    const feedB = b.find((n) => n.kind === 'feedBeforeSleep' && n.id.endsWith(':nap1'));
    expect(feedA?.id).toBe(feedB?.id);
    expect(hhmm(feedA!.fireAt)).toBe('09:15');
    expect(hhmm(feedB!.fireAt)).toBe('09:45');
  });

  it('süreler ayarlardan değişir ve tür kapatılabilir', () => {
    const day = run([{ type: 'morningWoke', at: at('07:00') }]);
    const now = at('07:05');
    const list = buildNotifications(computeNow(day, band9, now), now, {
      ...DEFAULT_NOTIFICATION_PREFS,
      feedLeadMin: 90,
      enabled: { ...DEFAULT_NOTIFICATION_PREFS.enabled, activityBeforeSleep: false },
    });
    expect(list.some((n) => n.kind === 'activityBeforeSleep')).toBe(false);
    expect(hhmm(list.find((n) => n.kind === 'feedBeforeSleep')!.fireAt)).toBe('08:30');
  });
});

describe('Emre\'nin kuralları (2026-11-30)', () => {
  it.each(bundledSleepPlan.bands.map((b) => [b.id, b] as const))(
    '%s: uyanıklık önerilen süreden kısa olmaz, en fazla 30 dk uzar',
    (_id, band) => {
      for (const r of [...band.wakeWindowsMin, band.bedtimeWakeWindowMin]) expect(r.max - r.min).toBe(30);
      const state = computeNow(run([{ type: 'morningWoke', at: at(band.morningWake.latest) }]), band, at(band.morningWake.latest));
      if (state.next.type === 'nextNap') {
        const minutes = (state.next.target.getTime() - at(band.morningWake.latest).getTime()) / 60_000;
        expect(minutes).toBeGreaterThanOrEqual(band.wakeWindowsMin[0].min);
      }
    },
  );

  it('ebeveyn ayarı uyanıklığı kısaltamaz', () => {
    expect(Math.min(...WAKE_WINDOW_OFFSETS)).toBe(0);
  });
});
