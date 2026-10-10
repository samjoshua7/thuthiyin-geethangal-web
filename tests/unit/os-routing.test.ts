import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NextRequest } from 'next/server';
import {
  detectVisitorOS,
  hasWebappBypass,
  setWebappBypass,
  clearWebappBypass,
} from '@/lib/os/detector';
import { middleware } from '@/middleware';
import { APP_CONSTANTS } from '@/lib/constants/strings';

describe('OS Detection & Visitor Routing', () => {
  describe('detectVisitorOS()', () => {
    it('detects iPhone Safari as ios', () => {
      const ua =
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
      expect(detectVisitorOS(ua, 'iPhone', 5)).toBe('ios');
    });

    it('detects iPad with legacy UA as ios', () => {
      const ua =
        'Mozilla/5.0 (iPad; CPU OS 12_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari/604.1';
      expect(detectVisitorOS(ua, 'iPad', 5)).toBe('ios');
    });

    it('detects iPadOS 13+ desktop Safari (MacIntel + touch points > 1) as ios', () => {
      const ua =
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15';
      expect(detectVisitorOS(ua, 'MacIntel', 5)).toBe('ios');
    });

    it('detects genuine macOS desktop (MacIntel + touch points = 0) as desktop', () => {
      const ua =
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15';
      expect(detectVisitorOS(ua, 'MacIntel', 0)).toBe('desktop');
    });

    it('detects Android phone Chrome as android', () => {
      const ua =
        'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.144 Mobile Safari/537.36';
      expect(detectVisitorOS(ua, 'Linux aarch64', 5)).toBe('android');
    });

    it('detects Android tablet as android', () => {
      const ua =
        'Mozilla/5.0 (Linux; Android 13; SM-X900) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.144 Safari/537.36';
      expect(detectVisitorOS(ua, 'Linux aarch64', 5)).toBe('android');
    });

    it('detects Windows desktop browser as desktop', () => {
      const ua =
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
      expect(detectVisitorOS(ua, 'Win32', 0)).toBe('desktop');
    });

    it('detects Linux desktop browser as desktop', () => {
      const ua =
        'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:120.0) Gecko/20100101 Firefox/120.0';
      expect(detectVisitorOS(ua, 'Linux x86_64', 0)).toBe('desktop');
    });
  });

  describe('Bypass persistence helpers', () => {
    beforeEach(() => {
      clearWebappBypass();
    });

    afterEach(() => {
      clearWebappBypass();
    });

    it('correctly sets and detects bypass via localStorage and cookie', () => {
      expect(hasWebappBypass()).toBe(false);

      setWebappBypass();
      expect(hasWebappBypass()).toBe(true);

      clearWebappBypass();
      expect(hasWebappBypass()).toBe(false);
    });
  });

  describe('Next.js Middleware Routing', () => {
    it('passes through to / when user-agent is iOS iPhone', () => {
      const req = new NextRequest('https://thuthiyingeethangal.org/', {
        headers: {
          'user-agent':
            'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
        },
      });

      const res = middleware(req);
      // NextResponse.next() does not have a redirect header
      expect(res.headers.get('location')).toBeNull();
    });

    it('redirects Android to the common showcase', () => {
      const req = new NextRequest('https://thuthiyingeethangal.org/', {
        headers: {
          'user-agent':
            'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36',
        },
      });

      const res = middleware(req);
      expect(res.headers.get('location')).toBe('https://thuthiyingeethangal.org/showcase');
    });

    it('redirects to /showcase when user-agent is Windows desktop', () => {
      const req = new NextRequest('https://thuthiyingeethangal.org/', {
        headers: {
          'user-agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        },
      });

      const res = middleware(req);
      expect(res.headers.get('location')).toBe('https://thuthiyingeethangal.org/showcase');
    });

    it('does not let a stale bypass cookie skip the common landing page', () => {
      const req = new NextRequest('https://thuthiyingeethangal.org/', {
        headers: {
          'user-agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
          cookie: `${APP_CONSTANTS.COOKIE_BYPASS_PROMO}=1`,
        },
      });

      const res = middleware(req);
      expect(res.headers.get('location')).toBe('https://thuthiyingeethangal.org/showcase');
    });

    it('passes through only when ?bypass=1 query parameter is present', () => {
      const req = new NextRequest('https://thuthiyingeethangal.org/?bypass=1', {
        headers: {
          'user-agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        },
      });

      const res = middleware(req);
      expect(res.headers.get('location')).toBeNull();
      expect(res.headers.get('set-cookie')).toBeNull();
    });

    it('redirects the retired /android route to the common showcase download section', () => {
      const req = new NextRequest('https://thuthiyingeethangal.org/android');
      const res = middleware(req);
      expect(res.headers.get('location')).toBe('https://thuthiyingeethangal.org/showcase#android-download');
    });

    it('never intercepts deep subroutes like /songs or /sheets', () => {
      const req = new NextRequest('https://thuthiyingeethangal.org/songs', {
        headers: {
          'user-agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        },
      });

      const res = middleware(req);
      expect(res.headers.get('location')).toBeNull();
    });
  });
});
