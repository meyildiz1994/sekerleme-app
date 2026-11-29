import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core';

import type { schema } from './schema';

/**
 * Repository'ler bu türle çalışır: uygulamada expo-sqlite, testlerde sql.js aynı arayüzü sağlar.
 * İkisi de senkron sürücü olduğu için işlemler (transaction) senkron yazılır.
 */
export type AppDatabase = BaseSQLiteDatabase<'sync', any, typeof schema>;

export function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}
