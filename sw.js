// Achtergrondhulp van Roomies: toont pushmeldingen, ook als de app dicht is. Bewaart niets en onderschept geen verkeer.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const doel = pad => { try { const u = new URL(pad || './', self.registration.scope); return u.href.startsWith(self.registration.scope) ? u.href : self.registration.scope; } catch { return self.registration.scope; } };
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(String(d.titel || 'Roomies'), { body: String(d.tekst || ''), icon: 'icoon.png', tag: d.tag ? String(d.tag) : undefined, data: { url: doel(d.url) } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = doel(e.notification.data && e.notification.data.url);
  e.waitUntil((async () => {
    // Het doel wordt ook even bewaard: start de app op zonder dat adres, dan leest hij het hier.
    try { await (await caches.open('roomies-doel')).put('doel', new Response(JSON.stringify({ url, t: Date.now() }))); } catch {}
    for (const c of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) {
      if (!c.url.startsWith(self.registration.scope)) continue;
      // De open app krijgt het doel als bericht; zo opent hij de plant ook als navigeren niet mag.
      try { c.postMessage({ roomies: url }); } catch {}
      try { return await c.focus(); } catch { return; }
    }
    return self.clients.openWindow(url);
  })());
});
