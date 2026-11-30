import { applyEvent, emptyDay, type DayLog } from '@/core';
import { setSessionDetails } from '@/core/day/edit';
import { at } from '@/core/test-utils';

import {
  deleteAllData,
  deleteDay,
  getBaby,
  getDay,
  getLatestConsent,
  getLatestDay,
  hasValidConsent,
  listDays,
  recordConsent,
  saveBaby,
  saveDay,
  toBirthInfo,
  type AppDatabase,
} from '..';
import { babies, consents, days, sleepSessions } from '../schema';
import { DEFAULT_NOTIFICATION_PREFS } from '@/core';
import { BUNDLED_GUIDE } from '@/content/guide';

import { createSettings } from '../settings';
import { createMemoryStore, createTestDb } from '../test-db';

let db: AppDatabase;

beforeEach(async () => {
  db = await createTestDb();
});

function sampleDay(): DayLog {
  let day = emptyDay();
  day = applyEvent(day, { type: 'morningWoke', at: at('07:00') });
  day = applyEvent(day, { type: 'putDown', at: at('09:20'), kind: 'nap', id: 'nap-1' });
  day = applyEvent(day, { type: 'fellAsleep', at: at('09:30') });
  day = applyEvent(day, { type: 'wokeUp', at: at('10:40') });
  // Arabada uyudu: "Yatırdım" olmadan
  day = applyEvent(day, { type: 'fellAsleep', at: at('13:30'), id: 'nap-2' });
  day = applyEvent(day, { type: 'wokeUp', at: at('14:15') });
  day = applyEvent(day, { type: 'putDown', at: at('19:15'), kind: 'night', id: 'night-1' });
  return day;
}

describe('bebek profili', () => {
  it('ilk kayıtta oluşturur, sonra aynı kaydı günceller', () => {
    expect(getBaby(db)).toBeNull();
    const created = saveBaby(db, { name: 'Ada', birthDate: '2026-05-10', dueDate: null });
    const updated = saveBaby(db, { name: 'Ada', birthDate: '2026-05-10', dueDate: '2026-06-01' });
    expect(updated.id).toBe(created.id);
    expect(getBaby(db)).toEqual(updated);
    expect(db.select().from(babies).all()).toHaveLength(1);
    expect(toBirthInfo(updated)).toEqual({ birthDate: '2026-05-10', dueDate: '2026-06-01' });
  });

  it('hatalı tarih biçimini reddeder', () => {
    expect(() => saveBaby(db, { name: '', birthDate: '10.05.2026', dueDate: null })).toThrow();
  });
});

describe('günler ve uyku kayıtları', () => {
  let babyId: string;
  beforeEach(() => {
    babyId = saveBaby(db, { name: '', birthDate: '2026-05-10', dueDate: null }).id;
  });

  it('günü kaydedip aynen geri okur (sıra ve boş alanlar dahil)', () => {
    const log = sampleDay();
    saveDay(db, babyId, '2026-11-30', log);
    expect(getDay(db, babyId, '2026-11-30')?.log).toEqual(log);
  });

  it('düzeltme sonrası tekrar kaydetmek eski oturumları bırakmaz', () => {
    const log = sampleDay();
    saveDay(db, babyId, '2026-11-30', log);
    // Gece yatırma geri alındı ve ikinci uyku silindi
    const edited: DayLog = { ...log, sessions: log.sessions.slice(0, 1) };
    const first = saveDay(db, babyId, '2026-11-30', edited);
    expect(getDay(db, babyId, '2026-11-30')?.log).toEqual(edited);
    expect(db.select().from(sleepSessions).all()).toHaveLength(1);
    expect(getDay(db, babyId, '2026-11-30')?.id).toBe(first.id);
  });

  it('en son günü ve tarih aralığını döner', () => {
    saveDay(db, babyId, '2026-11-28', sampleDay());
    saveDay(db, babyId, '2026-11-30', emptyDay());
    saveDay(db, babyId, '2026-11-29', sampleDay());
    expect(getLatestDay(db, babyId)?.dayKey).toBe('2026-11-30');
    expect(listDays(db, babyId, '2026-11-29', '2026-11-30').map((d) => d.dayKey)).toEqual(['2026-11-29', '2026-11-30']);
  });

  it('gün silinince uyku kayıtları da silinir', () => {
    saveDay(db, babyId, '2026-11-30', sampleDay());
    deleteDay(db, babyId, '2026-11-30');
    expect(getDay(db, babyId, '2026-11-30')).toBeNull();
    expect(db.select().from(sleepSessions).all()).toHaveLength(0);
  });
});

describe('onay kayıtları (KVKK)', () => {
  it('en son kayıt geçerlidir, metin sürümü değişince yeniden onay gerekir', () => {
    expect(hasValidConsent(db, 'privacyNotice', 'v1')).toBe(false);
    recordConsent(db, { kind: 'privacyNotice', version: 'v1', granted: true, at: at('08:00') });
    expect(hasValidConsent(db, 'privacyNotice', 'v1')).toBe(true);
    expect(hasValidConsent(db, 'privacyNotice', 'v2')).toBe(false);

    recordConsent(db, { kind: 'privacyNotice', version: 'v1', granted: false, at: at('09:00') });
    expect(hasValidConsent(db, 'privacyNotice', 'v1')).toBe(false);
    expect(getLatestConsent(db, 'privacyNotice')).toEqual({
      kind: 'privacyNotice',
      version: 'v1',
      granted: false,
      at: at('09:00'),
    });
    expect(db.select().from(consents).all()).toHaveLength(2);
  });
});

describe('ayarlar', () => {
  it('tema tercihini saklar, bozuk değeri yok sayar', () => {
    const store = createMemoryStore();
    const settings = createSettings(store);
    expect(settings.getThemePreference()).toBeNull();
    settings.setThemePreference('light');
    expect(createSettings(store).getThemePreference()).toBe('light');
    store.setItemSync('settings.themePreference', 'mor');
    expect(settings.getThemePreference()).toBeNull();
  });

  it('bildirim tercihlerini saklar, bozuk değerde varsayılana döner', () => {
    const store = createMemoryStore();
    const settings = createSettings(store);
    expect(settings.getNotificationPrefs()).toEqual(DEFAULT_NOTIFICATION_PREFS);
    const changed = { ...DEFAULT_NOTIFICATION_PREFS, bedtimeLeadMin: 30 };
    settings.setNotificationPrefs(changed);
    expect(createSettings(store).getNotificationPrefs()).toEqual(changed);
    store.setItemSync('settings.notificationPrefs', '{bozuk');
    expect(settings.getNotificationPrefs()).toEqual(DEFAULT_NOTIFICATION_PREFS);
  });

  it('eski sürümden kalan tercihleri korur, yeni hatırlatmayı açık sayar', () => {
    const store = createMemoryStore();
    const old = {
      enabled: { putDownSoon: false, wakeUpDue: true, bedtimeSoon: true, shortNapRetry: true },
      putDownLeadMin: 5,
      bedtimeLeadMin: 30,
    };
    store.setItemSync('settings.notificationPrefs', JSON.stringify(old));
    expect(createSettings(store).getNotificationPrefs()).toEqual({
      ...old,
      feedLeadMin: 60,
      activityLeadMin: 30,
      enabled: { ...old.enabled, forgotLog: true, feedBeforeSleep: true, activityBeforeSleep: true },
    });
  });
});

describe('uyku eğitimi durumu', () => {
  it('kaydedilir, okunur, bozuk veri yok sayılır', () => {
    const store = createMemoryStore();
    const settings = createSettings(store);
    expect(settings.getTraining()).toBeNull();
    const state = {
      method: 'chair' as const,
      startDayKey: '2026-12-01',
      extraDays: 2,
      pausedDays: 0,
      pausedSince: null,
      done: { '1': ['tam-rutin'] },
      morning: { '2026-12-02': { fallAsleepMin: 20 as const, wakings: 1 } },
    };
    settings.setTraining(state);
    expect(createSettings(store).getTraining()).toEqual(state);
    store.setItemSync('training.state', '{"method":"uçmak"}');
    expect(createSettings(store).getTraining()).toBeNull();
    settings.setTraining(null);
    expect(createSettings(store).getTraining()).toBeNull();
  });
});

describe('rehber paketi önbelleği', () => {
  it('geçerli paketi saklar, bozuk kaydı yok sayar, kontrol zamanını tutar', () => {
    const store = createMemoryStore();
    const settings = createSettings(store);
    expect(settings.getGuidePack()).toBeNull();
    expect(settings.getGuideCheckedAt()).toBeNull();
    settings.setGuidePack(BUNDLED_GUIDE);
    settings.setGuideCheckedAt(1234);
    expect(createSettings(store).getGuidePack()).toEqual(BUNDLED_GUIDE);
    expect(createSettings(store).getGuideCheckedAt()).toBe(1234);
    store.setItemSync('content.guidePack', '{"format":1');
    expect(settings.getGuidePack()).toBeNull();
    store.setItemSync('content.guideCheckedAt', 'dün');
    expect(settings.getGuideCheckedAt()).toBeNull();
  });
});

describe('tüm verilerimi sil', () => {
  it('cihazdaki her şeyi temizler', () => {
    const store = createMemoryStore();
    const settings = createSettings(store);
    const { id } = saveBaby(db, { name: 'Ada', birthDate: '2026-05-10', dueDate: null });
    saveDay(db, id, '2026-11-30', sampleDay());
    recordConsent(db, { kind: 'healthData', version: 'v1', granted: true, at: at('08:00') });
    settings.setThemePreference('light');
    settings.setNotificationPrefs(DEFAULT_NOTIFICATION_PREFS);
    settings.setGuidePack(BUNDLED_GUIDE);

    deleteAllData(db, settings);

    expect(db.select().from(babies).all()).toHaveLength(0);
    expect(db.select().from(days).all()).toHaveLength(0);
    expect(db.select().from(sleepSessions).all()).toHaveLength(0);
    expect(db.select().from(consents).all()).toHaveLength(0);
    expect(store.data.size).toBe(0);
  });
});

describe('gece uyanmaları kaydı', () => {
  it('uyanmalar kaydedilip aynen geri okunur', () => {
    const baby = saveBaby(db, { name: 'Ada', birthDate: '2026-05-10', dueDate: null });
    let day = applyEvent(sampleDay(), { type: 'fellAsleep', at: at('19:30') });
    day = applyEvent(day, { type: 'nightWoke', at: at('23:00') });
    day = applyEvent(day, { type: 'backAsleep', at: at('23:25') });
    day = applyEvent(day, { type: 'nightWoke', at: at('04:00', 1) });
    saveDay(db, baby.id, '2026-11-30', day);
    const night = getDay(db, baby.id, '2026-11-30')?.log.sessions.at(-1);
    expect(night?.wakings).toEqual([
      { at: at('23:00'), backAsleepAt: at('23:25') },
      { at: at('04:00', 1), backAsleepAt: null },
    ]);
    const nap = getDay(db, baby.id, '2026-11-30')?.log.sessions[0];
    expect(nap?.wakings).toBeUndefined();
  });
});

describe('uyku yeri ve etiketler kaydı', () => {
  it('yer ve etiketler kaydedilip aynen geri okunur', () => {
    const baby = saveBaby(db, { name: 'Ada', birthDate: '2026-05-10', dueDate: null });
    const base = sampleDay();
    const id = base.sessions[0].id;
    const day = setSessionDetails(base, id, { place: 'stroller', tags: ['vaccine'] });
    saveDay(db, baby.id, '2026-11-30', day);
    const back = getDay(db, baby.id, '2026-11-30')?.log.sessions;
    expect(back?.[0]).toMatchObject({ place: 'stroller', tags: ['vaccine'] });
    expect(back?.at(-1)?.place).toBeUndefined();
    expect(back?.at(-1)?.tags).toBeUndefined();
  });
});

describe('ses kayıtları listesi', () => {
  it('kayıtları saklar, bozuk girdileri atlar, tümünü sil ile temizlenir', () => {
    const store = createMemoryStore();
    const settings = createSettings(store);
    expect(settings.getRecordings()).toEqual([]);
    const rec = { id: 'abc-12', title: 'Benim ninnim 1', createdAt: 1, durationSec: 42 };
    settings.setRecordings([rec]);
    expect(createSettings(store).getRecordings()).toEqual([rec]);
    store.setItemSync('music.recordings', JSON.stringify([rec, { id: '../kötü', title: '' }]));
    expect(settings.getRecordings()).toEqual([rec]);
    store.setItemSync('music.recordings', '{bozuk');
    expect(settings.getRecordings()).toEqual([]);
    settings.setRecordings([rec]);
    settings.clear();
    expect(settings.getRecordings()).toEqual([]);
  });
});
