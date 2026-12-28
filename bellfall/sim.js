// The rules of a battle. No drawing, no sound, only numbers, so a bot can play it in Node and a save is plain JSON.
// Things that happened go into G.ev; the screen reads them and turns them into sparks, falls and noise.
import {U, ARMY, HEROES} from './data.js';
export const DT = 1 / 30, W = 3.3; // half width of the field
const {abs, min, max, hypot, sign, floor, sqrt, sin, cos, PI} = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = G => { G.rs = (G.rs * 1664525 + 1013904223) >>> 0; return G.rs / 4294967296; };

// me and foe: {units:[], lv:{type:level}, em, inc, up:{bell,toll,purse,dig,camp,tower}, bell, hero, ai, start}
const mkSide = (o, L, s) => { const up = o.up || {}; return { s, home: s ? L - 4 : 4, d: s ? -1 : 1, em: (o.em ?? 160) + (up.purse || 0) * 60, inc: o.inc ?? 1, got: 0, up, lv: o.lv || {}, elv: o.elv || 0, units: o.units || ARMY, hero: o.hero || '', bellM: o.bell === 0 ? 0 : (o.bell || 1200) * (1 + .18 * (up.bell || 0)), bell: o.bell === 0 ? 0 : (o.bell || 1200) * (1 + .18 * (up.bell || 0)), stance: s ? 0 : 1, line: 0, hold: 0, q: {}, qt: {}, cap: (o.cap ?? 40) + (up.camp || 0) * 8, pop: 0, tollC: 0, tw: 0, ai: o.ai || null, aiT: 0, push: 0, hd: 0, lost: 0, kills: 0 }; };
export function newBattle(o) {
  const G = { t: 0, rich: o.rich || 1, rs: (o.seed || 1) >>> 0, L: o.L || 90, mode: o.mode || 'war', dur: o.dur || 0, bossK: o.boss || '', ids: 1, u: [], ar: [], zo: [], ev: [], ctrl: 0, inp: { x: 0, z: 0, a: 0, b: 0 }, over: 0, star: null, starT: o.noStar ? 1e9 : 48, wave: 0, waveT: 6, wv: o.waves || null, wq: [], gifts: {}, S: [mkSide(o.me || {}, o.L || 90, 0), mkSide(o.foe || {}, o.L || 90, 1)] };
  if (G.mode == 'lone') { G.S[0].bell = G.S[0].bellM = 0; G.S[1].bell = G.S[1].bellM = 0; }
  for (const s of [0, 1]) { const S = G.S[s], a = (s ? o.foe : o.me) || {}; S.hold = S.home + S.d * 13; S.line = S.home + S.d * 9; if (s && (G.mode == 'boss' || G.mode == 'hold' || G.mode == 'long')) S.bell = S.bellM = 0;
    const st = a.start || (G.mode == 'lone' || G.wv && s ? [] : ['hauler', 'hauler']); for (const k of st) spawn(G, s, k, S.home + S.d * (3 + rnd(G) * 5)); }
  if (G.bossK) { const b = spawn(G, 1, G.bossK, G.L - 14); b.cd = 5; G.boss = b.id; }
  return G;
}
export const lvl = (G, s, k) => G.S[s].lv[k] ?? G.S[s].elv;
export function spawn(G, s, k, x, z, y = 0) {
  const D = U[k], S = G.S[s], l = lvl(G, s, k), m = D.boss ? 1 + S.elv * .12 : 1 + .17 * l, u = { id: G.ids++, k, s, x: x ?? S.home - S.d * 2.5, y: D.fly ? D.fly : y, z: z ?? (rnd(G) - .5) * 2 * W * .9, vx: 0, vy: 0, vz: 0, d: S.d, hp: D.hp * m, max: D.hp * m, dmg: D.dmg * (D.boss ? 1 + S.elv * .1 : 1 + .14 * l), l, st: 0, t: 0, at: -1, hit: 0, tg: 0, ck: floor(rnd(G) * 8), stun: 0, slow: 0, sc: 3 + rnd(G) * 5, cr: 0, dg: 0, sx: 0, sz: 0, run: 0, fl: 0, av: 0, hf: 0, bt: 0 };
  if (D.hero && s == 0) for (const g in G.gifts) gift(G, u, g, G.gifts[g]);
  G.u.push(u); S.pop += D.pop; G.ev.push({ k: 'spawn', id: u.id, s, u: k }); return u;
}
const gift = (G, u, g, n = 1) => { for (let i = 0; i < n; i++) { if (g == 'edge') u.dmg *= 1.25; if (g == 'heart') { u.max *= 1.3; u.hp = u.max; } if (g == 'swift') u.q = (u.q || 1) * 1.12; if (g == 'long') u.lr = (u.lr || 1) * 1.2; if (g == 'often') u.of = (u.of || 1) * .75; } };
export const takeGift = (G, g) => { const h = G.u.find(u => u.s == 0 && U[u.k].hero && u.hp > 0); if (g == 'friends') for (let i = 0; i < 4; i++) spawn(G, 0, 'blade', h.x - 1 + i * .6); else if (g == 'archers') for (let i = 0; i < 3; i++) spawn(G, 0, 'bow', h.x - 1 + i * .6); else { G.gifts[g] = (G.gifts[g] || 0) + 1; gift(G, h, g); } G.pick = 0; };
export const canTrain = (G, s, k) => { const S = G.S[s], D = U[k]; if (D.hero) return S.hero == k && S.em >= D.cost && S.hd <= 0 && !S.q[k] && !G.u.some(u => u.s == s && u.k == k && u.hp > 0); return S.units.includes(k) && S.em >= D.cost && S.pop + queued(S) + D.pop <= S.cap && (S.q[k] || 0) < 8; };
export const queued = S => { let n = 0; for (const k in S.q) n += S.q[k] * U[k].pop; return n; };
export const train = (G, s, k) => { if (!canTrain(G, s, k)) return false; const S = G.S[s]; S.em -= U[k].cost; S.q[k] = (S.q[k] || 0) + 1; S.qt[k] ??= 0; return true; };
const front = (G, s) => { const S = G.S[s]; let b = null; for (const u of G.u) if (u.s == s && u.hp > 0 && u.k != 'hauler' && !U[u.k].fly && (b == null || (u.x - b) * S.d > 0)) b = u.x; return b; };
export const stance = (G, s, v) => { const S = G.S[s]; S.stance = v; const f = front(G, s), lo = S.home + S.d * 13; if (v == 1) { S.hold = f == null || (f - lo) * S.d < 0 ? lo : f; } if (v == 2 && f != null) { let n = 0, sx = 0; for (const u of G.u) if (u.s == s && u.hp > 0 && u.k != 'hauler') { n++; sx += u.x; } S.line = n ? sx / n + S.d * 2 : lo; } };
export const TOLL = S => 50 - 4 * (S.up.toll || 0);
export const toll = (G, s) => { const S = G.S[s]; if (S.tollC < 1 || G.over || !S.bellM) return false; S.tollC = 0; G.ev.push({ k: 'toll', s, x: S.home }); G.zo.push({ k: 'toll', s, x: S.home, r: 0, t: 1.5, h: {} }); return true; };

// ---- hurting ----
export function hurt(G, v, dmg, by, kind, kx = 0, ky = 0) {
  if (v.hp <= 0) return 0; const D = U[v.k]; let blk = 0;
  if (D.block && !v.stun && by && kind != 'magic') { const facing = (by.x - v.x) * v.d > -.2; if (facing) { const up = v.bt > 0 || v.at < 0; if (kind == 'arrow') { dmg *= up ? .1 : .4; blk = 1; } else { dmg *= up ? .6 : .85; blk = up ? 1 : 0; } } }
  if (v.id == G.ctrl) dmg *= .6; if (v.bt > 0 && !D.block) dmg *= .5;
  v.hp -= dmg; v.hf = .15; if (kx && !D.boss) { v.vx += kx / D.m; if (dmg > v.max * .2 && D.m < 3) v.stun = max(v.stun, .28); }
  if (ky > 0 && D.m < 5 && !D.fly && v.y <= .01) { v.vy = ky / max(1, D.m * .7); v.y = .02; v.fl = 1; v.at = -1; v.vx += kx / D.m; }
  G.ev.push({ k: blk ? 'block' : 'hit', id: v.id, by: by ? by.id : 0, x: v.x, y: v.y + D.s * 1.1, z: v.z, n: dmg, kind, kx, s: v.s });
  if (by && by.hp > 0 && G.gifts.thorn && v.s == 0 && D.hero && kind == 'melee') { by.hp -= 6 * G.gifts.thorn; if (by.hp <= 0) die(G, by, v, 'melee', 1, 0); }
  if (v.hp <= 0) die(G, v, by, kind, kx, ky); return dmg;
}
function die(G, v, by, kind, kx, ky) { const S = G.S[v.s], O = G.S[1 - v.s]; v.hp = 0; v.st = 9; v.t = 0; S.pop -= U[v.k].pop; S.lost++; O.kills++; if (U[v.k].hero) S.hd = 45; G.ev.push({ k: 'die', id: v.id, u: v.k, s: v.s, x: v.x, y: v.y, z: v.z, kx, ky, kind, by: by ? by.id : 0, big: U[v.k].m >= 6 }); O.em += U[v.k].cost * (G.wv ? .22 : .12); if (by && by.hp > 0 && by.s == 0 && G.gifts.thirst && U[by.k].hero) by.hp = min(by.max, by.hp + by.max * .025 * G.gifts.thirst); if (v.id == G.ctrl) G.ctrl = 0; }
const area = (G, s, x, z, r, dmg, by, kind, kx = 0, ky = 0, air = 0) => { for (const v of G.u) if (v.s != s && v.hp > 0 && (air || v.y < 3)) { const D = U[v.k], q = hypot(v.x - x, (v.z - z) * .8); if (q < r + D.r) hurt(G, v, dmg * (1 - .45 * q / (r + D.r)), by, kind, kx ? sign(v.x - x || 1) * kx : 0, ky); } const B = G.S[1 - s]; if (B.bell > 0 && abs(B.home - x) < r + 1.5) bell(G, 1 - s, dmg * .5, x); };
const bell = (G, s, n, x) => { const S = G.S[s]; if (S.bell <= 0 || G.over) return; S.bell -= n; G.ev.push({ k: 'bell', s, x: S.home, n, f: S.bell / S.bellM }); if (S.bell <= 0) { S.bell = 0; end(G, 2 - s ? (s ? 1 : 2) : 1); G.ev.push({ k: 'fall', s, x: S.home }); } };
const end = (G, w) => { if (!G.over) { G.over = w; G.ev.push({ k: 'over', w }); } };
const shoot = (G, u, tx, ty, tz, o = {}) => { const D = U[u.k], y = u.y + (D.fly ? -.3 : 1.45 * D.s), dx = tx - u.x, q = abs(dx), T = max(.18, q / (o.v || 19)), g = 13, e = (o.sc ?? .035) * q, r = () => (rnd(G) - .5) * 2; G.ar.push({ id: G.ids++, k: o.k || 'arrow', s: u.s, by: u.id, x: u.x + u.d * .5, y, z: u.z, vx: (dx + r() * e) / T, vy: (ty - y) / T + .5 * g * T + r() * e * .3, vz: (tz + r() * e * .25 - u.z) / T, g, dmg: o.dmg ?? u.dmg, t: 0, f: o.f || 0 }); };

// ---- one tick ----
export function step(G) {
  const dt = DT; G.t += dt; G.tk = (G.tk || 0) + 1; const lost = G.over;
  for (const S of G.S) {
    if (!lost && !(S.s && G.wv)) { const n = (S.bellM || G.rich > 1 && S.s ? 5 : 0) * (S.s ? S.inc : 1) * G.rich * dt; S.em += n; } S.hd -= dt; if (S.bellM) S.tollC = min(1, S.tollC + dt / TOLL(S));
    for (const k in S.q) if (S.q[k] > 0) { S.qt[k] += dt / U[k].tr * (S.s ? 1 : 1.1); if (S.qt[k] >= 1) { S.qt[k] = 0; S.q[k]--; S.pop -= 0; spawn(G, S.s, k); } }
    if (S.ai && !lost) { S.aiT -= dt; if (S.aiT <= 0) { S.aiT = .8; think(G, S); } }
    if (G.tk % 10 == S.s) form(G, S);
    // the bell tower shoots back
    if (S.bell > 0) { const tl = S.s ? 1 + S.elv * .6 : 1 + (S.up.tower || 0); S.tw -= dt; if (S.tw <= 0) { let b = null, q = 17 + tl; for (const v of G.u) if (v.s != S.s && v.hp > 0) { const e = abs(v.x - S.home); if (e < q) { q = e; b = v; } } if (b) { S.tw = 1.5 / (1 + tl * .22); shoot(G, { k: 'bow', s: S.s, id: 0, x: S.home, y: 4.6, z: 0, d: S.d, dmg: 9 + tl * 4 }, b.x, b.y + .9, b.z, { v: 22 }); } else S.tw = .3; } }
  }
  const al = G.u.filter(u => u.hp > 0).sort((a, b) => a.x - b.x), A = [al.filter(u => u.s == 0), al.filter(u => u.s == 1)]; G.n = [A[0].length, A[1].length];
  for (const u of al) unit(G, u, A[1 - u.s], A[u.s], dt);
  // bodies do not overlap: a crowd pushes itself apart, and two lines block each other
  for (let i = 0; i < al.length; i++) { const a = al[i], ra = U[a.k].r, fa = a.y > 2; for (let j = i + 1; j < al.length; j++) { const b = al[j], dx = b.x - a.x; if (dx > 2.7) break; if (fa != b.y > 2) continue; const rb = U[b.k].r, R = (ra + rb) * 1.05, dz = b.z - a.z; if (abs(dz) > R || dx > R) continue; const q = hypot(dx, dz) || .01; if (q > R) continue; if ((a.k == 'hauler' || b.k == 'hauler') && a.s == b.s) continue; const p = (R - q) * .22, ma = U[a.k].m, mb = U[b.k].m, w = mb / (ma + mb), nx = dx / q, nz = dz / q + (dz == 0 ? .3 : 0), sd = a.s == b.s ? .55 : 1; a.x -= nx * p * w * 2 * sd; b.x += nx * p * (1 - w) * 2 * sd; a.z -= nz * p * w * 2; b.z += nz * p * (1 - w) * 2; } }
  for (const u of al) { u.z = cl(u.z, -W, W); u.x = cl(u.x, 1, G.L - 1); }
  // things in the air
  for (let i = G.ar.length - 1; i >= 0; i--) { const a = G.ar[i]; a.t += dt; a.vy -= a.g * dt; const px = a.x; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; let gone = 0;
    if (a.k != 'pot' && a.k != 'ball') for (const v of A[1 - a.s]) { if (v.hp <= 0) continue; const D = U[v.k], r = D.r * .7 + .12; if (v.x < min(px, a.x) - r) continue; if (v.x > max(px, a.x) + r) break; const h = (D.mount ? 2.5 : 1.85) * D.s, y0 = v.y - (D.fly ? D.s * .7 : 0); if (abs(v.z - a.z) < r + .28 && a.y > y0 && a.y < y0 + h) { const by = G.u.find(q => q.id == a.by) || { id: 0, x: px - sign(a.vx) * 3, hp: 0, k: 'bow' }, n = hurt(G, v, a.dmg, by, 'arrow', sign(a.vx) * 1.1); G.ev.push({ k: 'stick', id: v.id, x: a.x, y: a.y, z: a.z, vx: a.vx, vy: a.vy, vz: a.vz, a: a.id, n }); if (a.f) G.zo.push({ k: 'fire', s: a.s, x: v.x, z: v.z, r: .9, t: 1.6, n: 7 }); gone = 1; break; } }
    const B = G.S[1 - a.s]; if (!gone && B.bell > 0 && abs(a.x - B.home) < 1.2 && a.y < 6) { bell(G, 1 - a.s, a.dmg * .35, a.x); gone = 1; G.ev.push({ k: 'land', x: a.x, y: a.y, z: a.z, vx: a.vx, vy: a.vy, vz: a.vz, a: a.id, w: 1 }); }
    if (!gone && a.y <= .03) { gone = 1; if (a.k == 'pot') { G.ev.push({ k: 'boom', x: a.x, y: 0, z: a.z, p: .55, s: a.s }); area(G, a.s, a.x, a.z, 1.9, a.dmg, null, 'fire', 3, 3.4); G.zo.push({ k: 'fire', s: a.s, x: a.x, z: a.z, r: 1.5, t: 3.2, n: 9 }); } else G.ev.push({ k: 'land', x: a.x, y: 0, z: a.z, vx: a.vx, vy: a.vy, vz: a.vz, a: a.id }); }
    if (gone || a.t > 6) G.ar.splice(i, 1); }
  // fire on the ground, rings of sound, storms
  for (let i = G.zo.length - 1; i >= 0; i--) { const z = G.zo[i]; z.t -= dt;
    if (z.k == 'fire') { z.c = (z.c || 0) - dt; if (z.c <= 0) { z.c = .5; for (const v of al) if (v.s != z.s && v.hp > 0 && v.y < 1.5 && hypot(v.x - z.x, v.z - z.z) < z.r + .3) hurt(G, v, z.n * .5, null, 'fire'); } }
    if (z.k == 'toll') { z.r += 34 * dt; const S = G.S[z.s], tl = z.s ? S.elv : S.up.toll || 0; for (const v of al) if (v.hp > 0 && !z.h[v.id] && abs(v.x - z.x) < z.r) { z.h[v.id] = 1; if (v.s == z.s) v.hp = min(v.max, v.hp + v.max * (.12 + .03 * tl)); else { hurt(G, v, 20 + tl * 9, null, 'magic', S.d * 9, 4.2); v.stun = max(v.stun, .9); } } }
    if (z.k == 'storm') { z.c = (z.c || 0) - dt; if (z.c <= 0) { z.c = z.gap; const E = A[1 - z.s].filter(v => v.hp > 0 && abs(v.x - z.x) < z.r); const v = E[floor(rnd(G) * E.length)], x = v ? v.x : z.x + (rnd(G) - .5) * z.r * 1.6, zz = v ? v.z : (rnd(G) - .5) * W; G.ev.push({ k: 'bolt', x, y: v ? v.y : 0, z: zz, s: z.s }); area(G, z.s, x, zz, 1.8, z.n, null, 'magic', 3, 3, 1); } }
    if (z.k == 'wave') { const px = z.x; z.x += z.v * dt; for (const v of al) if (v.s != z.s && v.hp > 0 && !z.h[v.id] && v.y < 1.6 && (v.x - px) * (v.x - z.x) <= .3 && abs(v.z - z.z) < z.r) { z.h[v.id] = 1; hurt(G, v, z.n, null, 'magic', sign(z.v) * 5, z.up || 5); } if (floor(px) != floor(z.x)) G.ev.push({ k: 'crack', x: z.x, z: z.z, r: z.r, s: z.s }); }
    if (z.t <= 0) G.zo.splice(i, 1); }
  // a star falls in the middle: stand by it and the ember is yours
  if (G.mode != 'lone' && !lost) { G.starT -= dt; if (!G.star && G.starT <= 0) { G.star = { x: G.L * (.38 + rnd(G) * .24), z: -1 + rnd(G) * 2, t: 0, c: 0, s: 0, n: 130 + min(220, floor(G.t * .45)) }; G.ev.push({ k: 'star', x: G.star.x, z: G.star.z }); }
    const q = G.star; if (q) { q.t += dt; if (q.t > 2.2 && !q.hit) { q.hit = 1; G.ev.push({ k: 'boom', x: q.x, y: 0, z: q.z, p: 1.2, star: 1 }); for (const s of [0, 1]) area(G, s, q.x, q.z, 2.6, 45, null, 'fire', 6, 6); }
      if (q.hit) { let a = 0, b = 0; for (const u of al) if (u.k != 'hauler' && abs(u.x - q.x) < 3) u.s ? b++ : a++; if (a && !b) q.c += dt / 2.5; else if (b && !a) q.c -= dt / 2.5; else if (!a && !b) q.c *= 1 - dt * .4; if (abs(q.c) >= 1) { const S = G.S[q.c > 0 ? 0 : 1]; S.em += q.n; G.ev.push({ k: 'take', s: S.s, x: q.x, z: q.z, n: q.n }); G.star = null; G.starT = 55 + rnd(G) * 25; } else if (q.t > 60) { G.star = null; G.starT = 30; } } } }
  if (G.wv && !lost) waves(G);
  if (!lost) { if (G.mode == 'hold' && G.t >= G.dur) end(G, 1); if (G.bossK && G.mode != 'long' && !al.some(u => u.id == G.boss && u.hp > 0)) end(G, 1); if (G.mode == 'lone' && G.t > 1 && !G.u.some(u => u.s == 0 && U[u.k].hero && u.hp > 0)) end(G, 2); }
  if (G.u.length > al.length) G.u = G.u.filter(u => u.hp > 0);
}

// ---- lines ----
function form(G, S) {
  const F = G.u.filter(u => u.s == S.s && u.hp > 0 && u.k != 'hauler' && !U[u.k].boss); if (!F.length) { S.line = S.home + S.d * 9; return; }
  F.sort((a, b) => U[a.k].rank - U[b.k].rank || a.id - b.id); let off = 0, i = 0;
  while (i < F.length) { const D = U[F[i].k], per = D.m > 5 ? (D.boss ? 1 : 2) : D.mount ? 3 : 5, gap = D.m > 5 ? 2.6 : D.mount ? 2.5 : 1.25; let n = 0; const row = []; while (i < F.length && n < per && (U[F[i].k].rank == D.rank)) { row.push(F[i++]); n++; } row.forEach((u, j) => { u.sx = off + (j % 2) * .35; u.sz = n == 1 ? (off * 7 % 3 - 1) * .6 : (j / (n - 1) - .5) * 2 * W * .86; }); off += gap; }
  const v = 10 * DT; if (S.stance == 0) S.line = S.home + S.d * 9; else if (S.stance == 1) S.line = S.hold;
  else { let n = 0, lag = 0, sp = 0; for (const u of F) if (U[u.k].v < 5) { n++; lag += (S.line - S.d * u.sx - u.x) * S.d; sp += U[u.k].v; } lag /= n || 1; sp = n ? sp / n : 5; if (lag < 3.5) S.line += S.d * sp * .95 * v; S.line = S.d > 0 ? min(S.line, G.L - 4) : max(S.line, 4); }
}
const nearest = (u, E, R, air, D) => { let b = null, q = R; for (const v of E) { const dx = abs(v.x - u.x); if (dx > q + 2 || v.hp <= 0) continue; if (!air && v.y > 2.5) continue; let e = dx + abs(v.z - u.z) * .7 - U[v.k].r; if ((v.x - u.x) * u.d < 0) e += .6; if (v.k == 'hauler') e += 1.2; if (D.big && U[v.k].m > 3) e -= 1.5; if (D.fly && U[v.k].block) e -= 1; if (e < q) { q = e; b = v; } } return b; };

function unit(G, u, E, F, dt) {
  const D = U[u.k], S = G.S[u.s], q = u.q || 1; u.t += dt; u.sc -= dt / (u.of || 1); u.hf -= dt; u.bt -= dt; u.slow -= dt; if (u.bt < 0) u.bt = 0;
  if (u.id == G.ctrl && u.hp < u.max) u.hp = min(u.max, u.hp + u.max * .008 * dt); if (D.hero) u.hp = min(u.max, u.hp + u.max * .006 * dt);
  // thrown into the air, landing, getting up
  if (u.fl) { if (u.fl == 1) { u.vy -= 15 * dt; u.y += u.vy * dt; u.x += u.vx * dt; if (u.y <= 0) { u.y = 0; u.fl = 2; u.stun = .75; G.ev.push({ k: 'thud', id: u.id, x: u.x, z: u.z }); } } else { u.vx *= .85; u.x += u.vx * dt; u.stun -= dt; if (u.stun <= 0) { u.fl = 0; u.stun = 0; } } return; }
  if (u.stun > 0) { u.stun -= dt; u.at = -1; u.vx *= .82; u.x += u.vx * dt; if (D.fly) u.y += (D.fly - u.y) * dt; return; }
  if (D.boss) { boss(G, u, E, dt); return; } if (u.k == 'hauler' && u.id != G.ctrl) { dig(G, u, S, E, dt); return; }
  const me = u.id == G.ctrl; let mx = 0, mz = 0, tg = null;
  if (me) { const I = G.inp; mx = I.x; mz = I.z * .8; if (abs(I.x) > .15 && u.at < 0) u.d = sign(I.x); if (I.b && u.sc <= 0) { special(G, u, E); I.b = 0; } if (I.a && u.at < 0) { tg = nearest(u, E, D.range ? D.range * 1.15 : D.reach * (u.lr || 1) + 1.4, D.range || D.fly, D); if (tg && (tg.x - u.x) * u.d > -1.5 && abs(I.x) < .3) u.d = sign(tg.x - u.x) || u.d; u.at = 0; u.hit = 0; u.tg = tg && (tg.x - u.x) * u.d > -.4 ? tg.id : 0; u.av = (u.av + 1) % 3; G.ev.push({ k: 'swing', id: u.id }); } if (u.at >= 0 && !D.fly) { mx *= .45; mz *= .5; } }
  else {
    const def = S.stance, slot = S.line - S.d * u.sx, hz = u.sz; u.ck--; if (u.ck <= 0 || !u.tg) { u.ck = 6; const ag = G.wv && u.s ? 99 : def == 2 ? 11 : def == 1 ? 8 : 9, b = nearest(u, E, max(ag, D.range || 0), D.range || D.fly, D); u.tg = b && (def == 2 || D.range && abs(b.x - u.x) < D.range || (b.x - S.line) * S.d < 5) ? b.id : 0; }
    tg = u.tg ? E.find(v => v.id == u.tg && v.hp > 0) : null; if (!tg) u.tg = 0; const O = G.S[1 - u.s], near = O.bell > 0 && def == 2 && abs(O.home - u.x) < 13 && !(tg && abs(tg.x - u.x) < 4);
    if (u.at < 0) {
      if (D.heal) { let w = null, wq = 1; for (const v of F) if (v != u && abs(v.x - u.x) < D.range + 4 && v.hp / v.max < wq && v.hp < v.max * .97) { wq = v.hp / v.max; w = v; } if (w) { if (abs(w.x - u.x) > D.range * .8) mx = sign(w.x - u.x); else { u.at = 0; u.hit = 0; } if (u.sc <= 0 && u.l >= 2 && wq < .5) special(G, u, E); } else go(slot, hz); }
      else if (near && !D.dive) { const gx = O.home - S.d * (D.range ? D.range * .72 : D.reach + 1.1), e = gx - u.x; if (D.fly && !D.dive) { const f = O.home - u.x; if (abs(f) > 1) mx = sign(f); else if (u.t > .1) { u.at = 0; u.hit = 0; } } else if (e * S.d > .15) { mx = S.d; mz = cl(u.sz * .7 - u.z, -1, 1); } else { u.d = S.d; u.at = 0; u.hit = 0; u.tg = -1; u.av = (u.av + 1) % 3; } }
      else if (tg) { const dx = tg.x - u.x, ad = abs(dx), dz = tg.z - u.z, T = U[tg.k]; u.d = sign(dx) || u.d;
        if (D.fly && !D.dive) { if (ad > .8) mx = sign(dx); mz = cl(dz, -1, 1); if (ad < 1.4 && abs(dz) < 1.4) { u.at = 0; u.hit = 0; if (u.sc <= 0 && u.l >= 2) special(G, u, E); } }
        else if (D.range) { const far = G.wv && u.s ? D.range * max(.3, 1 - max(0, u.t - 20) * .03) : D.range; /* in a last stand their archers creep closer, or the last one would shoot at your shields forever */ if (ad < far) { if (ad < 3.2 && !D.hero && def != 1 && D.v > 3 && tg.k != 'moth') mx = -u.d * .9; else { u.at = 0; u.hit = 0; } if (u.sc <= 0 && u.l >= 2 && E.length > 3) special(G, u, E); } else mx = u.d; }
        else { const rr = D.reach * (u.lr || 1) + T.r * .8; if (ad < rr && abs(dz) < .9 + T.r) { u.at = 0; u.hit = 0; u.av = (u.av + 1) % 3; if (u.sc <= 0 && (u.l >= 2 || D.hero)) special(G, u, E); } else { if (ad > rr * .8) mx = u.d; mz = cl(dz * 1.4, -1, 1); if (u.k == 'blade' && u.sc <= 0 && u.l >= 2 && ad > 2.5 && ad < 5.5) special(G, u, E); if (D.mount && u.sc <= 0 && (u.l >= 2 || D.hero) && ad > 4) special(G, u, E); } } }
      else go(slot, hz);
    }
    function go(x, z) { const e = x - u.x, f = z - u.z, sp = abs(e); if (sp > .25) mx = sign(e) * min(1, sp / 1.2); if (abs(f) > .15) mz = cl(f, -1, 1) * .6; if (sp < .4) u.d = S.d; else if (sp > 1) u.d = sign(e); }
  }
  // attack in progress
  if (u.at >= 0) { u.at += dt * q * (me ? 1.18 : 1); if (!u.hit && u.at >= D.wind) { u.hit = 1; strike(G, u, E, me); } if (u.at >= D.cyc) u.at = -1; }
  if (D.fly) { const t = D.dive && u.at >= 0 ? D.dive : D.fly; u.y += (t + sin(G.t * 2 + u.id) * .25 - u.y) * dt * 3.5; } else if (u.y > 0) { u.vy -= 20 * dt; u.y += u.vy * dt; if (u.y <= 0) { u.y = 0; if (u.lp) { u.lp = 0; area(G, u.s, u.x + u.d * .8, u.z, 1.5, u.dmg * 1.9, u, 'melee', 6, 3); G.ev.push({ k: 'slash', id: u.id, x: u.x + u.d, z: u.z }); } } }
  if (u.ch > 0) { u.ch -= dt; mx = u.d * 1.9; for (const v of E) if (v.hp > 0 && v.lc != u.id * 7 + floor(u.cn) && abs(v.x - u.x - u.d * .8) < 1.5 && abs(v.z - u.z) < 1.5 && v.y < 2) { v.lc = u.id * 7 + floor(u.cn); hurt(G, v, u.dmg * 1.4, u, 'melee', u.d * 9, 6.5); } }
  const sp = D.v * q * (u.slow > 0 ? .5 : 1) * (me ? 1.12 : 1) * (u.at >= 0 && !me && !D.fly ? .12 : 1), n = hypot(mx, mz) > 1 && !u.ch ? hypot(mx, mz) : 1, ax = D.mount ? 5 : D.m > 5 ? 4 : 10; if (!u.lp) u.vx += (mx / n * sp - u.vx) * min(1, ax * dt); u.vz += (mz / n * sp * .75 - u.vz) * min(1, 9 * dt); u.x += u.vx * dt; u.z += u.vz * dt; u.run = abs(u.vx) > 4.5 ? u.run + dt : 0;
}

function strike(G, u, E, me) {
  const D = U[u.k], O = G.S[1 - u.s], b = u.tg > 0 ? E.find(v => v.id == u.tg && v.hp > 0) : null, dm = u.dmg * (me ? 1.5 : 1), nearB = O.bell > 0 && abs(O.home - u.x) < (D.range || D.reach * 1.1 + 1.5) && (!b || u.tg == -1);
  if (D.heal && !(me && b)) { const S = G.u.filter(v => v.s == u.s && v.hp > 0 && v.hp < v.max && hypot(v.x - u.x, v.z - u.z) < D.range).sort((a, c) => a.hp / a.max - c.hp / c.max).slice(0, 3); for (const v of S) { v.hp = min(v.max, v.hp + D.heal * (1 + .15 * u.l) * (me ? 1.5 : 1)); G.ev.push({ k: 'heal', id: v.id, by: u.id }); } if (!me) return; }
  if (D.howl) { G.ev.push({ k: 'howl', id: u.id, x: u.x, d: u.d }); for (const v of E) if (v.hp > 0 && (v.x - u.x) * u.d > -1 && abs(v.x - u.x) < D.range) { hurt(G, v, dm * .6, u, 'magic', u.d * 2.5); v.slow = 2.5; } return; }
  if (u.k == 'kite') { if (nearB && !b) { G.ar.push({ id: G.ids++, k: 'pot', s: u.s, by: u.id, x: u.x, y: u.y - .8, z: u.z, vx: u.vx * .3, vy: 0, vz: 0, g: 13, dmg: dm, t: 0 }); bell(G, 1 - u.s, dm * .5, u.x); } else pot(G, u, dm); return; }
  if (D.area) { let x = b ? b.x : nearB ? O.home : u.x + u.d * 9, z = b ? b.z : 0, y = b ? b.y : 0; G.ev.push({ k: 'bolt', x, y, z, s: u.s, by: u.id }); area(G, u.s, x, z, D.area, dm, u, 'magic', 3.5, 3.2, 1); if (nearB && !b) bell(G, 1 - u.s, dm * .4, x); return; }
  if (D.range && !D.heal) { if (b) { const T = abs(b.x - u.x) / 19; shoot(G, u, b.x + b.vx * T * .8, b.y + 1 * U[b.k].s, b.z, { dmg: dm, sc: me ? .008 : .034, f: u.l >= 4 ? 1 : 0 }); } else shoot(G, u, nearB ? O.home : u.x + u.d * 17, nearB ? 3 : 0, nearB ? 0 : u.z, { dmg: dm }); G.ev.push({ k: 'loose', id: u.id, x: u.x }); return; }
  if (nearB) { bell(G, 1 - u.s, dm, u.x + u.d); return; }
  const R = D.reach * (u.lr || 1) + .5, mu = v => D.big && U[v.k].m > 3 ? D.big : 1, run = D.mount && u.run > .7 ? 1.8 : 1;
  if (D.sweep || me) { const w = (D.sweep || 1.1) + .3; let n = 0; for (const v of E) if (v.hp > 0 && (v.x - u.x) * u.d > -.5 && abs(v.x - u.x) < R + U[v.k].r && abs(v.z - u.z) < w + U[v.k].r * .5 && v.y < 1.5 + D.s * 1.6 && (D.sweep || n < 3)) { n++; hurt(G, v, dm * mu(v) * run * (n > 4 ? .6 : 1), u, 'melee', u.d * (D.fling ? 7 * D.fling : 3.4), D.fling ? 6 * D.fling * (n < 7 ? 1 : .4) : 0); } if (D.fling) G.ev.push({ k: 'stomp', x: u.x + u.d * D.reach * .8, z: u.z, p: D.fling }); return; }
  if (b && abs(b.x - u.x) < R + U[b.k].r + .3 && b.y < 2.6) hurt(G, b, dm * mu(b) * run, u, 'melee', u.d * (run > 1 ? 7 : 2), run > 1 ? 4.5 : 0);
}
const pot = (G, u, dm) => { G.ar.push({ id: G.ids++, k: 'pot', s: u.s, by: u.id, x: u.x, y: u.y - .8, z: u.z, vx: u.vx * .35, vy: 0, vz: 0, g: 13, dmg: dm, t: 0 }); G.ev.push({ k: 'drop', id: u.id }); };

export function special(G, u, E) {
  const D = U[u.k], me = u.id == G.ctrl, dm = u.dmg * (me ? 1.35 : 1); u.sc = D.scd * (me ? .8 : 1); G.ev.push({ k: 'sp', id: u.id, n: D.sp, x: u.x, z: u.z });
  if (D.sp == 'leap') { u.vy = 6.2; u.y = .05; u.vx = u.d * 7.5; u.lp = 1; u.at = -1; }
  if (D.sp == 'fan') { const b = nearest(u, E, 25, 1, D), x = b ? b.x : u.x + u.d * 16; for (let i = 0; i < 5; i++) shoot(G, u, x + (i - 2) * 1.1, b ? b.y + .6 : 0, (b ? b.z : u.z) + (i - 2) * .35, { dmg: dm, v: 15 + i * .6, f: 1 }); u.at = D.wind; u.hit = 1; }
  if (D.sp == 'bash') { u.bt = .8; for (const v of E) if (v.hp > 0 && (v.x - u.x) * u.d > -.3 && abs(v.x - u.x) < 2.6 && abs(v.z - u.z) < 1.8 && v.y < 2) { hurt(G, v, dm * 1.2, u, 'melee', u.d * 9, 3.5); v.stun = max(v.stun, .9); } u.vx = u.d * 6; }
  if (D.sp == 'brace') { for (const v of E) if (v.hp > 0 && abs(v.x - u.x) < 3.6 && abs(v.z - u.z) < 2.2 && v.y < 2.4) hurt(G, v, dm * 1.1 * (U[v.k].m > 3 ? 1.8 : 1), u, 'melee', sign(v.x - u.x || 1) * 6, 3.2); u.at = 0; u.hit = 1; u.av = 1; }
  if (D.sp == 'glow') { for (const v of G.u) if (v.s == u.s && v.hp > 0 && abs(v.x - u.x) < 9) { v.hp = min(v.max, v.hp + v.max * .3); G.ev.push({ k: 'heal', id: v.id, by: u.id }); } }
  if (D.sp == 'charge') { u.ch = 1.3; u.cn = (u.cn || 0) + 1; }
  if (D.sp == 'carpet') { for (let i = 0; i < 5; i++) G.ar.push({ id: G.ids++, k: 'pot', s: u.s, by: u.id, x: u.x + (i - 2) * 1.6, y: u.y - .5 + i * .5, z: u.z + (rnd(G) - .5) * 2, vx: 0, vy: 0, vz: 0, g: 13, dmg: dm * .8, t: 0 }); }
  if (D.sp == 'storm') { const b = nearest(u, E, 22, 1, D); G.zo.push({ k: 'storm', s: u.s, x: b ? b.x : u.x + u.d * 10, z: 0, r: 5.5, t: D.hero ? 3.2 : 2, gap: D.hero ? .16 : .24, n: dm * .55 }); }
  if (D.sp == 'slam') { u.at = 0; u.hit = 1; G.zo.push({ k: 'wave', s: u.s, x: u.x + u.d * 2, z: u.z, v: u.d * 13, r: 2.2, t: 1, n: dm * .9, h: {}, up: 7 }); G.ev.push({ k: 'stomp', x: u.x + u.d * 2.5, z: u.z, p: 1.3 }); }
  if (D.sp == 'whirl') { u.wh = G.t; for (const v of E) if (v.hp > 0 && abs(v.x - u.x) < 3.6 && abs(v.z - u.z) < 3 && v.y < 3) hurt(G, v, dm * 1.7, u, 'melee', sign(v.x - u.x || 1) * 8, 6); G.zo.push({ k: 'wave', s: u.s, x: u.x + u.d, z: u.z, v: u.d * 16, r: 1.7, t: .55, n: dm * .8, h: {}, up: 4 }); }
}

function dig(G, u, S, E, dt) { const D = U.hauler, seam = S.home + S.d * (9 + (u.id * 7 % 5) * 1.5), sz = -2.6 - (u.id % 3) * .25, sp = D.v * (1 + .05 * u.l); let fear = 0; if (S.stance == 0) for (const v of E) if (abs(v.x - u.x) < 7 && v.hp > 0) { fear = 1; break; }
  const to = (x, z) => { const e = x - u.x, f = z - u.z, q = hypot(e, f); if (q < .25) return 1; const v = sp * (u.cr ? .85 : 1.05) * (fear ? 1.3 : 1); u.vx = e / q * v; u.vz = f / q * v; u.x += u.vx * dt; u.z += u.vz * dt; if (abs(e) > .1) u.d = sign(e); return 0; };
  if (u.at >= 0) u.at = -1; u.dg = max(0, u.dg - dt * (fear ? 5 : 0));
  if (u.cr || fear) { if (to(S.home + S.d * 1.2, -.8 + (u.id % 5) * .4)) { u.vx = u.vz = 0; if (u.cr) { const n = 21 * (1 + .13 * (S.up.dig || 0)) * (S.s ? S.inc : 1) * G.rich * (1 + .1 * u.l); S.em += n; S.got += n; u.cr = 0; G.ev.push({ k: 'bring', s: S.s, n, id: u.id }); } } }
  else if (to(seam, sz)) { u.vx = u.vz = 0; u.d = S.d; u.dg += dt; if (floor(u.dg / .75) != floor((u.dg - dt) / .75)) G.ev.push({ k: 'pick', id: u.id, x: u.x + u.d * .7, z: u.z }); if (u.dg > 3) { u.dg = 0; u.cr = 1; } } }

// ---- the big ones ----
function boss(G, u, E, dt) {
  const D = U[u.k], O = G.S[1 - u.s], hard = 1 + (u.hp < u.max * .5 ? .25 : 0); u.cd = (u.cd ?? 4) - dt * hard; const wake = u.up || (u.up = E.some(v => abs(v.x - u.x) < 20) || G.t > 75 || u.hp < u.max);
  if (u.ph == null) u.ph = 0; const b = nearest(u, E, 99, 1, D); if (b && u.at < 0) u.d = sign(b.x - u.x) || u.d; let mx = 0, mz = 0; if (u.ch > 0) { u.ch -= dt; mx = u.d * (D.fly ? 2.1 : 2.6); for (const v of E) if (v.hp > 0 && v.lc != u.cn && abs(v.x - u.x) < 2.3 && abs(v.z - u.z) < 2 && v.y < 5) { v.lc = u.cn; hurt(G, v, u.dmg * .8, u, 'melee', u.d * 9, 7); } }
  else if (wake && b && u.at < 0) { const ad = abs(b.x - u.x); if (ad > D.reach * .9) mx = u.d; mz = cl(b.z - u.z, -1, 1) * .5; if (ad < D.reach + U[b.k].r) { u.at = 0; u.hit = 0; u.av = (u.av + 1) % 3; } }
  else if (wake && !b && O.bell > 0) { const e = O.home - u.x; u.d = sign(e); if (abs(e) > D.reach + 1.2) mx = u.d; else if (u.at < 0) { u.at = 0; u.hit = 0; u.tg = -1; } }
  if (wake && u.cd <= 0 && u.at < 0 && !(u.ch > 0) && b && abs(b.x - u.x) < 16) { u.cd = D.scd; u.ph++; const p = u.ph % 3; G.ev.push({ k: 'sp', id: u.id, n: u.k + p, x: u.x, z: u.z, boss: 1 });
    if (u.k == 'duke') { if (p == 1) { u.ch = 1.1; u.cn = 'd' + u.ph; } else if (p == 2) { u.at = 0; u.hit = 1; G.zo.push({ k: 'wave', s: u.s, x: u.x, z: 0, v: u.d * 11, r: 3.4, t: 1.3, n: 45, h: {}, up: 6 }); G.ev.push({ k: 'stomp', x: u.x + u.d * 2.5, z: u.z, p: 1.5 }); } else for (let i = 0; i < 4; i++) spawn(G, u.s, 'blade', u.x - u.d * (2 + i * .5)); }
    if (u.k == 'mother') { if (p == 1) { for (let i = 0; i < 4; i++) spawn(G, u.s, 'moth', u.x - u.d * 2 + i * .7); } else if (p == 2) { u.ch = 1.3; u.cn = 'm' + u.ph; u.lo = 2.2; } else { G.ev.push({ k: 'howl', id: u.id, x: u.x, d: u.d, big: 1 }); for (const v of E) if (abs(v.x - u.x) < 12) { hurt(G, v, 18, u, 'magic', sign(v.x - u.x) * 7, 3.5); v.slow = 3; } } }
    if (u.k == 'wyrm') { if (p == 2) { u.ch = 1.3; u.cn = 'w' + u.ph; u.lo = 2.4; } else { u.br = 2.2; } }
    if (u.k == 'king') { if (p == 1) { G.zo.push({ k: 'wave', s: u.s, x: u.x, z: 0, v: 13, r: 3.4, t: 1.3, n: 55, h: {}, up: 7 }, { k: 'wave', s: u.s, x: u.x, z: 0, v: -13, r: 3.4, t: 1.3, n: 55, h: {}, up: 7 }); u.at = 0; u.hit = 1; G.ev.push({ k: 'kingbell', x: u.x, id: u.id }); } else if (p == 2) { for (let i = 0; i < 7; i++) { const x = u.x + u.d * (2 + rnd(G) * 7), z = (rnd(G) - .5) * 2 * W; spawn(G, u.s, 'husk', x, z).stun = .7; G.ev.push({ k: 'rise', x, z }); } } else { const v = E.filter(v => abs(v.x - u.x) < 18); for (let i = 0; i < 5; i++) { const w = v[floor(rnd(G) * v.length)]; if (w) G.zo.push({ k: 'storm', s: u.s, x: w.x, z: w.z, r: 1, t: .5 + i * .25, c: .3 + i * .25, gap: 9, n: 60 }); } } } }
  if (u.br > 0) { u.br -= dt; mx *= .3; u.bc = (u.bc || 0) - dt; if (u.bc <= 0) { u.bc = .22; const x = u.x + u.d * (3 + (2.2 - u.br) * 4.5); G.zo.push({ k: 'fire', s: u.s, x, z: (rnd(G) - .5) * 4, r: 1.7, t: 2.2, n: 15 }); G.ev.push({ k: 'breath', id: u.id, x }); area(G, u.s, x, 0, 2.2, 14, null, 'fire', 3, 2); } }
  if (u.at >= 0) { u.at += dt * hard; mx *= .1; if (!u.hit && u.at >= D.wind) { u.hit = 1; strike(G, u, E, 0); } if (u.at >= D.cyc) u.at = -1; }
  if (D.fly) { if (u.lo > 0) u.lo -= dt; const low = u.at >= 0 || u.ch > 0 || u.lo > 0, t = low ? D.dive : D.fly; u.y += (t - u.y) * dt * (low ? 4 : 1.3); if (u.at < 0 && !(u.ch > 0) && u.y > 4 && b && abs(b.x - u.x) < D.reach + 1) { u.at = 0; u.hit = 0; } }
  if (!wake) mx = 0; u.vx += (mx * D.v * (u.slow > 0 ? .8 : 1) - u.vx) * min(1, 3 * dt); u.vz += (mz * D.v * .5 - u.vz) * min(1, 3 * dt); u.x += u.vx * dt; u.z += u.vz * dt;
}

// ---- waves, for the last stands ----
function waves(G) { const S = G.S[1], o = G.wv; for (let i = G.wq.length - 1; i >= 0; i--) { const q = G.wq[i]; q.t -= DT; if (q.t <= 0) { G.wq.splice(i, 1); const u = spawn(G, 1, q.k, q.x); if (q.x < 10) u.d = 1; } }
  S.stance = 2; S.line = 4; if (G.pick) return; const left = G.wq.length + (G.n ? G.n[1] : 0); G.waveT -= DT; if (o.wait && G.wave && left) G.waveT = max(G.waveT, 2.2); if (o.wait && G.wave && !left && !G.paid) { G.paid = 1; G.ev.push({ k: 'clear', n: G.wave }); if (o.gift && G.wave % o.gift == 0) { G.pick = 1; G.ev.push({ k: 'gift' }); } }
  if (G.waveT <= 0) { G.wave++; G.paid = 0; G.waveT = o.gap; const n = G.wave; let bud = o.b0 + o.grow * (n - 1) * (1 + n * (o.acc || 0)); S.elv = floor((o.elv || 0) + n * (o.up || 0)); const w = {}; for (const k in o.w) if (n >= (o.from?.[k] || 0)) w[k] = o.w[k]; let sum = 0; for (const k in w) sum += w[k]; G.ev.push({ k: 'wave', n }); let t = 0, c = 0; if (o.boss && n % o.boss == 0) { const B = ['duke', 'mother', 'wyrm', 'king'][(n / o.boss - 1) % 4]; G.wq.push({ k: B, t: 1, x: G.L - 3 }); bud *= .45; }
    while (bud > 0 && c < 70) { let r = rnd(G) * sum, k = 'husk'; for (const q in w) if ((r -= w[q]) <= 0) { k = q; break; } bud -= U[k].cost; c++; t += .12 + rnd(G) * .3; G.wq.push({ k, t, x: o.both && rnd(G) < .45 ? 2 : G.L - 2 }); } } }

// ---- the other commander (it can also play your side, for testing) ----
const worth = u => U[u.k].cost * (1 + .3 * u.l) * (.35 + .65 * u.hp / u.max);
export function think(G, S) {
  const a = S.ai, me = G.u.filter(u => u.s == S.s && u.hp > 0), foe = G.u.filter(u => u.s != S.s && u.hp > 0), H = me.filter(u => u.k == 'hauler').length + (S.q.hauler || 0), army = me.filter(u => u.k != 'hauler' && !U[u.k].boss), my = army.reduce((n, u) => n + worth(u), 0), nr = foe.filter(u => abs(u.x - S.home) < 26 && u.k != 'hauler').reduce((n, u) => n + worth(u), 0), th = foe.filter(u => u.k != 'hauler').reduce((n, u) => n + worth(u), 0);
  if (G.wv && S.s) return; if (a.cap && !S.capd) { S.cap = a.cap; S.capd = 1; }
  if (S.hero && canTrain(G, S.s, S.hero)) train(G, S.s, S.hero);
  if (H < a.haul && (H < 2 || my > 60 + H * 40 || nr < 1) && canTrain(G, S.s, 'hauler')) train(G, S.s, 'hauler');
  else { const have = {}; let n = 1; for (const u of army) { have[u.k] = (have[u.k] || 0) + 1; n++; } for (const k in S.q) if (k != 'hauler') { have[k] = (have[k] || 0) + S.q[k]; n += S.q[k]; } let sum = 0, best = null, bq = -1e9; for (const k in a.w) sum += a.w[k]; for (const k in a.w) { if (S.units.length && S.s == 0 && !S.units.includes(k)) continue; const w = a.w[k] / sum - (have[k] || 0) / n; if (w > bq) { bq = w; best = k; } } if (best) { if (S.s) { const D = U[best]; if (S.em >= D.cost && S.pop + queued(S) + D.pop <= S.cap) { S.em -= D.cost; S.q[best] = (S.q[best] || 0) + 1; S.qt[best] ??= 0; } } else train(G, S.s, best); } }
  if (a.waves) { return; } // the bot in a last stand just holds
  const O = G.S[1 - S.s], T = G.t, first = a.first ?? 60, ev = a.every ?? 50; let v = S.stance;
  if (G.wv || G.mode == 'hold') v = nr > 0 ? 2 : 0; else if (S.stance == 2) { if (my < th * .45 && nr <= my * 1.2 && my < 500 && O.bell > O.bellM * .25) { v = 0; S.push = T + ev * .6; } }
  else if (T > first && T > S.push && my > 100 && (my > th * .8 || S.pop > S.cap * .8)) { v = 2; S.push = T + ev; } else v = nr > 60 ? (my > nr * .7 ? 2 : 0) : 1;
  if (v != S.stance) stance(G, S.s, v); if (S.stance == 2 && nr == 0 && my < 60) stance(G, S.s, 1);
  if ((S.s == 0 || a.toll) && S.tollC >= 1 && foe.filter(u => abs(u.x - S.home) < 28 && u.k != 'hauler').length > 4) toll(G, S.s);
}
