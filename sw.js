// Offline support.
// - App files live in a versioned cache that is replaced on each update.
// - Bible text (KJV, BSB, ASV) and Matthew Henry live in a data cache that updates never delete.
// VERSION and SHELL are written by `npm run stamp` from sw-files.json.
/* stamp:start */
const VERSION = 'bible-app-db69279e44';
const SHELL = [
  './',
  'index.html',
  'styles.css',
  'manifest.webmanifest',
  'src/app.js',
  'src/books.js',
  'src/reference.js',
  'src/bible.js',
  'src/state.js',
  'src/translations.js',
  'src/links.js',
  'src/share.js',
  'src/henry.js',
  'src/notes.js',
  'src/search.js',
  'src/ui/dom.js',
  'src/ui/reader.js',
  'src/ui/picker.js',
  'src/ui/compare.js',
  'src/ui/translation-picker.js',
  'src/ui/explain.js',
  'src/navigation.js',
  'src/ui/notes-list.js',
  'src/ui/settings.js',
  'src/ui/search.js',
  'fonts/inter-latin-400-normal.woff2',
  'fonts/inter-latin-500-normal.woff2',
  'fonts/inter-latin-600-normal.woff2',
  'fonts/inter-latin-700-normal.woff2',
  'fonts/source-serif-4-latin-400-normal.woff2',
  'fonts/source-serif-4-latin-600-normal.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'data/pa-overrides.json',
  'icons/icon-maskable-512.png',
];
/* stamp:end */
const DATA_CACHE = 'bible-data';
const NAV_TIMEOUT = self.NAV_TIMEOUT || 3000;
const BOOK_FILES = ['data/kjv.json', 'data/bsb.json', 'data/asv.json'];
const fresh = url => new Request(url, { cache: 'reload' });

self.addEventListener('install', event => {
  event.waitUntil(Promise.all([
    caches.open(VERSION).then(c => c.addAll(SHELL.map(fresh))),
    caches.open(DATA_CACHE).then(c => c.addAll(BOOK_FILES.map(fresh))),
  ]).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('bible-app-') && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const isData = url => url.hostname === 'bible.helloao.org'
  || (url.origin === self.location.origin && url.pathname.includes('/data/'));

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin && !isData(url)) return;

  // Pages: try the network for updates, but use the saved copy if it is slow or offline.
  if (req.mode === 'navigate') {
    event.respondWith(new Promise(resolve => {
      let done = false;
      const fallback = () => caches.match('index.html').then(hit => {
        if (!done && hit) { done = true; resolve(hit); }
        return hit;
      });
      const timer = setTimeout(fallback, NAV_TIMEOUT);
      fetch(req).then(res => {
        clearTimeout(timer);
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put('index.html', copy));
        }
        if (!done) { done = true; resolve(res); }
      }).catch(() => {
        clearTimeout(timer);
        fallback().then(hit => { if (!done) { done = true; resolve(hit || Response.error()); } });
      });
    }));
    return;
  }

  // Everything else: saved copy first, then the network (keeping a copy).
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(isData(url) ? DATA_CACHE : VERSION).then(c => c.put(req, copy));
      }
      return res;
    })),
  );
});
