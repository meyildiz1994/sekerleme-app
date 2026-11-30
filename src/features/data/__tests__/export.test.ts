import { applyEvent, emptyDay } from '@/core';
import { setSessionDetails } from '@/core/day/edit';
import { at } from '@/core/test-utils';
import { exportAllData, recordConsent, saveBaby, saveDay, type AppDatabase } from '@/data';
import { createTestDb } from '@/data/test-db';

import { exportFileBase, formatDateTime, toExportJson, toSessionsCsv } from '../exportFormat';

let db: AppDatabase;

beforeEach(async () => {
  db = await createTestDb();
});

function seed() {
  const { id } = saveBaby(db, { name: 'Ada; "Minik"', birthDate: '2026-05-10', dueDate: null });
  let day = emptyDay();
  day = applyEvent(day, { type: 'morningWoke', at: at('07:00') });
  day = applyEvent(day, { type: 'putDown', at: at('09:20'), kind: 'nap', id: 'nap-1' });
  day = applyEvent(day, { type: 'fellAsleep', at: at('09:30') });
  day = applyEvent(day, { type: 'wokeUp', at: at('10:40') });
  day = applyEvent(day, { type: 'putDown', at: at('19:15'), kind: 'night', id: 'night-1' });
  saveDay(db, id, '2026-11-30', day);
  recordConsent(db, { kind: 'privacyNotice', version: 'v1', granted: true, at: at('06:00') });
  recordConsent(db, { kind: 'privacyNotice', version: 'v1', granted: false, at: at('06:30') });
}

describe('veri dışa aktarma', () => {
  it('boş cihazda boş kopya verir', () => {
    const data = exportAllData(db, at('12:00'));
    expect(data).toEqual({ exportedAt: at('12:00'), baby: null, days: [], consents: [] });
    expect(toSessionsCsv(data).split('\r\n')[0]).toBe('﻿Gün;Kayıt;Yatırma;Uykuya dalma;Uyanma;Uyku süresi (dk);Yer;Notlar');
  });

  it('JSON kopyası profil, günler, uykular ve tüm onay geçmişini içerir', () => {
    seed();
    const json = JSON.parse(toExportJson(exportAllData(db, at('12:00'))));
    expect(json.format).toBe(1);
    expect(json.baby).toEqual({ name: 'Ada; "Minik"', birthDate: '2026-05-10', dueDate: null });
    expect(json.days).toHaveLength(1);
    expect(json.days[0].date).toBe('2026-11-30');
    expect(json.days[0].sleeps).toEqual([
      { kind: 'nap', putDownAt: at('09:20').toISOString(), asleepAt: at('09:30').toISOString(), wokeAt: at('10:40').toISOString() },
      { kind: 'night', putDownAt: at('19:15').toISOString(), asleepAt: null, wokeAt: null },
    ]);
    expect(json.consents.map((c: { granted: boolean }) => c.granted)).toEqual([true, false]);
  });

  it('CSV: sabah uyanışı ve her uyku ayrı satır, süre dakika olarak', () => {
    seed();
    const lines = toSessionsCsv(exportAllData(db)).replace(/\r\n$/, '').split('\r\n');
    const d = formatDateTime(at('07:00')).split(' ')[0];
    expect(lines).toEqual([
      '﻿Gün;Kayıt;Yatırma;Uykuya dalma;Uyanma;Uyku süresi (dk);Yer;Notlar',
      `30.11.2026;Sabah uyanışı;;;${d} 07:00;;;`,
      `30.11.2026;Gündüz uykusu;${d} 09:20;${d} 09:30;${d} 10:40;70;;`,
      `30.11.2026;Gece uykusu;${d} 19:15;;;;;`,
    ]);
  });

  it('uyku yeri ve notlar JSON ve CSV\'ye yazılır', () => {
    seed();
    const { id } = saveBaby(db, { name: 'Ada', birthDate: '2026-05-10', dueDate: null });
    let day = applyEvent(emptyDay(), { type: 'morningWoke', at: at('07:00') });
    day = applyEvent(day, { type: 'putDown', at: at('13:00'), kind: 'nap', id: 'nap-2' });
    day = setSessionDetails(day, 'nap-2', { place: 'arms', tags: ['teething', 'nursing'] });
    saveDay(db, id, '2026-12-01', day);
    const data = exportAllData(db);
    const json = JSON.parse(toExportJson(data));
    expect(json.days[1].sleeps[0]).toMatchObject({ place: 'arms', tags: ['nursing', 'teething'] });
    expect(toSessionsCsv(data)).toContain(';Kucakta;Emzirerek, Diş çıkarıyor');
  });

  it('dosya adı tarihi içerir', () => {
    expect(exportFileBase(new Date(2026, 0, 5, 23, 59))).toBe('sekerleme-veriler-2026-01-05');
  });
});
