// Inside the mine: rules and numbers only. The floor is a small grid that is saved with the kingdom.
var Dig = {
  W: 7, H: 8, EVERY: 5,
  // what a block is, how many hits a fresh pick needs, and how often it shows up
  KIND: { dirt: { name: 'Dirt', hp: 2 }, stone: { name: 'Stone', hp: 4 }, hard: { name: 'Hard rock', hp: 11 }, ore: { name: 'Ore', hp: 5 }, gold: { name: 'Gold', hp: 6 }, gem: { name: 'Crystal', hp: 7 }, chest: { name: 'Treasure chest', hp: 3 } },
  MOB: [['Sleepy bat', 'bat'], ['Rock crab', 'crab'], ['Grumpy mushroom', 'shroom'], ['Ember imp', 'imp'], ['Little ghost', 'ghost']],
  BOSS: [['Mother Crab', 'crab'], ['The Mushroom King', 'shroom'], ['Cinder, the big imp', 'imp'], ['The Night Bat', 'bat'], ['The Lost Miner', 'ghost']],
  LAND: [['Old tunnels', 0], ['Crystal caves', 1], ['Mushroom deeps', 2], ['Ember halls', 3], ['The quiet dark', 4]],
  land: f => Dig.LAND[Math.floor((f - 1) / Dig.EVERY) % Dig.LAND.length],
  boss: f => f % Dig.EVERY === 0 ? Dig.BOSS[(f / Dig.EVERY - 1) % Dig.BOSS.length] : null,
  hard: f => Math.pow(1.3, f - 1),
  start: old => { const d = { f: 1, best: 1, pick: 1, gem: 0, hp: 5, c: null, at: 3 }; if (old && old.lv && Number.isFinite(old.total)) { d.pick = 1 + Math.min(5, Math.floor((old.lv.pick || 0) / 6)); d.gem = old.boss ? 6 : old.total > 600 ? 3 : 0; d.old = 1; } return d; },
  of: S => { const d = S.dig; if (!d.c || d.c.length !== Dig.W * Dig.H) Dig.floor(S, d.f || 1); return d; },
  // cells are [kind, health, stairs hidden here]
  floor: (S, f, rnd = Math.random) => { const d = S.dig, { W, H } = Dig, n = W * H, c = [], h = Dig.hard(f), put = (k, min = W) => { for (let t = 0; t < 200; t++) { const i = min + Math.floor(rnd() * (n - min)); if (c[i][0] === 'dirt' || c[i][0] === 'stone') { c[i] = [k, Dig.full(k, f), 0]; return i; } } };
    for (let i = 0; i < n; i++) c.push(i > 1 && i < 5 ? ['', 0, 0] : rnd() < Math.min(.6, .25 + f * .02) ? ['stone', 4 * h, 0] : ['dirt', 2 * h, 0]);
    for (let j = 0; j < 5; j++) put('ore'); for (let j = 0; j < 3; j++) put('gold'); for (let j = 0; j < 3 + Math.min(4, Math.floor(f / 3)); j++) put('gem'); put('chest', W * 3); if (f > 2) for (let j = 0; j < Math.min(6, f - 1); j++) put('hard');
    for (let j = 0; j < Math.min(5, 1 + Math.floor(f / 2)); j++) put('mob', W * 2); if (Dig.boss(f)) put('boss', W * 6); else { let i; do i = W * 5 + Math.floor(rnd() * W * 3); while (c[i][0] !== 'dirt' && c[i][0] !== 'stone'); c[i][2] = 1; }
    d.f = f; d.best = Math.max(d.best, f); d.c = c; d.at = 3; return d; },
  full: (k, f) => (k === 'mob' ? 8 : k === 'boss' ? 30 : Dig.KIND[k].hp) * Dig.hard(f),
  mob: (f, i) => Dig.MOB[(Math.floor((f - 1) / Dig.EVERY) + i) % Dig.MOB.length],
  hit: S => Math.pow(1.35, S.dig.pick - 1) * K.mul(S, 'ore'),
  maxHp: S => 5 + Math.min(5, Math.round((K.mul(S, 'ahp') - 1) * 4)),
  cost: S => { const l = S.dig.pick - 1, c = { ore: Math.round(20 * Math.pow(1.5, l)) }; if (l > 3) c.bars = Math.round(8 * Math.pow(1.45, l - 3)); return c; },
  gems: S => Math.round(3 * Math.pow(1.2, S.dig.pick - 1)),
  better: S => { const c = Dig.cost(S), g = Dig.gems(S); if (S.dig.gem < g || !K.can(S, c)) return false; K.pay(S, c); S.dig.gem -= g; S.dig.pick++; return true; },
  meal: S => ({ food: 20 + S.dig.f * 15 }),
  eat: S => { const c = Dig.meal(S); if (S.dig.hp >= Dig.maxHp(S) || !K.can(S, c)) return false; K.pay(S, c); S.dig.hp = Dig.maxHp(S); return true; },
  near: i => { const { W, H } = Dig, x = i % W, L = []; if (i >= W) L.push(i - W); if (i < W * (H - 1)) L.push(i + W); if (x) L.push(i - 1); if (x < W - 1) L.push(i + 1); return L; },
  free: (c, i) => !c[i][0] || c[i][0] === 'stairs',
  // the shortest walk through open tunnel to a place where block i can be reached. null when there is none.
  path: (c, from, i) => { const back = { [from]: -1 }, Q = [from], goal = n => Dig.free(c, i) ? n === i : Dig.near(n).includes(i); for (const n of Q) { if (goal(n)) { const L = []; for (let k = n; k !== from; k = back[k]) L.unshift(k); return L; } for (const m of Dig.near(n)) if (!(m in back) && Dig.free(c, m)) { back[m] = n; Q.push(m); } } return null; },
  worth: S => (6 + 4 * S.dig.f) * Math.pow(2, S.hall - 1),
  gain: (S, r, n) => { n = Math.max(1, Math.round(n)); S.res[r] = r === 'gold' ? S.res[r] + n : Math.max(S.res[r], Math.min(K.cap(S), S.res[r] + n)); return [r, n]; },
  loot: (S, k, rnd = Math.random) => { const v = Dig.worth(S); if (k === 'ore') return [Dig.gain(S, 'ore', v * K.mul(S, 'ore'))]; if (k === 'gold') return [Dig.gain(S, 'gold', v * .8 * K.mul(S, 'gold'))]; if (k === 'gem') { S.dig.gem++; return [['gem', 1]]; } if (k === 'mob') return [Dig.gain(S, 'gold', v)];
    if (k === 'chest') { const t = Math.floor(rnd() * 4); if (t === 3) { S.dig.gem += 3; return [['gem', 3]]; } return [Dig.gain(S, ['gold', 'bars', 'arrows'][t], v * [4, .8, 2][t])]; }
    if (k === 'boss') { S.dig.gem += 5; const L = [Dig.gain(S, 'gold', v * 10), ['gem', 5]], id = Object.keys(K.RELICS).find(id => !(S.rel || []).includes(id) && K.RELICS[id].at <= S.dig.f); if (id) { (S.rel = S.rel || []).push(id); L.rel = id; } return L; } return []; },
  // hero first, then the friends who like digging
  crew: S => { const d = Dig.of(S), one = (c, pow, every) => ({ c, pow, every, x: d.at % Dig.W, z: Math.floor(d.at / Dig.W), at: d.at, path: [], goal: -1, cd: .3, f: 0 }), L = [one('', 1, .42)]; if ('biscuit' in S.cit) L.push(one('biscuit', .35, .9)); if ('pebble' in S.cit) L.push(one('pebble', .6, 1.3)); return L; },
  // one moment underground. Everything that happened comes back as a list for the drawing and the sounds.
  step: (S, A, dt) => { const d = S.dig, c = d.c, E = [], { W } = Dig, hero = A[0], fight = hero.goal >= 0 && ['mob', 'boss'].includes(c[hero.goal][0]) && !hero.path.length && hero.on;
    A.forEach((a, n) => { if (n) { const foe = fight ? hero.goal : -1; if (foe >= 0 && a.goal !== foe) { const p = Dig.path(c, a.at, foe); if (p) { a.goal = foe; a.path = p; } } else if (a.goal < 0 || !c[a.goal][0] || (foe < 0 && ['mob', 'boss'].includes(c[a.goal][0]))) { a.goal = -1; a.wait = (a.wait || 0) - dt; if (a.wait <= 0) { a.wait = .5; let best = null; c.forEach((q, i) => { if (!q[0] || q[0] === 'stairs' || q[0] === 'mob' || q[0] === 'boss' || q[0] === 'chest') return; const p = Dig.path(c, a.at, i); if (p && (!best || p.length + q[1] / 9 < best.w)) best = { i, p, w: p.length + q[1] / 9 }; }); if (best) { a.goal = best.i; a.path = best.p; } } } }
      if (a.path.length) { const t = a.path[0], tx = t % W, tz = Math.floor(t / W), dx = tx - a.x, dz = tz - a.z, l = Math.hypot(dx, dz), s = (n ? 2.6 : 5.5) * dt; a.f = Math.atan2(dx, dz); if (l <= s) { a.x = tx; a.z = tz; a.at = t; a.path.shift(); } else { a.x += dx / l * s; a.z += dz / l * s; } a.go = 1; a.on = 0; return; }
      a.go = 0; if (n === 0) d.at = a.at; if (a.goal < 0) return; const q = c[a.goal]; if (!q[0]) { a.goal = -1; return; } if (q[0] === 'stairs') { if (!n && a.at === a.goal) { a.goal = -1; E.push({ what: 'down' }); } return; }
      a.f = Math.atan2(a.goal % W - a.x, Math.floor(a.goal / W) - a.z); a.on = 1; a.cd -= dt; if (a.cd <= 0) { a.cd = a.every; Dig.strike(S, a, E); } });
    if (fight && hero.goal >= 0) { hero.hurt = (hero.hurt ?? 1.1) - dt; if (hero.hurt <= 0) { hero.hurt = c[hero.goal][0] === 'boss' ? 1.5 : 1.9; d.hp = Math.max(0, d.hp - 1); E.push({ what: 'ouch', i: hero.goal }); if (d.hp < 1) { c.forEach(q => { if (q[0] === 'mob' || q[0] === 'boss') q[1] = Dig.full(q[0], d.f); }); A.forEach(a => { a.goal = -1; a.path = Dig.path(c, a.at, 3) || []; }); E.push({ what: 'faint' }); } } } else if (d.hp < Dig.maxHp(S)) { d.rest = (d.rest || 0) + dt; if (d.rest > 10) { d.rest = 0; d.hp++; } }
    return E; },
  strike: (S, a, E) => { const c = S.dig.c, i = a.goal, q = c[i]; if (!q || !q[0] || q[0] === 'stairs') return; const foe = q[0] === 'mob' || q[0] === 'boss', n = Dig.hit(S) * a.pow * (foe ? K.mul(S, 'admg') : 1); q[1] -= n; a.swing = 1; E.push({ what: 'hit', i, foe, n, by: a.c });
    if (q[1] <= 0) { const k = q[0], got = Dig.loot(S, k); c[i] = [q[2] || k === 'boss' ? 'stairs' : '', 0, 0]; a.goal = -1; E.push({ what: 'broke', i, k, got, rel: got.rel, stairs: c[i][0] === 'stairs' }); } },
  // what a tap does: '' when the hero goes to work, or a short text that says why not
  tap: (S, A, i, E) => { const d = S.dig, c = d.c, q = c[i], a = A[0]; if (a.goal === i && a.on && q[0]) { a.taps = Math.min(3, (a.taps || 0) + 1); if (a.cd > .06) { a.cd = Math.max(.06, a.cd - .2); } Dig.strike(S, a, E); return ''; }
    const p = Dig.path(c, a.at, i); if (!p) return 'Dig a way there first'; if ((q[0] === 'mob' || q[0] === 'boss') && d.hp < 1) return 'Rest a little first, or eat'; a.goal = q[0] ? i : -1; a.path = p; a.on = 0; a.cd = .08; return ''; },
  good: d => !d || (Number.isFinite(d.f) && Number.isFinite(d.pick) && Number.isFinite(d.gem) && Number.isFinite(d.hp) && (!d.c || (Array.isArray(d.c) && d.c.every(q => Array.isArray(q) && Number.isFinite(q[1])))))
};
if (typeof module !== 'undefined') module.exports = Dig;
