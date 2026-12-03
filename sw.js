// KNOVA · trabajador de fondo: guarda la app en el teléfono para que abra y venda sin internet.
// Los datos (Supabase) nunca se guardan aquí: la app los maneja con su propia cola.
const VERSION = 'knova-2026-12-03a';
const BASE = [
  './', './index.html', './app/app.css', './app/app.js', './js/config.js', './js/orbe.js',
  './manifest.webmanifest', './icono.svg',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm'
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await Promise.all(BASE.map((u) => c.add(u).catch(() => null)));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (url.hostname.endsWith('supabase.co')) return;           // datos: siempre en vivo
  if (r.mode === 'navigate') {                                  // páginas: primero internet, si no hay, la guardada
    e.respondWith((async () => {
      try {
        const res = await fetch(r);
        const c = await caches.open(VERSION); c.put(r, res.clone());
        return res;
      } catch {
        return (await caches.match(r, { ignoreSearch: true })) || (await caches.match('./index.html')) || Response.error();
      }
    })());
    return;
  }
  e.respondWith((async () => {                                  // archivos: la guardada al instante y se actualiza por detrás
    const c = await caches.open(VERSION);
    const guardada = await c.match(r);
    const red = fetch(r).then((res) => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }).catch(() => null);
    return guardada || (await red) || Response.error();
  })());
});
