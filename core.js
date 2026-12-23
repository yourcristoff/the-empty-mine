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
    tower:  { name: 'Tower', cost: { wood: 35, ore: 30 }, grow: 1.3, dmg: 9, range: 6.6, text: 'Shoots raiders at night. Each shot uses 1 arrow.', cd: .85, ammo: ['arrows', 1], shot: 'arrow' },
    // Each tower has its own way to fight and its own ammo. area: hits a circle. slow, chain: see raidStep.
    cannon: { name: 'Cannon', hall: 2, cost: { ore: 80, bars: 15 }, grow: 1.35, dmg: 20, range: 6, cd: 1.9, area: 1.7, ammo: ['ore', 3], shot: 'ball', text: 'Hits a whole group. Each shot uses 3 ore.' },
    fire:   { name: 'Fire tower', hall: 2, cost: { wood: 140, bars: 12 }, grow: 1.35, dmg: 7, range: 4.4, cd: .45, area: 1.1, ammo: ['wood', 4], shot: 'fire', text: 'Short range, but it burns fast. Each puff uses 4 wood.' },
    ice:    { name: 'Ice tower', hall: 2, cost: { ore: 70, gold: 60 }, grow: 1.35, dmg: 4, range: 6.6, cd: 1.1, area: 1.6, slow: 2.2, must: 'water', shot: 'ice', text: 'Slows raiders to half speed. Must touch water. Needs no ammo.' },
    storm:  { name: 'Storm tower', hall: 3, cost: { gold: 220, bars: 60 }, grow: 1.4, dmg: 17, range: 7.4, cd: 1.3, chain: 4, ammo: ['bars', 1], shot: 'bolt', text: 'Lightning jumps between 4 raiders. Each bolt uses 1 bar.' },
    ware:   { name: 'Warehouse', hall: 2, cost: { wood: 150, ore: 60 }, grow: 1.5, store: 3000, text: 'Holds 3,000 more of every good. Upgrades hold much more.' },
    lab:    { name: 'Workshop', hall: 2, cost: { wood: 160, bars: 20 }, grow: 3, jobs: 2, text: 'Try out inventions here. Some blow up first.' },
    sword:  { name: 'Sword yard', hall: 2, cost: { wood: 80, ore: 50 }, grow: 1.7, yard: 's', text: 'Turns people without a job into swordsmen.' },
    bow:    { name: 'Bow yard', hall: 2, cost: { wood: 110, bars: 8 }, grow: 1.7, yard: 'b', text: 'Turns people without a job into archers.' },
    spell:  { name: 'Spell school', hall: 2, cost: { gold: 160, bars: 25 }, grow: 1.7, yard: 'm', text: 'Turns people without a job into mages.' }
  },
  // Fighters. The key says which yards they trained in: s sword, b bow, m magic. Train the same person twice for something new.
  U: {
    s:   { name: 'Swordsman', many: 'swordsmen', hp: 100, dmg: 12, range: 1.2, cd: 1, sp: 2.2 },
    b:   { name: 'Archer', many: 'archers', hp: 50, dmg: 11, range: 4.6, cd: 1, sp: 2.1, shot: 'arrow' },
    m:   { name: 'Mage', many: 'mages', hp: 45, dmg: 10, range: 4, cd: 1.4, sp: 1.9, area: 1.2, shot: 'magic' },
    bs:  { name: 'Ranger', many: 'rangers', hp: 150, dmg: 30, range: 5, cd: .9, sp: 2.6, shot: 'arrow' },
    bm:  { name: 'Ember archer', many: 'ember archers', hp: 110, dmg: 27, range: 5, cd: 1.2, sp: 2.1, area: 1.5, shot: 'fire' },
    ms:  { name: 'Rune knight', many: 'rune knights', hp: 270, dmg: 28, range: 1.4, cd: 1, sp: 2, area: 1.3 },
    bms: { name: 'Champion', many: 'champions', hp: 520, dmg: 62, range: 2, cd: .8, sp: 2.5, area: 1.6 }
  },
  YARD: { s: 'sword', b: 'bow', m: 'spell' }, TRAIN: { s: { bars: 8, gold: 20 }, b: { wood: 40, arrows: 25 }, m: { gold: 50, ore: 40 } },
  // What each friend does in a fight, every few seconds
  HERO: { mole: ['stun', 'digs under them'], golem: ['slam', 'slams the ground'], goblin: ['steal', 'steals their gold'], slime: ['heal', 'heals everyone nearby'], troll: ['club', 'swings a very big club'], wolf: ['leap', 'leaps at the strongest one'] },
  // Inventions. They may fail, and every failure teaches something. key: what it makes better, by: how much for each level.
  INV: {
    arrow: { name: 'Sharper arrows', key: 'arrow', by: 1.3, what: 'Towers hit harder', cost: { wood: 300, bars: 50, gold: 100 }, oops: 'The arrow flew backwards.' },
    powder: { name: 'Big powder', key: 'special', by: 1.3, what: 'Cannon, fire, ice and storm hit harder', cost: { ore: 250, bars: 40, gold: 120 }, oops: 'The roof is on the neighbor\'s house now.' },
    blade: { name: 'Better blades', key: 'admg', by: 1.25, what: 'Fighters and friends hit harder', cost: { ore: 200, bars: 80, gold: 100 }, oops: 'The sword was made of soup, somehow.' },
    armor: { name: 'Comfy armor', key: 'ahp', by: 1.3, what: 'Fighters and friends last longer', cost: { wood: 250, bars: 80, gold: 100 }, oops: 'It was so comfy that everyone fell asleep.' },
    wheel: { name: 'Greased wheels', key: 'all', by: 1.1, what: 'Every workplace makes more', cost: { wood: 400, food: 150, gold: 150 }, oops: 'The cart left without us.' },
    plough: { name: 'Clever plough', key: 'food', by: 1.3, what: 'Farms make more food', cost: { wood: 200, ore: 120, gold: 60 }, oops: 'It ploughed the kitchen.' },
    saw: { name: 'Steam saw', key: 'wood', by: 1.3, what: 'Lumber mills make more wood', cost: { ore: 180, bars: 25, gold: 60 }, oops: 'We now own half a table.' },
    drill: { name: 'Steam drill', key: 'ore', by: 1.3, what: 'Mines dig more ore', cost: { wood: 300, bars: 35, gold: 80 }, oops: 'It dug up and hit the ceiling.' },
    forge: { name: 'Hot forge', key: 'bars', by: 1.3, what: 'Smithies make more bars', cost: { wood: 350, ore: 250, gold: 90 }, oops: 'Too hot. The forge melted.' },
    coin: { name: 'Coin press', key: 'gold', by: 1.25, what: 'More gold, and better prices when you sell', cost: { ore: 250, bars: 60, food: 200 }, oops: 'It pressed 400 very flat biscuits.' }
  },
  // Enemy camps guard the outer land, one for each direction. find: a treasure that helps forever.
  CAMPS: [
    { name: 'Goblin Bazaar', land: 'the Gold Meadows', lv: 13, kind: 'goblin', find: ['Golden abacus', 'gold', 1.3, '30% more gold'] },
    { name: 'Slime Springs', land: 'the Soft Lakes', lv: 16, kind: 'slime', find: ['Moon seeds', 'food', 1.5, '50% more food'] },
    { name: 'Wolf Den', land: 'the Whisper Woods', lv: 19, kind: 'wolf', find: ['War drum', 'admg', 1.25, 'your army hits 25% harder'] },
    { name: 'Bandit Fort', land: 'the Long Fields', lv: 22, kind: 'goblin', find: ['Bottomless sack', 'store', 1.5, 'your stores hold 50% more'] },
    { name: 'Troll Bridge', land: 'the Iron Hills', lv: 26, kind: 'troll', find: ['Dwarf hammer', 'ore', 1.5, '50% more ore'] },
    { name: 'Dragon Rest', land: 'the Ember Peaks', lv: 30, kind: 'wolf', find: ['Dragon egg', 'arrow', 1.4, 'arrow towers hit 40% harder'] }
  ],
  CAMPR: 8, WORLDR: 10, PRICE: { food: .1, wood: .08, ore: .14, bars: .5, arrows: .2 }, BELT: { gold: 6, bars: 2 },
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

  makeLand: seed => { // valley 0 is always the same: the middle by hand, the rest from a fixed seed. Other seeds turn the middle around
    const L = { '0,0': 'hall' }, hand = { mountain: ['-2,-1', '-1,-2', '-3,0', '0,-3', '-2,-2', '-1,-1'], forest: ['2,-2', '3,-2', '3,-3', '2,1', '-3,2'], water: ['1,2', '0,3', '2,2', '3,0'] };
    for (const t in hand) for (const k of hand[t]) { let [q, r] = k.split(',').map(Number); for (let i = 0; i < seed % 6; i++) [q, r] = [-r, q + r]; L[(q || 0) + ',' + (r || 0)] = t; } if (seed) L['1,0'] = L['1,-1'] = 'grass';
    let s = 7 + seed * 31; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let R = 1; R <= 10; R++) for (let q = -R; q <= R; q++) for (let r = -R; r <= R; r++) {
      const k = q + ',' + r; if (Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) !== R || L[k]) continue;
      if (R <= 3) { L[k] = 'grass'; continue; }
      if ([[8, 0], [0, 8], [-8, 8], [-8, 0], [0, -8], [8, -8]].some(c => Math.max(Math.abs(q - c[0]), Math.abs(r - c[1]), Math.abs(q + r - c[0] - c[1])) < 2)) { L[k] = 'grass'; continue; } // room around each camp
      const by = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]].map(d => L[(q + d[0]) + ',' + (r + d[1])]), n = t => by.filter(x => x === t).length, x = rnd();
      L[k] = x < .08 + n('mountain') * .17 ? 'mountain' : x < .24 + n('forest') * .16 + n('mountain') * .1 ? 'forest' : x < .3 + n('water') * .28 ? 'water' : 'grass';
    }
    return L;
  },

  fresh: (run, gift) => ({ v: 1, run: run || 1, time: 0, at: Date.now(), hall: 1,
    res: { gold: 60 + (gift || 0), food: 40, wood: 50, ore: 0, bars: 0, arrows: 0 },
    b: { '1,0': { k: 'road', lv: 1 }, '1,-1': { k: 'home', lv: 1 } },
    cit: { biscuit: '' }, raid: 1, raidIn: K.RAID_FIRST, won: 0, taps: 0, quest: 0 }),

  campAt: i => K.key(K.DIRS[i][0] * K.CAMPR, K.DIRS[i][1] * K.CAMPR),
  // which camp guards an outer tile, or -1 for the home valley
  region: (() => { const memo = {}; return k => { if (k in memo) return memo[k]; const [q, r] = K.at(k); if (K.dist(q, r) <= 6) return memo[k] = -1; const [x, z] = K.pos(q, r); let best = -1, bd = -9; K.DIRS.forEach((d, i) => { const [a, b] = K.pos(...d), c = (x * a + z * b) / Math.hypot(a, b); if (c > bd + 1e-9) { bd = c; best = i; } }); return memo[k] = best; }; })(),
  won: (S, i) => !!(S.land && S.land.includes(i)),
  open: (S, k) => { if (!K.LAND[k]) return false; const g = K.region(k); return g < 0 ? K.dist(...K.at(k)) <= K.HALL[S.hall].r : K.won(S, g); },
  seen: (S, k) => !!K.LAND[k] && (K.open(S, k) || (S.hall >= 4 && K.region(k) >= 0)),
  // everything that makes one thing better: inventions and treasures
  mul: (S, key) => { let m = 1; for (const i in S.inv || {}) if (K.INV[i] && K.INV[i].key === key) m *= Math.pow(K.INV[i].by, S.inv[i].l); for (const c of S.land || []) if (K.CAMPS[c].find[1] === key) m *= K.CAMPS[c].find[2]; for (const r of S.rel || []) if (K.RELICS[r] && K.RELICS[r].key === key) m *= K.RELICS[r].by; return m; },
  count: (S, kind) => { let n = 0; for (const k in S.b) if (S.b[k].k === kind) n++; return n; },
  cost: (S, kind) => { const b = K.B[kind], m = Math.pow(b.grow, K.count(S, kind)), o = {}; for (const r in b.cost) o[r] = Math.round(b.cost[r] * m); return o; },
  upCost: (S, k) => { const b = S.b[k], c = K.B[b.k].cost, o = {}, m = K.B[b.k].wonder ? Math.pow(1.25, b.lv) : 2.1 * Math.pow(2.05, b.lv - 1); for (const r in c) o[r] = Math.round(c[r] * m); if (b.lv >= 3) o.bars = Math.round((o.bars || 0) + 6 * Math.pow(2, b.lv - 3)); o.gold = Math.max(o.gold || 0, Math.round(15 * m)); return o; },
  can: (S, c) => Object.keys(c).every(r => S.res[r] >= c[r]),
  pay: (S, c) => { for (const r in c) S.res[r] -= c[r]; },
  fits: (S, kind, k) => { if ((K.B[kind].hall || 0) > S.hall || !K.open(S, k) || K.LAND[k] !== 'grass' || S.b[k]) return false; const m = K.B[kind].must; return !m || K.near(k).some(n => K.LAND[n] === m); },
  build: (S, kind, k) => { const c = K.cost(S, kind); if (!K.fits(S, kind, k) || !K.can(S, c)) return false; K.pay(S, c); S.b[k] = { k: kind, lv: 1 }; return true; },
  upgrade: (S, k) => { const b = S.b[k]; if (!b || b.k === 'road' || b.lv >= K.MAXLV) return false; const c = K.upCost(S, k); if (!K.can(S, c)) return false; K.pay(S, c); b.lv++; return true; },
  remove: (S, k) => { const b = S.b[k]; if (!b) return; const kind = b.k; delete S.b[k]; const c = K.cost(S, kind); for (const r in c) S.res[r] += Math.floor(c[r] * .5); for (const c in S.cit) if (S.cit[c] === k) S.cit[c] = ''; },
  upHall: S => { const n = K.HALL[S.hall + 1]; if (!n || !K.can(S, n.cost)) return false; K.pay(S, n.cost); S.hall++; return true; },
  // cleared trees and mountains: S.clr remembers which tiles, WILD what stood there first
  CLEAR: { forest: 20, mountain: 80 },
  terrain: S => { K.WILD = K.WILD || { ...K.LAND }; Object.assign(K.LAND, K.WILD); for (const k in S.clr || {}) if (K.CLEAR[K.WILD[k]]) K.LAND[k] = 'grass'; },
  // '' when it worked, or a short text that says why not
  clear: (S, k) => { const t = K.LAND[k]; if (S.clr && S.clr[k]) { if (S.b[k]) return 'Move the building away first'; delete S.clr[k]; K.terrain(S); return ''; }
    if (!K.CLEAR[t] || !K.open(S, k)) return 'Tap trees or a mountain'; if (t === 'mountain' && K.near(k).some(n => S.b[n] && S.b[n].k === 'mine' && !K.near(n).some(m => m !== k && K.LAND[m] === 'mountain'))) return 'The mine beside it needs this mountain. Move the mine first';
    if (S.res.gold < K.CLEAR[t]) return 'Not enough gold'; S.res.gold -= K.CLEAR[t]; (S.clr = S.clr || {})[k] = 1; K.terrain(S); return ''; },
  // the building keeps its level and color, and the friend who works there comes along
  move: (S, from, to) => { const b = S.b[from]; if (!b || b.k === 'road' || !K.fits(S, b.k, to)) return false; delete S.b[from]; S.b[to] = b; for (const c in S.cit) if (S.cit[c] === from) S.cit[c] = to; return true; },
  assign: (S, c, k) => { for (const o in S.cit) if (k && S.cit[o] === k) S.cit[o] = ''; S.cit[c] = k; },
  who: (S, k) => Object.keys(S.cit).find(c => S.cit[c] === k),
  best: (c, kind) => K.C[c].best.includes(kind) || (!!K.B[kind].dmg && K.C[c].best.includes('tower')),
  gift: (S, k) => { const c = K.who(S, k); return !c ? 1 : K.best(c, S.b[k].k) ? 2 : 1.4; },

  // Roads: how far every joined tile is from the hall, and which tile leads there
  roads: S => { const from = { '0,0': null }, d = { '0,0': 0 }, q = ['0,0'];
    while (q.length) { let j = 0; for (let i = 1; i < q.length; i++) if (d[q[i]] < d[q[j]]) j = i; const k = q.splice(j, 1)[0]; if (k !== '0,0' && (!S.b[k] || S.b[k].k !== 'road')) continue;
      const far = d[k] + (k !== '0,0' && S.b[k].lv > 1 ? .1 : 1); for (const n of K.near(k)) if (S.b[n] && !(d[n] <= far)) { if (!(n in d)) q.push(n); d[n] = far; from[n] = k; } } // a belt (road level 2) is ten times faster
    return { d, from }; },
  belt: (S, L) => { const g = { gold: K.BELT.gold * L.length, bars: K.BELT.bars * L.length }; if (!L.length || !K.can(S, g)) return false; K.pay(S, g); for (const k of L) S.b[k].lv = 2; return true; },
  plain: S => Object.keys(S.b).filter(k => S.b[k].k === 'road' && S.b[k].lv < 2),
  // The cheapest road between two tiles. Old roads are free to reuse. Gives the new tiles to pave, or null.
  route: (S, a, b) => { const end = k => k === '0,0' || S.b[k] || K.fits(S, 'road', k), price = k => k === '0,0' || S.b[k] ? 0 : 1; if (!end(a) || !end(b)) return null;
    const cost = { [a]: price(a) }, from = { [a]: null }, q = [a]; while (q.length) { q.sort((x, y) => cost[x] - cost[y]); const k = q.shift(); if (k === b) break; if (k !== a && (k === '0,0' || (S.b[k] && S.b[k].k !== 'road'))) continue;
      for (const n of K.near(k)) { if (!end(n)) continue; const c = cost[k] + price(n) + .001; if (!(n in cost) || c < cost[n] - 1e-9) { cost[n] = c; from[n] = k; if (!q.includes(n)) q.push(n); } } }
    if (!(b in from)) return null; const L = []; for (let k = b; k; k = from[k]) if (price(k)) L.push(k); return L; },
  pave: (S, L) => { const g = L.length * K.B.road.cost.gold; if (S.res.gold < g) return false; S.res.gold -= g; for (const k of L) S.b[k] = { k: 'road', lv: 1 }; return true; },
  // Roof colors: [name, top, bottom]. Each kind has its own; a building (b.c) or a whole kind (S.kc) can be repainted.
  PAINT: { red: ['Red', '#f4686c', '#a81d33'], gold: ['Gold', '#ffd968', '#ef8a2c'], green: ['Green', '#35c274', '#04694f'], teal: ['Teal', '#5fe0cf', '#177a86'], blue: ['Blue', '#45b4ee', '#25439c'], purple: ['Purple', '#b18af0', '#57309a'], pink: ['Pink', '#ffa9ca', '#cf4a86'], white: ['White', '#ffffff', '#b9c3d6'] },
  ROOF: { hall: 'purple', home: 'red', farm: 'gold', lumber: 'green', mine: 'teal', market: 'pink', smithy: 'purple', fletch: 'white', tower: 'blue', cannon: 'red', fire: 'gold', ice: 'teal', storm: 'purple', ware: 'gold', lab: 'teal', sword: 'red', bow: 'green', spell: 'blue' },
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
  plan: S => { const { d, from } = K.roads(S), P = { d, from, people: 4, jobs: 0, make: {}, army: K.army(S) };
    for (const k in S.b) { const b = K.B[S.b[k].k]; if (!(k in d)) continue; if (b.people) P.people += b.people + (S.b[k].lv - 1) * 2; if (b.jobs) P.jobs += b.jobs; }
    P.free = P.people - P.army - P.jobs; P.work = P.jobs ? Math.max(0, Math.min(1, (P.people - P.army) / P.jobs)) : 1; P.market = Object.keys(S.b).some(k => S.b[k].k === 'market' && k in d); const mul = {}; for (const r of ['all', ...Object.keys(K.RES)]) mul[r] = K.mul(S, r); P.hungry = S.res.food <= 0; P.eats = P.people * .055;
    for (const k in S.b) { const t = S.b[k], b = K.B[t.k]; if (!b.makes) continue;
      const helps = b.near ? K.near(k).filter(n => K.open(S, n) && (S.b[n] ? S.b[n].k : K.LAND[n]) === b.near[0]).length : 0;
      const joined = k in d, far = joined ? 1 / (1 + .06 * Math.max(0, d[k] - 1)) : 0;
      const why = { lv: Math.pow(1.6, t.lv - 1), near: 1 + helps * (b.near ? b.near[1] : 0), far, gift: K.gift(S, k), work: b.jobs ? P.work : 1, food: P.hungry ? .5 : 1, belt: b.jobs && K.near(k).some(n => S.b[n] && S.b[n].k === 'road' && S.b[n].lv > 1 && n in d) ? 1.15 : 1, inv: mul.all * mul[b.makes] };
      P.make[k] = { res: b.makes, helps, joined, why, rate: b.rate * why.lv * why.near * why.far * why.gift * why.work * why.food * why.belt * why.inv }; }
    return P; },
  cap: S => { let n = K.HALL[S.hall].store; for (const k in S.b) if (S.b[k].k === 'ware') n += K.B.ware.store * Math.pow(1.7, S.b[k].lv - 1); return Math.round(n * K.mul(S, 'store')); },
  // selling: by hand from the resource card, or by itself once a store is full
  price: (S, r) => K.PRICE[r] * K.mul(S, 'gold'),
  sell: (S, r, part) => { const n = Math.floor(S.res[r] * part), g = Math.floor(n * K.price(S, r)); if (g < 1) return 0; S.res[r] -= n; S.res.gold += g; return g; },
  step: (S, dt, P) => { if (!(dt > 0)) return {}; // phones sometimes draw two frames at the same moment
    const cap = K.cap(S), got = {}, add = (r, n) => { const room = r === 'gold' ? 1e15 : Math.max(0, cap - S.res[r]), a = Math.min(n, room); S.res[r] += a; got[r] = (got[r] || 0) + a; };
    S.time += dt; S.res.food = Math.max(0, S.res.food - P.eats * dt); got.food = -P.eats * dt;
    for (const pass of [0, 1, 2]) for (const k in P.make) { const m = P.make[k], b = K.B[S.b[k].k], stage = b.k === 'x' ? 0 : !b.use ? 0 : b.use.ore ? 1 : 2; if (stage !== pass) continue;
      let n = m.rate * dt; const auto = P.market && S.auto && S.auto[m.res] && m.res !== 'gold'; if (m.res !== 'gold' && !auto) n = Math.min(n, Math.max(0, cap - S.res[m.res]));
      if (b.use) { for (const r in b.use) n = Math.min(n, S.res[r] / b.use[r]); for (const r in b.use) { S.res[r] -= n * b.use[r]; got[r] = (got[r] || 0) - n * b.use[r]; } }
      m.now = m.now === undefined ? n / dt : m.now + (n / dt - m.now) * Math.min(1, dt * 1.5); const over = auto ? Math.max(0, n - Math.max(0, cap - S.res[m.res])) : 0; add(m.res, n); if (over > 0) add('gold', over * K.price(S, m.res)); }
    return got; },
  away: (S, now) => { let s = Math.min(K.AWAY_CAP, Math.max(0, (now - S.at) / 1000)); if (s < 60) return null; const was = { ...S.res }; for (; s > 0; s -= 15) K.step(S, Math.min(15, s), K.plan(S)); const o = {}; for (const r in was) { const n = Math.floor(S.res[r] - was[r]); if (n > 0) o[r] = n; } return o; },
  tap: S => 1 + (S.hall - 1) * 3,

  // ---- the army ----
  army: S => Object.values(S.army || {}).reduce((a, n) => a + n, 0),
  yardLv: (S, y) => { let m = 0; for (const k in S.b) if (S.b[k].k === K.YARD[y]) m = Math.max(m, S.b[k].lv); return m; },
  armyCap: S => { let n = 0; for (const k in S.b) if (K.B[S.b[k].k].yard) n += 3 + S.b[k].lv * 2; return Math.min(40, n); },
  trainCost: (S, y, from) => { const o = {}, m = 1 + from.length * 2; for (const r in K.TRAIN[y]) o[r] = K.TRAIN[y][r] * m; return o; },
  // Send one person to a yard. from: '' for somebody new, or the kind of fighter who goes back to school. Gives '' or what is wrong.
  train: (S, P, y, from) => { const to = [...from, y].sort().join(''), c = K.trainCost(S, y, from); if (from.includes(y) || !K.U[to]) return 'They already know that'; if (from ? !(S.army && S.army[from] > 0) : false) return 'Nobody to send'; if (!from && P.free < 1) return 'Nobody is free. Build a home'; if (!from && K.army(S) >= K.armyCap(S)) return 'The yards are full. Upgrade one'; if (!K.can(S, c)) return 'Not enough yet'; K.pay(S, c); S.army = S.army || {}; if (from && !--S.army[from]) delete S.army[from]; S.army[to] = (S.army[to] || 0) + 1; return ''; },
  dismiss: (S, u) => { if (S.army && S.army[u] > 0 && !--S.army[u]) delete S.army[u]; },
  unit: (S, u) => { const b = K.U[u], lv = [...u].reduce((a, y) => a + Math.max(1, K.yardLv(S, y)), 0) / u.length, p = Math.pow(1.6, lv - 1); return { ...b, u, hp: b.hp * p * K.mul(S, 'ahp'), dmg: b.dmg * p * K.mul(S, 'admg') }; },
  hero: (S, c) => { const p = Math.pow(1.14, Math.min(40, S.won + (S.land || []).length * 2)), kind = K.C[c].kind; return { c, hero: kind, name: K.C[c].name, hp: 130 * p * K.mul(S, 'ahp') * (kind === 'golem' || kind === 'troll' ? 1.8 : 1), dmg: 7 * p * K.mul(S, 'admg'), range: 1.3, cd: 1, sp: kind === 'wolf' ? 3.2 : 2.2, spec: 4 + Math.random() * 3 }; },
  // friends who help in a tower stay there; everybody else comes along
  heroes: S => Object.keys(S.cit).filter(c => !(S.cit[c] && S.b[S.cit[c]] && K.B[S.b[S.cit[c]].k].dmg)),
  troops: S => { const L = []; for (const u in S.army || {}) for (let i = 0; i < S.army[u]; i++) L.push(K.unit(S, u)); for (const c of K.heroes(S)) L.push(K.hero(S, c)); for (const a of L) { a.max = a.hp; a.t = Math.random() * a.cd; } return L; },
  power: L => Math.round(Math.sqrt(L.reduce((t, a) => t + a.hp, 0) * L.reduce((t, a) => t + a.dmg / (a.cd || 1) * (a.area ? 1.5 : 1), 0))),

  // ---- fights: night raids, and camps you attack ----
  hard: n => Math.pow(1.27, Math.min(n, 15) - 1) * Math.pow(1.19, Math.max(0, n - 15)),
  foe: (kind, n, x, z, wait, boss) => { const hp = 22 * K.hard(n) * (boss ? 7 : kind === 'wolf' ? .7 : 1); return { kind, boss, hp, max: hp, dmg: 2.4 * K.hard(n) * (boss ? 3 : 1), sp: boss ? .62 : (1.05 + Math.random() * .3) * (kind === 'wolf' ? 1.45 : 1), x, z, wait, t: 0, cd: 1 }; },
  towers: S => Object.keys(S.b).filter(k => K.B[S.b[k].k].dmg).map(k => { const [x, z] = K.pos(...K.at(k)), B = K.B[S.b[k].k]; return { k, x, z, B, cd: Math.random(), dmg: B.dmg * Math.pow(1.6, S.b[k].lv - 1) * K.gift(S, k) * K.mul(S, S.b[k].k === 'tower' ? 'arrow' : 'special'), range: B.range }; }),
  raid: S => { const n = S.raid, L = [], boss = n % 5 === 0, c = Math.min(26, 2 + Math.round(n * 1.4)), side = n * 2.4, edge = K.HALL[S.hall].r * 2 + 3;
    // they come from the edge of your land, which is farther out where you have beaten a camp
    const from = a => { const x = Math.sin(a), z = Math.cos(a); let R = edge; for (const i of S.land || []) { const [p, q] = K.pos(...K.DIRS[i]); if ((x * p + z * q) / Math.hypot(p, q) > .84) R = 21; } return [x * R, z * R]; };
    for (let i = 0; i < c; i++) { const a = side + (Math.random() - .5) * .9 + (n > 6 && i % 2 ? Math.PI : 0); L.push(K.foe(['goblin', 'goblin', 'wolf', 'slime'][(i * 7 + n) % (n < 3 ? 2 : 4)], n, ...from(a), i * .75)); }
    if (boss) L.push(K.foe('troll', n, ...from(side), 2, 1));
    const A = K.troops(S); A.forEach((a, i) => { const s = side + (n > 6 && i % 2 ? Math.PI : 0) + ((i >> 1) - A.length / 4) * .22, r = a.range > 2 ? 2.5 : 3.6; a.x = a.hx = Math.sin(s) * r; a.z = a.hz = Math.cos(s) * r; });
    return { n, L, A, T: K.towers(S), hall: 5 + S.hall * 3, hits: 0, shots: [], fx: [], cd: 0, over: 0, stole: 0 }; },
  campFoes: i => { const c = K.CAMPS[i], [cx, cz] = K.pos(...K.at(K.campAt(i))), L = [], n = 8 + i * 3; for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, r = 1.5 + j % 2; L.push({ ...K.foe(j % 3 ? c.kind === 'troll' ? 'goblin' : c.kind : 'goblin', c.lv, cx + Math.sin(a) * r, cz + Math.cos(a) * r, 0), guard: 1 }); } L.push({ ...K.foe('troll', c.lv, cx, cz, 0, 1), guard: 1 }); for (const e of L) { e.hx = e.x; e.hz = e.z; } return L; },
  attack: (S, i) => { const A = K.troops(S), [cx, cz] = K.pos(...K.at(K.campAt(i))), d = Math.hypot(cx, cz), ux = cx / d, uz = cz / d; A.sort((a, b) => a.range - b.range); A.forEach((a, j) => { const row = Math.floor(j / 6), col = j % 6 - 2.5; a.x = ux * (4.5 - row) - uz * col * .8; a.z = uz * (4.5 - row) + ux * col * .8; }); return { camp: i, n: K.CAMPS[i].lv, L: K.campFoes(i), A, T: K.towers(S), hall: 1, hits: 0, shots: [], fx: [], cd: 0, over: 0, stole: 0 }; },
  raidStep: (S, R, dt) => { if (R.over) return; let left = 0; const live = R.A.filter(a => a.hp > 0), near = (L, x, z, max, ok) => { let b = null, bd = max; for (const e of L) { if (e.hp <= 0 || e.wait > 0 || (ok && !ok(e))) continue; const d = Math.hypot(e.x - x, e.z - z); if (d < bd) { bd = d; b = e; } } return [b, bd]; };
    const go = (a, x, z, sp) => { const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz) || 1, m = Math.min(d, sp * dt); a.x += dx / d * m; a.z += dz / d * m; a.f = Math.atan2(dx, dz); };
    const burst = (e, dmg, area, slow) => { if (!area) { e.hp -= dmg; return; } for (const o of R.L) if (o.hp > 0 && !(o.wait > 0) && Math.hypot(o.x - e.x, o.z - e.z) <= area) { o.hp -= o === e ? dmg : dmg * .7; if (slow) o.slow = slow; } };
    for (const e of R.L) { if (e.hp <= 0) continue; left++; if (e.wait > 0) { e.wait -= dt; continue; } if (e.slow > 0) e.slow -= dt; if (e.stun > 0) { e.stun -= dt; continue; } const sp = e.sp * (e.slow > 0 ? .5 : 1), [u, ud] = near(live, e.x, e.z, e.guard ? 5.5 : e.boss ? 1.9 : 1.3);
      if (u) { e.f = Math.atan2(u.x - e.x, u.z - e.z); if (ud > (e.boss ? 1.7 : 1.1)) go(e, u.x, u.z, sp * 1.5); else if ((e.t -= dt) <= 0) { e.t = 1; u.hp -= e.dmg; u.ouch = 1; } continue; }
      if (e.guard) { if (Math.hypot(e.x - e.hx, e.z - e.hz) > .2) go(e, e.hx, e.hz, sp); continue; }
      if (Math.hypot(e.x, e.z) > 1.5) go(e, 0, 0, sp); else { R.hits += e.boss ? 5 : 1; e.hp = 0; e.stole = 1; } }
    const crowd = live.length;
    for (const a of live) { const [e, d] = near(R.L, a.x, a.z, R.camp === undefined ? 9 : 99, R.camp === undefined ? o => Math.hypot(o.x, o.z) < 10 : null);
      if (a.hero && (a.spec -= dt) <= 0 && e && d < 4) { a.spec = 7; const what = K.HERO[a.hero][0]; R.fx.push({ x: a.x, z: a.z, r: 2.6, what }); if (what === 'heal') { for (const o of live) if (Math.hypot(o.x - a.x, o.z - a.z) < 5) o.hp = Math.min(o.max, o.hp + o.max * .3); } else if (what === 'steal') { const g = Math.round(8 * K.hard(R.n)); R.stole += g; S.res.gold += g; e.hp -= a.dmg * 2; } else if (what === 'leap') { const big = R.L.filter(o => o.hp > 0 && !(o.wait > 0) && Math.hypot(o.x - a.x, o.z - a.z) < 6).sort((x, y) => y.hp - x.hp)[0]; if (big) { a.x = big.x + .8; a.z = big.z; big.hp -= a.dmg * 7; } } else for (const o of R.L) if (o.hp > 0 && !(o.wait > 0) && Math.hypot(o.x - a.x, o.z - a.z) < 2.6) { o.hp -= a.dmg * (what === 'club' ? 5 : what === 'slam' ? 3 : 1.5); if (what === 'stun') o.stun = 2; } }
      a.t -= dt; if (!e) { if (a.hx !== undefined && Math.hypot(a.x - a.hx, a.z - a.hz) > .2) go(a, a.hx, a.hz, a.sp); continue; }
      if (d > a.range) go(a, e.x, e.z, a.sp); else { a.f = Math.atan2(e.x - a.x, e.z - a.z); if (a.t <= 0) { a.t = a.cd; a.hit = 1; burst(e, a.dmg, a.area); if (a.shot) R.shots.push({ x: a.x, z: a.z, h: .7, e, kind: a.shot }); } }
      for (const o of live) if (o !== a) { const dx = a.x - o.x, dz = a.z - o.z, q = dx * dx + dz * dz; if (q < .3 && q > 1e-6) { const w = dt * 1.2 / Math.sqrt(q); a.x += dx * w; a.z += dz * w; } } }
    for (const t of R.T) { if ((t.cd -= dt) > 0) continue; const [e] = near(R.L, t.x, t.z, t.range, t.B.slow ? o => !(o.slow > .4) : null) , aim = e || (t.B.slow ? near(R.L, t.x, t.z, t.range)[0] : null); if (!aim) { t.cd = .15; continue; } t.cd = t.B.cd;
      const am = t.B.ammo, ok = !am || S.res[am[0]] >= am[1]; if (am && ok) S.res[am[0]] -= am[1]; const dmg = t.dmg * (ok ? 1 : .35); let from = { x: t.x, z: t.z, h: 1.7 };
      if (t.B.chain) { const seen = []; let c = aim; for (let i = 0; c && i < t.B.chain; i++) { seen.push(c); c.hp -= dmg * Math.pow(.8, i); R.shots.push({ ...from, e: c, kind: 'bolt' }); from = { x: c.x, z: c.z, h: .6 }; c = near(R.L, c.x, c.z, 3.4, o => !seen.includes(o))[0]; } }
      else { burst(aim, dmg, t.B.area, t.B.slow); R.shots.push({ ...from, e: aim, kind: ok ? t.B.shot : 'rock' }); } }
    if (R.camp === undefined && (R.cd -= dt) <= 0) { const [e] = near(R.L, 0, 0, 5); R.cd = e ? 1 : .15; if (e) { e.hp -= 5 * Math.pow(2, S.hall - 1); R.shots.push({ x: 0, z: 0, h: 2.6, e, kind: 'arrow' }); } } // the hall defends itself a little
    if (R.camp !== undefined) R.over = !left ? 'won' : !crowd ? 'lost' : 0; else if (!left || R.hits >= R.hall) R.over = R.hits >= R.hall ? 'lost' : 'won'; },
  // After a win everybody limps home and is fine. After a loss, those who fell go back to being villagers.
  fallen: (S, R) => { let n = 0; if (R.over !== 'won') for (const a of R.A) if (a.u && a.hp <= 0) { K.dismiss(S, a.u); n++; } return n; },
  campEnd: (S, R) => { const c = K.CAMPS[R.camp], hurt = K.fallen(S, R); S.raidIn = Math.max(S.raidIn, 45); if (R.over !== 'won') return { hurt }; const gold = Math.round(900 * K.hard(c.lv) / 10); S.res.gold += gold; (S.land = S.land || []).push(R.camp); return { gold, camp: c }; },

  // ---- inventions ----
  invLv: (S, i) => (S.inv && S.inv[i] ? S.inv[i].l : 0),
  invCost: (S, i) => { const o = {}, m = Math.pow(1.9, K.invLv(S, i)); for (const r in K.INV[i].cost) o[r] = Math.round(K.INV[i].cost[r] * m); return o; },
  invOdds: (S, i) => { let lab = 0; for (const k in S.b) if (S.b[k].k === 'lab') lab = Math.max(lab, S.b[k].lv); const v = (S.inv && S.inv[i]) || { l: 0, f: 0 }; return Math.min(.95, Math.max(.2, .5 - v.l * .05) + v.f * .18 + (lab - 1) * .04); },
  invent: (S, i, luck) => { const c = K.invCost(S, i); if (!K.can(S, c)) return 'poor'; const p = K.invOdds(S, i); K.pay(S, c); S.inv = S.inv || {}; const v = S.inv[i] = S.inv[i] || { l: 0, f: 0 }; if ((luck === undefined ? Math.random() : luck) < p) { v.l++; v.f = 0; return 'yes'; } v.f++; S.booms = (S.booms || 0) + 1; return 'boom'; },
  strike: (S, R, e) => { if (e && e.hp > 0) e.hp -= 6 * Math.pow(1.6, S.hall - 1) + e.max * .06; }, // you may tap raiders, but you never have to
  raidEnd: (S, R) => { S.raidIn = K.RAID_EVERY; (S.log = (S.log || []).slice(-11)).push([R.n, R.over === 'lost' ? 'lost' : 'won', Math.round(S.time)]); const hurt = K.fallen(S, R); if (R.over === 'lost') { const g = Math.floor(S.res.gold * .15), f = Math.floor(S.res.food * .15); S.res.gold -= g; S.res.food -= f; return { gold: g, food: f, hurt }; }
    const gold = Math.round(35 * Math.pow(1.3, Math.min(R.n, 15) - 1) * Math.pow(1.17, Math.max(0, R.n - 15))); S.res.gold += gold; S.won++; S.raid++; const j = K.JOIN[R.n]; if (j && !(j in S.cit)) S.cit[j] = ''; return { gold, join: j }; },

  // One goal at a time. This is also how the game teaches itself.
  // treasures from the bosses deep in the mine: at = floor
  RELICS: {
    lamp: { name: 'The Old Lamp', at: 5, key: 'ore', by: 1.25, what: '25% more ore and stronger digging' },
    crown: { name: 'The Mossy Crown', at: 10, key: 'food', by: 1.4, what: '40% more food' },
    heart: { name: 'The Ember Heart', at: 15, key: 'bars', by: 1.4, what: '40% more bars' },
    bell: { name: 'The Night Bell', at: 20, key: 'ahp', by: 1.35, what: 'fighters last 35% longer' },
    compass: { name: 'The Lost Compass', at: 25, key: 'all', by: 1.25, what: 'every workplace makes 25% more' }
  },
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
    { t: 'Raise the grand castle', done: S => S.hall >= 4, gold: 9000 },
    { t: 'Build a sword yard', done: S => K.count(S, 'sword') > 0, gold: 1000 },
    { t: 'Train 5 fighters', done: S => K.army(S) >= 5, n: S => [Math.min(5, K.army(S)), 5], gold: 1500 },
    { t: 'Build a workshop for inventions', done: S => K.count(S, 'lab') > 0, gold: 1000 },
    { t: 'Make one invention work', done: S => Object.values(S.inv || {}).some(v => v.l > 0), gold: 2000 },
    { t: 'Train one fighter in two yards', done: S => Object.keys(S.army || {}).some(u => u.length > 1), gold: 2500 },
    { t: 'Turn a road into a belt', done: S => Object.values(S.b).some(b => b.k === 'road' && b.lv > 1), gold: 1500 },
    { t: 'Build a cannon, fire, ice or storm tower', done: S => ['cannon', 'fire', 'ice', 'storm'].some(k => K.count(S, k) > 0), gold: 2000 },
    { t: 'Tap an enemy camp and beat it', done: S => (S.land || []).length > 0, gold: 6000 },
    { t: 'Win 20 raids', done: S => S.won >= 20, n: S => [S.won, 20], gold: 9000 },
    { t: 'Train a champion in all 3 yards', done: S => !!(S.army && S.army.bms), gold: 9000 },
    { t: 'Beat 3 enemy camps', done: S => (S.land || []).length >= 3, n: S => [(S.land || []).length, 3], gold: 20000 },
    { t: 'Win 30 raids', done: S => S.won >= 30, n: S => [S.won, 30], gold: 40000 },
    { t: 'Beat all 6 camps', done: S => (S.land || []).length >= 6, n: S => [(S.land || []).length, 6], gold: 100000 },
    { t: 'Go inside your mine and reach floor 3', done: S => !!S.dig && S.dig.best >= 3, n: S => [S.dig ? S.dig.best : 0, 3], gold: 500 },
    { t: 'Beat the boss on floor 5 of the mine', done: S => (S.rel || []).length > 0, gold: 3000 },
    { t: 'Find 3 treasures in the mine', done: S => (S.rel || []).length >= 3, n: S => [(S.rel || []).length, 3], gold: 30000 },
    { t: 'Find all 5 treasures in the mine', done: S => (S.rel || []).length >= 5, n: S => [(S.rel || []).length, 5], gold: 120000 },
    { t: 'Win on the training field', done: S => (S.fw || 0) > 0, gold: 800 }
  ],
  newer: (a, b) => !b || (a && (a.run > b.run || (a.run === b.run && a.time >= b.time))) ? a : b
};
K.LAND = K.makeLand(0);
if (typeof module !== 'undefined') module.exports = K;
