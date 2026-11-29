import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';

import { colors, type ColorTokens, type ThemeName } from './tokens';

/** Kullanıcının seçimi. Varsayılan açık; gece için koyu tema Ayarlar'dan seçilebilir. */
export type ThemePreference = 'dark' | 'light' | 'system';

export const DEFAULT_THEME_PREFERENCE: ThemePreference = 'light';

type ThemeContextValue = {
  name: ThemeName;
  colors: ColorTokens;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function resolveThemeName(
  preference: ThemePreference,
  systemScheme: string | null | undefined,
): ThemeName {
  if (preference === 'system') {
    return systemScheme === 'dark' ? 'dark' : 'light';
  }
  return preference;
}

type Props = PropsWithChildren<{
  initialPreference?: ThemePreference | null;
  /** Seçim değişince çağrılır; tercih burada kalıcı olarak saklanır (ui katmanı depoyu bilmez). */
  onPreferenceChange?: (preference: ThemePreference) => void;
}>;

export function AppThemeProvider({ children, initialPreference, onPreferenceChange }: Props) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>(
    initialPreference ?? DEFAULT_THEME_PREFERENCE,
  );

  const setPreference = useCallback(
    (next: ThemePreference) => {
      setPreferenceState(next);
      onPreferenceChange?.(next);
    },
    [onPreferenceChange],
  );

  const value = useMemo<ThemeContextValue>(() => {
    const name = resolveThemeName(preference, systemScheme);
    return { name, colors: colors[name], preference, setPreference };
  }, [preference, systemScheme, setPreference]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error('useAppTheme, AppThemeProvider içinde kullanılmalı.');
  }
  return value;
}
