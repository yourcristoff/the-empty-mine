// Pumpkin Hollow, the kingdom version. Rules and numbers only: no drawing, so it also runs in Node.
var K = {
  RES: { gold: 'Gold', food: 'Food', wood: 'Wood', ore: 'Ore', bars: 'Bars', arrows: 'Arrows' },
  ABOUT: { gold: 'Pays for almost everything. Homes pay tax, markets earn more, and raids you win bring a big reward.', food: 'Your people eat it all the time. Make it with farms. If it runs out, everyone works at half speed.', wood: 'For building. Make it with a lumber mill next to a forest, or tap a forest.',
    ore: 'Rock with metal in it. Dig it with a mine next to a mountain, or tap a mountain. The smithy needs it.', bars: 'Strong metal. A smithy turns 2 ore into 1 bar. You need bars for arrows and big upgrades.', arrows: 'Your towers shoot these at night. A fletcher makes them from bars and wood.' },
  // rate: made each second at level 1. use: needed for each 1 made. near: what helps when it is next door.
  B: {
    road:   { name: 'Road', cost: { gold: 2 }, grow: 1, text: 'Tap one tile, then another, to join them. You can also drag.' },
    home:   { name: 'Home', cost: { wood: 18, gold: 8 }, grow: 1.17, people: 4, makes: 'gold', rate: .14, text: 'Room for 4 people. They work and pay tax.' },
    farm:   { name: 'Farm', cost: { wood: 18, gold: 8 }, grow: 1.22, makes: 'food', rate: 1, jobs: 2, near: ['farm', .25], text: 'Feeds your people. Better next to other farms.' },
    lumber: { name: 'Lumber mill', cost: { gold: 22 }, grow: 1.28, makes: 'wood', rate: .9, jobs: 2, near: ['forest', .3], text: 'Makes wood. Better next to forests.' },
    mine:   { name: 'Mine', cost: { wood: 30, gold: 15 }, grow: 1.28, makes: 'ore', rate: .9, jobs: 2, near: ['mountain', .3], must: 'mountain', text: 'Digs ore. Must touch a mountain.' },
    market: { name: 'Market', cost: { wood: 45, gold: 20 }, grow: 1.4, makes: 'gold', rate: .8, jobs: 2, near: ['home', .25], text: 'Earns gold. Better next to homes.' },
    smithy: { name: 'Smithy', cost: { wood: 50, ore: 35 }, grow: 1.35, makes: 'bars', rate: .4, use: { ore: 2 }, jobs: 2, near: ['mine', .3], hall: 1, text: 'Turns 2 ore into 1 bar. Better next to mines.' },
    fletch: { name: 'Fletcher', cost: { wood: 50, bars: 10 }, grow: 1.35, makes: 'arrows', rate: .8, use: { bars: .25, wood: .25 }, jobs: 2, near: ['smithy', .3], text: 'Turns bars and wood into arrows for your towers.' },
    tower:  { name: 'Tower', cost: { wood: 35, ore: 30 }, grow: 1.3, dmg: 9, range: 6.6, text: 'Shoots raiders at night. Each shot uses 1 arrow.' }
  },
  HALL: [null,
    { name: 'Hall', r: 3, store: 400 },
    { name: 'Keep', r: 4, store: 1800, cost: { gold: 160, wood: 220, ore: 160 } },
    { name: 'Castle', r: 5, store: 9000, cost: { gold: 900, wood: 900, bars: 180 } },
    { name: 'Grand castle', r: 6, store: 60000, cost: { gold: 6500, wood: 6500, bars: 2200 } }],
  MAXLV: 8,
  // Monster citizens. best: the buildings where their gift doubles the work. Anywhere else they add 40%.
  C: {
    biscuit: { name: 'Biscuit', kind: 'mole', best: ['mine'], gift: 'Smells ore through rock', say: 'Biscuit the mole followed you up from the old mine. He would like a job, please.' },
    pebble:  { name: 'Pebble', kind: 'golem', best: ['lumber', 'mine'], gift: 'Never gets tired', say: 'One "rock" on the battlefield stands up and bows. Pebble wants to stay.' },
    nib:     { name: 'Nib', kind: 'goblin', best: ['smithy', 'fletch'], gift: 'Fast little hands', say: 'A goblin stayed behind. He was not raiding, he says. He was "admiring the smithy".' },
    dollop:  { name: 'Dollop', kind: 'slime', best: ['farm'], gift: 'Everything grows near her', say: 'A slime has been asleep in your field all night. The wheat around her is twice as tall.' },
    grumble: { name: 'Old Grumble', kind: 'troll', best: ['market', 'home'], gift: 'Nobody argues with his prices', say: 'Old Grumble puts down his club. "Fine. But I am not cleaning." He starts a market stall.' },
    ash:     { name: 'Ash', kind: 'wolf', best: ['tower'], gift: 'Hears raiders a mile away', say: 'The pack leaves. One wolf does not. She sits under your tower and looks north.' },
    pip:     { name: 'Pip', kind: 'goblin', best: ['fletch', 'market'], gift: 'Counts faster than anyone', say: 'Nib\'s sister turns up with a suitcase. "He writes letters about the soup," she says.' },
    boulder: { name: 'Boulder', kind: 'golem', best: ['smithy', 'tower'], gift: 'Fire cannot hurt him', say: 'Pebble has been waving at that hill for days. Today the hill waves back.' }
  },
  JOIN: { 1: 'pebble', 2: 'nib', 4: 'dollop', 5: 'grumble', 7: 'ash', 9: 'pip', 11: 'boulder' }, // raid won: who joins
  RAID_FIRST: 270, RAID_EVERY: 180, AWAY_CAP: 8 * 3600,

  DIRS: [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]],
  key: (q, r) => q + ',' + r,
  at: k => k.split(',').map(Number),
  dist: (q, r) => Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)),
  pos: (q, r) => [2 * (q + r / 2), r * Math.sqrt(3)],
  near: k => { const [q, r] = K.at(k); return K.DIRS.map(d => K.key(q + d[0], r + d[1])); },

  LAND: (() => { // the same valley every time: the middle by hand, the rest from a fixed seed
    const L = { '0,0': 'hall' }, hand = { mountain: ['-2,-1', '-1,-2', '-3,0', '0,-3', '-2,-2', '-1,-1'], forest: ['2,-2', '3,-2', '3,-3', '2,1', '-3,2'], water: ['1,2', '0,3', '2,2', '3,0'] };
    for (const t in hand) for (const k of hand[t]) L[k] = t;
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let R = 1; R <= 6; R++) for (let q = -R; q <= R; q++) for (let r = -R; r <= R; r++) {
      const k = q + ',' + r; if (Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) !== R || L[k]) continue;
      if (R <= 3) { L[k] = 'grass'; continue; }
      const by = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]].map(d => L[(q + d[0]) + ',' + (r + d[1])]), n = t => by.filter(x => x === t).length, x = rnd();
      L[k] = x < .08 + n('mountain') * .17 ? 'mountain' : x < .24 + n('forest') * .16 + n('mountain') * .1 ? 'forest' : x < .3 + n('water') * .28 ? 'water' : 'grass';
    }
    return L;
  })(),

  fresh: (run, gift) => ({ v: 1, run: run || 1, time: 0, at: Date.now(), hall: 1,
    res: { gold: 60 + (gift || 0), food: 40, wood: 50, ore: 0, bars: 0, arrows: 0 },
    b: { '1,0': { k: 'road', lv: 1 }, '1,-1': { k: 'home', lv: 1 } },
    cit: { biscuit: '' }, raid: 1, raidIn: K.RAID_FIRST, won: 0, taps: 0, quest: 0 }),

  open: (S, k) => K.LAND[k] && K.dist(...K.at(k)) <= K.HALL[S.hall].r,
  count: (S, kind) => { let n = 0; for (const k in S.b) if (S.b[k].k === kind) n++; return n; },
  cost: (S, kind) => { const b = K.B[kind], m = Math.pow(b.grow, K.count(S, kind)), o = {}; for (const r in b.cost) o[r] = Math.round(b.cost[r] * m); return o; },
  upCost: (S, k) => { const b = S.b[k], c = K.B[b.k].cost, o = {}, m = 2.1 * Math.pow(2.05, b.lv - 1); for (const r in c) o[r] = Math.round(c[r] * m); if (b.lv >= 3) o.bars = Math.round((o.bars || 0) + 6 * Math.pow(2, b.lv - 3)); o.gold = Math.max(o.gold || 0, Math.round(15 * m)); return o; },
  can: (S, c) => Object.keys(c).every(r => S.res[r] >= c[r]),
  pay: (S, c) => { for (const r in c) S.res[r] -= c[r]; },
  fits: (S, kind, k) => { if (!K.open(S, k) || K.LAND[k] !== 'grass' || S.b[k]) return false; const m = K.B[kind].must; return !m || K.near(k).some(n => K.LAND[n] === m); },
  build: (S, kind, k) => { const c = K.cost(S, kind); if (!K.fits(S, kind, k) || !K.can(S, c)) return false; K.pay(S, c); S.b[k] = { k: kind, lv: 1 }; return true; },
  upgrade: (S, k) => { const b = S.b[k]; if (!b || b.k === 'road' || b.lv >= K.MAXLV) return false; const c = K.upCost(S, k); if (!K.can(S, c)) return false; K.pay(S, c); b.lv++; return true; },
  remove: (S, k) => { const b = S.b[k]; if (!b) return; const kind = b.k; delete S.b[k]; const c = K.cost(S, kind); for (const r in c) S.res[r] += Math.floor(c[r] * .5); for (const c in S.cit) if (S.cit[c] === k) S.cit[c] = ''; },
  upHall: S => { const n = K.HALL[S.hall + 1]; if (!n || !K.can(S, n.cost)) return false; K.pay(S, n.cost); S.hall++; return true; },
  assign: (S, c, k) => { for (const o in S.cit) if (k && S.cit[o] === k) S.cit[o] = ''; S.cit[c] = k; },
  who: (S, k) => Object.keys(S.cit).find(c => S.cit[c] === k),
  gift: (S, k) => { const c = K.who(S, k); return !c ? 1 : K.C[c].best.includes(S.b[k].k) ? 2 : 1.4; },

  // Roads: how far every joined tile is from the hall, and which tile leads there
  roads: S => { const from = { '0,0': null }, d = { '0,0': 0 }, q = ['0,0'];
    while (q.length) { const k = q.shift(); if (k !== '0,0' && (!S.b[k] || S.b[k].k !== 'road')) continue;
      for (const n of K.near(k)) if (S.b[n] && !(n in d)) { d[n] = d[k] + 1; from[n] = k; q.push(n); } }
    return { d, from }; },
  // The cheapest road between two tiles. Old roads are free to reuse. Gives the new tiles to pave, or null.
  route: (S, a, b) => { const end = k => k === '0,0' || S.b[k] || K.fits(S, 'road', k), price = k => k === '0,0' || S.b[k] ? 0 : 1; if (!end(a) || !end(b)) return null;
    const cost = { [a]: price(a) }, from = { [a]: null }, q = [a]; while (q.length) { q.sort((x, y) => cost[x] - cost[y]); const k = q.shift(); if (k === b) break; if (k !== a && (k === '0,0' || (S.b[k] && S.b[k].k !== 'road'))) continue;
      for (const n of K.near(k)) { if (!end(n)) continue; const c = cost[k] + price(n) + .001; if (!(n in cost) || c < cost[n] - 1e-9) { cost[n] = c; from[n] = k; if (!q.includes(n)) q.push(n); } } }
    if (!(b in from)) return null; const L = []; for (let k = b; k; k = from[k]) if (price(k)) L.push(k); return L; },
  pave: (S, L) => { const g = L.length * K.B.road.cost.gold; if (S.res.gold < g) return false; S.res.gold -= g; for (const k of L) S.b[k] = { k: 'road', lv: 1 }; return true; },
  // Roof colors: [name, top, bottom]. Each kind has its own; a building (b.c) or a whole kind (S.kc) can be repainted.
  PAINT: { red: ['Red', '#f4686c', '#a81d33'], gold: ['Gold', '#ffd968', '#ef8a2c'], green: ['Green', '#35c274', '#04694f'], teal: ['Teal', '#5fe0cf', '#177a86'], blue: ['Blue', '#45b4ee', '#25439c'], purple: ['Purple', '#b18af0', '#57309a'], pink: ['Pink', '#ffa9ca', '#cf4a86'], white: ['White', '#ffffff', '#b9c3d6'] },
  ROOF: { hall: 'purple', home: 'red', farm: 'gold', lumber: 'green', mine: 'teal', market: 'pink', smithy: 'purple', fletch: 'white', tower: 'blue' },
  paint: (S, k) => { const b = S.b[k], kind = k === '0,0' ? 'hall' : b.k, c = (b && b.c) || (S.kc && S.kc[kind]) || K.ROOF[kind]; return K.PAINT[c] ? c : 'red'; },
  setPaint: (S, k, c, all) => { const kind = k === '0,0' ? 'hall' : S.b[k].k; if (kind !== 'hall' && !all) { S.b[k].c = c; return; } (S.kc = S.kc || {})[kind] = c; for (const n in S.b) if (S.b[n].k === kind) delete S.b[n].c; },
  // How well a workplace runs, 0 to 1, and what holds it back. Friends and neighbors are extra, so they do not count here.
  eff: (S, P, k) => { const m = P.make[k], b = K.B[S.b[k].k]; if (!m.joined) return [0, 'No road']; const w = m.why, busy = !Number.isFinite(m.now) || !m.rate ? 1 : Math.min(1, m.now / m.rate), e = w.far * w.work * w.food * busy;
    const full = m.res !== 'gold' && S.res[m.res] >= K.cap(S) - 1, low = busy > .9 ? '' : full ? 'Storage is full' : b.use ? 'Needs ' + (Object.keys(b.use).filter(r => S.res[r] < 2).map(r => K.RES[r].toLowerCase()).join(' and ') || 'materials') : ''; const L = [[busy, low], [w.food, 'Hungry'], [w.work, 'Few people'], [w.far, 'Long road']].sort((x, y) => x[0] - y[0]); return [e, L[0][0] < .97 ? L[0][1] : '']; },
  overall: (S, P) => { const L = Object.keys(P.make); return L.length ? L.reduce((t, k) => t + K.eff(S, P, k)[0], 0) / L.length : 1; },
  idle: S => Object.keys(S.cit).filter(c => !S.cit[c]),
  // Looks for things that should never happen in a save. Empty means all good.
  check: S => { const L = [], cap = K.cap(S); for (const r in K.RES) { const v = S.res[r]; if (!Number.isFinite(v)) L.push(r + ' is not a number'); else if (v < -.01) L.push(r + ' is below zero'); else if (r !== 'gold' && v > cap * 1.05 + 50) L.push(r + ' is over the storage limit'); }
    for (const k in S.b) { const b = S.b[k]; if (!K.B[b.k]) L.push('unknown building at ' + k); else { if (!K.open(S, k) || K.LAND[k] !== 'grass') L.push(b.k + ' on bad land at ' + k); if (!(b.lv >= 1 && b.lv <= K.MAXLV)) L.push(b.k + ' has level ' + b.lv); } }
    const at = {}; for (const c in S.cit) { const k = S.cit[c]; if (!k) continue; if (!S.b[k]) L.push(c + ' works at an empty tile'); if (at[k]) L.push(c + ' and ' + at[k] + ' share a job'); at[k] = c; } return L; },
  // Who makes and who uses one good, each second. Made: [tile, amount]. Used: [who, amount].
  flow: (S, P, r) => { const made = [], used = {}, full = r !== 'gold' && S.res[r] >= K.cap(S) - 1; for (const k in P.make) { const m = P.make[k], b = K.B[S.b[k].k], n = Number.isFinite(m.now) ? m.now : m.rate; if (m.res === r) made.push([k, full ? m.rate : n]); if (b.use && b.use[r] && n > 0) used[S.b[k].k] = (used[S.b[k].k] || 0) + n * b.use[r]; }
    if (r === 'food') used.people = P.eats; made.sort((x, y) => y[1] - x[1]); return { made, used: Object.entries(used), full, sum: made.reduce((t, x) => t + x[1], 0) }; },
  // What every building does right now
  plan: S => { const { d, from } = K.roads(S), P = { d, from, people: 4, jobs: 0, make: {} };
    for (const k in S.b) { const b = K.B[S.b[k].k]; if (!(k in d)) continue; if (b.people) P.people += b.people + (S.b[k].lv - 1) * 2; if (b.jobs) P.jobs += b.jobs; }
    P.work = P.jobs ? Math.min(1, P.people / P.jobs) : 1; P.hungry = S.res.food <= 0; P.eats = P.people * .055;
    for (const k in S.b) { const t = S.b[k], b = K.B[t.k]; if (!b.makes) continue;
      const helps = b.near ? K.near(k).filter(n => K.open(S, n) && (S.b[n] ? S.b[n].k : K.LAND[n]) === b.near[0]).length : 0;
      const joined = k in d, far = joined ? 1 / (1 + .06 * Math.max(0, d[k] - 1)) : 0;
      const why = { lv: Math.pow(1.6, t.lv - 1), near: 1 + helps * (b.near ? b.near[1] : 0), far, gift: K.gift(S, k), work: b.jobs ? P.work : 1, food: P.hungry ? .5 : 1 };
      P.make[k] = { res: b.makes, helps, joined, why, rate: b.rate * why.lv * why.near * why.far * why.gift * why.work * why.food }; }
    return P; },
  cap: S => K.HALL[S.hall].store,
  step: (S, dt, P) => { if (!(dt > 0)) return {}; // phones sometimes draw two frames at the same moment
    const cap = K.cap(S), got = {}, add = (r, n) => { const room = r === 'gold' ? 1e15 : Math.max(0, cap - S.res[r]), a = Math.min(n, room); S.res[r] += a; got[r] = (got[r] || 0) + a; };
    S.time += dt; S.res.food = Math.max(0, S.res.food - P.eats * dt); got.food = -P.eats * dt;
    for (const pass of [0, 1, 2]) for (const k in P.make) { const m = P.make[k], b = K.B[S.b[k].k], stage = b.k === 'x' ? 0 : !b.use ? 0 : b.use.ore ? 1 : 2; if (stage !== pass) continue;
      let n = m.rate * dt; if (m.res !== 'gold') n = Math.min(n, Math.max(0, cap - S.res[m.res]));
      if (b.use) { for (const r in b.use) n = Math.min(n, S.res[r] / b.use[r]); for (const r in b.use) { S.res[r] -= n * b.use[r]; got[r] = (got[r] || 0) - n * b.use[r]; } }
      m.now = m.now === undefined ? n / dt : m.now + (n / dt - m.now) * Math.min(1, dt * 1.5); add(m.res, n); }
    return got; },
  away: (S, now) => { let s = Math.min(K.AWAY_CAP, Math.max(0, (now - S.at) / 1000)); if (s < 60) return null; const was = { ...S.res }; for (; s > 0; s -= 15) K.step(S, Math.min(15, s), K.plan(S)); const o = {}; for (const r in was) { const n = Math.floor(S.res[r] - was[r]); if (n > 0) o[r] = n; } return o; },
  tap: S => 1 + (S.hall - 1) * 3,

  // ---- night raids ----
  raid: S => { const n = S.raid, L = [], boss = n % 5 === 0, c = Math.min(26, 2 + Math.round(n * 1.4)), hp = 22 * Math.pow(1.27, n - 1), side = n * 2.4;
    for (let i = 0; i < c; i++) { const a = side + (Math.random() - .5) * .9 + (n > 6 && i % 2 ? Math.PI : 0), R = K.HALL[S.hall].r * 2 + 3; L.push({ kind: ['goblin', 'goblin', 'wolf', 'slime'][(i * 7 + n) % (n < 3 ? 2 : 4)], hp, max: hp, sp: 1.05 + Math.random() * .3, x: Math.sin(a) * R, z: Math.cos(a) * R, wait: i * .75 }); }
    if (boss) L.push({ kind: 'troll', boss: 1, hp: hp * 7, max: hp * 7, sp: .62, x: Math.sin(side) * (K.HALL[S.hall].r * 2 + 3), z: Math.cos(side) * (K.HALL[S.hall].r * 2 + 3), wait: 2 });
    for (const e of L) if (e.kind === 'wolf') { e.sp *= 1.45; e.hp = e.max = hp * .7; }
    const T = Object.keys(S.b).filter(k => S.b[k].k === 'tower').map(k => { const [x, z] = K.pos(...K.at(k)); return { k, x, z, cd: Math.random(), dmg: K.B.tower.dmg * Math.pow(1.6, S.b[k].lv - 1) * K.gift(S, k), range: K.B.tower.range }; });
    return { n, L, T, hall: 5 + S.hall * 3, hits: 0, shots: [], cd: 0, over: 0 }; },
  raidStep: (S, R, dt) => { if (R.over) return; let left = 0;
    for (const e of R.L) { if (e.hp <= 0) continue; left++; if ((e.wait -= dt) > 0) continue; const d = Math.hypot(e.x, e.z);
      if (d > 1.5) { e.x -= e.x / d * e.sp * dt; e.z -= e.z / d * e.sp * dt; } else { R.hits += e.boss ? 5 : 1; e.hp = 0; e.stole = 1; } }
    const fire = (t, dmg, free) => { let best = null, bd = t.range; for (const e of R.L) { if (e.hp <= 0 || e.wait > 0) continue; const d = Math.hypot(e.x - t.x, e.z - t.z); if (d < bd) { bd = d; best = e; } } if (!best) return false;
      const arrow = free || S.res.arrows >= 1; if (arrow && !free) S.res.arrows--; best.hp -= dmg * (arrow ? 1 : .35); R.shots.push({ x: t.x, z: t.z, h: free ? 2.6 : 1.7, e: best, t: 0, arrow }); return true; };
    for (const t of R.T) if ((t.cd -= dt) <= 0) t.cd = fire(t, t.dmg) ? .85 : .15;
    if ((R.cd -= dt) <= 0) R.cd = fire({ x: 0, z: 0, range: 5 }, 5 * Math.pow(2, S.hall - 1), 1) ? 1 : .15; // the hall defends itself a little
    if (!left || R.hits >= R.hall) R.over = R.hits >= R.hall ? 'lost' : 'won'; },
  strike: (S, R, e) => { if (e && e.hp > 0) e.hp -= 6 * Math.pow(1.6, S.hall - 1) + e.max * .06; }, // you may tap raiders, but you never have to
  raidEnd: (S, R) => { S.raidIn = K.RAID_EVERY; (S.log = (S.log || []).slice(-11)).push([R.n, R.over === 'lost' ? 'lost' : 'won', Math.round(S.time)]); if (R.over === 'lost') { const g = Math.floor(S.res.gold * .15), f = Math.floor(S.res.food * .15); S.res.gold -= g; S.res.food -= f; return { gold: g, food: f }; }
    const gold = Math.round(35 * Math.pow(1.3, R.n - 1)); S.res.gold += gold; S.won++; S.raid++; const j = K.JOIN[R.n]; if (j && !(j in S.cit)) S.cit[j] = ''; return { gold, join: j }; },

  // One goal at a time. This is also how the game teaches itself.
  QUESTS: [
    { t: 'Tap a mountain to dig 15 ore', done: S => S.taps >= 15 || S.res.ore >= 15, n: S => [Math.min(15, S.taps), 15], gold: 15 },
    { t: 'Build a lumber mill by a forest', done: S => K.count(S, 'lumber') > 0, gold: 20 },
    { t: 'Draw a road from it to the hall', done: (S, P) => Object.keys(S.b).some(k => S.b[k].k === 'lumber' && k in P.d), gold: 20 },
    { t: 'Build a farm and join it by road', done: (S, P) => Object.keys(S.b).some(k => S.b[k].k === 'farm' && k in P.d), gold: 25 },
    { t: 'Build a mine that touches a mountain', done: S => K.count(S, 'mine') > 0, gold: 25 },
    { t: 'Tap the mine and give Biscuit a job', done: S => !!S.cit.biscuit, gold: 25 },
    { t: 'Build a second home', done: S => K.count(S, 'home') >= 2, gold: 30 },
    { t: 'Build a tower before the night raid', done: S => K.count(S, 'tower') > 0, gold: 30 },
    { t: 'Build a smithy', done: S => K.count(S, 'smithy') > 0, gold: 40 },
    { t: 'Build a fletcher to make arrows', done: S => K.count(S, 'fletch') > 0, gold: 50 },
    { t: 'Win your first night raid', done: S => S.won >= 1, gold: 60 },
    { t: 'Build a market next to homes', done: S => K.count(S, 'market') > 0, gold: 60 },
    { t: 'Tap the hall and raise it to a keep', done: S => S.hall >= 2, gold: 100 },
    { t: 'Bring any building to level 3', done: S => Object.values(S.b).some(b => b.lv >= 3), gold: 120 },
    { t: 'Win 5 raids', done: S => S.won >= 5, n: S => [S.won, 5], gold: 300 },
    { t: 'Give 4 monsters a job', done: S => Object.values(S.cit).filter(Boolean).length >= 4, n: S => [Object.values(S.cit).filter(Boolean).length, 4], gold: 300 },
    { t: 'Raise your keep to a castle', done: S => S.hall >= 3, gold: 800 },
    { t: 'Win 12 raids', done: S => S.won >= 12, n: S => [S.won, 12], gold: 2000 },
    { t: 'Raise the grand castle', done: S => S.hall >= 4, gold: 9000 }
  ],
  newer: (a, b) => !b || (a && (a.run > b.run || (a.run === b.run && a.time >= b.time))) ? a : b
};
if (typeof module !== 'undefined') module.exports = K;
