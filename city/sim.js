// The rules of Everline. No drawing here: a bot can play it in Node (.tests/citybot.mjs).
import {N, N2, CELL, HALF, MAPS, landOf} from './maps.js';
const {min, max, floor, abs, round, hypot, random: rnd} = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v));
export const DI = [1, 0, -1, 0], DJ = [0, 1, 0, -1], DN = [1, N, -1, -N];
export const ZN = ['', 'Homes', 'Shops', 'Work'], ZK = [null, 'home', 'shop', 'work'];
export const STY = [
  {name: 'Glass', text: 'Clear towers. More money from work.'},
  {name: 'Garden', text: 'Green terraces. Homes are happier.', lv: 3},
  {name: 'Neon', text: 'Bright signs. Shops earn more.', lv: 5},
  {name: 'Copper', text: 'Warm stone and metal. Work is cleaner.', lv: 7},
];
export const NEED = [0, 0, 120, 500, 1400, 3200, 7000, 14000, 26000, 45000, 70000], LNAME = ['', 'Outpost', 'Village', 'Small town', 'Town', 'Large town', 'City', 'Big city', 'Metropolis', 'Capital', 'Wonder of the world'];
// what you can place. w: size in cells, pow and wat: what it gives, up: cost to run each minute, r: how far it reaches in cells
export const KIND = {
  wind: {n: 'Wind mast', g: 'power', w: 1, cost: 900, pow: 50, up: 8, lv: 1, t: 'Clean power. Stronger on windy maps.'},
  burner: {n: 'Heat plant', g: 'power', w: 2, cost: 2400, pow: 420, up: 60, lv: 2, dirt: 1, t: 'Strong and cheap, but it smokes.'},
  sun: {n: 'Sun field', g: 'power', w: 3, cost: 6500, pow: 620, up: 40, lv: 5, t: 'Clean and quiet. Needs space.'},
  fusion: {n: 'Star core', g: 'power', w: 3, cost: 42000, pow: 6500, up: 420, lv: 7, t: 'A small star in a ring. Clean and huge.'},
  pump: {n: 'Water pump', g: 'power', w: 1, cost: 700, wat: 260, up: 10, lv: 1, coast: 1, t: 'Place it beside water.'},
  catcher: {n: 'Cloud catcher', g: 'power', w: 2, cost: 5200, wat: 2600, up: 60, lv: 4, t: 'Water from the air. Works anywhere.'},
  park: {n: 'Pocket park', g: 'care', w: 1, cost: 350, up: 5, lv: 1, r: 5, cov: 'park', p: .5, t: 'Trees and benches for the streets around it.'},
  garden: {n: 'Garden', g: 'care', w: 3, cost: 2800, up: 28, lv: 3, r: 10, cov: 'park', p: 1, t: 'A big green place with a pond.'},
  air: {n: 'Air tree', g: 'care', w: 1, cost: 2600, up: 30, lv: 4, r: 9, cov: 'air', p: 1, t: 'Cleans the air around it.'},
  school: {n: 'School', g: 'care', w: 2, cost: 2600, up: 45, lv: 2, r: 12, cov: 'school', p: .75, road: 1, t: 'Better jobs and taller buildings.'},
  campus: {n: 'Campus', g: 'care', w: 3, cost: 21000, up: 260, lv: 7, r: 22, cov: 'school', p: 1, road: 1, t: 'A big school for a big part of the city.'},
  safe: {n: 'Rescue hub', g: 'care', w: 2, cost: 2200, up: 45, lv: 2, r: 13, cov: 'safe', p: 1, road: 1, t: 'Doctors, fire crews and guards in one place.'},
  port: {n: 'Harbour', g: 'move', w: 3, cost: 16000, up: 120, lv: 6, coast: 1, road: 1, t: 'Ships bring trade. Work earns 15% more.'},
  hub: {n: 'Drone hub', g: 'move', w: 2, cost: 9000, up: 90, lv: 6, r: 13, cov: 'hub', p: 1, road: 1, t: 'Parcels fly. Fewer trucks on the streets.'},
  drum: {n: 'The Drum', g: 'big', w: 4, cost: 30000, up: 0, lv: 4, big: 60, r: 16, cov: 'park', p: .8, t: 'A round concert hall. Everyone is happier.'},
  ear: {n: 'The Listener', g: 'big', w: 4, cost: 55000, up: 0, lv: 6, big: 75, r: 20, cov: 'school', p: 1, t: 'A giant dish. Warns you early, so disasters do half the harm.'},
  dome: {n: 'Sun Garden', g: 'big', w: 5, cost: 90000, up: 0, lv: 7, big: 90, r: 20, cov: 'park', p: 1, air: 1, t: 'A forest under glass. Clean air far around.'},
  gate: {n: 'Tide Engine', g: 'big', w: 4, cost: 120000, up: 0, lv: 8, big: 90, coast: 1, pow: 9000, t: 'Turns waves into power. No wave can hurt the city.'},
  halo: {n: 'The Halo', g: 'big', w: 5, cost: 180000, up: 0, lv: 8, big: 120, t: 'A ring that floats over the city. Visitors bring money.'},
  mount: {n: 'Green Mountain', g: 'big', w: 5, cost: 260000, up: 0, lv: 9, big: 150, pop: 7000, t: 'A mountain you can live in. 7,000 people, no cars.'},
  line: {n: 'The Star Line', g: 'big', w: 5, cost: 450000, up: 0, lv: 10, big: 200, t: 'A line from the ground to the stars. The end of the road, and the start of a new one.'},
};
export const LAY = { // what you draw with a finger
  street: {n: 'Street', g: 'road', cost: 25, lv: 1, t: 'Cars, light and life. Buildings grow beside it.'},
  avenue: {n: 'Avenue', g: 'road', cost: 70, lv: 3, t: 'Carries more than twice the cars. Draw it over a street to widen it.'},
  sky: {n: 'Sky road', g: 'road', cost: 260, lv: 4, t: 'Flies over everything. Start and end it on a street.'},
  rail: {n: 'Train', g: 'road', cost: 220, lv: 5, t: 'Stations appear by themselves. Fewer cars nearby.'},
};
export const CAP = [null, [0, 6, 16, 44, 105, 230], [0, 4, 9, 20, 44, 88], [0, 8, 18, 42, 95, 190]];
const area = w => w * w * (1 + (w - 1) * .12);
export const capOf = b => CAP[b.z][b.lv] * area(b.w);
const RC = [0, 1, 2.5];

export function makeSim(o = {}) {
  const M = MAPS.find(m => m.id == o.map) || MAPS[0], L = landOf(M), relax = !!o.relax;
  const G = {M, L, relax, t: 0, money: relax ? 1e6 : round(15000 * M.money), lv: relax ? 10 : 1, name: o.name || 'Everline', pop: 0, jobs: 0, workers: 0, happy: 60, dem: [0, 1, .3, .6], pow: 0, powU: 0, wat: 0, watU: 0, inc: 0, out: 0, trips: 0, tripT: 0, jam: 0, rides: 0, stars: {}, made: 0, best: 0, freeze: false,
    r: new Uint8Array(N2), s: new Uint8Array(N2), q: new Uint8Array(N2), z: new Uint8Array(N2), d: new Uint8Array(N2), at: new Int32Array(N2), on: new Uint8Array(N2), F: new Float32Array(N2 * 2), P: new Float32Array(N2), V: new Float32Array(N2),
    cov: {park: new Float32Array(N2), school: new Float32Array(N2), safe: new Float32Array(N2), air: new Float32Array(N2), hub: new Float32Array(N2), rail: new Float32Array(N2)}, B: new Map(), next: 1, stations: [], routes: [], ev: null, evT: 260, log: [], ver: {road: 0, zone: 0, b: 0, sky: 0, rail: 0}, undo: [], sink: () => {}};
  const {r, s, q, z, d, at, on, F, P, V, cov, B} = G, say = (k, v) => G.sink(k, v);
  const inn = (i, j) => i >= 0 && j >= 0 && i < N && j < N, C = (i, j) => j * N + i;
  G.entry = C(0, M.EZ);
  for (let i = 0; i <= M.EL - 8; i++) { r[C(i, M.EZ)] = 2; L[C(i, M.EZ)] == 2 && (L[C(i, M.EZ)] = 0); }

  // ---- roads and who can reach the highway ----
  const mask = (a, c) => { const i = c % N, j = c / N | 0; let m = 0; for (let k = 0; k < 4; k++) if (inn(i + DI[k], j + DJ[k]) && a[c + DN[k]]) m |= 1 << k; return m; }, bits = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1);
  G.mask = mask; G.bits = bits;
  const link = c => s[c] && r[c] && bits(mask(s, c)) <= 1; G.link = link; // a sky road comes down where it ends on a street
  const st = new Int32Array(N2 * 2), seen = new Uint8Array(N2 * 2);
  const roads = () => {
    seen.fill(0); let n = 0; if (r[G.entry]) { st[n++] = G.entry; seen[G.entry] = 1; }
    while (n) { const c = st[--n], g = c % N2, a = c >= N2 ? s : r, o = c - g, i = g % N, j = g / N | 0; for (let k = 0; k < 4; k++) if (inn(i + DI[k], j + DJ[k])) { const e = g + DN[k]; if (a[e] && !seen[e + o]) { seen[e + o] = 1; st[n++] = e + o; } } if (link(g)) { const e = o ? g : g + N2; if (!seen[e]) { seen[e] = 1; st[n++] = e; } } }
    for (let c = 0; c < N2; c++) on[c] = r[c] && seen[c] ? 1 : 0;
    for (const b of B.values()) b.gate = gate(b);
    G.ver.road++; G.ver.sky++; lots = null; G.routes.length = 0;
  };
  const ring = (x, y, w, f) => { for (let k = 0; k < w; k++) for (const [i, j] of [[x + k, y - 1], [x + k, y + w], [x - 1, y + k], [x + w, y + k]]) if (inn(i, j) && f(C(i, j), i, j)) return true; return false; };
  const gate = b => { let g = -1; ring(b.x, b.y, b.w, c => { if (on[c]) { g = c; return true; } if (r[c] && g < 0) g = -2; }); return g; };

  // ---- trains: the stations place themselves ----
  const rails = () => {
    G.stations = []; const done = new Uint8Array(N2); let line = 0;
    for (let c = 0; c < N2; c++) if (q[c] && !done[c]) { line++; const all = [], Q = [c]; done[c] = 1; while (Q.length) { const e = Q.pop(); all.push(e); const m = mask(q, e); for (let k = 0; k < 4; k++) if (m >> k & 1 && !done[e + DN[k]]) { done[e + DN[k]] = 1; Q.push(e + DN[k]); } }
      if (all.length < 5) continue; const ends = all.filter(e => bits(mask(q, e)) == 1), S = []; const far = (e, k) => S.every(f => abs(e % N - f % N) + abs((e / N | 0) - (f / N | 0)) >= k);
      for (const e of ends) if (far(e, 4)) S.push(e); if (!S.length) S.push(all[0]);
      const dist = new Map([[S[0], 0]]), W = [S[0]]; for (let h = 0; h < W.length; h++) { const e = W[h], m = mask(q, e); for (let k = 0; k < 4; k++) if (m >> k & 1 && !dist.has(e + DN[k])) { dist.set(e + DN[k], dist.get(e) + 1); W.push(e + DN[k]); } }
      for (const e of W) { const m = mask(q, e); if (dist.get(e) % 7 < 3 && far(e, 6) && (m == 5 || m == 10)) S.push(e); }
      for (const e of S) G.stations.push({c: e, line, n: 0}); }
    cover(); G.ver.rail++;
  };
  const stamp = (a, x, y, R, p) => { for (let j = max(0, floor(y - R)); j <= min(N - 1, y + R); j++) for (let i = max(0, floor(x - R)); i <= min(N - 1, x + R); i++) { const v = 1 - hypot(i - x, j - y) / (R + .5); if (v > 0) { const c = C(i, j); a[c] = min(1, a[c] + p * min(1, v * 2.2)); } } };
  const cover = () => { for (const k in cov) cov[k].fill(0); for (const b of B.values()) { const K = KIND[b.k]; if (K && K.r && b.done >= 1) { stamp(cov[K.cov], b.x + b.w / 2 - .5, b.y + b.w / 2 - .5, K.r, K.p); if (K.air) stamp(cov.air, b.x + 2, b.y + 2, K.r, 1); } } for (const e of G.stations) stamp(cov.rail, e.c % N, e.c / N | 0, 7, 1); };

  // ---- buildings ----
  const cells = (b, f) => { for (let j = 0; j < b.w; j++) for (let i = 0; i < b.w; i++) f(C(b.x + i, b.y + j)); };
  const add = b => { b.i = b.i || G.next++; G.next = max(G.next, b.i + 1); if (!b.seed) b.seed = 1 + rnd() * 1e6 | 0; b.pop = b.pop || 0; b.hp = b.hp == null ? 60 : b.hp; b.age = b.age || 0; b.fire = b.fire || 0; b.done = b.done == null ? 0 : b.done; B.set(b.i, b); cells(b, c => { at[c] = b.i; }); b.gate = gate(b); G.ver.b++; lots = null; say('add', b); return b; };
  const drop = (b, why) => { if (!B.has(b.i)) return; B.delete(b.i); cells(b, c => { if (at[c] == b.i) at[c] = 0; }); G.ver.b++; lots = null; say('drop', {b, why}); if (KIND[b.k] && KIND[b.k].r) cover(); };
  G.drop = drop; G.get = c => B.get(at[c]);
  const coast = (x, y, w) => ring(x, y, w, c => L[c] == 1 && !r[c]);
  const free = (x, y, w, own) => { for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { if (!inn(x + i, y + j)) return 'Too close to the edge'; const c = C(x + i, y + j); if (L[c] == 1) return 'That is water'; if (L[c] == 2) return 'That is a hill'; if (r[c] || s[c] || q[c]) return 'A road is in the way'; const b = B.get(at[c]); if (b && !(own && b.z)) return 'A building is in the way'; } return ''; };
  G.canPlace = (k, x, y) => { const K = KIND[k]; if (G.lv < K.lv) return `Opens at city level ${K.lv}`; if (K.big && [...B.values()].some(b => b.k == k)) return 'You already have one'; const e = free(x, y, K.w, 1); if (e) return e; if (K.coast && !coast(x, y, K.w)) return 'Place it beside water'; if (K.road && !ring(x, y, K.w, c => r[c])) return 'It must touch a street'; if (!relax && G.money < K.cost) return `You need ${K.cost - floor(G.money)} more coins`; return ''; };
  G.near = (k, i, j) => { const w = KIND[k].w, x = i - (w >> 1), y = j - (w >> 1); let best = null, bd = 99, why = G.canPlace(k, x, y); if (!why) return {x, y, why}; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const e = hypot(a, b); if (e < bd && !G.canPlace(k, x + a, y + b)) { bd = e; best = {x: x + a, y: y + b, why: ''}; } } return best || {x, y, why}; }; // helps a fat finger

  // ---- undo ----
  const mark = () => { G.undo.push({r: r.slice(), s: s.slice(), q: q.slice(), z: z.slice(), d: d.slice(), money: G.money, gone: [], put: []}); if (G.undo.length > 25) G.undo.shift(); return G.undo[G.undo.length - 1]; };
  G.back = () => { const u = G.undo.pop(); if (!u) return false; for (const i of u.put) { const b = B.get(i); if (b) drop(b, 'undo'); } r.set(u.r); s.set(u.s); q.set(u.q); z.set(u.z); d.set(u.d); G.money += u.back; for (const b of [...B.values()]) { let bad = 0; cells(b, c => { if (r[c] || s[c] || q[c]) bad = 1; }); if (bad) drop(b, 'undo'); } for (const b of u.gone) { let ok = 1; cells(b, c => { if (at[c]) { const e = B.get(at[c]); if (e && e.z) drop(e, 'undo'); else ok = 0; } }); if (ok) add(b); } G.ver.zone++; roads(); rails(); return true; };
  const pay = (u, n) => { if (!relax) G.money -= n; u.back = relax ? 0 : n; };

  // ---- what the player does ----
  G.price = (k, path) => { let n = 0, bad = ''; for (const c of path) { const l = L[c]; if (k == 'street' || k == 'avenue') { if (l == 2) bad = 'Streets cannot climb hills'; const b = B.get(at[c]); if (b && !b.z) bad = 'A building is in the way'; if (r[c] < (k == 'street' ? 1 : 2)) n += LAY[k].cost * (l == 1 ? 3 : 1); } else { const b = B.get(at[c]), a = k == 'sky' ? s : q; if (b && !b.z) bad = 'A building is in the way'; if (l == 2 && k == 'rail') bad = 'Trains cannot climb hills'; if (l == 2 && k == 'sky') bad = 'Hills are in the way'; if (!a[c]) n += LAY[k].cost; } } return {n, bad}; };
  G.draw = (k, path) => {
    if (!path.length) return ''; const {n, bad} = G.price(k, path); if (bad) return bad; if (G.lv < LAY[k].lv) return `Opens at city level ${LAY[k].lv}`; if (!relax && n > G.money) return `You need ${floor(n - G.money)} more coins`; if (!n) return '';
    const u = mark(); pay(u, n);
    for (const c of path) { const b = B.get(at[c]); if (b) { u.gone.push(b); drop(b, 'road'); } if (k == 'street') { if (!r[c]) r[c] = 1; z[c] = 0; } else if (k == 'avenue') { r[c] = 2; z[c] = 0; } else (k == 'sky' ? s : q)[c] = 1; }
    G.ver.zone++; roads(); if (k == 'rail') rails(); say('draw', {k, path}); return '';
  };
  const paintable = c => !L[c] && !r[c] && !s[c] && !q[c]; G.paintable = paintable;
  G.begin = () => { const u = mark(); u.back = 0; return u; }; // a paint stroke is one undo step
  G.paint = (u, kind, v, list) => { let n = 0; for (const c of list) { if (!paintable(c)) continue; const b = B.get(at[c]); if (kind == 'd') { if (d[c] != v) { d[c] = v; n++; if (b) { b.d = v; b.fresh = 1; } } } else { if (b && !b.z) continue; if (z[c] != v) { z[c] = v; n++; if (b && b.z != v) { u.gone.push(b); drop(b, 'paint'); } } } } if (n) { G.ver.zone++; lots = null; } return n; };
  G.place = (k, x, y) => { const e = G.canPlace(k, x, y); if (e) return e; const u = mark(), K = KIND[k]; pay(u, K.cost); for (let j = 0; j < K.w; j++) for (let i = 0; i < K.w; i++) { const c = C(x + i, y + j), b = B.get(at[c]); if (b) { u.gone.push(b); drop(b, 'place'); } z[c] = 0; } const b = add({k, x, y, w: K.w, lv: 1, z: 0, d: d[C(x, y)], done: 0}); u.put.push(b.i); G.ver.zone++; return ''; };
  G.wipe = (u, c) => { const b = B.get(at[c]); if (b) { u.gone.push(b); if (KIND[b.k] && !relax) { const v = KIND[b.k].cost * .4; G.money += v; u.back -= v; } cells(b, e => { z[e] = 0; }); drop(b, 'wipe'); G.ver.zone++; return 1; } if (s[c]) { s[c] = 0; roads(); return 1; } if (q[c]) { q[c] = 0; rails(); G.ver.sky++; return 1; } if (r[c] && c != G.entry && (c / N | 0) * 1 + 0 >= 0 && !(floor(c / N) == M.EZ && c % N < 3)) { r[c] = 0; roads(); return 1; } if (z[c]) { z[c] = 0; G.ver.zone++; lots = null; return 1; } return 0; };

  // ---- the way from here to there ----
  const cost = new Float32Array(N2 * 2), from = new Int32Array(N2 * 2), H = new Float64Array(N2 * 8), stampA = new Uint32Array(N2 * 2); let run = 0;
  const capR = n => n >= N2 ? 6 : RC[r[n]], busy = n => F[n] / (capR(n) || 1); G.busy = busy;
  const stepC = n => { const b = min(3, busy(n)), v = n >= N2 ? .36 : r[n] == 2 ? .72 : 1; return v * (1 + b * b * 1.6); };
  G.route = (a, b) => { // A* over streets and sky roads
    if (a < 0 || b < 0 || !on[a] || !on[b]) return null; if (a == b) { const p = [a]; p.t = 0; return p; } run++; let hn = 0; const bi = b % N, bj = b / N | 0;
    const push = (k, v) => { let i = hn++; while (i) { const p = i - 1 >> 1; if (H[p * 2] <= k) break; H[i * 2] = H[p * 2]; H[i * 2 + 1] = H[p * 2 + 1]; i = p; } H[i * 2] = k; H[i * 2 + 1] = v; };
    const pop = () => { const v = H[1], k = H[--hn * 2], x = H[hn * 2 + 1]; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= hn) break; if (c + 1 < hn && H[c * 2 + 2] < H[c * 2]) c++; if (H[c * 2] >= k) break; H[i * 2] = H[c * 2]; H[i * 2 + 1] = H[c * 2 + 1]; i = c; } H[i * 2] = k; H[i * 2 + 1] = x; return v; };
    const h = c => (abs(c % N - bi) + abs((c % N2 / N | 0) - bj)) * .36; cost[a] = 0; stampA[a] = run; from[a] = -1; push(h(a), a); let it = 0;
    const relaxE = (e, c, w) => { const v = cost[c] + w; if (stampA[e] != run || v < cost[e] - 1e-4) { stampA[e] = run; cost[e] = v; from[e] = c; if (hn < N2 * 4 - 2) push(v + h(e), e); } };
    while (hn && it++ < 26000) { const c = pop(); if (c == b) { const p = []; for (let e = b; e >= 0; e = from[e]) p.push(e); p.reverse(); p.t = cost[b]; return p; } const g = c % N2, o = c - g, m = mask(o ? s : r, g); for (let k = 0; k < 4; k++) if (m >> k & 1) { const e = g + DN[k] + o; relaxE(e, c, stepC(e)); } if (link(g)) relaxE(o ? g : g + N2, c, .5); }
    return null;
  };

  // ---- time ----
  let lots = null, arr = [], arrV = -1, roll = 0, acc = 0, tk = 0; const homes = [], dests = [];
  const list = () => { if (arrV != G.ver.b) { arr = [...B.values()]; arrV = G.ver.b; homes.length = dests.length = 0; for (const b of arr) { if (b.z == 1 || b.k == 'mount') homes.push(b); if (b.z > 1) dests.push(b); } } return arr; };
  G.list = list;
  const maxLv = () => [0, 1, 2, 3, 3, 4, 4, 5, 5, 5, 5][G.lv];
  const grow = () => {
    if (!lots) { lots = [null, [], [], []]; G.empty = [0, 0, 0, 0]; const near = new Uint8Array(N2); for (let c = 0; c < N2; c++) if (on[c]) { const i = c % N, j = c / N | 0; for (let k = 0; k < 4; k++) if (inn(i + DI[k], j + DJ[k])) near[c + DN[k]] = 1; } for (let c = 0; c < N2; c++) if (z[c] && !at[c] && paintable(c)) if (near[c]) { lots[z[c]].push(c); G.empty[z[c]]++; } }
    const now = lots, tries = 1 + (G.pop > 800 ? 1 : 0) + (G.pop > 6000 ? 2 : 0);
    for (let n = 0; n < tries; n++) for (let k = 1; k < 4; k++) if (rnd() < G.dem[k] * (G.pop < 200 ? .8 : .55)) {
      const Z = now[k]; if (Z.length) { // a new building; bigger if the painted land is deep enough
        const c = Z[rnd() * Z.length | 0], x = c % N, y = c / N | 0; let done = false; if (at[c] || z[c] != k) continue; const big = G.lv >= 6 && rnd() < .3 ? 3 : G.lv >= 2 && rnd() < (k == 3 ? .7 : .45) ? 2 : 1;
        for (let w = big; w > 0 && !done; w--) for (let a = 0; a < w * w && !done; a++) { const X = x - a % w, Y = y - (a / w | 0); let ok = 1; for (let j = 0; j < w && ok; j++) for (let i = 0; i < w && ok; i++) { const e = inn(X + i, Y + j) ? C(X + i, Y + j) : -1; if (e < 0 || at[e] || z[e] != k || !paintable(e)) ok = 0; } if (ok) { add({k: ZK[k], z: k, x: X, y: Y, w, lv: 1, d: d[c]}); done = true; } }
        continue; }
      const A = list(), b = A[rnd() * A.length | 0]; if (b) raise(b, k);
    }
    if (arr.length) for (let n = 0; n < 2; n++) { const b = arr[rnd() * arr.length | 0]; if (b.z && B.has(b.i) && rnd() < .3 + .5 * max(0, G.dem[b.z])) raise(b, b.z); }
  };
  const raise = (b, k) => { if (b.z != k || b.done < 1 || b.fire || b.dark || b.dry || b.gate < 0 || b.lv >= maxLv() || b.age < 25 || G.dem[k] < -.1) return; if (score(b) < [0, 0, 24, 42, 56, 68][b.lv + 1]) return;
    if (b.w < 3 && b.lv >= 2 && rnd() < .75) { const w = b.w + 1; for (const [a, e] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = b.x - a, Y = b.y - e, S = new Set(); let ok = 1; for (let j = 0; j < w && ok; j++) for (let i = 0; i < w && ok; i++) { const c = inn(X + i, Y + j) ? C(X + i, Y + j) : -1; if (c < 0 || z[c] != k || !paintable(c)) { ok = 0; break; } const o = B.get(at[c]); if (o && o != b) { if (o.w > 1 || o.lv > b.lv) ok = 0; else S.add(o); } } if (ok) { let p = b.pop; for (const o of S) { p += o.pop; drop(o, 'merge'); } drop(b, 'merge'); add({k: ZK[k], z: k, x: X, y: Y, w, lv: b.lv + 1, d: b.d, pop: p, hp: b.hp, done: 0}); return; } } }
    b.lv++; b.done = 0; b.age = 0; b.fresh = 1; G.ver.b++; };
  const score = b => { const c = C(b.x + (b.w >> 1), b.y + (b.w >> 1)), k = b.z; let v = 18 + cov.rail[c] * 14 + cov.safe[c] * 12 + cov.park[c] * (k == 1 ? 22 : 12) + cov.school[c] * (k == 3 ? 26 : 20) - P[c] * (k == 3 ? 12 : 45) + (r[b.gate] == 2 ? 9 : 0) + cl(V[c]) * 16 + (G.happy - 55) * .35 + (k == 2 ? 8 : 0); return v; }; G.score = score;
  const mood = b => { const c = C(b.x + (b.w >> 1), b.y + (b.w >> 1)); let h = 50 + cov.park[c] * 14 + cov.school[c] * 11 + cov.safe[c] * 10 + cov.rail[c] * 7 + (b.d == 1 ? 6 : 0) + G.lift - P[c] * 42 - (b.gate >= 0 ? cl(busy(b.gate) - .7, 0, 1.2) * 12 : 0) - cl((G.tripT - 13) / 20, 0, 1) * 16 - cl(G.dem[2], 0, 1) * 6; if (b.dark) h -= 30; if (b.dry) h -= 26; if (b.gate < 0) h -= 30; if (b.fire) h -= 40; if (G.free < -.12) h -= cl(-G.free * 1.2) * 16; return cl(h, 2, 100); };
  G.why = b => { const c = C(b.x + (b.w >> 1), b.y + (b.w >> 1)); if (b.fire) return ['It is on fire!', '']; if (b.gate < 0) return ['No street leads here from the highway.', 'street']; if (b.dark) return ['The lights are out. The city needs more power.', 'power']; if (b.dry) return ['The taps are dry. The city needs more water.', 'pump']; if (P[c] > .34) return [b.z == 1 ? 'The air smells bad here.' : 'The air is dirty here.', 'air']; if (b.gate >= 0 && busy(b.gate) > 1.25) return ['The street outside is full of cars.', 'avenue']; if (b.z == 1 && G.free < -.15) return ['Many people here look for work.', 'work']; if (cov.park[c] < .2) return ['No green place nearby.', 'park']; if (G.lv > 1 && cov.school[c] < .2) return ['No school nearby.', 'school']; if (G.lv > 1 && cov.safe[c] < .15) return ['Help is far away when something happens.', 'safe']; return [b.hp > 75 ? 'People love it here.' : 'Life is good here.', '']; };

  const smoke = () => { P.fill(0); for (const b of list()) { let p = 0, R = 0; if (b.k == 'burner') { p = 1; R = 10; } else if (b.z == 3 && b.lv < 4) { p = (.2 - b.lv * .03) * (.6 + b.w * .3) * (b.d == 3 ? .5 : 1); R = 3 + b.w; } if (b.fire) { p = .5; R = 6; } if (p) { const x = b.x + b.w / 2 - .5, y = b.y + b.w / 2 - .5; for (let j = max(0, floor(y - R)); j <= min(N - 1, y + R); j++) for (let i = max(0, floor(x - R)); i <= min(N - 1, x + R); i++) { const v = 1 - hypot(i - x, j - y) / (R + 1); if (v > 0) P[C(i, j)] += p * v; } } }
    for (let c = 0; c < N2; c++) { if (F[c] > .3) { const v = min(.16, F[c] * .05); P[c] += v; } P[c] = cl(P[c] * (1 - cov.air[c] * .85) * (M.id == 'lake' ? 1.15 : 1)); } };
  const centre = () => { V.fill(0); for (const b of list()) if (b.z && b.done >= 1) { const p = capOf(b) / 900, R = 6; for (let j = max(0, b.y - R); j <= min(N - 1, b.y + R); j++) for (let i = max(0, b.x - R); i <= min(N - 1, b.x + R); i++) V[C(i, j)] += p * max(0, 1 - hypot(i - b.x, j - b.y) / R); } };
  const stationAt = c => { let bst = null, bd = 6.5; for (const e of G.stations) { const k = hypot(e.c % N - c % N, (e.c / N | 0) - (c / N | 0)); if (k < bd) { bd = k; bst = e; } } return bst; };
  const pick = (A, f) => { let b = null, w = 0; for (let n = 0; n < 5; n++) { const a = A[rnd() * A.length | 0]; if (!a) return b; const v = f(a) * (.2 + rnd()); if (v > w) { w = v; b = a; } } return b; };
  const trip = () => { // one sampled trip stands for many people
    list(); if (!homes.length) return; const h = pick(homes, b => b.pop); if (!h) return; const wt = G.pop / 200000; let to, name = 'work'; const x = rnd();
    if (x < .08 || !dests.length) { to = {gate: G.entry, x: 0, y: M.EZ, w: 1}; name = 'the highway'; } else { to = pick(dests, b => x < .35 ? (b.z == 2 ? b.pop : .01) : b.pop / (1 + hypot(b.x - h.x, b.y - h.y) * .02)); name = to && to.z == 2 ? 'the shops' : 'work'; } if (!to) return;
    const sa = G.stations.length && stationAt(C(h.x, h.y)), sb = sa && stationAt(C(to.x, to.y)); if (sa && sb && sa.line == sb.line && sa != sb && rnd() < .78) { G.rides = G.rides * .995 + .005; sa.n++; sb.n++; G.tripT += (9 - G.tripT) * .02; return; } G.rides *= .995;
    if (h.gate < 0 || to.gate < 0) return; const p = G.route(h.gate, to.gate); if (!p) return; const hub = cov.hub[C(to.x, to.y)] * .3; let j = 0; for (const c of p) { F[c] += wt * (1 - hub); const b = busy(c); if (b > 1.1) j += b - 1; } G.tripT += (p.t - G.tripT) * .03; p.h = h.i; p.w = to.i || 0; p.to = name; G.routes.push(p); if (G.routes.length > 260) G.routes.shift(); G.trips++;
  };
  const DEC = Math.exp(-.5 / 55);
  const step = () => {
    const dt = .5; G.t += dt; tk++; const A = list();
    for (let c = 0; c < N2; c++) { if (F[c]) F[c] *= DEC; if (F[c + N2]) F[c + N2] *= DEC; }
    const nt = homes.length ? 2 : 0; for (let i = 0; i < nt; i++) trip();
    if (tk % 8 == 0) smoke(); if (tk % 40 == 1) centre();
    // power, water, people, money
    let pw = 0, wa = 0, pu = 0, wu = 0, up = 0, pop = 0, jobs = 0, filled = 0, hs = 0, tax = 0, sj = 0; const big = {};
    for (const b of A) { b.age += dt; const K = KIND[b.k]; if (b.done < 1) { b.done = min(1, b.done + dt / (K && K.big ? K.big : 5 + b.lv * 2.5 + b.w * 2)); if (b.done >= 1) { G.made++; say('done', b); if (K) { cover(); } } if (K && K.big) continue; }
      if (K) { if (K.pow) pw += K.pow * (b.k == 'wind' ? M.wind : b.k == 'sun' && M.sky == 1 ? 1.4 : 1); if (K.wat) wa += K.wat; if (b.gate >= 0 || !K.road) up += K.up; if (K.big) big[b.k] = 1; if (b.k == 'mount') { b.pop = min(K.pop, b.pop + 20); pop += b.pop; hs += b.pop * 85; } continue; }
      const cap = b.done < 1 ? 0 : capOf(b); if (b.z == 1) { pop += b.pop; hs += b.pop * b.hp; } else { jobs += cap; if (b.z == 2) sj += cap; filled += b.pop; } const u = CAP[b.z][b.lv] * area(b.w) * (b.z == 3 ? .14 : .1); b.use = u; pu += u; wu += u * (b.z == 3 ? .9 : 1.05); }
    let nr = 0; for (let c = 0; c < N2; c++) nr += (r[c] == 1 ? .25 : r[c] * .32) + (s[c] + q[c]) * .8; up += nr;
    if (G.ev && G.ev.k == 'dark') pw *= G.ev.on ? .35 : 1; G.pow = pw; G.powU = pu; G.wat = wa; G.watU = wu; G.big = big;
    let p1 = pw, w1 = wa; const okP = pw >= pu, okW = wa >= wu; for (const b of A) if (b.z) { const u = b.use || 0; b.dark = okP ? false : (p1 -= u) < 0; b.dry = okW ? false : (w1 -= u * 1.05) < 0; }
    G.workers = pop * .55; G.jobs = jobs; const fill = min(1, G.workers / max(1, jobs)); G.free = (jobs - G.workers) / max(60, G.workers); G.lift = (big.drum ? 4 : 0) + (big.halo ? 3 : 0) + (G.party > 0 ? 8 : 0) + (relax ? 6 : 0);
    if (G.party > 0) G.party -= dt;
    const Q = max(1, Math.ceil(A.length / 8)); for (let n = 0; n < Q && A.length; n++) { const b = A[roll++ % A.length]; if (b.z && B.has(b.i)) b.hp += (mood(b) - b.hp) * .5; }
    for (const b of A) if (b.z && b.done >= 1) { const cap = capOf(b); let want = 0; if (b.z == 1) want = b.gate < 0 || b.hp < 14 ? 0 : cap * cl((b.hp - 6) / 34, .1, 1) * (G.free < -.4 ? .7 : 1); else want = b.gate < 0 || b.dark ? 0 : cap * fill; b.pop += cl(want - b.pop, -cap * .04, cap * .05 + .3) * dt; if (b.pop < 0) b.pop = 0; if (b.z == 1) tax += b.pop * .30; else tax += b.pop * (b.z == 2 ? .62 * (b.d == 2 ? 1.25 : 1) : .5 * (b.d == 0 ? 1.1 : 1) * (G.port ? 1.15 : 1)); }
    G.port = A.some(b => b.k == 'port' && b.done >= 1);
    if (big.halo) tax += 2600; if (big.line) tax += 9000; tax *= (.75 + G.happy / 200) / (1 + pop / 24000); if (G.boom > 0) { tax *= 1.5; G.boom -= dt; }
    G.pop = pop; G.happy += ((pop > 3 ? hs / pop : 62) - G.happy) * .06; G.inc = tax; G.out = up; if (!relax) { G.money += (tax - up) * dt / 60 * 1.6; if (G.money < 0) { if (tax < up && !G.gift) { G.gift = 1; G.money = 4000; say('news', 'The old capital sends 4,000 coins to help you.'); } } }
    // what people want
    const c1 = cl((jobs - G.workers) / max(40, G.workers * .22) + .42 + (G.happy - 55) / 45, -1, 1), c2 = cl((pop * .15 - sj + 3) / max(12, pop * .045), -1, 1), c3 = cl((G.workers - jobs + 6) / max(16, G.workers * .12), -1, 1), D = G.dem; D[1] += (c1 - D[1]) * .1; D[2] += (c2 - D[2]) * .1; D[3] += (c3 - D[3]) * .1; if (G.happy < 35) D[1] = min(D[1], -.2);
    if (tk % 2 == 0) grow();
    if (tk % 10 == 0) { let j = 0, w = 0, m = 0, mc = -1; for (let c = 0; c < N2 * 2; c++) if (F[c] > .15) { const b = busy(c); w += F[c]; j += F[c] * cl((b - .8) / 1); if (b > m) { m = b; mc = c; } } G.jam = w ? j / w : 0; G.worst = mc; G.worstV = m; }
    while (G.lv < 10 && G.pop >= NEED[G.lv + 1]) { G.lv++; const g = 1500 * G.lv * G.lv; if (!relax) G.money += g; say('level', {lv: G.lv, gift: relax ? 0 : g}); } G.best = max(G.best, G.pop);
    happen(dt); goals();
  };

  // ---- things that happen ----
  const near = (b, R, f) => { for (const o of list()) if (o != b && hypot(o.x - b.x, o.y - b.y) < R) f(o); };
  G.burn = b => { if (b && !b.fire && B.has(b.i)) { b.fire = .25; say('fire', b); } };
  G.help = b => { if (b.fire && !b.help) { b.help = 3.2; say('help', b); return true; } return false; };
  const EV = {
    storm: {n: 'A big storm is coming', t: 'Lightning can start fires. Tap a fire to send help.', lv: 2, len: 50, bad: 1},
    fire: {n: 'Fire!', t: 'Tap the fire to send the rescue drones.', lv: 2, len: 20, bad: 1},
    dark: {n: 'Power storm from the sun', t: 'Most power plants stop for a moment.', lv: 3, len: 32, bad: 1},
    wave: {n: 'A great wave is coming', t: 'Buildings beside the water will be hit.', lv: 5, len: 30, bad: 1},
    quake: {n: 'The ground is shaking', t: 'Some buildings may fall. Tap fires to help.', lv: 6, len: 14, bad: 1},
    rock: {n: 'A rock from space', t: 'It will hit the city. Watch the sky.', lv: 7, len: 16, bad: 1},
    party: {n: 'Festival night', t: 'Music and lights over the city. Everyone is happier.', lv: 2, len: 60},
    boom: {n: 'Golden week', t: 'All shops and work earn half more for a while.', lv: 3, len: 60},
    fog: {n: 'Sea of fog', t: 'Fog rolls in. Beautiful from above.', lv: 1, len: 60},
  }; G.EV = EV;
  G.start = k => { const E = EV[k]; if (G.ev) return; const e = G.ev = {k, t: E.bad && k != 'fire' ? -(G.big && G.big.ear ? 16 : 8) : 0, len: E.len, on: false, hit: 0}; const A = list().filter(b => b.z && b.done >= 1); const b = A.length ? A[rnd() * A.length | 0] : null; e.x = b ? b.x : N / 2; e.y = b ? b.y : N / 2; if (k == 'party') G.party = E.len; if (k == 'boom') G.boom = E.len; say('event', e); };
  const happen = dt => {
    const half = G.big && G.big.ear ? .5 : 1, e = G.ev;
    if (!e) { if (!relax && G.pop > 150 && !G.quiet) { G.evT -= dt; if (G.evT < 0) { G.evT = 210 + rnd() * 170; const O = Object.keys(EV).filter(k => EV[k].lv <= G.lv && k != G.lastEv && !(k == 'wave' && G.big.gate)); const k = O[rnd() * O.length | 0]; G.lastEv = k; G.start(k); } } }
    else { e.t += dt; if (e.t >= 0 && !e.on) { e.on = true; say('hit', e); }
      if (e.on) { const A = list(), any = () => A[rnd() * A.length | 0];
        if (e.k == 'storm' && rnd() < .055) { const b = any(); if (b) { say('bolt', b); if (b.z && rnd() < .5 * half) G.burn(b); } }
        if (e.k == 'fire' && !e.hit) { e.hit = 1; const b = A.filter(b => b.z && b.done >= 1).sort((a, b) => cov.safe[C(a.x, a.y)] - cov.safe[C(b.x, b.y)] + (rnd() - .5) * 2)[0]; G.burn(b); }
        if (e.k == 'wave' && e.t > 9 && !e.hit) { e.hit = 1; for (const b of A.slice()) if (b.z && L_near(b, 3) && rnd() < .5 * half) ruin(b, 'wave'); }
        if (e.k == 'quake' && e.t > 2 && rnd() < .3 * half) { const b = any(); if (b && b.z) { if (rnd() < .35) ruin(b, 'quake'); else if (rnd() < .4) G.burn(b); } }
        if (e.k == 'rock' && e.t > 5 && !e.hit) { e.hit = 1; const b0 = {x: e.x, y: e.y}; say('boom', e); for (const b of A.slice()) if (hypot(b.x - e.x, b.y - e.y) < 3.2 * (half < 1 ? .6 : 1)) { if (b.z) ruin(b, 'rock'); } else if (b.z && hypot(b.x - e.x, b.y - e.y) < 5.5 && rnd() < .4 * half) G.burn(b); } }
      if (e.t > e.len) { G.ev = null; say('over', e); } }
    for (const b of list().slice()) if (b.fire) { const c = C(b.x, b.y), sf = cov.safe[c]; if (b.help) { b.help -= dt; if (b.help <= .4) { b.fire -= dt * .55; b.help = .4; } } else b.fire += dt * (.026 - sf * .044); if (b.fire <= 0) { b.fire = 0; b.help = 0; say('out', b); G.saved = (G.saved || 0) + 1; } else if (b.fire >= 1) { near(b, 2.6, o => { if (o.z && !o.fire && rnd() < .22 * half) G.burn(o); }); ruin(b, 'fire'); } }
  };
  const L_near = (b, R) => { for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (inn(b.x + i, b.y + j) && L[C(b.x + i, b.y + j)] == 1) return true; return false; };
  const ruin = (b, why) => { say('ruin', {b, why}); drop(b, why); G.lost = (G.lost || 0) + 1; };

  // ---- goals ----
  const cnt = k => { let n = 0; for (const b of list()) if (b.k == k && b.done >= 1) n++; return n; };
  const GO = G.GOALS = [
    ['first', 'Welcome 50 people', () => G.pop >= 50, 600], ['green', 'Build 3 parks', () => cnt('park') + cnt('garden') >= 3, 800], ['learn', 'Open a school', () => cnt('school') > 0, 1000], ['care', 'Open a rescue hub', () => cnt('safe') > 0, 1000],
    ['smile', '500 people, happiness 70', () => G.pop >= 500 && G.happy >= 70, 2500], ['fly', 'Open a sky road', () => { for (let c = 0; c < N2; c++) if (link(c)) return true; return false; }, 4000], ['rail', 'Run a train with 3 stations', () => G.stations.length >= 3, 5000], ['style', 'Use 3 district styles', () => { const S = new Set(); for (const b of list()) if (b.z) S.add(b.d); return S.size >= 3; }, 5000],
    ['tower', 'Grow a level 5 tower', () => list().some(b => b.z && b.lv >= 5), 12000], ['ship', 'Open a harbour', () => cnt('port') > 0, 6000], ['big1', 'Finish a big project', () => list().some(b => KIND[b.k] && KIND[b.k].big && b.done >= 1), 15000], ['save', 'Put out 10 fires', () => (G.saved || 0) >= 10, 6000],
    ['clean', '5,000 people, no heat plants', () => G.pop >= 5000 && !cnt('burner'), 12000], ['flow', '8,000 people, streets flow well', () => G.pop >= 8000 && G.jam < .12, 15000], ['joy', '20,000 people, happiness 80', () => G.pop >= 20000 && G.happy >= 80, 40000], ['all', 'Build all 7 big projects', () => Object.keys(G.big || {}).length >= 7, 200000]];
  let gi = 0; const goals = () => { const g = GO[gi++ % GO.length]; if (!G.stars[g[0]] && G.t > 5 && g[2]()) { G.stars[g[0]] = 1; if (!relax) G.money += g[3]; say('goal', {text: g[1], gift: relax ? 0 : g[3]}); } };

  // ---- one clear hint ----
  G.hint = () => {
    const A = list(), has = k => A.some(b => b.k == k); let nz = [0, 0, 0, 0], nr = 0; for (let c = 0; c < N2; c++) { if (z[c]) nz[z[c]]++; if (r[c] == 1) nr++; } const at1 = c => c < 0 ? null : {x: c % N2 % N, y: c % N2 / N | 0};
    if (nr < 5) return {t: 'Draw a street from the end of the highway', k: 'street', p: {x: M.EL - 8, y: M.EZ}, s: 1};
    if (nz[1] < 6) return {t: 'Paint homes beside your street', k: 'z1', p: {x: M.EL - 5, y: M.EZ}, s: 1};
    if (!A.some(b => KIND[b.k] && KIND[b.k].pow)) return {t: 'Homes need power. Place a wind mast', k: 'wind', s: 1}; if (!A.some(b => KIND[b.k] && KIND[b.k].wat)) return {t: 'Homes need water. Place a pump beside water', k: 'pump', s: 1, p: water()};
    if (nz[3] < 4) return {t: 'People need work. Paint a work area', k: 'z3', s: 1}; if (nz[2] < 3) return {t: 'People want to shop. Paint some shops', k: 'z2', s: 1};
    const f = A.find(b => b.fire && !b.help); if (f) return {t: 'Fire! Tap it to send help', k: '', p: f, hot: 1};
    const lost = A.find(b => b.gate < 0 && (b.z || KIND[b.k].road)); if (lost) return {t: 'A building has no way to the highway. Connect it', k: 'street', p: lost, hot: 1};
    if (G.powU > G.pow * .93) return {t: G.powU > G.pow ? 'Not enough power! Build more' : 'Power is almost used up', k: G.lv >= 7 ? 'fusion' : G.lv >= 5 ? 'sun' : G.lv > 1 ? 'burner' : 'wind', hot: G.powU > G.pow}; if (G.watU > G.wat * .93) return {t: G.watU > G.wat ? 'Not enough water! Build more' : 'Water is almost used up', k: G.lv >= 4 ? 'catcher' : 'pump', hot: G.watU > G.wat, p: G.lv >= 4 ? null : water()};
    if (!relax && G.money < 300 && G.inc < G.out) return {t: 'Money is running out. Grow more homes and work', k: 'z1', hot: 1};
    if (G.worstV > 1.7 && G.jam > .16) { const sky = G.worst >= N2, w = G.worst % N2; return {t: G.lv < 3 ? 'Cars are stuck here. Add a second way around' : r[w] == 1 && !sky ? 'Cars are stuck here. Widen it to an avenue' : G.lv >= 5 && !G.stations.length ? 'Too many cars. A train would help' : G.lv >= 4 ? 'Cars are stuck here. Draw a sky road over it' : 'Cars are stuck here. Add a second way around', k: G.lv < 3 ? 'street' : r[w] == 1 && !sky ? 'avenue' : G.lv >= 5 && !G.stations.length ? 'rail' : G.lv >= 4 ? 'sky' : 'street', p: at1(G.worst), hot: 1}; }
    if (lots) for (const [k, v, t] of [[1, .35, 'More people want to come. Paint more homes'], [3, .45, 'People need more work. Paint more work'], [2, .45, 'People want more shops. Paint more shops']]) if (G.dem[k] > v && lots[k].length < 3) return {t, k: 'z' + k};
    if (G.lv > 1) { const H = A.filter(b => b.z == 1 && b.pop > 2); if (H.length > 5) { const bad = (a, v) => { const o = H.filter(b => a[C(b.x, b.y)] < v); return o.length > H.length * .35 ? o[o.length >> 1] : null; }; let b; if (b = bad(cov.safe, .12)) return {t: 'Many homes are far from help. Place a rescue hub', k: 'safe', p: b}; if (b = bad(cov.school, .15)) return {t: 'Children need a school', k: 'school', p: b}; if (b = bad(cov.park, .2)) return {t: 'People miss green places. Add a park', k: G.lv >= 3 ? 'garden' : 'park', p: b}; const sm = H.filter(b => P[C(b.x, b.y)] > .35); if (sm.length > H.length * .2) return {t: G.lv >= 4 ? 'The air is bad here. Place an air tree' : 'Smoke reaches the homes. Keep them apart', k: G.lv >= 4 ? 'air' : '', p: sm[0]}; } }
    const bg = Object.keys(KIND).find(k => KIND[k].big && KIND[k].lv <= G.lv && !has(k) && (relax || G.money > KIND[k].cost * .7)); if (bg) return {t: `Dream big: ${KIND[bg].n}`, k: bg, ok: 1};
    if (G.lv < 10) return {t: `The city runs well. ${LNAME[G.lv + 1]} at ${NEED[G.lv + 1].toLocaleString('en')} people`, k: '', ok: 1}; return {t: 'The city runs well. Enjoy the view', k: '', ok: 1};
  };
  const water = () => { const X = M.EL - 6, Y = M.EZ; let b = null, bd = 1e9; for (let c = 0; c < N2; c++) if (!L[c] && !r[c] && !at[c]) { const i = c % N, j = c / N | 0, e = hypot(i - X, j - Y); if (e < bd && coast(i, j, 1)) { bd = e; b = {x: i, y: j}; } } return b; }; G.water = water;

  G.step = dt => { acc += min(dt, 3); let n = 0; while (acc >= .5 && n++ < 6) { acc -= .5; step(); } };
  // ---- saving ----
  const rle = a => { let o = ''; for (let i = 0; i < a.length;) { let n = 1; while (i + n < a.length && a[i + n] == a[i]) n++; o += String.fromCharCode(97 + a[i]) + (n > 1 ? n : ''); i += n; } return o; }, unr = (t, a) => { let p = 0; for (const m of t.matchAll(/([a-z])(\d*)/g)) { const n = +m[2] || 1; a.fill(m[1].charCodeAt(0) - 97, p, p += n); } };
  G.save = () => ({v: 1, map: M.id, relax, name: G.name, at: Date.now(), t: G.t, money: round(G.money), lv: G.lv, pop: round(G.pop), happy: round(G.happy), best: round(G.best), stars: G.stars, saved: G.saved || 0, gift: G.gift || 0, quiet: G.quiet ? 1 : 0, dem: G.dem.map(v => +v.toFixed(2)), r: rle(r), s: rle(s), q: rle(q), z: rle(z), d: rle(d), b: [...B.values()].map(b => [b.k, b.x, b.y, b.w, b.lv, b.z, b.d, b.seed, round(b.pop), round(b.hp), +b.done.toFixed(2)])});
  G.load = o => { G.t = o.t || 0; G.money = +o.money || 0; G.lv = cl(o.lv | 0, 1, 10); G.name = String(o.name || 'Everline').slice(0, 22); G.happy = +o.happy || 60; G.best = +o.best || 0; G.pop = +o.pop || 0; G.stars = o.stars || {}; G.saved = o.saved | 0; G.gift = o.gift; G.quiet = !!o.quiet; if (Array.isArray(o.dem) && o.dem.length == 4) G.dem = o.dem.map(v => +v || 0); unr(o.r, r); unr(o.s, s); unr(o.q, q); unr(o.z, z); unr(o.d, d); for (const [k, x, y, w, lv, zz, dd, seed, pop, hp, done] of o.b) if ((KIND[k] || zz) && x >= 0 && y >= 0 && x + w <= N && y + w <= N) add({k, x, y, w, lv: cl(lv | 0, 1, 5), z: zz, d: dd, seed, pop, hp, done, age: 30}); roads(); rails(); smoke(); centre(); G.undo.length = 0; };
  G.big = {}; G.lift = 0; G.free = 0; roads(); rails(); return G;
}
