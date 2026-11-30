/**
 * Cihazdaki SQLite tabloları (Drizzle şeması).
 *
 * Şema değişince `npm run db:generate` ile yeni migration üretilir; elle SQL yazılmaz.
 * Zamanlar milisaniye cinsinden tamsayı olarak tutulur, Drizzle bunları Date'e çevirir.
 * Az veri ilkesi (KVKK): yalnızca uygulamanın hesap yapması için gereken alanlar var.
 */
import { index, integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

const timestamp = (name: string) => integer(name, { mode: 'timestamp_ms' });

export type StoredWaking = { at: number; backAsleepAt: number | null };

export const babies = sqliteTable('babies', {
  id: text('id').primaryKey(),
  /** Takma ad da olabilir; zorunlu değil */
  name: text('name').notNull().default(''),
  /** Yerel tarih, YYYY-AA-GG */
  birthDate: text('birth_date').notNull(),
  /** Erken doğumda beklenen doğum tarihi (düzeltilmiş yaş için), YYYY-AA-GG */
  dueDate: text('due_date'),
  createdAt: timestamp('created_at').notNull(),
  updatedAt: timestamp('updated_at').notNull(),
});

/** Bir "gün" sabah uyanışıyla başlar; anahtar o sabahın yerel tarihidir. */
export const days = sqliteTable(
  'days',
  {
    id: text('id').primaryKey(),
    babyId: text('baby_id')
      .notNull()
      .references(() => babies.id, { onDelete: 'cascade' }),
    dayKey: text('day_key').notNull(),
    morningWakeAt: timestamp('morning_wake_at'),
    createdAt: timestamp('created_at').notNull(),
    updatedAt: timestamp('updated_at').notNull(),
  },
  (t) => [uniqueIndex('days_baby_day_key').on(t.babyId, t.dayKey)],
);

export const sleepSessions = sqliteTable(
  'sleep_sessions',
  {
    /** Gün içinde benzersiz (ör. "nap-1"); tam anahtar gün + id */
    id: text('id').notNull(),
    dayId: text('day_id')
      .notNull()
      .references(() => days.id, { onDelete: 'cascade' }),
    /** Gün içindeki sıra */
    position: integer('position').notNull(),
    kind: text('kind', { enum: ['nap', 'night'] }).notNull(),
    putDownAt: timestamp('put_down_at'),
    asleepAt: timestamp('asleep_at'),
    wokeAt: timestamp('woke_at'),
    /** Gece uyanmaları (sadece gece uykusunda), epoch ms: [{ at, backAsleepAt }] */
    wakings: text('wakings', { mode: 'json' }).$type<StoredWaking[]>(),
    /** İsteğe bağlı uyku yeri (ör. "bed", "arms") */
    place: text('place'),
    /** İsteğe bağlı etiketler (ör. ["nursing"]) */
    tags: text('tags', { mode: 'json' }).$type<string[]>(),
  },
  (t) => [primaryKey({ columns: [t.dayId, t.id] }), index('sleep_sessions_day').on(t.dayId, t.position)],
);

/**
 * Açık rıza ve aydınlatma metni kayıtları (KVKK). Silinmez, yeni kayıt eklenir;
 * en son kayıt geçerlidir. "Tüm verilerimi sil" bu tabloyu da temizler.
 */
export const consents = sqliteTable(
  'consents',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    kind: text('kind', { enum: ['privacyNotice', 'healthData', 'ads'] }).notNull(),
    /** Onaylanan metnin sürümü */
    version: text('version').notNull(),
    granted: integer('granted', { mode: 'boolean' }).notNull(),
    at: timestamp('at').notNull(),
  },
  (t) => [index('consents_kind').on(t.kind, t.id)],
);

export const schema = { babies, days, sleepSessions, consents };
