// Permite instalar el sistema como app. Solo guarda en caché los archivos del propio sitio
// (la página, el ícono, la librería); nunca los datos de las mediciones, que viven en Supabase.
const CACHE = 'mediciones-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // Primero la red (así siempre se ve la última versión); si no hay internet, la copia guardada.
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
    return res;
  }).catch(() => caches.match(r)));
});
