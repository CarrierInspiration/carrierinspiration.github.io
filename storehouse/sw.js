// Storehouse became /app/. This replaces its old saved files, once, with the page that passes people on.
const CACHE = 'storehouse-v4';
const FILES = ['./', '../app/app.css', '../app/icon-192.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => {
    const old = ks.filter(k => k.indexOf('storehouse-') === 0 && k !== CACHE);
    return Promise.all(old.map(k => caches.delete(k)))
      .then(() => self.clients.claim())
      .then(() => old.length ? self.clients.matchAll({ type: 'window' }) : [])
      .then(cs => { cs.forEach(c => { c.navigate(c.url).catch(() => {}); }); }); // not waited for: the page's own load waits for this to end
  }));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const page = url.pathname.replace(/index\.html$/, '') === new URL('./', location).pathname;
  if (e.request.mode === 'navigate' && !page) return;
  if (!page && url.pathname !== new URL('../app/app.css', location).pathname && url.pathname !== new URL('../app/icon-192.png', location).pathname) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => r.ok ? r : Promise.reject()).catch(() => caches.open(CACHE).then(c => c.match(page ? './' : url.href)).then(h => h || Response.error())));
});
