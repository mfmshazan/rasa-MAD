import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { buildTheme, ColorScheme, Theme } from './tokens';

type ThemePreference = ColorScheme | 'system';

const STORAGE_KEY = '@rasa/theme-preference';

export type ThemeMode = ThemePreference;

interface ThemeContextValue {
  theme: Theme;
  /** Current mode: "system" | "light" | "dark". */
  mode: ThemeMode;
  /** Alias of mode (kept for existing callers). */
  preference: ThemePreference;
  isDark: boolean;
  /** Toggle between light and dark. */
  toggleTheme: () => void;
  /** Set the mode explicitly (persisted to AsyncStorage). */
  setMode: (mode: ThemeMode) => void;
  /** Alias of setMode (kept for existing callers). */
  setPreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const systemScheme = useColorScheme();
  // Default to light; the user can switch to Dark or System in Settings (logged-in app only).
  const [preference, setPreferenceState] = useState<ThemePreference>('light');

  // Restore the saved preference so dark mode survives a restart (bonus requirement).
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        setPreferenceState(saved);
      }
    });
  }, []);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    AsyncStorage.setItem(STORAGE_KEY, next);
  }, []);

  const scheme: ColorScheme =
    preference === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : preference;

  const toggleTheme = useCallback(() => {
    setPreference(scheme === 'dark' ? 'light' : 'dark');
  }, [scheme, setPreference]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: buildTheme(scheme),
      mode: preference,
      preference,
      isDark: scheme === 'dark',
      toggleTheme,
      setMode: setPreference,
      setPreference,
    }),
    [scheme, preference, toggleTheme, setPreference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
};
