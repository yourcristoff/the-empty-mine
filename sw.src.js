// Keeps a full copy of all games on the phone, so they work without a signal. sw.js is made from this file by offline.py.
// FILES maps every file to a short fingerprint. Only files that changed are downloaded again, and a download that stops halfway goes on later.
const FILES = /*FILES*/{}, NAME = 'hollow-games', base = new URL('./', self.location).href;
const key = p => base + p + '?v=' + FILES[p];
const get = async (c, p) => { if (await c.match(key(p))) return; const r = await fetch(key(p), { cache: 'reload' }); if (!r.ok) throw new Error(p + ' ' + r.status); await c.put(key(p), r); };
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(NAME), L = Object.keys(FILES); let bad = null;
  await Promise.all([0, 1, 2, 3].map(async () => { while (L.length) { const p = L.shift(); try { await get(c, p); } catch { try { await get(c, p); } catch (x) { bad = x; } } } }));
  if (bad) throw bad; // the finished files stay, and the next visit fetches the rest
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(NAME), keep = new Set(Object.keys(FILES).map(key)); for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r); await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = e.request.url.split(/[?#]/)[0]; if (e.request.method !== 'GET' || !u.startsWith(base)) return;
  let p = decodeURIComponent(u.slice(base.length)); if (p === '' || p.endsWith('/')) p += 'index.html'; else if (FILES[p + '/index.html']) { e.respondWith(Response.redirect(u + '/')); return; }
  if (!FILES[p]) return; e.respondWith((async () => (await (await caches.open(NAME)).match(key(p))) || fetch(e.request))());
});
