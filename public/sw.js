/* Operation Nightfall service worker.
 *
 * V41 (iPhone Safari fix):
 * - Precache only the small app shell (HTML, JS, CSS, icons, menu image). The big 3D
 *   models are cached as they load. Before, the install step downloaded about 54 MB of
 *   models at once, which is over the Cache Storage quota on older iOS Safari versions.
 * - A cache error (QuotaExceededError, storage blocked, private mode) must never stop a
 *   game file from loading. Before, a failed cache.put() inside the fetch handler returned
 *   Response.error() to the page, even when the network download had worked.
 * - Cache Storage may be unavailable at all; the worker then works as a plain network proxy.
 */
const VERSION = 'nightfall-v41';

/* Small files needed to open the app shell. Everything else is cached on first use. */
const SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
  '/assets/menu-bg.jpg',
];

async function putSafe(cache, key, res) {
  if (!cache) return false;
  try {
    await cache.put(key, res);
    return true;
  } catch (e) {
    return false; // cache full or blocked: the game still runs from the network
  }
}

async function openCache() {
  try {
    return await caches.open(VERSION);
  } catch (e) {
    return null; // Cache Storage not available (private mode, storage blocked)
  }
}

async function precache() {
  const cache = await openCache();
  if (!cache) return;
  const urls = new Set(SHELL);
  // Add the hashed JS/CSS files named in index.html, so the shell works offline after install.
  try {
    const res = await fetch('/index.html', { cache: 'no-store' });
    if (res && res.ok) {
      const html = await res.text();
      await putSafe(cache, '/index.html', new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
      for (const m of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) urls.add(m[1]);
    }
  } catch (e) { /* offline install: the shell list below is enough */ }
  await Promise.all([...urls].map(async (u) => {
    try {
      const r = await fetch(u, { cache: 'no-store' });
      if (r && r.ok) await putSafe(cache, u, r);
    } catch (e) { /* one missing file must not fail the install */ }
  }));
}

self.addEventListener('install', (e) => {
  e.waitUntil(precache().catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)));
    } catch (err) { /* ignore */ }
    try { await self.clients.claim(); } catch (err) { /* ignore */ }
  })());
});

async function matchSafe(cache, req) {
  if (!cache) return null;
  try {
    return await cache.match(req, { ignoreSearch: true });
  } catch (e) {
    return null;
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/export/')) return;

  // Pages: network first (so a new version shows at once), cache as the offline fallback.
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res && res.ok) {
          const copy = res.clone();
          e.waitUntil((async () => {
            const c = await openCache();
            await putSafe(c, '/index.html', copy);
          })());
        }
        return res;
      } catch (err) {
        const c = await openCache();
        const hit = (await matchSafe(c, '/index.html')) || (await matchSafe(c, '/'));
        if (hit) return hit;
        return Response.error();
      }
    })());
    return;
  }

  // Game files: cache first, then network. Cache writes are best-effort and never block the response.
  e.respondWith((async () => {
    const c = await openCache();
    const hit = await matchSafe(c, req);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (c && res && res.status === 200 && res.ok) {
        const copy = res.clone();
        e.waitUntil(putSafe(c, req, copy));
      }
      return res;
    } catch (err) {
      return Response.error();
    }
  })());
});
