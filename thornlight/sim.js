// The rules. No drawing and no page in here, so a bot can play it in Node. x runs along a lane in tiles: 0 is next to the Seed, 8 is the gate.
import {P, M, LANES, COLS, BOON} from './data.js';
export const GROW = [14, 34], DMG = [1, 1.4, 1.9]; // seconds until grown and until bloom, and how hard each age hits
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const {abs, min, max, floor, hypot} = Math;

// o: level data. up: greenhouse upgrades, lv: plant levels, hand: cards, own: extras won in the story
export function game(o, {hand, up = {}, lv = {}, own = {}, seed = 1} = {}) {
  const R = rng(seed), S = {o, t: 0, ev: [], grid: [...Array(LANES)].map(() => Array(COLS).fill(null)), foes: [], shots: [], rocks: [], wave: 0, waves: o.w, over: 0, id: 1, kills: 0, charge: 0, hard: o.hard || 1, boon: {}, grafts: [], R};
  const st = (k, a) => up[k] ? a[up[k] - 1] : 0, bn = k => S.boon[k] || 0;
  S.dew = (o.start ?? 15) + st('start', [3, 6, 10]) + (own.dew2 ? 8 : 0); if (o.rule === 'dry') S.dew = 140; if (o.rule === 'lab') S.dew = 20; if (o.rule === 'fast') S.dew += 15;
  S.petals = S.maxPetals = 3 + (own.petal ? 1 : 0);
  if (o.rule === 'deal') S.dealt = ['quill', 'quill', 'bark', 'quill', 'ember'];
  S.lanes = o.lanes || [0, 1, 2, 3, 4]; S.bends = (o.bends || []).map(b => [...b]);
  S.ice = Array.from({length: LANES}, () => Array(COLS).fill(0)); for (const [l, c] of o.ice || []) S.ice[l][c] = 1;
  S.sun = o.sun ? 1.5 : null; S.next = o.first ?? (o.i === 0 ? 9 : 14); S.q = [];
  S.cards = (hand || []).map(k => ({k, cd: 0, m: 1})); S.cards.forEach(c => { c.m = P[c.k].cd * (1 - st('cards', [.08, .16, .25])); c.cd = P[c.k].cd > 11 ? c.m * .5 : 0; });
  const ev = (k, e = {}) => { e.k = k; if (S.ev.length < 600) S.ev.push(e); };
  const open = (l, c) => S.lanes.includes(l) && c >= 0 && c < COLS && !S.ice[l][c] && (o.rule !== 'tiny' || c < 2);
  const cost = (k, graft) => Math.max(1, Math.round(P[k].cost * (graft ? 1 - st('graft', [.15, .3, .45]) : 1)));
  const tough = 1 + st('soil', [.1, .2, .35]);
  const pmax = p => P[p.k].hp * tough * (1 + bn('hp') * .25) * (1 + .1 * ((lv[p.k] || 1) - 1)) * [1, 1.3, 1.7][p.st] * (p.g === 'bark' ? 3 : 1);
  const put = (k, l, c, g = null, st0 = 0) => { const p = {id: S.id++, k, l, c, g, st: st0, age: st0 ? GROW[st0 - 1] : 0, hp: 1, cd: .6 + R() * .5, gcd: 2, zz: 0, hit: 0, n: 0}; p.hp = p.mx = pmax(p); if (k === 'burst') p.cd = 1.1; if (k === 'spear') p.cd = 3; if (k === 'coil' || k === 'moss') p.cd = 1.5; if (k === 'storm' || k === 'bell') p.cd = 2; S.grid[l][c] = p; return p; };
  const can = (k, l, c) => { const p = S.grid[l]?.[c]; if (!open(l, c)) return ''; if (!p) return o.rule === 'lab' ? '' : 'plant'; return p.g || p.k === k || (!o.graft && (o.i ?? 9) < 3) || p.k === 'burst' ? '' : 'graft'; };
  const place = (i, l, c) => { const q = S.cards[i]; if (!q || S.over || q.cd > 0) return ''; const w = can(q.k, l, c), pr = q.free ? 0 : cost(q.k, w === 'graft'); if (!w || S.dew < pr) return ''; S.dew -= pr;
    if (w === 'plant') { const p = put(q.k, l, c); ev('plant', {p}); } else { const p = S.grid[l][c], f = p.hp / p.mx; p.g = q.k; p.mx = pmax(p); p.hp = p.mx * min(1, f + .3); p.age = max(p.age, 1); S.grafts.push(q.k + '+' + p.k); ev('graft', {p}); }
    if (q.free) S.cards.splice(i, 1); else q.cd = q.m * (1 - bn('cd') * .15); return w; };
  const dig = (l, c) => { const p = S.grid[l][c]; if (!p || S.over) return 0; const b = Math.ceil(cost(p.k) * .4); if (o.rule !== 'lab') S.dew += b; S.grid[l][c] = null; ev('dig', {p}); return b; };

  // ---- machines ----
  const spawn = (k, l, x = 8.6, m = 1) => { const d = M[k], h = d.hp * S.hard * m, f = {id: S.id++, k, l, z: l, x, hp: h, mx: h, pl: (d.plate || 0) * S.hard, pm: (d.plate || 0) * S.hard, sh: (d.shield || 0) * S.hard, sm: (d.shield || 0) * S.hard, slow: 0, burn: 0, stun: 0, c: d.c, big: d.big || d.boss, cd: 2, n: 0, hit: 0, eat: 0, y: d.fly ? 1 : 0, u: k === 'borer' ? 1 : 0, hid: k === 'glint' ? 1 : 0, jump: k === 'skitter' ? 1 : 0, v: d.v * (o.rule === 'fast' ? 1.5 : 1) * (.94 + R() * .12)}; S.foes.push(f); ev('spawn', {f}); return f; };
  const boss = k => { ev('boss', {n: M[k].n, b: k}); if (k === 'levi') { let pr = null; for (let i = 0; i < 7; i++) { const f = spawn('levi', 2, 9 + i * .8); f.seg = i; f.lead = pr; f.v = M.levi.v * .62; pr = f; } } else { const f = spawn(k, k === 'engine' ? 1 : 2, 9.6); f.sh = f.sm = k === 'foreman' ? 1500 : 0; } };
  const DM = c => (1 + bn('dmg') * .15) * (1 + (c === 1 ? bn('heat') : c === 2 ? bn('cold') : c === 3 ? bn('spark') : 0) * .3);
  // src: the plant that did it, for its graft
  const hurt = (f, d, c = 0, src = null, still = 0) => { if (f.dead || f.ally && src) return 0; const g = src?.g; const match = c && c === f.c; if (match) d *= 2; d *= DM(c); if (g === 'spear') d *= 1.5; f.hit = 1; f.last = S.t; if (f.hid && (c === 2 || still)) f.hid = 0;
    let through = d; if (f.sh > 0) { const k = c === 3 ? 1.6 : .55; const a = min(f.sh, d * k); f.sh -= a; through = d - a / k; ev('shield', {f, pop: f.sh <= 0}); }
    if (through > 0 && f.pl > 0 && g !== 'lode') { const k = c === 1 ? 1.2 : .6; const a = min(f.pl, through * k); f.pl -= a; through -= a / k; if (f.pl <= 0) ev('plate', {f}); }
    f.hp -= through; S.charge = min(1, S.charge + d / 9000 * (1 + st('day', [.15, .3, .5]) + bn('day') * .25));
    if (!still) { if (c === 2 || g === 'frost') f.slow = max(f.slow, 2.2); if (c === 1 || g === 'ember') f.burn = max(f.burn, 2.5); if (g === 'coil' && !f.big && (f.nudge = (f.nudge || 0) + 1) < 40 && R() < .4) f.x = min(8.4, f.x + .22); if (g === 'volt' && !src.jumping) { src.jumping = 1; const q = near(f, 2.2, 1); if (q) { ev('arc', {a: f, b: q}); hurt(q, d * .5, 3, src); } src.jumping = 0; } }
    if (f.hp <= 0) die(f, src); return d; };
  const near = (f, r, lanes) => { let b = null, bd = 9; for (const q of S.foes) if (q !== f && !q.dead && !q.ally && !q.hid && abs(q.l - f.l) <= lanes) { const d = hypot(q.x - f.x, q.l - f.l); if (d < r && d < bd) { b = q; bd = d; } } return b; };
  const die = (f, src) => { if (f.dead) return; f.dead = 1; S.kills++; if (!f.ally && o.rule !== 'dry') S.dew += f.k === 'mite' ? (R() < .4 ? 1 : 0) : f.big ? 6 : 1; S.charge = min(1, S.charge + .006); ev('die', {f}); if (f.k === 'carrier') for (let i = 0; i < 5; i++) { const m = spawn('mite', f.l, f.x + (R() - .5) * .9); m.ally = f.ally; } if (f.k === 'levi') for (const q of S.foes) if (q.lead === f) q.lead = f.lead && !f.lead.dead ? f.lead : null;
    if (M[f.k].boss && !S.foes.some(q => !q.dead && M[q.k].boss)) { ev('bossdead', {f}); if (!S.q.length && S.wave >= S.waves) for (const q of S.foes) if (!q.dead && !q.ally) { q.dead = 1; ev('die', {f: q}); } } };
  const bite = (p, d, f) => { if (!p || p.hp <= 0) return; p.hp -= d; p.hit = 1; if (f && !f.dead) { if (p.g === 'mat') hurt(f, d * .28 + .3, 0, null, 1); if (p.g === 'ember' || p.k === 'ember') f.burn = max(f.burn, 1); if (p.g === 'frost') f.slow = max(f.slow, 1); if (p.g === 'volt' && R() < .02) { f.stun = max(f.stun, .5); ev('arc', {a: f, b: f}); hurt(f, 30, 3, null, 1); } if (p.g === 'coil' && p.gcd <= 0 && !f.big && (f.held || 0) < 3) { f.held = (f.held || 0) + 1; f.x = min(8.4, f.x + 1.2); p.gcd = 6; ev('grab', {p, f}); } if (p.g === 'mirror') hurt(f, d * .15, 0, null, 1); }
    if (p.hp <= 0) { if (S.grid[p.l][p.c] === p) S.grid[p.l][p.c] = null; ev('fall', {p}); if (p.g === 'burst') blast(p.c + .5, p.l, 1.5, 700 * DMG[p.st], 0, p); if (p.g === 'moss' && f && !f.big && !f.dead) turn(f); } };
  const turn = f => { f.ally = 1; f.c0 = f.c; f.hp = f.mx; f.hid = f.u = 0; ev('turn', {f}); };
  const blast = (x, l, r, d, c, src, quiet) => { ev(quiet ? 'splash' : 'blast', {x, l, r, c}); for (const f of [...S.foes]) if (!f.dead && !f.ally && !f.u && abs(f.x - x) < r + (M[f.k].span ? .5 : 0) && abs(f.z - l) < r + (M[f.k].span || 0)) hurt(f, d * (quiet ? 1 - .5 * abs(f.x - x) / r : 1), c, src); };

  // ---- plants ----
  const lane = (f, l) => abs(f.z - l) < .55 + (M[f.k].span || 0), seen = (f, l, x) => !f.dead && !f.ally && !f.hid && !f.u && lane(f, l) && f.x > x - .2 && f.x < 8.7;
  const first = (l, x, r = 9) => { let b = null; for (const f of S.foes) if (seen(f, l, x) && f.x < x + r && (!b || f.x < b.x)) b = f; return b; };
  const shoot = (p, l, o2) => S.shots.push({id: S.id++, x: p.c + .75, l, z: p.l, d: 20, v: 6.5, c: 0, p, k: 'needle', ...o2});
  const colOf = p => ({ember: 1, spear: 1, frost: 2, bell: 2, volt: 3, storm: 3})[p.g] || P[p.k].c;
  const act = (p, m) => { const l = p.l, x = p.c + .5, c = colOf(p), lk = 1 + .12 * ((lv[p.k] || 1) - 1), d = m * lk, both = p.g === 'mirror' ? [l - 1, l + 1].filter(q => S.lanes.includes(q)) : [], L5 = (lv[p.k] || 1) >= 5, L3 = (lv[p.k] || 1) >= 3;
    switch (p.k) {
      case 'quill': { if (![l, ...both].some(q => first(q, x))) return 0; const n = L5 && ++p.n % 4 === 0 ? 3 : 1; for (let i = 0; i < n; i++) shoot(p, l, {d: 20 * d, c, x: x + .3 - i * .25}); for (const q of both) shoot(p, q, {d: 10 * d, c}); return 1.35; }
      case 'dew': S.dew += o.rule === 'dry' ? 0 : 1; ev('dew', {p, n: 1}); return [5.6, 4.1, 3][p.st] / lk / (1 + bn('dew') * .25);
      case 'ember': { let hit = 0; for (const q of [l, ...both]) { const f = first(q, x + .4); if (f) { hit = 1; shoot(p, q, {k: 'lob', d: (q === l ? 48 : 26) * d, c, x: x, x0: x, x1: f.x - f.v * .5, t: 0, r: L5 ? 1.35 : 1}); } } return hit ? 2.5 : 0; }
      case 'frost': { let hit = 0; for (const f of [...S.foes]) if (!f.dead && !f.ally && !f.u && [l, ...both].some(q => lane(f, q)) && f.x > x - .4 && f.x < x + (L5 ? 3.6 : 2.7)) { hurt(f, 17 * d, c, p); hit = 1; } if (hit) ev('breath', {p, c}); return hit ? .75 : 0; }
      case 'volt': { let f = null, bd = 4.6; for (const q of S.foes) if (!q.dead && !q.ally && !q.hid && abs(q.z - l) <= 1.2 + (M[q.k].span || 0) && q.x > x - .3 && q.x < 8.7) { const e = q.x - x + abs(q.z - l) * .6; if (e < bd) { bd = e; f = q; } } if (!f) return 0; let a = p, n = L5 ? 5 : 3, dd = 27 * d; const done = new Set(); while (f && n--) { ev('arc', {a, b: f, c}); done.add(f); hurt(f, dd, c, p); if (f.u) { f.u = 0; f.stun = 1; ev('dugup', {f}); } a = f; dd *= .8; let b = null, e = 2.3; for (const q of S.foes) if (!q.dead && !q.ally && !q.hid && !done.has(q)) { const w = hypot(q.x - a.x, q.z - a.z); if (w < e) { e = w; b = q; } } f = b; } return 1.6; }
      case 'coil': { let f = null; for (const q of S.foes) if (seen(q, l, x - .5) && !q.big && q.x < 7 && (q.held || 0) < 3 && (!f || q.x < f.x)) f = q; if (!f) return 0; ev('grab', {p, f}); f.held = (f.held || 0) + 1; /* after three times it holds on to the floor */ f.x = min(8.4, f.x + 3); f.jump = 0; f.stun = max(f.stun, .8); hurt(f, 70 * d, c, p); return (L5 ? 7 : 10) / lk; }
      case 'burst': S.grid[l][p.c] = null; ev('fall', {p, q: 1}); blast(x, l, L3 ? 2 : 1.6, 950 * lk * (p.g ? 1.3 : 1), c, p); return 99;
      case 'moss': { let f = null; for (const q of S.foes) if (seen(q, l, x - .4) && !q.big && q.x < 7.5 && q.hp < 900 * lk * S.hard && (!f || q.hp > f.hp)) f = q; if (!f) return 0; turn(f); ev('spell', {p, f}); return (L5 ? 13 : 18) / [1, 1.2, 1.5][p.st]; }
      case 'reed': { const F = S.foes.filter(f => !f.dead && !f.ally && !f.hid && !f.u && f.x < 8.5).sort((a, b) => (M[b.k].fly || 0) - (M[a.k].fly || 0) || a.x - b.x); if (!F.length) return 0; for (let i = 0; i < (L5 ? 4 : 3); i++) shoot(p, l, {k: 'dart', d: 14 * d, c, f: F[i % F.length], v: 5, y: 1, w: (i - 1) * .7}); return 1.9; }
      case 'spear': { const f = first(l, x); if (!f && !both.some(q => first(q, x))) return 0; for (const q of [l, ...both]) { ev('beam', {l: q, x, c, p, w: q === l ? 1 : .6}); for (const f of [...S.foes]) if (!f.dead && !f.ally && !f.u && lane(f, q) && f.x > x) hurt(f, (q === l ? 230 : 110) * d, c, p); } return L5 ? 4.8 : 6.2; }
      case 'bell': { const F = S.foes.filter(f => !f.dead && !f.ally && abs(f.z - l) < 1.6 + (M[f.k].span || 0) && f.x > x - 1 && f.x < x + 5); if (!F.length) return 0; ev('ring', {p, c}); for (const f of F) { f.stun = max(f.stun, (f.big ? .4 : 1.7) * lk); f.slow = 4; f.hid = 0; hurt(f, 38 * d, c, p); } return L5 ? 6.5 : 8.5; }
      case 'storm': { let f = null; for (const q of S.foes) if (!q.dead && !q.ally && !q.u && q.x < 8.6 && (!f || q.hp + q.pl + q.sh > f.hp + f.pl + f.sh)) f = q; if (!f) return 0; for (const q of L5 ? [f, near(f, 9, 5)] : [f]) if (q) { ev('strike', {f: q, c}); hurt(q, 230 * d, c, p); q.stun = max(q.stun, q.big ? .15 : .6); } return 4.4; }
      case 'mat': { let hit = 0; for (const f of [...S.foes]) if (!f.dead && !f.ally && !f.y && lane(f, l) && f.x > p.c - .15 && f.x < p.c + 1.15) { hurt(f, 17 * d, c, p); f.mat = .6; hit = 1; if (f.big) bite(p, 40, null); } return hit ? .5 : .15; }
      case 'heart': { if (![l - 1, l, l + 1].some(q => first(q, x))) return 0; [l - 1, l, l + 1].forEach((q, i) => S.lanes.includes(q) && shoot(p, q, {k: 'orb', d: 62 * d, c: (p.n + i) % 3 + 1, v: 5})); p.n++; return 1.5; }
    } return 9; };
  const LAZY = {bark: 1, mirror: 1, lily: 1, lode: 1};

  const step = dt => {
    if (S.over) { S.t += dt; return; } S.t += dt;
    if (S.sun != null) { const u = S.t * .045; S.sun = 3.5 + 3.6 * Math.sin(u * 2 * Math.PI * .8 - 1.2); }
    for (const c of S.cards) if (c.cd > 0) c.cd = max(0, c.cd - dt);
    if (o.rule !== 'dry') S.drip = (S.drip || 0) + dt * .5 * (1 + st('drip', [.1, .2, .35]) + bn('dew') * .25) * (o.rule === 'fast' ? 2 : 1); while (S.drip >= 1) { S.drip--; S.dew++; }
    if (o.rule === 'deal' && (S.deal = (S.deal ?? 0) - dt) <= 0) { S.deal = 3.1; if (S.cards.length < 6) { const K = 'quill quill ember ember frost bark volt volt burst reed reed mat coil spear storm'.split(' '); S.cards.push({k: S.dealt.shift() || K[R() * K.length | 0], cd: 0, m: 1, free: 1}); if (S.dealt.length) S.deal = .5; ev('card'); } }
    // ---- plants ----
    const jam = S.foes.filter(f => !f.dead && !f.ally && (f.k === 'jammer' && f.x < 8.4)), dark = S.foes.find(f => f.k === 'eclipse' && !f.dead), hearts = S.grid.flat().filter(p => p?.k === 'heart').length;
    for (let l = 0; l < LANES; l++) for (let c = 0; c < COLS; c++) { const p = S.grid[l][c]; if (!p) continue; const x = c + .5; p.hit = max(0, p.hit - dt * 5); p.gcd -= dt;
      const lit = S.sun != null && abs(x - S.sun - .5) < 1.05; p.lit = lit; p.zz = jam.some(f => hypot(f.x - x, f.z - l) < 1.7) || dark && abs(dark.z - l) < 1.4 && abs(dark.x - x) < 2.4 ? 1 : max(0, p.zz - dt * 3);
      let gr = (lit ? 2 : 1) * (own.grow ? 1.25 : 1) * (1 + bn('grow') * .4) * (o.rule === 'fast' ? 5 : 1) * (p.g === 'heart' ? 2 : 1); let heal = p.g === 'lily' ? 14 : 0;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) { const q = S.grid[l + a]?.[c + b]; if (q?.k === 'lily' && !q.zz) { gr *= 1.35; heal += 16 * DMG[q.st] * ((lv.lily || 1) >= 5 ? 2 : 1); } else if (q?.g === 'lily') heal += 8; }
      if (!p.zz) p.age += dt * gr; if (p.st < 2 && p.age >= GROW[p.st]) { const f = p.hp / p.mx; p.st++; p.mx = pmax(p); p.hp = p.mx * min(1, f + .15); ev('grow', {p}); }
      if (heal && p.hp < p.mx) p.hp = min(p.mx, p.hp + heal * dt); if (p.zz >= 1) continue;
      const rate = (lit ? 1.5 : 1) * (1 + hearts * .15) * (1 + bn('rate') * .12) * (p.g === 'reed' ? 1.34 : 1);
      if (!LAZY[p.k]) { p.cd -= dt * rate; p.load = p.k === 'spear' ? max(0, 1 - p.cd / 6.2) : 0; if (p.cd <= 0) { const n = act(p, DMG[p.st]); if (n) { p.cd = n; if (!LAZY[p.k] && p.k !== 'mat' && p.k !== 'burst') ev('act', {p}); } else p.cd = .12; } }
      if (p.k === 'mat' && (p.n < ((lv.mat || 1) >= 3 ? 3 : 2)) && (p.sp = (p.sp || 0) + dt * gr) > 16) { p.sp = 0; if (open(l, c + 1) && !S.grid[l][c + 1]) { const q = put('mat', l, c + 1, p.g); q.n = p.n + 1; p.n = 9; ev('plant', {p: q, self: 1}); } }
      if (p.k === 'lode') for (const f of S.foes) if (!f.dead && !f.ally && !f.big && !f.y && !f.u && abs(f.l - l) === 1 && abs(f.x - x - .7) < 1.5 && f.pull !== p.id) { f.pull = p.id; f.l = l; ev('pull', {p, f}); }
      if (p.k === 'lily') for (const f of S.foes) if (f.hid && hypot(f.x - x, f.z - l) < 3.2) f.hid = 0;
      // what a graft does by itself, on a plant of any kind
      if (p.g && p.gcd <= 0 && p.k !== 'burst') { const g = p.g, m = DMG[p.st];
        if (g === 'quill' && first(l, x)) { shoot(p, l, {d: 15 * m, c: P[p.k].c}); p.gcd = 1.9; }
        else if (g === 'dew') { if (o.rule !== 'dry') { S.dew++; ev('dew', {p, n: 1}); } p.gcd = [11, 9, 7][p.st]; }
        else if (g === 'bell') { const F = S.foes.filter(f => !f.dead && !f.ally && abs(f.z - l) < 1.2 && abs(f.x - x) < 1.8); if (F.length) { ev('ring', {p, c: 2, s: .5}); for (const f of F) { f.stun = max(f.stun, f.big ? .2 : 1); f.slow = 3; hurt(f, 20 * m, 2, null); } p.gcd = 8; } }
        else if (g === 'storm') { const f = first(l, x); if (f) { ev('strike', {f, c: 3}); hurt(f, 110 * m, 3, null); p.gcd = 7; } } }
    }
    // ---- shots ----
    for (const s of S.shots) { if (s.dead) continue; s.z += (s.l - s.z) * min(1, dt * 9);
      if (s.k === 'lob') { s.t += dt / .85; s.x = s.x0 + (s.x1 - s.x0) * s.t; if (s.t >= 1) { s.dead = 1; blast(s.x1, s.l, s.r, s.d, s.c, s.p, 1); } continue; }
      if (s.k === 'dart') { if (!s.f || s.f.dead || s.f.ally) { s.f = null; for (const f of S.foes) if (!f.dead && !f.ally && !f.hid && !f.u && (!s.f || abs(f.x - s.x) < abs(s.f.x - s.x))) s.f = f; if (!s.f) { s.dead = 1; ev('puff', {s}); continue; } } const f = s.f, dx = f.x - s.x, dz = f.z - s.z, d = hypot(dx, dz); s.l = s.z; s.x += dx / (d || 1) * s.v * dt; s.z += dz / (d || 1) * s.v * dt; s.l = s.z; if (d < .3) { s.dead = 1; ev('hit', {s, f}); hurt(f, s.d * (M[f.k].fly ? 2 : 1), s.c, s.p); } continue; }
      if (s.k === 'scrap') { s.t += dt / 1.1; s.x = s.x0 + (s.x1 - s.x0) * s.t; if (s.t >= 1) { s.dead = 1; ev('scrap', {s}); bite(S.grid[s.l]?.[floor(s.x1)], 85 * S.hard, null); } continue; }
      const x0 = s.x; s.x += s.v * dt; if (s.k === 'needle' || s.k === 'orb') { const c = floor(s.x), q = S.grid[s.l]?.[c]; if (q?.k === 'mirror' && !q.zz && s.via !== 1 && x0 < c + .5 && s.x >= c + .5) { s.via = 1; ev('split', {p: q, c: s.c}); for (const l of [s.l - 1, s.l + 1]) if (S.lanes.includes(l)) S.shots.push({...s, id: S.id++, l, d: s.d * (.55 + .15 * q.st)}); } }
      let b = null; for (const f of S.foes) if (seen(f, s.l, x0 - .3) && f.x <= s.x + .25 + (M[f.k].span ? .5 : 0) && (!b || f.x < b.x)) b = f; if (b) { s.dead = 1; ev('hit', {s, f: b}); hurt(b, s.d, s.c, s.p); } else if (s.x > 8.9) s.dead = 1; }
    S.shots = S.shots.filter(s => !s.dead);
    // ---- machines ----
    for (const f of S.foes) { if (f.dead) continue; const d = M[f.k]; f.hit = max(0, f.hit - dt * 6); f.eat = 0;
      if (f.burn > 0) { f.burn -= dt; hurt(f, 13 * dt * S.hard ** .5, 1, null, 1); if (f.dead) continue; }
      if (f.sm && f.k === 'bubbler' && f.sh < f.sm && S.t - (f.last || 0) > 5) f.sh = min(f.sm, f.sh + dt * 90);
      f.slow = max(0, f.slow - dt); f.mat = max(0, (f.mat || 0) - dt); f.z += (f.l - f.z) * min(1, dt * 2.6); if (f.stun > 0) { f.stun -= dt; continue; }
      const sp = (f.slow > 0 ? f.c === 2 ? .35 : .55 : 1) * (f.mat > 0 ? .55 : 1); f.sp = sp;
      if (f.ally) { const q = S.foes.find(g => !g.dead && !g.ally && !g.u && lane(g, f.l) && abs(g.x - f.x) < .6); if (q) { f.eat = 1; hurt(q, max(120, d.bite) * dt, 0, null, 1); f.hp -= 60 * dt; if (f.hp <= 0) die(f); } else f.x += f.v * dt * 1.4; if (f.x > 8.8) { f.dead = 1; ev('gone', {f}); } continue; }
      if (d.boss) { AI[f.k](f, dt, sp); if (f.x < .15 && !f.dead) core(f); continue; }
      f.cd -= dt * sp; const c = floor(f.x - .12), p = S.grid[f.l]?.[c], solid = p && !P[p.k].flat && !f.y && !f.u && f.x - c < 1.12 ? p : null;
      if (f.k === 'welder' && f.cd <= 0) { f.cd = .9; let b = null; for (const q of S.foes) if (q !== f && !q.dead && !q.ally && abs(q.z - f.z) < 1.4 && abs(q.x - f.x) < 1.9 && q.hp < q.mx && (!b || q.hp / q.mx < b.hp / b.mx)) b = q; if (b) { b.hp = min(b.mx, b.hp + 42 * S.hard); ev('weld', {f, q: b}); } }
      if (f.k === 'siphon' && f.cd <= 0 && f.x < 8.2) { f.cd = 3.2; if (S.dew > 0) { S.dew--; ev('sip', {f}); } }
      if (f.k === 'weaver' && f.cd <= 0 && f.slow <= 0 && f.x < 7.6 && f.x > 1) { f.cd = 5; const cn = l => S.lanes.includes(l) ? S.grid[l].filter((q, i) => q && i < f.x).length : 99, L = [f.l - 1, f.l, f.l + 1].sort((a, b) => cn(a) - cn(b)); if (L[0] !== f.l && cn(L[0]) < cn(f.l)) { f.l = L[0]; ev('swerve', {f}); } }
      if (f.k === 'glint' && f.hid) { for (let i = 0; i < 3; i++) if (S.grid[f.l][floor(f.x) - i]) { f.hid = 0; ev('seen', {f}); break; } if (f.x < 2) f.hid = 0; }
      if (f.k === 'borer' && f.u) { if (f.x < 1.7) { f.u = 0; f.back = 1; f.stun = .8; ev('dugup', {f}); } }
      if (f.k === 'borer' && f.back) { const q = S.grid[f.l][floor(f.x + .15)]; if (q && !P[q.k].flat) { f.eat = 1; bite(q, d.bite * sp * dt * S.hard ** .5, f); continue; } if (S.grid[f.l].some((q, i) => q && !P[q.k].flat && i > f.x)) { f.x += f.v * .7 * sp * dt; continue; } f.back = 0; }
      if (f.k === 'lobber' && !solid) { let q = null; for (let i = min(7, c); i >= 0 && i > f.x - 4.4; i--) if (S.grid[f.l][i]) { q = S.grid[f.l][i]; break; } if (q && f.x < 7.9) { f.eat = 2; if (f.cd <= 0) { f.cd = 2.6; S.shots.push({id: S.id++, k: 'scrap', x: f.x, x0: f.x, x1: q.c + .5, l: f.l, z: f.l, t: 0}); ev('lob', {f}); } continue; } }
      if (solid) { if (f.jump && f.slow <= 0) { f.jump = 0; f.x -= .1; f.leap = 1; f.jx = c - .25; ev('leap', {f}); } }
      if (f.leap) { f.x -= dt * 1.9; if (f.x <= f.jx) { f.leap = 0; } continue; }
      if (solid) { f.eat = 1; if (f.k === 'crusher') { if (f.cd <= 0) { f.cd = 2.4; ev('smash', {f, p}); bite(p, 1500 * S.hard ** .5, f); } } else bite(p, d.bite * sp * dt * S.hard ** .5, f); }
      else { const x0 = f.x; f.x -= f.v * sp * dt; if (!f.y && !f.u) for (const b of S.bends) if (b[0] === f.l && x0 >= b[1] + .5 && f.x < b[1] + .5 && S.lanes.includes(f.l + b[2]) && f.bent !== b[1]) { f.l += b[2]; f.bent = b[1]; ev('bend', {f}); break; } }
      if (f.x < -.25) core(f); }
    S.foes = S.foes.filter(f => !f.dead);
    // ---- rocks ----
    if (o.rocks) { S.rk = (S.rk ?? 26) - dt; if (S.rk <= 0) { S.rk = 15 + R() * 8; const full = S.grid.flat().filter(Boolean), q = full.length && R() < .6 ? full[R() * full.length | 0] : {l: R() * 5 | 0, c: 2 + R() * 5 | 0}; S.rocks.push({l: q.l, c: q.c, t: 3.4}); ev('warn', {l: q.l, c: q.c}); } for (const r of S.rocks) if ((r.t -= dt) <= 0) { r.dead = 1; ev('rock', r); S.ice[r.l][r.c] = 0; bite(S.grid[r.l][r.c], 520 * S.hard ** .5, null); for (const f of [...S.foes]) if (!f.u && hypot(f.x - r.c - .5, f.z - r.l) < 1) hurt(f, 320, 0); } S.rocks = S.rocks.filter(r => !r.dead); }
    for (let l = 0; l < LANES; l++) for (let c = 0; c < COLS; c++) if (S.ice[l][c]) { let h = 0; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const p = S.grid[l + a]?.[c + b]; if (p && colOf(p) === 1) h++; } if (h && (S.ice[l][c] -= dt * .16 * h) <= 0) { S.ice[l][c] = 0; ev('thaw', {l, c}); } }
    if (o.swap && S.bends.length && (S.sw = (S.sw ?? 24) - dt) <= 0) { S.sw = o.rule === 'rails' ? 9 : 22; for (const b of S.bends) { b[2] = -b[2]; if (!S.lanes.includes(b[0] + b[2])) b[2] = -b[2]; if (o.rule === 'rails') { b[0] = R() * 5 | 0; b[2] = b[0] === 0 ? 1 : b[0] === 4 ? -1 : R() < .5 ? 1 : -1; } } ev('swap'); }
    waves(dt); };

  // ---- what the big ones do ----
  const rowBite = (f, x, d, r = 1) => { for (let l = f.l - r; l <= f.l + r; l++) { const p = S.grid[l]?.[floor(x)]; if (p) bite(p, d * S.hard ** .5, f); } };
  const AI = {
    tusk(f, dt, sp) { f.cd -= dt * sp; if (f.away > 0) { f.away -= dt; f.x = min(8.2, f.x + dt * 1.1); return; } const nx = [l => S.grid[l]].length && [f.l - 1, f.l, f.l + 1].some(l => S.grid[l]?.[floor(f.x - .7)]); if (nx) { f.eat = 1; if (f.cd <= 0) { f.cd = 3.2; ev('slam', {f}); rowBite(f, f.x - .7, 900); } } else f.x -= (f.x > 7 ? .4 : .11) * sp * dt; const ph = f.hp / f.mx < .33 ? 2 : f.hp / f.mx < .66 ? 1 : 0; if (ph > f.n) { f.n = ph; f.away = 3; f.l = [2, 1, 3][ph]; ev('roar', {f}); for (let i = 0; i < 3 + ph * 2; i++) S.q.push({k: 'mite', l: R() * 5 | 0, t: i * .3}); } },
    eclipse(f, dt, sp) { f.x += ((f.n > 1 ? 4.6 : 5.6) - f.x) * dt * .5; f.cd -= dt * sp; if (f.cd <= 0) { f.n = f.hp < f.mx * .5 ? 2 : 1; f.cd = f.n > 1 ? 7 : 9.5; f.l = 1 + (R() * 3 | 0); ev('roar', {f, soft: 1}); const F = S.foes.length < 14 ? f.n + 1 : 0; for (let i = 0; i < F; i++) S.q.push({k: 'kite', l: R() * 5 | 0, t: 1 + i * .6, x: f.x}); } },
    engine(f, dt, sp) { f.cd -= dt * (f.run ? 1 : sp); if (f.run) { f.x -= dt * 7; const p = S.grid[f.l]?.[floor(f.x - .3)]; if (p) { const d = min(p.hp, f.pow); f.pow -= d; bite(p, d + 1, f); ev('crash', {f}); if (f.pow <= 0) f.run = 0; } if (f.x < .8) { f.run = 0; if (f.pow > 0) { core(f, 1); } } if (!f.run) f.cd = 5; } else { if (f.x < 7.6) f.x += dt * 1.6; else { f.x += (7.7 - f.x) * dt * 2; if (!f.arm && f.cd <= 0) { f.arm = 1; f.l = R() * 5 | 0; f.cd = f.hp < f.mx * .4 ? 3 : 4.2; ev('arm', {f, l: f.l}); } else if (f.arm && f.cd <= 0) { f.arm = 0; f.run = 1; f.pow = 1900 * S.hard ** .5; f.hits = 0; ev('charge', {f}); } } } },
    levi(f, dt, sp) { const L = f.lead; if (L && !L.dead) { const dx = f.x - L.x, dz = f.z - L.z, d = hypot(dx, dz) || 1; const k = d - .78; f.x -= dx / d * k * min(1, dt * 8); f.l = L.l; f.z += (L.z - f.z) * min(1, dt * 1.1); if (f.x < L.x + .2) f.x += dt * .4; } else { f.cd -= dt; if (f.cd <= 0 && f.x < 8) { f.cd = 5.5; let nl = f.l + (R() < .5 ? 1 : -1); if (nl < 0 || nl > 4) nl = 2; f.l = nl; ev('swerve', {f}); } const p = S.grid[f.l]?.[floor(f.x - .25)]; if (p && !P[p.k].flat) { f.eat = 1; bite(p, 260 * sp * dt * S.hard ** .5, f); } else f.x -= f.v * sp * dt; } },
    foreman(f, dt, sp) { f.cd -= dt * sp; f.tc = (f.tc ?? 11) - dt; const ph = f.hp / f.mx < .35 ? 2 : f.hp / f.mx < .7 ? 1 : 0; if (f.tc <= 0) { f.tc = [13, 11, 9][ph]; f.c = f.c % 3 + 1; ev('colour', {f}); } if (ph > f.n) { f.n = ph; f.sh = f.sm = 1500 + ph * 700; ev('roar', {f}); f.c = f.c % 3 + 1; } f.x += ((ph > 1 ? 5.6 : 6.6) - f.x) * dt * .35;
      if (f.cd <= 0) { f.a = ((f.a || 0) + 1) % 3; f.cd = [7, 6, 5][ph]; if (f.a === 0) { f.l = 1 + (R() * 3 | 0); ev('slam', {f}); rowBite(f, f.x - 1.2, 700); rowBite(f, f.x - 2.2, 500); } else if (f.a === 1) { const l = R() * 5 | 0; S.las = {l, t: 1.8}; ev('aim', {f, l}); } else { ev('roar', {f, soft: 1}); const K = [['picker', 'mite', 'mite'], ['hauler', 'skitter', 'picker'], ['bubbler', 'hauler', 'skitter', 'cutter']][ph]; if (S.foes.length < 22) K.forEach((k, i) => S.q.push({k, l: R() * 5 | 0, t: .5 + i * .5})); } }
      if (S.las && (S.las.t -= dt) <= 0) { ev('laser', {f, l: S.las.l}); let d = 1100 * S.hard ** .5; for (let c = 7; c >= 0 && d > 0; c--) { const p = S.grid[S.las.l][c]; if (p && c < f.x) { const h = min(p.hp, d); bite(p, d, null); d -= h; } } S.las = null; } },
  };
  // a machine reached the Seed
  const core = (f, keep) => { S.petals--; const b = M[f.k].boss; if (b && f.k !== 'levi') { if (!keep) { f.x = 6; } } else { f.dead = 1; } const w = [0, 1, 4][up.pulse || 0]; ev('petal', {f, l: f.l, left: S.petals}); for (const q of [...S.foes]) if (!q.dead && !q.ally && abs(q.l - f.l) <= w && q.x < 5) hurt(q, b ? 200 : 900, 0); if (S.petals <= 0) end(-1); };
  const end = w => { if (S.over) return; S.over = w; S.endT = S.t; ev(w > 0 ? 'win' : 'lose'); };
  // the player's big one: sunlight on one lane
  const daylight = l => { if (S.charge < 1 || S.over || !S.lanes.includes(l)) return false; S.charge = 0; const m = 1 + st('day', [.15, .3, .5]); ev('day', {l}); for (const f of [...S.foes]) if (!f.dead && !f.ally && lane(f, l) && f.x < 9) { f.hid = 0; if (f.u) f.u = 0; hurt(f, 750 * m, 1); } for (const p of S.grid[l]) if (p) { p.hp = p.mx; p.zz = 0; if (p.st < 2) { p.age = GROW[p.st]; } } for (let c = 0; c < COLS; c++) if (S.ice[l][c]) { S.ice[l][c] = 0; ev('thaw', {l, c}); } return true; };
  const zap = (x, l) => { let b = null, bd = .9; for (const f of S.foes) if (!f.dead && !f.ally) { const d = hypot(f.x - x, f.z - l); if (d < bd) { bd = d; b = f; } } if (b && (S.zt || 0) <= S.t) { S.zt = S.t + .12; ev('strike', {f: b, c: 3, s: .5}); hurt(b, 60, 3); return true; } return false; };

  // ---- waves: each has a size, filled with machines from the level's list ----
  const mk = n => { const e = o.endless, F = e ? pool(n) : [].concat(o.f), B = (o.b + o.k * n) * (e ? 1 + n * .035 : 1) * (S.big = n > 0 && (n % 4 === 3 || n === S.waves - 1) ? 1.7 : 1); if (e) S.hard = 1 + max(0, n - 6) ** 1.35 * .035; let b = B, i = 0; const out = []; if (o.f?.[0] && n === 0) b = max(b, M[F[0]].w);
    while (b > .2 && i++ < 60) { let k = F[R() * F.length | 0]; if (i === 1 && !e && n > 0 && n < F.length) k = F[n]; if (M[k].w > b && M[k].w > B * .8) { const s = F.filter(q => M[q].w <= max(b, .4)); if (!s.length) break; k = s[R() * s.length | 0]; } b -= M[k].w; out.push(k); if (k === 'mite') for (let j = 0; j < 3; j++) { out.push('mite'); b -= M.mite.w; } }
    const sp = min(9, 2 + out.length * .75), lanes = [...S.lanes]; let last = -1; out.forEach((k, j) => { let l; do l = lanes[R() * lanes.length | 0]; while (l === last && lanes.length > 1 && k !== 'mite' && R() < .8); if (k === 'mite' && out[j - 1] === 'mite' && R() < .75) l = last; last = l; S.q.push({k, l, t: j / out.length * sp + R() * .5}); }); };
  const pool = n => ['picker', 'mite', 'hauler', 'skitter', ...(n > 3 ? ['bubbler', 'kite'] : []), ...(n > 7 ? ['cutter', 'borer', 'weaver'] : []), ...(n > 11 ? ['welder', 'lobber', 'glint', 'carrier'] : []), ...(n > 15 ? ['jammer', 'siphon', 'crusher'] : [])].filter((k, i, a) => n < 8 || i > 1 || n % 3 === 0);
  const waves = dt => { for (const q of S.q) if ((q.t -= dt) <= 0) { q.done = 1; spawn(q.k, q.l, q.x || 8.6 + R() * .3); } S.q = S.q.filter(q => !q.done); if (S.pick) return; S.next -= dt; const alive = S.foes.some(f => !f.ally), last = S.wave >= S.waves;
    if (last) { if (!alive && !S.q.length && !S.wait) end(1); return; }
    if (!alive && !S.q.length && S.wave > 0 && S.next > 3) S.next = 3;
    if (S.next <= 0) { const n = S.wave++; mk(n); S.next = (o.endless ? 19 : 18) + min(7, n * .5) + (S.big > 1 ? 4 : 0); ev('wave', {n: S.wave, big: S.big > 1}); if (o.boss && S.wave === S.waves) for (const [i, b] of o.boss.split(' ').entries()) { if (i === 0) boss(b); else { S.wait = 1; S.late = {b, t: 25}; } } if (o.endless) { if (S.wave % 10 === 0) boss(['tusk', 'eclipse', 'engine', 'levi', 'foreman'][(S.wave / 10 - 1) % 5]); if (S.wave % 5 === 0) { const K = Object.keys(BOON).filter(k => k !== 'petal' || S.petals < S.maxPetals); S.pick = []; while (S.pick.length < 3) { const k = K[R() * K.length | 0]; if (!S.pick.includes(k)) S.pick.push(k); } ev('pick'); } } } };
  const takeBoon = k => { if (!S.pick) return; S.pick = null; S.boon[k] = bn(k) + 1; if (k === 'petal') S.petals++; if (k === 'gift') S.dew += 25; if (k === 'day') S.charge = 1; if (k === 'hp') for (const p of S.grid.flat()) if (p) { const f = p.hp / p.mx; p.mx = pmax(p); p.hp = p.mx * f; } };
  const step2 = dt => { if (S.late && !S.over && (S.late.t -= dt) <= 0) { boss(S.late.b); S.late = null; S.wait = 0; } step(dt); };
  if (o.rule === 'lab') { const K = ['quill', 'quill', 'bark', 'quill', 'reed', 'quill', 'bark', 'quill', 'bark', 'quill', 'quill', 'bark']; let i = 0; for (const [l, c] of [[0, 1], [1, 1], [1, 4], [2, 1], [2, 0], [3, 1], [3, 4], [4, 1], [2, 4], [0, 2], [4, 2], [0, 4]]) put(K[i++], l, c, null, 1); }
  return Object.assign(S, {step: step2, place, can, cost, dig, daylight, zap, takeBoon, open, colOf, spawn, boss, put, hurt});
}
