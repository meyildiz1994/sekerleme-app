import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { openDatabaseSync } from 'expo-sqlite';
import { Storage } from 'expo-sqlite/kv-store';
import { createContext, useContext, type PropsWithChildren, type ReactNode } from 'react';

import migrations from '../../drizzle/migrations';
import { schema } from './schema';
import { createSettings, type Settings } from './settings';
import type { AppDatabase } from './types';

const DATABASE_NAME = 'sekerleme.db';

const expoDb = openDatabaseSync(DATABASE_NAME);
expoDb.execSync('PRAGMA foreign_keys = ON;');

export const db: AppDatabase = drizzle(expoDb, { schema });

/** Senkron okunur; tema gibi ayarlar ilk karede hazır olur. */
export const settings: Settings = createSettings(Storage);

type DataContextValue = { db: AppDatabase; settings: Settings };

const DataContext = createContext<DataContextValue | null>(null);

type Props = PropsWithChildren<{
  /** Migration sürerken (ilk açılışta birkaç milisaniye) */
  loading?: ReactNode;
  renderError: (error: Error) => ReactNode;
}>;

export function DatabaseProvider({ children, loading = null, renderError }: Props) {
  const { success, error } = useMigrations(db as Parameters<typeof useMigrations>[0], migrations);
  if (error) return renderError(error);
  if (!success) return loading;
  return <DataContext.Provider value={{ db, settings }}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const value = useContext(DataContext);
  if (!value) throw new Error('useData, DatabaseProvider içinde kullanılmalı.');
  return value;
}
