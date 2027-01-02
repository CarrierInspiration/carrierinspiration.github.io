// Opens from the phone's saved copy, then fetches a newer one for next time.
// Raise the number in CACHE with every change, so phones notice it.
// Other apps on this website keep their own caches, so only "number-your-days-" ones are touched.
const CACHE = 'number-your-days-v3';
const FILES = ['./', 'app.css', 'app.js', 'savecode.js', 'fredoka.woff2', '../wordkeeper/hand.woff2', '../app/ministry-logo.png', '../app/number-your-days.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.indexOf('number-your-days-') === 0 && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const page = url.pathname.replace(/index\.html$/, '') === new URL('./', location).pathname;
  if (e.request.mode === 'navigate' && !page) return; // another file opened by itself must not replace the start page
  const key = page ? './' : e.request;
  const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    if (!r.ok) return r;
    const copy = r.clone();
    return caches.open(CACHE).then(c => c.put(key, copy)).then(() => r);
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fresh));
});
