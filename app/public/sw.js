/* Minimal service worker: lets phones show system notifications for live updates and open the app on tap. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const gid = e.notification.data && e.notification.data.gid;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) { c.postMessage({ type: 'open', gid }); return c.focus(); } }
    return self.clients.openWindow('/');
  }));
});
