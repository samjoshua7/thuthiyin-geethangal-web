/* Thuthiyin Geethangal application-shell service worker. Catalog/user data stays in IndexedDB. */
const VERSION = 'tg-shell-v2';
const SHELL_CACHE = `${VERSION}-core`;
const PAGE_CACHE = `${VERSION}-pages`;
const RSC_CACHE = `${VERSION}-rsc`;
const IMAGE_CACHE = `${VERSION}-images`;

const ROUTES = [
  '/',
  '/contents',
  '/songs',
  '/songs?all=1',
  '/search',
  '/favorites',
  '/sheets',
  '/settings',
  '/info',
  '/songs/_shell_',
  '/sheets/_shell_',
  '/offline.html',
];

const ASSETS = [
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
  '/images/app_bg.png',
  '/images/app_bg_dark.png',
  '/images/app_title.png',
  '/images/app_title_dark.png',
  '/images/buttons/os_search.png',
  '/images/buttons/os_table.png',
  '/images/buttons/os_fav.png',
  '/images/buttons/os_songsheet.png',
  '/images/controls/back_btn.png',
  '/images/controls/star_on.png',
  '/images/controls/star_off.png',
  '/images/controls/on_btn.png',
  '/images/controls/off_btn.png',
  '/images/controls/plus_btn.png',
  '/images/controls/minus_btn.png',
  '/images/controls/lens_btn.png',
  '/images/controls/yt_btn.png',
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

async function precacheRsc(rscCache, url) {
  try {
    const response = await fetch(url, {
      headers: { RSC: '1' },
      cache: 'reload',
    });
    if (!response.ok) return;
    await rscCache.put(url, response.clone());
    const parsed = new URL(url, self.location.origin);
    await rscCache.put(parsed.pathname, response.clone());
  } catch {
    // RSC payload precache failure must not abort installation
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const shellCache = await caches.open(SHELL_CACHE);
      const rscCache = await caches.open(RSC_CACHE);

      // Precache static assets and HTML shells
      await Promise.all([...ROUTES, ...ASSETS].map((url) => cacheOne(shellCache, url)));

      // Precache RSC payloads for all application routes
      await Promise.all(ROUTES.filter((r) => r !== '/offline.html').map((url) => precacheRsc(rscCache, url)));

      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const allowed = new Set([SHELL_CACHE, PAGE_CACHE, RSC_CACHE, IMAGE_CACHE]);
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith('tg-shell-') && !allowed.has(key))
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

async function rscStrategy(request, url) {
  const rscCache = await caches.open(RSC_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) {
      await rscCache.put(request, response.clone());
      await rscCache.put(url.pathname, response.clone());
    }
    return response;
  } catch {
    // Network failed (offline mode)
    // 1. Exact match with ignoreSearch
    let match = await rscCache.match(request, { ignoreSearch: true });
    if (match) return match;

    // 2. Match by pathname
    match = await rscCache.match(url.pathname);
    if (match) return match;

    // 3. Dynamic routes fallback:
    if (url.pathname.startsWith('/songs/')) {
      const shell = await rscCache.match('/songs/_shell_');
      if (shell) return shell;
    }
    if (url.pathname.startsWith('/sheets/')) {
      const shell = await rscCache.match('/sheets/_shell_');
      if (shell) return shell;
    }
    if (url.pathname === '/songs') {
      const songsShell = await rscCache.match('/songs');
      if (songsShell) return songsShell;
    }

    // 4. Check across all caches
    const globalMatch = (await caches.match(request, { ignoreSearch: true })) || (await caches.match(url.pathname));
    if (globalMatch) return globalMatch;

    return new Response('', {
      status: 503,
      statusText: 'RSC Offline Unavailable',
      headers: { 'Content-Type': 'text/x-component' },
    });
  }
}

async function networkFirst(request, url) {
  const pageCache = await caches.open(PAGE_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) {
      await pageCache.put(request, response.clone());
      await pageCache.put(url.pathname, response.clone());
    }
    return response;
  } catch {
    // Network failed (offline mode)
    // 1. Exact match in any open cache
    let match = await caches.match(request);
    if (match) return match;

    // 2. Match with ignoreSearch (handles query params e.g. /songs?all=1)
    match = await caches.match(request, { ignoreSearch: true });
    if (match) return match;

    // 3. Match pathname directly
    match = await caches.match(url.pathname);
    if (match) return match;

    // 4. Dynamic route shell fallbacks
    if (url.pathname.startsWith('/songs/')) {
      const songShell = await caches.match('/songs/_shell_');
      if (songShell) return songShell;
    }
    if (url.pathname.startsWith('/sheets/')) {
      const sheetShell = await caches.match('/sheets/_shell_');
      if (sheetShell) return sheetShell;
    }
    if (url.pathname === '/songs') {
      const songsList = (await caches.match('/songs')) || (await caches.match('/songs?all=1'));
      if (songsList) return songsList;
    }

    // 5. If root was requested, return root
    if (url.pathname === '/') {
      const root = await caches.match('/');
      if (root) return root;
    }

    // 6. Generic offline page fallback
    return (await caches.match('/offline.html')) || (await caches.match('/'));
  }
}

async function imageStrategy(request, url) {
  // If request is from Next.js image optimizer (/_next/image?url=...), resolve source image
  if (url.pathname.startsWith('/_next/image')) {
    const rawTarget = url.searchParams.get('url');
    if (rawTarget) {
      const directMatch = await caches.match(rawTarget);
      if (directMatch) return directMatch;
    }
  }

  // Check any cache for this image request
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const imgCache = await caches.open(IMAGE_CACHE);
      await imgCache.put(request, response.clone());
      const keys = await imgCache.keys();
      if (keys.length > 80) {
        await Promise.all(keys.slice(0, keys.length - 80).map((key) => imgCache.delete(key)));
      }
    }
    return response;
  } catch {
    // Graceful offline fallback: return transparent 1x1 SVG with 200 OK
    return new Response(
      '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
      {
        status: 200,
        headers: {
          'Content-Type': 'image/svg+xml',
          'Cache-Control': 'no-store',
        },
      }
    );
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok) {
      const shellCache = await caches.open(SHELL_CACHE);
      await shellCache.put(request, response.clone());
    }
    return response;
  } catch {
    return new Response('', { status: 404, statusText: 'Not Found Offline' });
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Firebase RTDB and Google APIs remain network-only (catalog is persisted in IndexedDB)
  if (url.hostname.endsWith('firebaseio.com') || url.hostname.includes('googleapis.com')) return;

  const isSameOrigin = url.origin === self.location.origin;
  const isRsc = url.searchParams.has('_rsc') || request.headers.get('RSC') === '1';

  if (isSameOrigin && isRsc) {
    event.respondWith(rscStrategy(request, url));
  } else if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, url));
  } else if (
    request.destination === 'image' ||
    url.pathname.match(/\.(png|jpg|jpeg|gif|webp|svg|ico)$/i) ||
    url.pathname.startsWith('/_next/image')
  ) {
    event.respondWith(imageStrategy(request, url));
  } else if (isSameOrigin && (url.pathname.startsWith('/_next/') || ASSETS.includes(url.pathname))) {
    event.respondWith(cacheFirst(request));
  }
});
