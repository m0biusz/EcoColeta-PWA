const VERSION = 'ecocoleta-v3';
const SHELL = ['/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];

async function cacheShell() {
  const cache = await caches.open(VERSION);
  const page = await fetch('/', { cache: 'reload' });
  if (!page.ok) throw new Error('Não foi possível obter a página inicial.');
  const html = await page.clone().text();
  const assets = [...html.matchAll(/(?:src|href)=["'](\/assets\/[^"']+)["']/g)].map((match) => match[1]);
  if (!assets.length) throw new Error('A página inicial não incluiu os arquivos do aplicativo.');
  await cache.put('/index.html', page);
  await cache.addAll([...SHELL, ...new Set(assets)]);
}

self.addEventListener('install', (event) => {
  event.waitUntil(cacheShell().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(Promise.all([
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key)))),
    self.clients.claim()
  ]));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || request.method !== 'GET') return;
  if (url.pathname === '/api/health' || url.pathname === '/api/report' || url.pathname === '/api/reports') return;

  if (url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(request).then((response) => {
      if (response.ok) caches.open(VERSION).then((cache) => cache.put(request, response.clone()));
      return response;
    }).catch(() => caches.match(request).then((cached) => cached || Response.json({ error: 'Sem conexão e sem consulta salva.' }, { status: 503 }))));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((response) => response.ok ? response : caches.match('/index.html').then((cached) => cached || response)).catch(() => caches.match('/index.html')));
    return;
  }
  event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => {
    if (response.ok) caches.open(VERSION).then((cache) => cache.put(request, response.clone()));
    return response;
  })));
});
