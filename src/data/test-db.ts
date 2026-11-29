/** Testler için bellek içi veritabanı: gerçek migration'lar sql.js (WebAssembly SQLite) üzerinde çalışır. */
import { drizzle } from 'drizzle-orm/sql-js';
import { migrate } from 'drizzle-orm/sql-js/migrator';
import path from 'node:path';
import initSqlJs from 'sql.js';

import { schema } from './schema';
import { createSettings, type KeyValueStore } from './settings';
import type { AppDatabase } from './types';

export async function createTestDb(): Promise<AppDatabase> {
  const SQL = await initSqlJs({
    locateFile: (file) => path.join(path.dirname(require.resolve('sql.js')), file),
  });
  const sqlite = new SQL.Database();
  sqlite.run('PRAGMA foreign_keys = ON;');
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: path.join(__dirname, '../../drizzle') });
  return db as unknown as AppDatabase;
}

export function createMemoryStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItemSync: (key) => data.get(key) ?? null,
    setItemSync: (key, value) => void data.set(key, value),
    removeItemSync: (key) => void data.delete(key),
  };
}

export const createTestSettings = () => createSettings(createMemoryStore());
