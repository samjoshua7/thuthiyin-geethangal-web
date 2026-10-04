'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getAllPreferences, setPreference } from '@/lib/preferences/storage';
import { UserPreferences } from '@/lib/catalog/types';
import { APP_CONSTANTS } from '@/lib/constants/strings';

interface ThemeContextType {
  preferences: UserPreferences;
  setDarkMode: (enabled: boolean) => Promise<void>;
  setPalette: (palette: 'blue' | 'maroon' | 'emerald' | 'purple') => Promise<void>;
  setTextSize: (sp: number) => Promise<void>;
  refreshPreferences: () => Promise<void>;
}

const defaultPreferences: UserPreferences = {
  darkMode: false,
  themePalette: 'blue',
  textSizeSp: 18,
  hasCompletedFirstVisit: false,
};

const ThemeContext = createContext<ThemeContextType>({
  preferences: defaultPreferences,
  setDarkMode: async () => {},
  setPalette: async () => {},
  setTextSize: async () => {},
  refreshPreferences: async () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences);

  const applyDomTheme = (prefs: UserPreferences) => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', prefs.darkMode ? 'dark' : 'light');
      document.documentElement.setAttribute('data-palette', prefs.themePalette);
    }
  };

  const refreshPreferences = useCallback(async () => {
    try {
      const prefs = await getAllPreferences();
      setPreferences(prefs);
      applyDomTheme(prefs);
    } catch (e) {
      console.error('Failed to load user preferences:', e);
    }
  }, []);

  useEffect(() => {
    refreshPreferences();
  }, [refreshPreferences]);

  const handleSetDarkMode = async (enabled: boolean) => {
    await setPreference(APP_CONSTANTS.KEY_DARK_MODE, enabled);
    const updated = { ...preferences, darkMode: enabled };
    setPreferences(updated);
    applyDomTheme(updated);
  };

  const handleSetPalette = async (palette: 'blue' | 'maroon' | 'emerald' | 'purple') => {
    await setPreference(APP_CONSTANTS.KEY_THEME_PALETTE, palette);
    const updated = { ...preferences, themePalette: palette };
    setPreferences(updated);
    applyDomTheme(updated);
  };

  const handleSetTextSize = async (sp: number) => {
    await setPreference(APP_CONSTANTS.KEY_TEXT_SIZE, sp);
    const updated = { ...preferences, textSizeSp: sp };
    setPreferences(updated);
  };

  return (
    <ThemeContext.Provider
      value={{
        preferences,
        setDarkMode: handleSetDarkMode,
        setPalette: handleSetPalette,
        setTextSize: handleSetTextSize,
        refreshPreferences,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
