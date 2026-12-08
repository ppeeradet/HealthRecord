// เปิดแอปได้ตอนไม่มีเน็ต: ใช้ของใหม่จากเน็ตก่อน ถ้าไม่ได้ค่อยใช้ของที่เก็บไว้ (ข้อมูลสุขภาพไม่ผ่านที่นี่)
const CACHE = 'healthrecord-shell';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
