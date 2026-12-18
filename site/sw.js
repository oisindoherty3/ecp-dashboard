// Offline support for the hosted dashboard: app shell and data are cached,
// data files are refreshed from the network whenever it is available.
const CACHE = 'ecp-map-v1';
const SHELL = ['./', 'index.html', 'parser.js', 'ecp.json', 'tdp.json', 'nodes.json', 'areas.json', 'ireland.json',
  'fonts/geist.woff2', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const local = u.origin === location.origin, cdn = u.hostname === 'cdnjs.cloudflare.com';
  if (!local && !cdn) return;
  const fresh = local && /(\.json|\.html|\/)$/.test(u.pathname);
  if (fresh) { // network first, so new report data shows up straight away
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); return res }).catch(() => caches.match(r)));
  } else { // cache first for fonts, icons and libraries
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); return res })));
  }
});
