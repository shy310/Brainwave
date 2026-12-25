// BrainWave service worker. Two jobs:
// 1. The app opens without internet: its code and pictures are kept on the device.
// 2. Reminders sent by Web Push show up and open the right page.
//
// The page itself (index.html) always comes from the internet when there is some, so an update is never
// missed. A new version's files are stored first; only then does it replace the old one. Nothing from
// /api or from the database is stored here (the app keeps copies of lectures itself: src/lib/copies.ts).

const APP = 'bw-app-1';
const PAGE = '/index.html';
/** After this long, a page is opened from the device instead. */
const SLOW_MS = 4000;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  await self.clients.claim();
  for (const name of await caches.keys()) if (name.startsWith('bw-app-') && name !== APP) await caches.delete(name);
  const page = await fetch('/', { cache: 'no-cache' }).catch(() => null);
  if (isPage(page)) await keep(page);
})()));

const isPage = (res) => Boolean(res && res.ok && !res.redirected && (res.headers.get('content-type') || '').includes('text/html'));

/** Store this version of the app: its main files, then the page, then drop files no longer used. */
let keeping = null;
const keep = (page) => (keeping = (keeping || Promise.resolve()).then(async () => {
  const cache = await caches.open(APP);
  const html = await page.text();
  const old = await cache.match(PAGE);
  if (old && await old.text() === html) return;
  const list = await fetch('/app-files.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null));
  // While a new version is being published, the page and the list can be from different versions: wait for the next visit.
  if (!list || !list.page.every((file) => html.includes(file))) return;
  const saving = navigator.connection && navigator.connection.saveData;
  for (const file of saving ? list.page : list.offline) {
    if (await cache.match(file)) continue;
    const res = await fetch(file);
    if (!res.ok) return;
    await cache.put(file, res);
  }
  await cache.put(PAGE, new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8' } }));
  const used = new Set(list.all);
  for (const request of await cache.keys()) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/assets/') && !used.has(pathname)) await cache.delete(request);
  }
}).catch((err) => console.warn('Could not store the app for offline use', err)));

const openPage = async (event) => {
  const fresh = fetch(event.request);
  // A copy for the device; the student gets the answer itself.
  event.waitUntil(fresh.then((res) => (isPage(res) ? keep(res.clone()) : undefined)).catch(() => {}));
  const stored = async () => (await caches.open(APP)).match(PAGE);
  const slow = new Promise((resolve) => setTimeout(resolve, SLOW_MS)).then(stored);
  try {
    return (await Promise.race([fresh, slow])) || await fresh;
  } catch (err) {
    const page = await stored();
    if (page) return page;
    throw err;
  }
};

const openFile = async (event) => {
  const cache = await caches.open(APP);
  const stored = await cache.match(event.request, { ignoreVary: true });
  const load = () => fetch(event.request).then((res) => {
    if (res.status === 200 && !(res.headers.get('content-type') || '').includes('text/html')) event.waitUntil(cache.put(event.request, res.clone()));
    return res;
  });
  if (!stored) return load();
  // Files in /assets never change (their name changes instead). Pictures may: refresh them for next time.
  if (!new URL(event.request.url).pathname.startsWith('/assets/')) event.waitUntil(load().catch(() => {}));
  return stored;
};

// Files the page downloaded before this service worker was there.
self.addEventListener('message', (event) => {
  const files = event.data && event.data.keep;
  if (!Array.isArray(files)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(APP);
    for (const file of files) {
      if (typeof file !== 'string' || !/^\/(assets|brand|icons)\//.test(file) || await cache.match(file)) continue;
      const res = await fetch(file).catch(() => null);
      if (res && res.status === 200 && !(res.headers.get('content-type') || '').includes('text/html')) await cache.put(file, res);
    }
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || request.headers.has('range')) return;
  if (request.mode === 'navigate') { if (!url.pathname.startsWith('/api/')) event.respondWith(openPage(event)); return; }
  if (/^\/(assets|brand|icons)\//.test(url.pathname)) event.respondWith(openFile(event));
});

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { title: 'BrainWave', body: event.data ? event.data.text() : '' }; }
  const url = typeof data.url === 'string' && data.url.startsWith('/') ? data.url : '/';
  event.waitUntil(self.registration.showNotification(data.title || 'BrainWave', {
    body: data.body || '',
    tag: data.tag || 'bw',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    data: { url },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/', self.location.origin).href;
  event.waitUntil((async () => {
    const tabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const tab = tabs.find((c) => new URL(c.url).origin === self.location.origin);
    if (tab) { await tab.focus(); return tab.navigate(url).catch(() => undefined); }
    return self.clients.openWindow(url);
  })());
});
