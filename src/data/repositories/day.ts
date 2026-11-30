import { and, asc, desc, eq, gte, inArray, lte } from 'drizzle-orm';

import { SLEEP_PLACES, SLEEP_TAGS, type DayLog, type SleepPlace, type SleepSession, type SleepTag } from '@/core';

import { days, sleepSessions, type StoredWaking } from '../schema';
import { createId, type AppDatabase } from '../types';

export type StoredDay = {
  id: string;
  /** Sabah uyanışının yerel tarihi, YYYY-AA-GG */
  dayKey: string;
  log: DayLog;
};

type SessionRow = typeof sleepSessions.$inferSelect;

function toSession(row: SessionRow): SleepSession {
  const session: SleepSession = { id: row.id, kind: row.kind, putDownAt: row.putDownAt, asleepAt: row.asleepAt, wokeAt: row.wokeAt };
  if (row.wakings?.length) {
    session.wakings = row.wakings.map((w) => ({
      at: new Date(w.at),
      backAsleepAt: w.backAsleepAt === null ? null : new Date(w.backAsleepAt),
    }));
  }
  if (row.place && (SLEEP_PLACES as readonly string[]).includes(row.place)) session.place = row.place as SleepPlace;
  const tags = (row.tags ?? []).filter((t): t is SleepTag => (SLEEP_TAGS as readonly string[]).includes(t));
  if (tags.length) session.tags = tags;
  return session;
}

function toWakingsColumn(session: SleepSession): StoredWaking[] | null {
  if (!session.wakings?.length) return null;
  return session.wakings.map((w) => ({ at: w.at.getTime(), backAsleepAt: w.backAsleepAt?.getTime() ?? null }));
}

function loadSessions(db: AppDatabase, dayIds: string[]): Map<string, SleepSession[]> {
  const result = new Map<string, SleepSession[]>(dayIds.map((id) => [id, []]));
  if (dayIds.length === 0) return result;
  const rows = db
    .select()
    .from(sleepSessions)
    .where(inArray(sleepSessions.dayId, dayIds))
    .orderBy(asc(sleepSessions.dayId), asc(sleepSessions.position))
    .all();
  for (const row of rows) result.get(row.dayId)?.push(toSession(row));
  return result;
}

function toStoredDays(db: AppDatabase, rows: (typeof days.$inferSelect)[]): StoredDay[] {
  const sessions = loadSessions(
    db,
    rows.map((r) => r.id),
  );
  return rows.map((row) => ({
    id: row.id,
    dayKey: row.dayKey,
    log: { morningWakeAt: row.morningWakeAt, sessions: sessions.get(row.id) ?? [] },
  }));
}

export function getDay(db: AppDatabase, babyId: string, dayKey: string): StoredDay | null {
  const row = db
    .select()
    .from(days)
    .where(and(eq(days.babyId, babyId), eq(days.dayKey, dayKey)))
    .get();
  return row ? toStoredDays(db, [row])[0] : null;
}

/** En son gün: Şimdi ekranı bununla açılır (gece uykusu ertesi sabaha kadar sürer). */
export function getLatestDay(db: AppDatabase, babyId: string): StoredDay | null {
  const row = db.select().from(days).where(eq(days.babyId, babyId)).orderBy(desc(days.dayKey)).limit(1).get();
  return row ? toStoredDays(db, [row])[0] : null;
}

/** Günlük ekranı için: iki tarih dahil, eskiden yeniye */
export function listDays(db: AppDatabase, babyId: string, fromKey: string, toKey: string): StoredDay[] {
  const rows = db
    .select()
    .from(days)
    .where(and(eq(days.babyId, babyId), gte(days.dayKey, fromKey), lte(days.dayKey, toKey)))
    .orderBy(asc(days.dayKey))
    .all();
  return toStoredDays(db, rows);
}

/**
 * Günü olduğu gibi kaydeder. Kayıtlar her değişiklikte (yeni olay, düzeltme, geri alma)
 * çekirdekteki saf fonksiyonlarla hesaplanıp bütün olarak yazılır; bir gün en fazla birkaç
 * düzine satır olduğu için oturumları silip yeniden eklemek hem basit hem güvenli.
 */
export function saveDay(db: AppDatabase, babyId: string, dayKey: string, log: DayLog, now = new Date()): StoredDay {
  return db.transaction((tx) => {
    const existing = tx
      .select({ id: days.id })
      .from(days)
      .where(and(eq(days.babyId, babyId), eq(days.dayKey, dayKey)))
      .get();
    const id = existing?.id ?? createId('day');
    if (existing) {
      tx.update(days).set({ morningWakeAt: log.morningWakeAt, updatedAt: now }).where(eq(days.id, id)).run();
      tx.delete(sleepSessions).where(eq(sleepSessions.dayId, id)).run();
    } else {
      tx.insert(days)
        .values({ id, babyId, dayKey, morningWakeAt: log.morningWakeAt, createdAt: now, updatedAt: now })
        .run();
    }
    if (log.sessions.length > 0) {
      tx.insert(sleepSessions)
        .values(
          log.sessions.map((s, position) => ({
            ...s,
            wakings: toWakingsColumn(s),
            place: s.place ?? null,
            tags: s.tags?.length ? s.tags : null,
            dayId: id,
            position,
          })),
        )
        .run();
    }
    return { id, dayKey, log };
  });
}

export function deleteDay(db: AppDatabase, babyId: string, dayKey: string): void {
  db.delete(days)
    .where(and(eq(days.babyId, babyId), eq(days.dayKey, dayKey)))
    .run();
}
