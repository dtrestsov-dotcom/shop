const CACHE_NAME = 'nuts-shop-v5';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Не перехватываем открытие страницы и внешние API — пусть браузер грузит напрямую без задержек
  if (event.request.mode === 'navigate') return;
});
