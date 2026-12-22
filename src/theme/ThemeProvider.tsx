import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';

import { getDatabase } from '@/database/client';
import { palettes, type ColorSchemeName, type ThemeColors } from './palette';

export type ThemeMode = 'system' | 'light' | 'dark';

type AppTheme = {
  mode: ThemeMode;
  scheme: ColorSchemeName;
  colors: ThemeColors;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  language: 'en' | 'fr';
  setLanguage: (language: 'en' | 'fr') => void;
};

const ThemeContext = createContext<AppTheme | null>(null);

export function AppThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme() ?? 'light';
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [language, setLanguageState] = useState<'en' | 'fr'>('en');
  useEffect(() => {
    let active = true;
    getDatabase().then(async (database) => {
      const settings = await database.getAllAsync<{ key: string; value: string }>(
        "SELECT key, value FROM settings WHERE key IN ('theme_mode', 'language')",
      );
      if (!active) return;
      for (const setting of settings) {
        if (setting.key === 'theme_mode' && ['system', 'light', 'dark'].includes(setting.value)) setModeState(setting.value as ThemeMode);
        if (setting.key === 'language' && ['en', 'fr'].includes(setting.value)) setLanguageState(setting.value as 'en' | 'fr');
      }
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);
  const saveSetting = (key: string, value: string) => {
    void getDatabase().then((database) => database.runAsync(
      'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
      key, value, new Date().toISOString(),
    )).catch(() => undefined);
  };
  const setMode = useCallback((next: ThemeMode) => { setModeState(next); saveSetting('theme_mode', next); }, []);
  const setLanguage = useCallback((next: 'en' | 'fr') => { setLanguageState(next); saveSetting('language', next); }, []);
  const scheme = mode === 'system' ? systemScheme : mode;

  const value = useMemo<AppTheme>(() => ({
    mode,
    scheme,
    colors: palettes[scheme],
    setMode,
    language,
    setLanguage,
    toggleMode: () => {
      const active = mode === 'system' ? systemScheme : mode;
      const next = active === 'light' ? 'dark' : 'light';
      setMode(next);
    },
  }), [language, mode, scheme, systemScheme, setLanguage, setMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useAppTheme must be used inside AppThemeProvider.');
  return theme;
}
