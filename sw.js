// Jaringan dulu, cache sebagai cadangan saat offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const salin = r.clone(); caches.open('manggisku-v1').then(c => c.put(e.request, salin)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
