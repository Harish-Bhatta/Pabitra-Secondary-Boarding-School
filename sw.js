/* =====================================================================
   PSBS service worker – offline support for the PUBLIC pages
   (index, gallery, calendar).  The admin pages are never touched.

   * The pages, styles and scripts are stored on the phone the first time the site is opened.
   * Every successful read from Supabase (notices, calendar, school info, faculty, gallery)
     is saved; when the internet is gone the last saved copy is used instead.
   * Photos that were opened are kept (up to a limit).

   When you publish a new version of the site, change VERSION below so visitors pick it up.
   ===================================================================== */
const VERSION = 'v74-2026-12-03-hero-logo-pc-like-phone';
const SHELL = 'psbs-shell-' + VERSION;      // pages, styles, scripts (replaced on every new VERSION)
const RUNTIME = 'psbs-runtime-v1';          // libraries and fonts from CDNs
const DATA = 'psbs-data-v1';                // last good Supabase table reads
const IMAGES = 'psbs-images-v1';            // opened photos and logos
const MAX_IMAGES = 120;
const NETWORK_WAIT_PAGES = 3500;            // ms to wait for the network before using the saved page
const NETWORK_WAIT_DATA = 6000;             // ms to wait for Supabase before using the saved data

const PRECACHE = [
  "./",
  "index.html",
  "home.html",
  "notice.html",
  "header.html",
  "gallery.html",
  "calendar.html",
  "manifest.webmanifest",
  "apple-touch-icon.png",
  "assets/css/calendar-actions.css",
  "assets/css/calendar-bundle-1.css",
  "assets/css/calendar-bundle-2.css",
  "assets/css/calendar-site-styles.css",
  "assets/css/gallery-psbs-nav-unify.css",
  "assets/css/gallery-site-styles.css",
  "assets/css/gallery-viewer.css",
  "assets/css/index-extras.css",
  "assets/css/index-site-styles.css",
  "assets/css/notice-page.css",
  "assets/js/calendar-calendar-script.js",
  "assets/js/calendar-site-script.js",
  "assets/js/gallery-site-script.js",
  "assets/js/index-site-script.js",
  "assets/js/notice-page.js",
  "assets/shared/menu-perf.css",
  "assets/shared/no-scrollbar.css",
  "assets/shared/no-notice-icon.css",
  "assets/shared/no-autofill.js",
  "assets/shared/offline.js",
  "assets/shared/psbs-pager-child.js",
  "assets/shared/psbs-editname-cancel.css",
  "assets/shared/psbs-nav-unify.css",
  "assets/shared/psbs-header.css",
  "assets/shared/psbs-perf.css",
  "assets/shared/psbs-shared-polish.css",
  "icon-192.png",
  "icon-512.png",
  "logo.png"
];

// the only tables that are ever saved (these are what the public pages read; nothing private)
const PUBLIC_TABLES = new Set(['notices', 'gallery', 'faculty', 'school_info', 'calendar_data', 'site_images', 'faqs', 'programs']);
const CDN_HOSTS = new Set(['cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'unpkg.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.tailwindcss.com']);

const isAdmin = (u) => /\/admin-[^/]*\.html$/i.test(u.pathname) || /\/assets\/(css|js)\/admin-/i.test(u.pathname);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    // one missing file must never stop the install
    await Promise.allSettled(PRECACHE.map(async (path) => {
      const res = await fetch(new Request(path, { cache: 'reload' }));
      if (res && res.ok) await cache.put(new Request(path), res);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = new Set([SHELL, RUNTIME, DATA, IMAGES]);
    for (const k of await caches.keys()) if (k.startsWith('psbs-') && !keep.has(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

function withTimeout(promise, ms, controller) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => { try { controller && controller.abort(); } catch (e) { } reject(new Error('timeout')); }, ms);
    promise.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

const told = new Map();   // page id -> last time it was told it is looking at saved data
async function tellPage(clientId, cachedAt) {
  const now = Date.now();
  if (clientId) { if (now - (told.get(clientId) || 0) < 8000) return; told.set(clientId, now); }
  let list = [];
  if (clientId) { const c = await self.clients.get(clientId); if (c) list = [c]; }
  if (!list.length) list = await self.clients.matchAll({ type: 'window' });
  list.forEach((c) => c.postMessage({ type: 'psbs-offline-data', cachedAt: cachedAt ? +cachedAt : null }));
  if (told.size > 50) told.clear();
}

/* pages: the saved copy opens at once (repeat visits start instantly) and is refreshed in the background;
   the very first visit (nothing saved yet) waits for the network */
async function pageStrategy(event) {
  const req = event.request, key = new Request(new URL(req.url).pathname);
  const cache = await caches.open(SHELL);
  const hit = (await cache.match(key, { ignoreSearch: true })) || (await cache.match('index.html'));
  const refresh = (async () => {
    const ctrl = new AbortController();
    const res = await withTimeout(fetch(req, { signal: ctrl.signal }), NETWORK_WAIT_PAGES, ctrl);
    if (res && res.ok) await cache.put(key, res.clone());
    return res;
  })();
  if (hit) { event.waitUntil(refresh.catch(() => { })); return hit; }
  try { return await refresh; } catch (err) {
    return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Offline</title><body style="font-family:sans-serif;text-align:center;padding:48px 20px"><h2>You are offline</h2><p>Please try again when you are connected.</p></body>', { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

/* styles and scripts: instant from the phone, refreshed in the background */
async function staleWhileRevalidate(event, cacheName) {
  const req = event.request, cache = await caches.open(cacheName);
  const hit = await cache.match(req, { ignoreSearch: true });
  const net = fetch(req).then((res) => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; }).catch(() => null);
  if (hit) { event.waitUntil(net); return hit; }
  return (await net) || Response.error();
}

/* styles and scripts of the site: served from the copy stored for THIS version (stored together at install, so a page and its
   styles/scripts always match - no half-old, half-new pages). A file that is missing is fetched once and stored. */
async function assetStrategy(event) {
  const req = event.request, cache = await caches.open(SHELL);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  let res = null;
  try { res = await fetch(req); } catch (e) { res = null; }
  if (res && res.ok) event.waitUntil(cache.put(new Request(new URL(req.url).pathname), res.clone()));
  return res || Response.error();
}

/* libraries and fonts from CDNs: fetched with CORS so they are stored at their real size, not as 7 MB "opaque" entries */
async function cdnStrategy(event) {
  const req = event.request, cache = await caches.open(RUNTIME);
  const hit = await cache.match(req.url);
  const net = (async () => {
    let res; try { res = await fetch(new Request(req.url, { mode: 'cors', credentials: 'omit' })); } catch (e) { res = null; }
    if (!res || !res.ok) { try { res = await fetch(req); } catch (e) { return null; } }
    if (res && (res.ok || res.type === 'opaque')) cache.put(req.url, res.clone());
    return res;
  })();
  if (hit) { event.waitUntil(net); return hit; }
  return (await net) || Response.error();
}

async function trimImages(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - MAX_IMAGES; i++) await cache.delete(keys[i]);
}

/* photos and logos: saved the first time they are seen */
async function imageStrategy(event) {
  const req = event.request, cache = await caches.open(IMAGES);
  const hit = await cache.match(req.url);
  if (hit) return hit;
  let res = null;
  try { res = await fetch(new Request(req.url, { mode: 'cors', credentials: 'omit' })); } catch (e) { res = null; }
  if (res && res.ok) { event.waitUntil(cache.put(req.url, res.clone()).then(() => trimImages(cache))); return res; }
  try { return await fetch(req); } catch (e) { return Response.error(); }   // not cacheable (no CORS) – plain pass-through
}

/* Supabase table reads: live when possible, the last good copy when not */
async function dataStrategy(event) {
  const req = event.request, url = new URL(req.url);
  const table = (url.pathname.split('/rest/v1/')[1] || '').split('/')[0];
  if (!PUBLIC_TABLES.has(table)) return fetch(req);
  const cache = await caches.open(DATA);
  const key = new Request(url.origin + url.pathname + url.search);     // keyed by address only (headers like the API key are ignored)
  const ctrl = new AbortController();
  try {
    const res = await withTimeout(fetch(req, { signal: ctrl.signal }), NETWORK_WAIT_DATA, ctrl);
    if (res && res.ok) {
      const copy = res.clone();
      copy.blob().then((blob) => {
        const h = new Headers(copy.headers); h.set('x-psbs-cached-at', String(Date.now()));
        return cache.put(key, new Response(blob, { status: copy.status, statusText: copy.statusText, headers: h }));
      }).catch(() => { });
    }
    return res;
  } catch (err) {
    const hit = await cache.match(key, { ignoreVary: true });
    if (hit) { event.waitUntil(tellPage(event.clientId || event.resultingClientId, hit.headers.get('x-psbs-cached-at'))); return hit; }
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;                                   // saving, signing in, admin actions: always live
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (isAdmin(url)) return;                                         // admin pages and their files: network only
    if (req.mode === 'navigate') { event.respondWith(pageStrategy(event)); return; }
    if (/\.(css|js)$/i.test(url.pathname)) { event.respondWith(assetStrategy(event)); return; }
    if (/manifest\.webmanifest$/i.test(url.pathname)) { event.respondWith(staleWhileRevalidate(event, SHELL)); return; }
    if (/\.(png|jpe?g|webp|svg|ico|gif|woff2?)$/i.test(url.pathname)) { event.respondWith(imageStrategy(event)); return; }
    return;
  }
  if (/\/rest\/v1\//.test(url.pathname)) { event.respondWith(dataStrategy(event)); return; }
  if (/\/storage\/v1\/object\/(public|sign)\//.test(url.pathname)) { event.respondWith(imageStrategy(event)); return; }
  if (/\/(auth|realtime)\/v1\//.test(url.pathname)) return;           // sign-in and live updates are never touched
  if (CDN_HOSTS.has(url.hostname)) { event.respondWith(cdnStrategy(event)); return; }
});
