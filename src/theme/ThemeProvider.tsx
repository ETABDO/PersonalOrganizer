import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';

import { palettes, type ColorSchemeName, type ThemeColors } from './palette';

export type ThemeMode = 'system' | 'light' | 'dark';

type AppTheme = {
  mode: ThemeMode;
  scheme: ColorSchemeName;
  colors: ThemeColors;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
};

const ThemeContext = createContext<AppTheme | null>(null);

export function AppThemeProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme() ?? 'light';
  const [mode, setMode] = useState<ThemeMode>('system');
  const scheme = mode === 'system' ? systemScheme : mode;

  const value = useMemo<AppTheme>(() => ({
    mode,
    scheme,
    colors: palettes[scheme],
    setMode,
    toggleMode: () => setMode((current) => {
      const active = current === 'system' ? systemScheme : current;
      return active === 'light' ? 'dark' : 'light';
    }),
  }), [mode, scheme, systemScheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useAppTheme must be used inside AppThemeProvider.');
  return theme;
}
