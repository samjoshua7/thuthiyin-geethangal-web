import { getDb } from '@/lib/catalog/storage';
import { UserPreferences } from '@/lib/catalog/types';
import { APP_CONSTANTS } from '@/lib/constants/strings';

const DEFAULT_PREFERENCES: UserPreferences = {
  darkMode: false,
  themePalette: 'blue',
  textSizeSp: 18,
  hasCompletedFirstVisit: false,
};

/**
 * Gets a specific preference value with a default fallback.
 */
export async function getPreference<T>(key: string, defaultValue: T): Promise<T> {
  const db = await getDb();
  const record = await db.get('preferences', key);
  if (record && record.value !== undefined) {
    return record.value as T;
  }
  return defaultValue;
}

/**
 * Sets a specific preference value.
 */
export async function setPreference<T>(key: string, value: T): Promise<void> {
  const db = await getDb();
  await db.put('preferences', { key, value });
}

/**
 * Loads all user preferences as a single combined object.
 */
export async function getAllPreferences(): Promise<UserPreferences> {
  const darkMode = await getPreference<boolean>(APP_CONSTANTS.KEY_DARK_MODE, DEFAULT_PREFERENCES.darkMode);
  const themePalette = await getPreference<'blue' | 'maroon' | 'emerald' | 'purple'>(
    APP_CONSTANTS.KEY_THEME_PALETTE,
    DEFAULT_PREFERENCES.themePalette
  );
  const textSizeSp = await getPreference<number>(APP_CONSTANTS.KEY_TEXT_SIZE, DEFAULT_PREFERENCES.textSizeSp);
  const hasCompletedFirstVisit = await getPreference<boolean>(
    APP_CONSTANTS.KEY_IS_FIRST_VISIT,
    DEFAULT_PREFERENCES.hasCompletedFirstVisit
  );

  return {
    darkMode,
    themePalette,
    textSizeSp,
    hasCompletedFirstVisit,
  };
}

/**
 * Saves text size (bounded between 12 and 38 sp).
 */
export async function setTextSizePreference(sp: number): Promise<number> {
  const clamped = Math.max(APP_CONSTANTS.TEXT_SIZE_MIN_SP, Math.min(APP_CONSTANTS.TEXT_SIZE_MAX_SP, sp));
  await setPreference(APP_CONSTANTS.KEY_TEXT_SIZE, clamped);
  return clamped;
}
