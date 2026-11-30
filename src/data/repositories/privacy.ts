import { getBaby, type Baby } from './baby';
import { listConsents, type ConsentRecord } from './consent';
import { listDays, type StoredDay } from './day';
import { babies, consents, days, sleepSessions } from '../schema';
import type { Settings } from '../settings';
import type { Tastings } from '@/core';
import type { AppDatabase } from '../types';

/**
 * "Tüm verilerimi sil" (KVKK): bebek profili, tüm günler, uyku kayıtları, onay kayıtları
 * ve ayarlar cihazdan silinir. Geri alınamaz; ekran bunu açıkça söyleyip onay ister.
 */
export function deleteAllData(db: AppDatabase, settings: Settings): void {
  db.transaction((tx) => {
    tx.delete(sleepSessions).run();
    tx.delete(days).run();
    tx.delete(babies).run();
    tx.delete(consents).run();
  });
  settings.clear();
}

export type ExportedData = {
  exportedAt: Date;
  baby: Baby | null;
  days: StoredDay[];
  consents: ConsentRecord[];
  /** Ek gıda tadım günlüğü (ayarlarda durur) */
  foodTastings?: Tastings;
};

/** KVKK veri taşınabilirliği: cihazdaki tüm kişisel veriler tek seferde */
export function exportAllData(db: AppDatabase, now = new Date()): ExportedData {
  const baby = getBaby(db);
  return {
    exportedAt: now,
    baby,
    days: baby ? listDays(db, baby.id, '0000-01-01', '9999-12-31') : [],
    consents: listConsents(db),
  };
}
