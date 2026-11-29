import { babies, consents, days, sleepSessions } from '../schema';
import type { Settings } from '../settings';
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
