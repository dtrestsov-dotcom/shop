const CACHE_NAME = 'nuts-shop-v23';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('nuts-shop-')).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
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
    Promise.all([
      self.registration.showNotification(data.title, {
        body: data.body,
        icon: '/shop/icon-192.png',
        badge: '/shop/icon-192.png',
        data: { url: data.url || '/shop/' }
      }),
      (self.navigator && self.navigator.setAppBadge) ? self.navigator.setAppBadge(1).catch(() => {}) : Promise.resolve(),
      clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
        list.forEach(c => c.postMessage({ type: 'ORDER_UPDATED', data }));
      })
    ])
  );
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  const rawUrl = (event.notification.data && event.notification.data.url) || '/shop/';
  const targetUrl = rawUrl + (rawUrl.includes('?') ? '&' : '?') + 'from_push=1';
  event.waitUntil(
    Promise.all([
      (self.navigator && self.navigator.clearAppBadge) ? self.navigator.clearAppBadge().catch(() => {}) : Promise.resolve(),
      clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async clientList => {
        for (const client of clientList) {
          if (client.url.includes('/shop') && 'focus' in client) {
            if ('navigate' in client) { try { await client.navigate(targetUrl); } catch (e) {} }
            return client.focus();
          }
        }
        if (clients.openWindow) return clients.openWindow(targetUrl);
      })
    ])
  );
});
