// You: the main character with levels, skills, powers and gear. The council, the laws, and the story that ties them together. Rules only, added on top of realm.js.
{
const pick = L => L[Math.floor(Math.random() * L.length)], wrap = (n, fn) => { const old = K[n]; K[n] = (...a) => fn(old, ...a); };
const inv = S => Object.values(S.inv || {}).reduce((t, v) => t + v.l, 0), lvls = S => Object.values(S.b).reduce((t, b) => t + (b.k === 'road' ? 0 : b.lv - 1), 0);
// what a task can count from the moment it starts
const COUNT = { won: S => S.won, sent: S => S.sent || 0, met: S => S.met || 0, trips: S => S.tripsDone || 0, inv, lvls, floor: S => S.dig ? S.dig.best : 0, feast: S => S.feasts || 0 };
const from = (S, k) => COUNT[k](S) - ((S.tale.base || {})[k] || 0);
Object.assign(K, {
  // ---- who you are ----
  PAST: {
    baker: ['A baker', 'food', 1.12, '12% more food', 'You got up at three every morning for years. Kingdoms are easier than bread.'], smith: ['A smith', 'bars', 1.12, '12% more bars', 'You can fix almost anything by hitting it, and you know exactly where to hit.'],
    trader: ['A peddler', 'gold', 1.08, '8% more gold', 'You once sold a man his own hat. He came back to say thank you.'], guard: ['A night guard', 'admg', 1.1, 'fighters hit 10% harder', 'Nothing ever got past you. Mostly nothing tried.']
  },
  meNeed: lv => Math.round(50 * Math.pow(1.2, lv - 1)), ME_MAX: 40,
  meLv: S => { let l = 1, x = S.me.xp; while (l < K.ME_MAX && x >= K.meNeed(l)) { x -= K.meNeed(l); l++; } return [l, x, K.meNeed(l)]; },
  meXp: (S, n) => { if (S.me && Number.isFinite(n)) S.me.xp += Math.round(n * (1 + .04 * (S.me.gear.charm || 0))); },
  // ---- skills: one point for each level. pw: a power you press yourself, open after 4 points in its branch ----
  BRANCH: { build: ['Builder', 'Work goes faster and costs less'], trade: ['Trader', 'Gold, orders and visitors'], lead: ['Captain', 'Fighters, towers and you in battle'], heart: ['Friend', 'Monsters, people and healing'] },
  SKILL: {
    hands: { n: 'Good hands', of: 'build', t: l => `Every tap gives ${l * 100}% more` }, plans: { n: 'Better plans', of: 'build', t: l => `Building and upgrades cost ${l * 6}% less` }, beat: { n: 'Steady rhythm', of: 'build', t: l => `Every workplace makes ${l * 6}% more` }, cellar: { n: 'Deep cellars', of: 'build', t: l => `Stores hold ${l * 12}% more` },
    song: { n: 'Work song', of: 'build', pw: 1, wait: 240, t: l => `All work ${[0, 2, 2.5, 3][l]} times as fast for 30 seconds` },
    smile: { n: 'Honest smile', of: 'trade', t: l => `${l * 8}% more gold` }, tongue: { n: 'Sharp tongue', of: 'trade', t: l => `Orders pay ${l * 12}% more` }, maps: { n: 'Old maps', of: 'trade', t: l => `Trips go well ${l * 5}% more often` }, gate: { n: 'Open gate', of: 'trade', t: l => `${l * 10}% more fame, and visitors come sooner` },
    deal: { n: 'Big deal', of: 'trade', pw: 1, wait: 300, t: l => `Right away: as much gold as ${l * 45} seconds of work` },
    blade: { n: 'Old lessons', of: 'lead', t: l => `You hit ${l * 25}% harder and last longer` }, drill: { n: 'Morning drill', of: 'lead', t: l => `Fighters hit ${l * 6}% harder` }, shield: { n: 'Shield wall', of: 'lead', t: l => `Fighters last ${l * 7}% longer` }, eyes: { n: 'Night eyes', of: 'lead', t: l => `All towers hit ${l * 7}% harder` },
    stars: { n: 'Falling lanterns', of: 'lead', pw: 2, wait: 80, t: l => `In a fight: every enemy loses ${15 + l * 10}% of their health. Bosses lose half that` },
    word: { n: 'Kind word', of: 'heart', t: l => `Friends work ${l * 8}% better` }, side: { n: 'Side by side', of: 'heart', t: l => `Friends fight ${l * 12}% harder` }, teach: { n: 'Good teacher', of: 'heart', t: l => `Fighters learn ${l * 15}% faster` }, wish: { n: 'Old wishes', of: 'heart', t: l => `Evolving a friend costs ${l * 10}% less` },
    hug: { n: 'Second wind', of: 'heart', pw: 2, wait: 90, t: l => `In a fight: everybody gets ${20 + l * 20}% health back and enemies stand still for ${l + 1} seconds` }
  },
  skLv: (S, k) => (S.me && S.me.sk[k]) || 0, inBranch: (S, b) => Object.keys(K.SKILL).filter(k => K.SKILL[k].of === b).reduce((t, k) => t + K.skLv(S, k), 0),
  points: S => K.meLv(S)[0] - 1 + (S.me.more || 0) - Object.values(S.me.sk).reduce((a, b) => a + b, 0),
  learnBad: (S, k) => { const s = K.SKILL[k]; return K.skLv(S, k) >= 3 ? 'Already at the top' : K.points(S) < 1 ? 'You need a skill point. You get one with every level' : s.pw && K.inBranch(S, s.of) < 4 ? `Learn 4 points of ${K.BRANCH[s.of][0].toLowerCase()} first` : ''; },
  learn: (S, k) => { if (K.learnBad(S, k)) return false; S.me.sk[k] = K.skLv(S, k) + 1; return true; },
  forgetCost: S => Math.round(K.unit1(S) * 2), forget: S => { const g = K.forgetCost(S); if (S.res.gold < g || !Object.keys(S.me.sk).length) return false; S.res.gold -= g; S.me.sk = {}; return true; },
  // powers
  powerWait: (S, k) => Math.max(0, (S.me.pw[k] || 0) - S.time),
  power1: (S, P, R, k) => { const l = K.skLv(S, k), s = K.SKILL[k]; if (!l || !s.pw || K.powerWait(S, k) > 0 || (s.pw === 2) !== !!(R && !R.over)) return null; S.me.pw[k] = S.time + s.wait * (1 - .04 * (S.me.gear.charm || 0)); const o = { k };
    if (k === 'song') S.buff.push(['all', [0, 2, 2.5, 3][l], S.time + 30, 'Work song']); if (k === 'deal') { const rate = Object.values(P.make).reduce((t, m) => t + (m.res === 'gold' && m.joined ? m.rate : 0), 0); o.gold = Math.round(Math.max(K.unit1(S) * .08, rate * 45) * l); S.res.gold += o.gold; }
    if (k === 'stars') { o.n = 0; for (const e of R.L) if (e.hp > 0 && !(e.wait > 0)) { e.hp -= e.max * (.15 + l * .1) * (e.boss ? .5 : 1); o.n++; } } if (k === 'hug') { for (const a of R.A) if (a.hp > 0) a.hp = Math.min(a.max, a.hp + a.max * (.2 + l * .2)); for (const e of R.L) if (!(e.wait > 0)) e.stun = Math.max(e.stun || 0, l + 1); if (R.hits) R.hits = Math.max(0, R.hits - l); } return o; },
  // ---- your three things. Ten levels each ----
  GEAR: { hand: { n: ['Wooden spoon', 'Farm axe', 'Iron sword', 'Star blade', 'Dawnbringer', 'The Big Spoon'], t: l => `You hit ${l * 20}% harder` }, coat: { n: ['Old apron', 'Leather coat', 'Chain coat', 'Dragon coat', 'Royal armor', 'The Good Apron'], t: l => `You have ${l * 20}% more health` }, charm: { n: ['Lucky button', 'Copper ring', 'Silver bell', 'Moon locket', 'Heart of the valley', 'The First Button'], t: l => `Powers are ready ${l * 4}% sooner, and you learn ${l * 4}% faster` } },
  gearLv: (S, g) => S.me.gear[g] || 0, gearName: (S, g) => K.GEAR[g].n[Math.floor(K.gearLv(S, g) / 2)], gearCost: (S, g) => { const l = K.gearLv(S, g), m = Math.pow(2.15, l); return l >= 10 ? null : { gold: Math.round(70 * m), ...(g === 'hand' ? { bars: Math.round(8 * Math.pow(2, l)) } : g === 'coat' ? { food: Math.round(60 * Math.pow(2, l)) } : { ore: Math.round(50 * Math.pow(2, l)) }) }; },
  gearUp: (S, g) => { const c = K.gearCost(S, g); if (!c || !K.can(S, c)) return false; K.pay(S, c); S.me.gear[g] = K.gearLv(S, g) + 1; return true; },
  // you, in a fight
  meUnit: S => { const [l] = K.meLv(S), p = Math.pow(1.17, l - 1), b = K.skLv(S, 'blade'); return { me: 1, u: 'bms', r: 4, name: 'You', hp: 100 * p * (1 + .2 * K.gearLv(S, 'coat')) * (1 + .15 * b) * K.mul(S, 'ahp'), dmg: 5 * p * (1 + .2 * K.gearLv(S, 'hand')) * (1 + .25 * b) * K.mul(S, 'admg'), range: 1.6, cd: .8, sp: 2.5, area: l > 9 ? 1.6 : l > 4 ? 1.2 : 0 }; },
  // ---- laws: one choice for each question. The first one changes nothing ----
  LAWS: [
    { n: 'The working day', o: [['Normal days', 'Nothing changes', {}], ['Long days', 'All work 15% faster, fighters hit 10% softer', { all: 1.15, admg: .9 }], ['Short days', 'All work 6% slower, 30% more fame, fighters learn 20% faster', { all: .94, fame: 1.3, teach: 1.2 }]] },
    { n: 'The dinner table', o: [['Plain meals', 'Nothing changes', {}], ['Big dinners', 'Everybody eats 60% more, all work 12% faster', { eats: 1.6, all: 1.12 }], ['Small plates', 'Everybody eats a third less, fighters last 8% shorter', { eats: .67, ahp: .92 }]] },
    { n: 'The night', o: [['Sleep well', 'Nothing changes', {}], ['A light in every window', 'Towers hit 20% harder, 8% less gold', { arrow: 1.2, special: 1.2, gold: .92 }], ['Everyone to the walls', 'Fighters hit and last 15% better, all work 6% slower', { admg: 1.15, ahp: 1.15, all: .94 }]] },
    { n: 'The front door', o: [['Come in, wipe your feet', 'Nothing changes', {}], ['Monsters first', 'Friends work 25% better, 10% less gold', { gift: 1.25, gold: .9 }], ['The great trade road', '18% more gold, 8% less wood and ore', { gold: 1.18, wood: .92, ore: .92 }]] }
  ],
  law: (S, key) => { let m = 1; if (S.me) K.LAWS.forEach((L, i) => { const o = L.o[S.me.law[i] || 0]; if (o && o[2][key]) m *= o[2][key]; }); return m; },
  setLaw: (S, i, j) => { if (S.time < (S.me.lawAt[i] || 0)) return false; if ((S.me.law[i] || 0) === j) return true; S.me.law[i] = j; S.me.lawAt[i] = S.time + 300; return true; }, lawsOpen: S => S.tale.ch > 4,
  // ---- the council: people you meet in the story. bond: 0 to 5 ----
  SEAT: { posy: ['Posy Brack', 'Inventor', b => `Inventions work ${(b + 1) * 2}% more often`], holt: ['Captain Holt', 'Captain', b => `Fighters hit ${(b + 1) * 3}% harder`], maple: ['Sister Maple', 'Keeper of the kitchen', b => `${(b + 1) * 4}% more food`], penn: ['Mr. Penn', 'Keeper of the numbers', b => `${(b + 1) * 3}% more gold`], toby: ['King Toby', 'King, age nine', b => `${(b + 1) * 5}% more fame`], crabbe: ['Lady Crabbe', 'Expert on nobles', b => `All work ${(b + 1) * 2}% faster`] },
  bond: (S, k) => S.seat && S.seat[k] ? S.seat[k].b + 1 : 0, talkWait: (S, k) => Math.max(0, (S.seat[k].at || 0) - S.time),
  talk: (S, k, i) => { const s = S.seat[k], T = K.TALKS[k][s.b]; if (!T || K.talkWait(S, k) > 0) return null; const a = T[i + 1]; s.b++; s.at = S.time + 240; if (a[1]) S.me.soul[a[1]]++; K.meXp(S, 30 + 25 * s.b); return a[2]; },
  // small jobs the council asks for, one at a time
  ERRAND: { won: [[2, 3], n => `Win ${n} raids`], sent: [[2, 3], n => `Send ${n} orders`], met: [[2], n => `Talk to ${n} visitors`], inv: [[1], () => 'Make an invention work'], lvls: [[4, 6, 8], n => `Upgrade buildings ${n} times`], trips: [[1], () => 'Finish an expedition'], floor: [[2, 3], n => `Go ${n} floors deeper in the mine`] },
  errand: S => { if (S.err && COUNT[S.err.k]) return S.err; const who = Object.keys(S.seat); if (!who.length) return null; const last = S.errLast, L = ['won', 'lvls', 'met', 'sent'].concat(K.count(S, 'lab') && inv(S) < 60 ? 'inv' : [], (S.ppl || []).length ? 'trips' : [], S.dig ? 'floor' : []).filter(k => k !== last), k = pick(L); return S.err = { k, n: pick(K.ERRAND[k][0]), w: pick(who), at: COUNT[k](S) }; },
  errNow: S => Math.min(S.err.n, Math.max(0, COUNT[S.err.k](S) - S.err.at)), errPay: S => ({ gold: Math.round(K.unit1(S) * 1.2), xp: Math.round(40 + K.meLv(S)[2] * .12), fame: 3 + S.hall }),
  errDone: S => { if (!S.err || K.errNow(S) < S.err.n) return null; const p = K.errPay(S), w = S.err.w; S.res.gold += p.gold; K.meXp(S, p.xp); p.up = K.addFame(S, p.fame); S.errs = (S.errs || 0) + 1; S.errLast = S.err.k; S.err = null; if (S.seat[w]) S.seat[w].at = 0; return { ...p, w }; },
  errSwap: S => { if (S.time < (S.errAt || 0)) return false; S.errAt = S.time + 120; S.errLast = S.err && S.err.k; S.err = null; K.errand(S); return true; },
  // ---- the story ----
  soul: S => Object.entries(S.me.soul).sort((a, b) => b[1] - a[1])[0][0], SOUL: { kind: ['Kind', 'food', 'more food'], clever: ['Clever', 'gold', 'more gold'], bold: ['Bold', 'admg', 'harder hits'] },
  chapter: S => K.TALE[S.tale.ch], tookOff: S => { const b = {}; for (const k in COUNT) b[k] = COUNT[k](S); return b; },
  // 'scene': a chapter waits to be read. 'task': something to do. 'end': done, and people want to tell you. '': the story is over
  taleNow: S => { const c = K.chapter(S), t = S.tale; return !c ? '' : t.st === 'task' ? (c.done(S) ? 'end' : 'task') : 'scene'; },
  taleGo: (S, i) => { const c = K.chapter(S), t = S.tale; if (!c || t.st === 'task') return null; const p = c.pick && c.pick[1][i]; if (p) { S.me.soul[p[1]]++; t.said[t.ch] = i; } t.st = 'task'; t.base = K.tookOff(S); t.beat = 0; return p || null; },
  talePay: S => { const n = S.tale.ch; return { gold: Math.round(K.unit1(S) * (.6 + n * .05)), xp: Math.round(70 * Math.pow(1.17, n)), fame: 4 + n }; },
  taleEnd: S => { const c = K.chapter(S), t = S.tale; if (K.taleNow(S) !== 'end') return null; const p = K.talePay(S); S.res.gold += p.gold; K.meXp(S, p.xp); p.up = K.addFame(S, p.fame); if (c.seat) S.seat[c.seat] = S.seat[c.seat] || { b: 0, at: 0 }; if (c.gift) t.gift[c.gift[0]] = c.gift[1]; if (c.point) S.me.more = (S.me.more || 0) + 1; t.ch++; t.st = ''; t.base = {}; p.c = c; return p; },
  me: S => { const old = !S.me, n = (v, d) => Number.isFinite(v) ? v : d, m = S.me = S.me || {}; m.face = n(m.face, 0) % 6; m.past = K.PAST[m.past] ? m.past : ''; m.xp = Math.max(0, n(m.xp, 0)); m.more = n(m.more, 0); m.pw = m.pw || {}; m.gear = m.gear || {}; m.law = m.law || {}; m.lawAt = m.lawAt || {}; m.sk = m.sk || {}; for (const k in m.sk) if (!K.SKILL[k]) delete m.sk[k]; m.soul = { kind: n(m.soul && m.soul.kind, 0), clever: n(m.soul && m.soul.clever, 0), bold: n(m.soul && m.soul.bold, 0) };
    S.tale = S.tale || { ch: 0 }; S.tale.ch = Math.max(0, Math.min(K.TALE.length, n(S.tale.ch, 0))); S.tale.said = S.tale.said || {}; S.tale.gift = S.tale.gift || {}; S.tale.base = S.tale.base || {}; S.seat = S.seat || {}; for (const k in S.seat) if (!K.SEAT[k]) delete S.seat[k]; if (S.err && !COUNT[S.err.k]) S.err = null;
    if (old && S.won) m.xp = Math.round(Math.min(2600, S.won * 45 + (S.land || []).length * 150 + (S.quest || 0) * 12)); return S; } // an old kingdom already taught you something
});
const seatMul = { holt: ['admg', .03], maple: ['food', .04], penn: ['gold', .03], crabbe: ['all', .02] }, skillMul = { beat: ['all', .06], cellar: ['store', .12], smile: ['gold', .08], drill: ['admg', .06], shield: ['ahp', .07], eyes: ['arrow', .07] };
wrap('mul', (old, S, key) => { let m = old(S, key); if (!S.me) return m; m *= K.law(S, key); const p = K.PAST[S.me.past]; if (p && p[1] === key) m *= p[2]; for (const k in skillMul) if (skillMul[k][0] === key || (k === 'eyes' && key === 'special')) m *= 1 + skillMul[k][1] * K.skLv(S, k); for (const k in seatMul) if (seatMul[k][0] === key) m *= 1 + seatMul[k][1] * K.bond(S, k); for (const s in K.SOUL) if (K.SOUL[s][1] === key) m *= 1 + .01 * S.me.soul[s]; if (S.tale.gift[key]) m *= S.tale.gift[key]; return m; });
const less = (c, m) => { const o = {}; for (const r in c) o[r] = Math.max(1, Math.round(c[r] * m)); return o; };
wrap('cost', (old, S, k) => { const l = K.skLv(S, 'plans'); return l && k !== 'road' ? less(old(S, k), 1 - .06 * l) : old(S, k); }); wrap('upCost', (old, S, k) => { const l = K.skLv(S, 'plans'), c = old(S, k); return l && c ? less(c, 1 - .06 * l) : c; });
wrap('evoCost', (old, S, c) => { const l = K.skLv(S, 'wish'), p = old(S, c); return l && p ? less(p, 1 - .1 * l) : p; });
wrap('tap', (old, S) => old(S) * (1 + K.skLv(S, 'hands')));
wrap('gift', (old, S, k) => { const g = old(S, k); return g > 1 ? g * (1 + .08 * K.skLv(S, 'word')) * K.law(S, 'gift') : g; });
wrap('hero', (old, S, c) => { const h = old(S, c), m = 1 + .12 * K.skLv(S, 'side'); h.hp *= m; h.dmg *= m; return h; });
wrap('teach', (old, S, ids, xp) => old(S, ids, xp * (1 + .15 * K.skLv(S, 'teach')) * K.law(S, 'teach')));
wrap('odds', (old, S, L, d) => Math.min(.97, old(S, L, d) + .05 * K.skLv(S, 'maps')));
wrap('invOdds', (old, S, i) => Math.min(.95, old(S, i) + .02 * K.bond(S, 'posy')));
wrap('addFame', (old, S, n) => old(S, n > 0 ? Math.max(n, Math.round(n * (1 + .1 * K.skLv(S, 'gate') + .05 * K.bond(S, 'toby')) * K.law(S, 'fame'))) : n));
wrap('order', (old, S, P) => { const o = old(S, P); o.g = Math.round(o.g * (1 + .12 * K.skLv(S, 'tongue'))); return o; });
wrap('plan', (old, S) => { const P = old(S); P.eats *= K.law(S, 'eats'); return P; });
wrap('troops', (old, S) => { const L = old(S); if (S.me) { const a = K.meUnit(S); a.max = a.hp; a.t = Math.random() * a.cd; L.push(a); } return L; });
wrap('feastGo', (old, S) => { const ok = old(S); if (ok) { S.feasts = (S.feasts || 0) + 1; K.meXp(S, 40); } return ok; });
wrap('deliver', (old, S, P, i) => { const x = old(S, P, i); if (x) K.meXp(S, 15 + S.hall * 10); return x; });
wrap('choose', (old, S, i, j) => { const x = old(S, i, j); if (x) { K.meXp(S, 15 + S.hall * 10); S.vis.next -= 40 * K.skLv(S, 'gate'); } return x; });
wrap('upgrade', (old, S, k) => { const ok = old(S, k); if (ok) K.meXp(S, 4 * S.b[k].lv); return ok; });
// a story night: somebody from the story walks in with the raiders
wrap('raid', (old, S) => { const R = old(S), c = S.tale && S.tale.st === 'task' && K.chapter(S), N = c && c.night; if (N && !S.tale.beat) { R.tale = N.n; const e0 = R.L[0]; for (let i = 0; i < (N.many || 1); i++) { const e = K.foe(N.kind, R.n, e0.x + i * 1.5, e0.z - i, 3 + i * 4, 1); e.hp = e.max = e.max * (R.n % 5 ? .55 : .3) * (N.by || 1); e.name = N.n; R.L.push(e); } } return R; });
wrap('raidEnd', (old, S, R) => { const x = old(S, R), won = R.over !== 'lost'; K.meXp(S, 18 * Math.pow(1.11, Math.min(45, R.n)) * (won ? 1 : .4)); if (won && R.tale) { S.tale.beat = 1; x.tale = R.tale; } return x; });
wrap('campEnd', (old, S, R) => { const x = old(S, R); K.meXp(S, x.camp ? 150 + R.camp * 80 : 30); return x; });
wrap('evolve', (old, S, c) => { const ok = old(S, c); if (ok) K.meXp(S, 120 * K.evoOf(S, c)); return ok; });
wrap('realm', (old, S) => K.me(old(S)));
wrap('leave', (old, S) => { const N = old(S); if (!N) return N; for (const k of ['me', 'tale', 'seat', 'errs', 'feasts']) N[k] = S[k]; N.me = { ...S.me, pw: {}, lawAt: {} }; N.seat = {}; for (const k in S.seat) N.seat[k] = { b: S.seat[k].b, at: 0 }; if (N.tale.st === 'task') N.tale.base = K.tookOff(N); return N; });
K.from = from;
K.goodTale = s => (!s.me || (typeof s.me === 'object' && Number.isFinite(s.me.xp))) && (!s.tale || Number.isFinite(s.tale.ch));
K.QUESTS.push({ t: 'Learn your first skill in the You tab', done: S => !!S.me && Object.keys(S.me.sk).length > 0, gold: 300 }, { t: 'Finish 10 chapters of the story', done: S => S.tale.ch >= 10, n: S => [S.tale.ch, 10], gold: 20000 }, { t: 'Use one of your powers', done: S => Object.keys((S.me && S.me.pw) || {}).length > 0, gold: 5000 }, { t: 'Reach level 20 yourself', done: S => K.meLv(S)[0] >= 20, n: S => [K.meLv(S)[0], 20], gold: 60000 }, { t: 'Finish the whole story', done: S => S.tale.ch >= K.TALE.length, n: S => [S.tale.ch, K.TALE.length], gold: 400000 });
}
