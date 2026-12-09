// KNOVA · trabajador de fondo: guarda la app en el teléfono para que abra y venda sin internet.
// Los datos (Supabase) nunca se guardan aquí: la app los maneja con su propia cola.
const VERSION = 'knova-2026-12-09b';
const BASE = [
  './', './index.html', './app/app.css', './app/app.js', './app/modulos1.js', './app/modulos2.js', './app/modulos3.js', './app/tutorial.js', './js/config.js', './js/orbe.js', './js/efectos.js', './js/arranque.js',
  './manifest.webmanifest', './icono.svg',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm'
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    // cache 'reload': pedirlos frescos al servidor y no a la caché del navegador (si no, la versión nueva guarda archivos viejos)
    await Promise.all(BASE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => null)));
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
  if (url.hostname.endsWith('openfoodfacts.org')) return;      // nombres por código: en vivo, sin guardar
  if (r.mode === 'navigate') {                                  // páginas: primero internet, si no hay, la guardada
    e.respondWith((async () => {
      try {
        const res = await fetch(r);
        if (res.ok) { const c = await caches.open(VERSION); c.put(r, res.clone()); }   // nunca guardar páginas de error
        return res;
      } catch {
        const guardada = await caches.match(r, { ignoreSearch: true });
        if (guardada) return guardada;
        const deLaApp = !/\/(central|arma|catalogo)(\/|$)/.test(url.pathname);   // la Central y Arma no son la app del cliente
        return (deLaApp && await caches.match('./index.html')) || new Response('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><p style="font:16px system-ui;padding:24px">Sin internet. Esta página necesita conexión.</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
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
