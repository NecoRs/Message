const CACHE = 'rawaq-v9';
const SHELL = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'vendor/peerjs.min.js',
  'vendor/qrcode.min.js',
  'config.js',
  'e2e.js',
  'emoji.js',
  'lang.js',
  'i18n.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('rawaq-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (FONT_HOSTS.includes(url.hostname)) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      }))
    );
    return;
  }
  if (url.origin !== self.location.origin) return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const fromNet = fetch(req).then((res) => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    });
    const slow = new Promise((resolve) => setTimeout(resolve, 4000));
    try {
      const res = await Promise.race([fromNet, slow]);
      if (res) return res;
    } catch (_) {}
    const hit = await cache.match(req, { ignoreSearch: true }) ||
      (req.mode === 'navigate' ? await cache.match('index.html') : null);
    return hit || fromNet;
  })());
});

self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (wins.some((w) => w.visibilityState === 'visible' && w.focused)) return;
    let txt = { body: 'You have a new message', lang: 'en', dir: 'ltr' };
    try {
      const hit = await (await caches.open('hush-meta')).match('push-text');
      if (hit) txt = Object.assign(txt, await hit.json());
    } catch (_) {}
    await self.registration.showNotification('Hush', {
      body: txt.body,
      icon: 'icons/icon-192.png',
      badge: 'icons/icon-192.png',
      tag: 'rawaq-inbox',
      renotify: true,
      lang: txt.lang,
      dir: txt.dir,
      data: { id: '' },
    });
    if (self.navigator && self.navigator.setAppBadge) self.navigator.setAppBadge().catch(() => {});
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const id = (e.notification.data && e.notification.data.id) || '';
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if ('focus' in w) {
        w.postMessage({ t: 'open', id });
        return w.focus();
      }
    }
    return self.clients.openWindow('./#open=' + encodeURIComponent(id));
  })());
});
