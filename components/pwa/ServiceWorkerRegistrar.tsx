'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

const SHELL_ROUTES = ['/', '/contents', '/songs?all=1', '/search', '/favorites', '/sheets', '/settings', '/info'];

export function ServiceWorkerRegistrar() {
  const router = useRouter();

  useEffect(() => {
    if (!('serviceWorker' in navigator) || process.env.NODE_ENV !== 'production') return;
    let cancelled = false;
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).then(async (registration) => {
      if (cancelled) return;
      await navigator.serviceWorker.ready;
      SHELL_ROUTES.forEach((route) => router.prefetch(route));
      if (registration.waiting) registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }).catch((error) => console.warn('Service worker registration failed:', error));
    return () => { cancelled = true; };
  }, [router]);

  return null;
}
