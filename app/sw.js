// Opens from the phone's saved copy, then fetches a newer one for next time.
// Raise the number in CACHE with every change: phones then fetch everything anew, and an open page shows it by itself (renew() in app.js).
// Other apps on this website keep their own caches, so only "ministry-app-" ones are touched.
const CACHE = 'ministry-app-v24';
const FILES = ['./', 'app.css', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'ministry-logo.png', 'apple-touch-icon.png', 'wordkeeper.png', 'spelldaspeech.png', 'quest.png', 'living-words.png', 'number-your-days.png', 'count-the-cost.png', 'vessel.png', 'clay-course.png',
  '../assets/cormorant-garamond-latin-600-normal.woff2', '../assets/inter-latin-500-normal.woff2', '../assets/inter-latin-600-normal.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.indexOf('ministry-app-') === 0 && k !== CACHE).map(k => caches.delete(k)))
      .then(() => self.clients.claim())
      .then(() => ks.some(k => k === 'ministry-app-v1' || k === 'ministry-app-v2') ? self.clients.matchAll({ type: 'window' }) : []))
    // versions 1 and 2 couldn't show a newer one by themselves; not waited for, or the page and this would wait for each other
    .then(cs => { cs.forEach(c => { c.navigate(c.url.split('#')[0]).catch(() => {}); }); }));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || /\.mp4$/.test(url.pathname)) return; // films come in pieces, which can't be saved here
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
