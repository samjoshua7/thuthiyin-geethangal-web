import { APP_CONSTANTS } from '@/lib/constants/strings';

export type VisitorOS = 'ios' | 'android' | 'desktop';

/**
 * Detects visitor Operating System for dynamic routing and device-appropriate content.
 * Accepts optional parameters for deterministic unit testing.
 */
export function detectVisitorOS(
  customUa?: string,
  customPlatform?: string,
  customTouchPoints?: number
): VisitorOS {
  if (typeof window === 'undefined' && !customUa) {
    return 'desktop';
  }

  const ua = customUa ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  const platform = customPlatform ?? (typeof navigator !== 'undefined' ? navigator.platform : '');
  const maxTouchPoints =
    customTouchPoints ?? (typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0);

  // 1. iOS / iPadOS check (including iPadOS 13+ which masks as MacIntel with touch points)
  const isIos = /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);
  if (isIos) {
    return 'ios';
  }

  // 2. Android check
  if (/Android/i.test(ua)) {
    return 'android';
  }

  // 3. Desktop / Other (Windows, macOS laptop/desktop, Linux, etc.)
  return 'desktop';
}

/**
 * Checks whether the app is running in installed standalone PWA mode.
 * Standalone apps must always bypass marketing and showcase landing pages.
 */
export function isStandaloneApp(): boolean {
  if (typeof window === 'undefined') return false;

  const isStandaloneMedia =
    typeof window.matchMedia === 'function' ? window.matchMedia('(display-mode: standalone)').matches : false;
  const isStandaloneNav = (window.navigator as unknown as { standalone?: boolean }).standalone === true;

  return isStandaloneMedia || isStandaloneNav;
}

/**
 * Checks if the user has activated the "Try Web App" bypass.
 * Inspects both cookies and localStorage.
 */
export function hasWebappBypass(): boolean {
  if (typeof window === 'undefined') return false;

  try {
    // Check localStorage
    if (window.localStorage && window.localStorage.getItem(APP_CONSTANTS.STORAGE_BYPASS_PROMO) === '1') {
      return true;
    }
  } catch {
    // Silently handle storage disabled / private mode errors
  }

  // Check document cookie
  if (typeof document !== 'undefined' && document.cookie) {
    return document.cookie.split(';').some((cookie) => {
      const [key, value] = cookie.trim().split('=');
      return key === APP_CONSTANTS.COOKIE_BYPASS_PROMO && value === '1';
    });
  }

  return false;
}

/**
 * Sets persistent webapp bypass cookie and localStorage flag for 30 days.
 */
export function setWebappBypass(): void {
  if (typeof window === 'undefined') return;

  try {
    if (window.localStorage) {
      window.localStorage.setItem(APP_CONSTANTS.STORAGE_BYPASS_PROMO, '1');
    }
  } catch {
    // Silently ignore storage errors
  }

  try {
    if (typeof document !== 'undefined') {
      // 30 days expiration (2,592,000 seconds)
      document.cookie = `${APP_CONSTANTS.COOKIE_BYPASS_PROMO}=1; path=/; max-age=2592000; SameSite=Lax`;
    }
  } catch {
    // Silently ignore cookie errors
  }
}

/**
 * Clears the bypass flag if the user wants to return to the showcase or promo pages.
 */
export function clearWebappBypass(): void {
  if (typeof window === 'undefined') return;

  try {
    if (window.localStorage) {
      window.localStorage.removeItem(APP_CONSTANTS.STORAGE_BYPASS_PROMO);
    }
  } catch {
    // Silently ignore
  }

  try {
    if (typeof document !== 'undefined') {
      document.cookie = `${APP_CONSTANTS.COOKIE_BYPASS_PROMO}=; path=/; max-age=0; SameSite=Lax`;
    }
  } catch {
    // Silently ignore
  }
}
