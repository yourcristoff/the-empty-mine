// Keeps a full copy of all games on the phone, so they work without a signal. sw.js is made from this file by offline.py.
// FILES maps every file to a short fingerprint. Only files that changed are downloaded again, and a download that stops halfway goes on later.
const FILES = {"cave.js":"62c7c7e2","core.js":"bd58a265","dig.js":"68b77051","faces.js":"96bb4a67","field.js":"65d5c49c","font/alegreya-italic.woff2":"08e62971","font/alegreya.woff2":"34d902fd","font/font.css":"7f5a6988","front.js":"cd62d07a","game.js":"c70b90da","guide.css":"3a024a2b","guide.js":"7dc17a6c","help.js":"52b62695","home/kingdom.jpg":"a449ced5","home/mine.jpg":"612567cf","home/parade.jpg":"acfb4f88","home/pocket.jpg":"dca21595","icon-180.png":"14aaeb7f","icon-192.png":"cc51b0fd","icon-512.png":"449080b5","icon.svg":"a2e5e6a9","index.html":"805c7019","kingdom.html":"99e36604","manifest.json":"32d6c430","mine/choices-ui.js":"88acaced","mine/choices.js":"2c49166f","mine/core.js":"068890b8","mine/deep.js":"2d20ff08","mine/game.js":"b3f219fd","mine/help.js":"4a3a1a1e","mine/icon-180.png":"41f014bd","mine/icon-192.png":"c132d6fd","mine/icon-512.png":"6a0e8ff3","mine/icon.svg":"fd759542","mine/index.html":"5705cd5b","mine/manifest.json":"1a00afb1","mine/style.css":"24e3bda9","models.js":"c98d2567","offline.js":"aa113956","parade/app.js":"00330394","parade/art.js":"aa77d09b","parade/art2.js":"529470b5","parade/help.js":"f4aecec7","parade/index.html":"e144f7e5","parade/more.js":"5ee83fed","parade/sim.js":"b18c806f","parade/style.css":"0674b4fc","people.js":"7c576723","pocket/ages.js":"afef780d","pocket/app.js":"6f2bc395","pocket/art.js":"a9323d57","pocket/help.js":"6381dd27","pocket/index.html":"be3e1f63","pocket/rule-ui.js":"465f69d8","pocket/rule.js":"a4107d5e","pocket/saga-art.js":"7975ec41","pocket/saga-ui.js":"a1dc42a2","pocket/saga.js":"aef9a57a","pocket/sim.js":"2366ed7f","pocket/style.css":"00eaad55","pocket/ways-art.js":"0b75ecdb","pocket/ways.js":"99d0134d","realm.js":"563d3b12","sound.js":"bbe02798","story.js":"df4c5710","style.css":"d12d83da","tale-art.js":"b3ed7043","tale-ui.js":"7e1df470","tale.js":"c180072b","three.min.js":"8a5f7249","world.js":"8f63d85b"}, NAME = 'hollow-games', base = new URL('./', self.location).href;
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
