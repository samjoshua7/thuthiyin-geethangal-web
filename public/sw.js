/* Thuthiyin Geethangal application-shell service worker. Catalog/user data stays in IndexedDB. */
const VERSION = 'tg-shell-v1';
const SHELL_CACHE = `${VERSION}-core`;
const PAGE_CACHE = `${VERSION}-pages`;
const IMAGE_CACHE = `${VERSION}-images`;
const ROUTES = ['/', '/contents', '/songs?all=1', '/search', '/favorites', '/sheets', '/settings', '/info', '/offline.html'];
const ASSETS = [
  '/manifest.json', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png',
  '/images/app_bg.png', '/images/app_bg_dark.png', '/images/app_title.png', '/images/app_title_dark.png',
  '/images/buttons/os_search.png', '/images/buttons/os_table.png', '/images/buttons/os_fav.png', '/images/buttons/os_songsheet.png',
  '/images/controls/back_btn.png', '/images/controls/star_on.png', '/images/controls/star_off.png',
  '/images/controls/on_btn.png', '/images/controls/off_btn.png', '/images/controls/plus_btn.png',
  '/images/controls/minus_btn.png', '/images/controls/lens_btn.png', '/images/controls/yt_btn.png'
];

async function cacheOne(cache, url) {
  try {
    const response = await fetch(url, { cache: 'reload' });
    if (!response.ok) return;
    await cache.put(url, response.clone());
    const type = response.headers.get('content-type') || '';
    if (type.includes('text/html')) {
      const html = await response.text();
      const dependencies = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
        .map((match) => match[1])
        .filter((value) => value.startsWith('/_next/'));
      await Promise.all([...new Set(dependencies)].map((dependency) => cacheOne(cache, dependency)));
    }
  } catch {
    // One unavailable optional route must not abort service-worker installation.
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await Promise.all([...ROUTES, ...ASSETS].map((url) => cacheOne(cache, url)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const allowed = new Set([SHELL_CACHE, PAGE_CACHE, IMAGE_CACHE]);
    await Promise.all((await caches.keys()).filter((key) => key.startsWith('tg-shell-') && !allowed.has(key)).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function networkFirst(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    return (await cache.match(request)) || (await caches.match('/')) || (await caches.match('/offline.html'));
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(SHELL_CACHE)).put(request, response.clone());
  return response;
}

async function imageStrategy(request) {
  const cache = await caches.open(IMAGE_CACHE);
  const cached = await cache.match(request);
  const refresh = fetch(request).then(async (response) => {
    if (response.ok) {
      await cache.put(request, response.clone());
      const keys = await cache.keys();
      if (keys.length > 60) await Promise.all(keys.slice(0, keys.length - 60).map((key) => cache.delete(key)));
    }
    return response;
  }).catch(() => null);
  return cached || (await refresh) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Firebase remains network-only; the validated catalog is persisted separately in IndexedDB.
  if (url.hostname.endsWith('firebaseio.com') || url.hostname.includes('googleapis.com')) return;
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
  } else if (request.destination === 'image') {
    event.respondWith(imageStrategy(request));
  } else if (url.origin === self.location.origin && (url.pathname.startsWith('/_next/') || ASSETS.includes(url.pathname))) {
    event.respondWith(cacheFirst(request));
  }
});
