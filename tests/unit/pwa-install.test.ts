import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import 'fake-indexeddb/auto';
import { closeDb } from '@/lib/catalog/storage';
import {
  detectBrowserEnvironment,
  isStandalone,
  shouldShowAutoPrompt,
  recordInstallDismissal,
  recordInstallNeverAsk,
  recordInstallShownSession,
  resetInstallSession,
  INSTALL_COOLDOWN_MS,
  MAX_DISMISS_COUNT,
  initBeforeInstallPromptListener,
  hasNativeInstallPrompt,
  triggerNativeInstallPrompt,
} from '@/lib/pwa/install-manager';

describe('PWA Install Manager & Environment Detection', () => {
  beforeEach(async () => {
    await closeDb();
    const req = indexedDB.deleteDatabase('ThuthiyinGeethangalDB');
    await new Promise((resolve) => {
      req.onsuccess = resolve;
      req.onerror = resolve;
    });
    resetInstallSession();
  });

  afterEach(async () => {
    await closeDb();
    resetInstallSession();
    vi.restoreAllMocks();
  });

  describe('detectBrowserEnvironment()', () => {
    it('detects iPhone Safari correctly', () => {
      const ua =
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
      expect(detectBrowserEnvironment(ua, 'iPhone', 5)).toBe('ios-safari');
    });

    it('detects iPad Safari correctly on legacy UA', () => {
      const ua =
        'Mozilla/5.0 (iPad; CPU OS 12_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari/604.1';
      expect(detectBrowserEnvironment(ua, 'iPad', 5)).toBe('ios-safari');
    });

    it('detects iPadOS 13+ masking as MacIntel desktop Safari with multi-touch', () => {
      const ua =
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15';
      expect(detectBrowserEnvironment(ua, 'MacIntel', 5)).toBe('ios-safari');
    });

    it('detects Chrome on iOS (CriOS) as ios-other', () => {
      const ua =
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1';
      expect(detectBrowserEnvironment(ua, 'iPhone', 5)).toBe('ios-other');
    });

    it('detects Chrome on Android as chromium', () => {
      const ua =
        'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Mobile Safari/537.36';
      expect(detectBrowserEnvironment(ua, 'Linux armv81', 5)).toBe('chromium');
    });

    it('detects desktop Chrome on Windows as chromium', () => {
      const ua =
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';
      expect(detectBrowserEnvironment(ua, 'Win32', 0)).toBe('chromium');
    });

    it('detects desktop macOS Safari (0 touch points) as generic desktop', () => {
      const ua =
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15';
      expect(detectBrowserEnvironment(ua, 'MacIntel', 0)).toBe('generic');
    });

    it('detects desktop Firefox as generic', () => {
      const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:123.0) Gecko/20100101 Firefox/123.0';
      expect(detectBrowserEnvironment(ua, 'Win32', 0)).toBe('generic');
    });
  });


  describe('isStandalone()', () => {
    it('returns true when display-mode: standalone matches', () => {
      vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
        matches: query === '(display-mode: standalone)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      expect(isStandalone()).toBe(true);
    });

    it('returns true when navigator.standalone is true (iOS legacy)', () => {
      vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      Object.defineProperty(window.navigator, 'standalone', {
        value: true,
        configurable: true,
      });

      expect(isStandalone()).toBe(true);
    });

    it('returns false in normal browser tab', () => {
      vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      Object.defineProperty(window.navigator, 'standalone', {
        value: false,
        configurable: true,
      });

      expect(isStandalone()).toBe(false);
    });
  });

  describe('shouldShowAutoPrompt() & Dismissal Persistence', () => {
    beforeEach(() => {
      vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
      Object.defineProperty(window.navigator, 'standalone', {
        value: false,
        configurable: true,
      });
      Object.defineProperty(document, 'visibilityState', {
        value: 'visible',
        configurable: true,
      });
    });

    it('qualifies for initial display when clean', async () => {
      const shouldShow = await shouldShowAutoPrompt();
      expect(shouldShow).toBe(true);
    });

    it('does not qualify when app is already running in standalone mode', async () => {
      Object.defineProperty(window.navigator, 'standalone', {
        value: true,
        configurable: true,
      });
      expect(await shouldShowAutoPrompt()).toBe(false);
    });

    it('does not qualify when shown once in current session', async () => {
      expect(await shouldShowAutoPrompt()).toBe(true);
      recordInstallShownSession();
      expect(await shouldShowAutoPrompt()).toBe(false);
    });


    it('enforces 7-day cooldown after user dismissal', async () => {
      expect(await shouldShowAutoPrompt()).toBe(true);
      await recordInstallDismissal();

      // Reset in-memory session to isolate persistent cooldown check
      resetInstallSession();

      // Within cooldown period (e.g. 1 hour later)
      expect(await shouldShowAutoPrompt()).toBe(false);
    });

    it('stops asking permanently after MAX_DISMISS_COUNT (2)', async () => {
      await recordInstallDismissal();
      await recordInstallDismissal();

      resetInstallSession();

      // Fast-forward time past 7 days
      const dateSpy = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + INSTALL_COOLDOWN_MS + 1000);

      // Dismissal count is 2 (MAX_DISMISS_COUNT), so shouldShowAutoPrompt remains false
      expect(await shouldShowAutoPrompt()).toBe(false);
      dateSpy.mockRestore();
    });

    it('stops asking permanently when user selects Never Ask', async () => {
      await recordInstallNeverAsk();
      resetInstallSession();

      // Even far in future
      const dateSpy = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1000000000);
      expect(await shouldShowAutoPrompt()).toBe(false);
      dateSpy.mockRestore();
    });
  });

  describe('Chromium beforeinstallprompt event handling', () => {
    it('captures prompt event and enables native triggering', async () => {
      const cleanup = initBeforeInstallPromptListener();
      expect(hasNativeInstallPrompt()).toBe(false);

      const mockPromptFn = vi.fn().mockResolvedValue(undefined);
      const fakeEvent = new Event('beforeinstallprompt') as any;
      fakeEvent.prompt = mockPromptFn;
      fakeEvent.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'web' });

      window.dispatchEvent(fakeEvent);

      expect(hasNativeInstallPrompt()).toBe(true);

      const result = await triggerNativeInstallPrompt();
      expect(mockPromptFn).toHaveBeenCalled();
      expect(result).toBe('accepted');
      expect(hasNativeInstallPrompt()).toBe(false);

      cleanup();
    });
  });

  describe('isStandalone() display-mode detection', () => {
    it('detects browser mode when not standalone', () => {
      expect(isStandalone()).toBe(false);
    });

    it('detects standalone via window.matchMedia', () => {
      const originalMatchMedia = window.matchMedia;
      window.matchMedia = vi.fn().mockImplementation((query) => ({
        matches: query === '(display-mode: standalone)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      expect(isStandalone()).toBe(true);
      window.matchMedia = originalMatchMedia;
    });

    it('detects standalone via iOS navigator.standalone', () => {
      const nav = window.navigator as any;
      Object.defineProperty(nav, 'standalone', { value: true, configurable: true });
      expect(isStandalone()).toBe(true);
      Object.defineProperty(nav, 'standalone', { value: false, configurable: true });
    });
  });
});

