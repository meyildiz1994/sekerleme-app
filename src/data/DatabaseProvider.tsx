import { drizzle } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { openDatabaseAsync } from 'expo-sqlite';
import { Storage } from 'expo-sqlite/kv-store';
import { createContext, useContext, useEffect, useState, type PropsWithChildren, type ReactNode } from 'react';

import migrations from '../../drizzle/migrations';
import { schema } from './schema';
import { createSettings, type Settings } from './settings';
import type { AppDatabase } from './types';

const DATABASE_NAME = 'sekerleme.db';

/** Senkron okunur; tema gibi ayarlar ilk karede hazır olur. */
export const settings: Settings = createSettings(Storage);

type DataContextValue = { db: AppDatabase; settings: Settings };

const DataContext = createContext<DataContextValue | null>(null);

/**
 * Veritabanını açar ve migration'ları uygular. Açılış bir kez async yapılır (web önizlemesinde
 * SQLite işçisinin yüklenmesini beklemek için gerekli); sonrasında tüm sorgular senkron çalışır.
 */
async function openAppDatabase(): Promise<AppDatabase> {
  const expoDb = await openDatabaseAsync(DATABASE_NAME);
  await expoDb.execAsync('PRAGMA foreign_keys = ON;');
  const db = drizzle(expoDb, { schema });
  await migrate(db, migrations);
  return db as unknown as AppDatabase;
}

type Props = PropsWithChildren<{
  /** Açılış sürerken (ilk açılışta birkaç milisaniye) */
  loading?: ReactNode;
  renderError: (error: Error) => ReactNode;
}>;

export function DatabaseProvider({ children, loading = null, renderError }: Props) {
  const [state, setState] = useState<{ db?: AppDatabase; error?: Error }>({});

  useEffect(() => {
    let cancelled = false;
    openAppDatabase().then(
      (db) => !cancelled && setState({ db }),
      (error: unknown) => !cancelled && setState({ error: error instanceof Error ? error : new Error(String(error)) }),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.error) return renderError(state.error);
  if (!state.db) return loading;
  return <DataContext.Provider value={{ db: state.db, settings }}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const value = useContext(DataContext);
  if (!value) throw new Error('useData, DatabaseProvider içinde kullanılmalı.');
  return value;
}
