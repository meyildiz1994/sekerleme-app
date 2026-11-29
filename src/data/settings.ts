/**
 * Küçük ayarlar (tema vb.) için anahtar-değer deposu.
 *
 * Plandaki MMKV yerine expo-sqlite'ın kv-store'u kullanılıyor: aynı veritabanı motoru,
 * senkron okuma (uygulama açılırken tema titremeden gelir) ve Expo Go'da da çalışır.
 */
import { z } from 'zod';

export type KeyValueStore = {
  getItemSync(key: string): string | null;
  setItemSync(key: string, value: string): void;
  removeItemSync(key: string): void;
};

const KEYS = {
  themePreference: 'settings.themePreference',
} as const;

export const ALL_SETTING_KEYS = Object.values(KEYS);

const themePreferenceSchema = z.enum(['dark', 'light', 'system']);
export type StoredThemePreference = z.infer<typeof themePreferenceSchema>;

/** Bir ayar okunamazsa varsayılan kullanılır; ayar yüzünden uygulama açılmaz hale gelmez. */
function safeRead(store: KeyValueStore, key: string): string | null {
  try {
    return store.getItemSync(key);
  } catch {
    return null;
  }
}

export function createSettings(store: KeyValueStore) {
  return {
    getThemePreference(): StoredThemePreference | null {
      const parsed = themePreferenceSchema.safeParse(safeRead(store, KEYS.themePreference));
      return parsed.success ? parsed.data : null;
    },
    setThemePreference(value: StoredThemePreference) {
      try {
        store.setItemSync(KEYS.themePreference, value);
      } catch {
        // Ayar kaydedilemese de uygulama çalışmaya devam eder (ör. web önizlemesi ilk saniye)
      }
    },
    clear() {
      for (const key of ALL_SETTING_KEYS) store.removeItemSync(key);
    },
  };
}

export type Settings = ReturnType<typeof createSettings>;
