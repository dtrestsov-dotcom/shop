const CACHE_NAME = 'nuts-shop-v8';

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
self.addEventListener('push', function(event) {
  let data = { title: 'Орехи и Сухофрукты', body: 'Обновление по вашему заказу', url: '/shop/' };
  try {
    if (event.data) data = Object.assign(data, event.data.json());
  } catch (e) {
    if (event.data) data.body = event.data.text();
  }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/shop/icon-192.png',
      badge: '/shop/icon-192.png',
      vibrate:,
      data: { url: data.url || '/shop/' }
    })
  );
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/shop/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      for (const client of clientList) {
        if (client.url.includes('/shop') && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});
