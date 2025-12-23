
const CACHE_NAME = 'gestor-estoque-pro-v2';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Tenta fazer cache dos assets estáticos iniciais
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Estratégia: Stale-While-Revalidate para navegação e scripts (Tenta cache, mas atualiza em background)
  // Estratégia: Cache First para imagens e fontes
  // Ignora chamadas de API externas se houver

  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        const fetchPromise = fetch(event.request).then((networkResponse) => {
            // Atualiza o cache com a nova versão se disponível
            if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
                const responseToCache = networkResponse.clone();
                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, responseToCache);
                });
            }
            return networkResponse;
        }).catch(() => {
            // Se falhar (offline) e não tiver cache, falha silenciosa ou fallback
        });

        // Retorna cache se existir, senão espera a rede
        return cachedResponse || fetchPromise;
      })
    );
  } else {
    // Requisições externas (CDNs, Fontes, etc)
    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            return cachedResponse || fetch(event.request).then(res => {
                 // Cacheia recursos externos também para garantir funcionamento offline
                 if (res && res.status === 200) {
                     const responseToCache = res.clone();
                     caches.open(CACHE_NAME).then((cache) => {
                         cache.put(event.request, responseToCache);
                     });
                 }
                 return res;
            });
        })
    );
  }
});
