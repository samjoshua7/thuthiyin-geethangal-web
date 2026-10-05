import { getPreference, setPreference } from '@/lib/preferences/storage';
import { APP_CONSTANTS } from '@/lib/constants/strings';
import { BeforeInstallPromptEvent, BrowserEnvironment } from './types';

export const INSTALL_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
export const MAX_DISMISS_COUNT = 2;
export const IDLE_DELAY_MS = 4000; // 4 seconds

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let hasShownThisSession = false;
const listeners = new Set<() => void>();

/**
 * Detects the user's browser environment.
 * Supports passing navigator attributes for deterministic unit testing.
 */
export function detectBrowserEnvironment(
  customUa?: string,
  customPlatform?: string,
  customTouchPoints?: number
): BrowserEnvironment {
  if (typeof window === 'undefined' && !customUa) {
    return 'generic';
  }

  const ua = customUa ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  const platform = customPlatform ?? (typeof navigator !== 'undefined' ? navigator.platform : '');
  const maxTouchPoints =
    customTouchPoints ?? (typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 0 : 0);

  // iOS check (including iPadOS 13+ which masks as MacIntel with touch points)
  const isIos = /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);

  if (isIos) {
    // Check if Safari vs third-party iOS browsers (Chrome CriOS, Firefox FxiOS, Edge EdgiOS, Opera OPiOS)
    const isThirdPartyIos = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/.test(ua);
    if (!isThirdPartyIos && /Safari/.test(ua)) {
      return 'ios-safari';
    }
    return 'ios-other';
  }

  // Chromium / Chrome / Edge on Android / Desktop
  const isChromium = /Chrome|Chromium|Edg|OPR/.test(ua) || (typeof window !== 'undefined' && 'chrome' in window);
  if (isChromium) {
    return 'chromium';
  }

  return 'generic';
}

/**
 * Checks whether the app is currently running in standalone (installed) mode.
 */
export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;

  const isStandaloneMedia =
    typeof window.matchMedia === 'function' ? window.matchMedia('(display-mode: standalone)').matches : false;
  const isStandaloneNav = (window.navigator as unknown as { standalone?: boolean }).standalone === true;

  return isStandaloneMedia || isStandaloneNav;
}

/**
 * Attaches beforeinstallprompt and appinstalled event listeners.
 * Returns an unbind function.
 */
export function initBeforeInstallPromptListener(): () => void {
  if (typeof window === 'undefined') return () => {};

  const handleBeforeInstallPrompt = (e: Event) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  };

  const handleAppInstalled = () => {
    deferredPrompt = null;
    notifyListeners();
  };

  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  window.addEventListener('appinstalled', handleAppInstalled);

  return () => {
    window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.removeEventListener('appinstalled', handleAppInstalled);
  };
}

export function subscribePromptChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

/**
 * Returns true if a native Chromium beforeinstallprompt event is available to trigger.
 */
export function hasNativeInstallPrompt(): boolean {
  return deferredPrompt !== null;
}

/**
 * Triggers the native Chromium install prompt if available.
 */
export async function triggerNativeInstallPrompt(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredPrompt) return 'unavailable';

  try {
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    deferredPrompt = null;
    notifyListeners();
    return choice.outcome;
  } catch (err) {
    console.warn('Native install prompt error:', err);
    deferredPrompt = null;
    notifyListeners();
    return 'unavailable';
  }
}

/**
 * Evaluates whether the automatic install prompt is qualified to display:
 * - App is NOT already running in standalone mode.
 * - Prompt has NOT been shown already in this browser session.
 * - Tab/document is currently visible.
 * - User has NOT tapped "Never ask again".
 * - User has NOT dismissed it MAX_DISMISS_COUNT (2) times.
 * - At least INSTALL_COOLDOWN_MS (7 days) has elapsed since last dismissal.
 */
export async function shouldShowAutoPrompt(): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  if (isStandalone()) return false;
  if (hasShownThisSession) return false;
  if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return false;

  const neverAsk = await getPreference<boolean>(APP_CONSTANTS.KEY_INSTALL_PROMPT_NEVER_ASK, false);
  if (neverAsk) return false;

  const dismissCount = await getPreference<number>(APP_CONSTANTS.KEY_INSTALL_PROMPT_DISMISS_COUNT, 0);
  if (dismissCount >= MAX_DISMISS_COUNT) return false;

  const lastDismissed = await getPreference<number>(APP_CONSTANTS.KEY_INSTALL_PROMPT_LAST_DISMISSED, 0);
  if (lastDismissed > 0 && Date.now() - lastDismissed < INSTALL_COOLDOWN_MS) {
    return false;
  }

  return true;
}

/**
 * Records that the prompt was shown during this browser session.
 */
export function recordInstallShownSession(): void {
  hasShownThisSession = true;
}

/**
 * Records user dismissal ("Remind Later" or closing the sheet).
 * Increments dismissal counter and stamps lastDismissed timestamp.
 */
export async function recordInstallDismissal(): Promise<void> {
  recordInstallShownSession();
  const currentCount = await getPreference<number>(APP_CONSTANTS.KEY_INSTALL_PROMPT_DISMISS_COUNT, 0);
  await setPreference(APP_CONSTANTS.KEY_INSTALL_PROMPT_DISMISS_COUNT, currentCount + 1);
  await setPreference(APP_CONSTANTS.KEY_INSTALL_PROMPT_LAST_DISMISSED, Date.now());
}

/**
 * Records user choosing "Don't Ask Again".
 */
export async function recordInstallNeverAsk(): Promise<void> {
  recordInstallShownSession();
  await setPreference(APP_CONSTANTS.KEY_INSTALL_PROMPT_NEVER_ASK, true);
}

/**
 * Testing helper to reset in-memory state.
 */
export function resetInstallSession(): void {
  deferredPrompt = null;
  hasShownThisSession = false;
  listeners.clear();
}
