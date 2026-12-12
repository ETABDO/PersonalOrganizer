export type ColorSchemeName = 'light' | 'dark';

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
  primary: string;
  primarySoft: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  border: string;
  success: string;
  warning: string;
  danger: string;
  tabBar: string;
  overlay: string;
};

export const palettes: Record<ColorSchemeName, ThemeColors> = {
  light: {
    background: '#F7F8FC',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    primary: '#4F46E5',
    primarySoft: '#EEF0FF',
    text: '#171923',
    textSecondary: '#73798B',
    textTertiary: '#A0A5B2',
    border: '#ECEEF3',
    success: '#16A34A',
    warning: '#F59E0B',
    danger: '#EF4444',
    tabBar: '#FFFFFF',
    overlay: 'rgba(23, 25, 35, 0.42)',
  },
  dark: {
    background: '#111318',
    surface: '#1B1E27',
    surfaceElevated: '#222630',
    primary: '#818CF8',
    primarySoft: '#292B48',
    text: '#F9FAFB',
    textSecondary: '#A4AAB8',
    textTertiary: '#777E8E',
    border: '#303442',
    success: '#4ADE80',
    warning: '#FBBF24',
    danger: '#F87171',
    tabBar: '#171A21',
    overlay: 'rgba(0, 0, 0, 0.58)',
  },
};

export const spacing = {
  page: 20,
  section: 24,
  card: 18,
  component: 14,
  compact: 8,
} as const;

export const radius = {
  small: 12,
  button: 14,
  card: 20,
  large: 26,
  pill: 999,
} as const;

export const typeScale = {
  display: 30,
  title: 22,
  section: 18,
  body: 15,
  caption: 12,
} as const;

export const elevation = {
  card: {
    shadowColor: '#1C2340',
    shadowOpacity: 0.045,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
} as const;
