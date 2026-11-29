import { asc, desc, eq } from 'drizzle-orm';

import { consents } from '../schema';
import type { AppDatabase } from '../types';

export type ConsentKind = (typeof consents.$inferSelect)['kind'];

export type ConsentRecord = { kind: ConsentKind; version: string; granted: boolean; at: Date };

/** Onay ya da geri çekme yeni bir kayıt olarak eklenir; geçmiş korunur. */
export function recordConsent(db: AppDatabase, record: ConsentRecord): void {
  db.insert(consents).values(record).run();
}

export function getLatestConsent(db: AppDatabase, kind: ConsentKind): ConsentRecord | null {
  const row = db.select().from(consents).where(eq(consents.kind, kind)).orderBy(desc(consents.id)).limit(1).get();
  return row ? { kind: row.kind, version: row.version, granted: row.granted, at: row.at } : null;
}

/** Geçerli sürüm onaylanmış mı? Metin sürümü değişince yeniden onay istenir. */
export function hasValidConsent(db: AppDatabase, kind: ConsentKind, currentVersion: string): boolean {
  const latest = getLatestConsent(db, kind);
  return !!latest && latest.granted && latest.version === currentVersion;
}

/** Tüm onay ve geri çekme kayıtları, eskiden yeniye (veri dışa aktarma için) */
export function listConsents(db: AppDatabase): ConsentRecord[] {
  return db
    .select()
    .from(consents)
    .orderBy(asc(consents.id))
    .all()
    .map((row) => ({ kind: row.kind, version: row.version, granted: row.granted, at: row.at }));
}
