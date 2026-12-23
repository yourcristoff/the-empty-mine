// People with names, levels and ranks, and the expeditions they go on. Rules only, added on top of core.js.
{
const NAMES = 'Mara Tobin Elsie Bram Wren Odo Hilda Finn Greta Jory Nell Pike Rosa Sten Tilda Ugo Vera Wick Yara Zeb Alma Bento Cora Dov Edda Fitz Gwen Hob Ivy Juno Kip Lark Milo Nora Otis Pia Quill Rafe Suki Teo Una Vito Willa Yuri Zora Asa Birdie Cole Dara Emil Flora Gus Hazel Ines Jasper Kaya Leo Mina Nico Opal Percy Ruth Silas Thea Umber Viola Wade Xenia Yves'.split(' ');
const clamp = (n, a, b) => Math.max(a, Math.min(b, n)), pick = L => L[Math.floor(Math.random() * L.length)];
Object.assign(K, {
  // xp for the next level is 60, then a quarter more each time
  RANK: [{ name: 'Recruit', by: 1 }, { name: 'Veteran', by: 1.15, lv: 4, gold: 300 }, { name: 'Captain', by: 1.35, lv: 8, gold: 2000 }, { name: 'General', by: 1.65, lv: 14, gold: 12000 }, { name: 'Legend', by: 2.1, lv: 22, gold: 60000 }],
  STAFF: [{ name: 'Helper', by: 1 }, { name: 'Skilled worker', by: 1.08, lv: 3, gold: 200 }, { name: 'Foreman', by: 1.18, lv: 7, gold: 1500 }, { name: 'Master', by: 1.3, lv: 12, gold: 8000 }, { name: 'Right hand', by: 1.45, lv: 18, gold: 40000 }],
  TRAIT: { brave: ['Brave', 'hits 15% harder'], tough: ['Tough', '20% more health'], quick: ['Quick', 'trips are 10% shorter'], lucky: ['Lucky', 'finds 20% more on trips'], clever: ['Clever', 'learns 25% faster'], kind: ['Kind', 'the whole team learns 10% faster'] },
  // small treasures from trips. Every one you own helps forever.
  KEEP: {
    coin: ['Two-headed coin', 'gold', 1.05, '5% more gold'], spoon: ['Giant\'s spoon', 'food', 1.08, '8% more food'], acorn: ['Silver acorn', 'wood', 1.08, '8% more wood'], tooth: ['Mountain tooth', 'ore', 1.08, '8% more ore'], nail: ['Star nail', 'bars', 1.08, '8% more bars'], feather: ['Storm feather', 'arrows', 1.08, '8% more arrows'],
    ribbon: ['Old war ribbon', 'admg', 1.06, 'fighters hit 6% harder'], button: ['Dragon button', 'ahp', 1.06, 'fighters last 6% longer'], lens: ['Archer\'s lens', 'arrow', 1.08, 'arrow towers hit 8% harder'], spark: ['Bottled spark', 'special', 1.08, 'special towers hit 8% harder'], purse: ['Bottomless purse', 'store', 1.08, 'stores hold 8% more'], clock: ['Clock with 13 hours', 'all', 1.05, 'every workplace makes 5% more']
  },
  // min: minutes. need: team strength for a good chance. lead: lowest rank that may lead. find: chance of a small treasure.
  PLACES: [
    { name: 'Pumpkin Road', text: 'A short walk past the fields.', min: 10, need: 4, lead: 0, xp: 60, find: .15, color: '#e8913c' },
    { name: 'The Old Orchard', text: 'Nobody has picked these apples in years.', min: 30, need: 8, lead: 0, xp: 140, find: .25, color: '#6fae4a' },
    { name: 'Misty Marsh', text: 'Lights move out there at night.', min: 60, need: 15, lead: 1, xp: 270, find: .4, color: '#4f8f8a' },
    { name: 'Frozen Pass', text: 'Cold, high, and full of old doors.', min: 120, need: 28, lead: 2, xp: 560, find: .6, color: '#7fb4dd' },
    { name: 'The Sunken City', text: 'The streets are under water. The gold is too.', min: 240, need: 42, lead: 2, xp: 1200, find: .85, color: '#3f62a8' },
    { name: 'Dragon\'s Stair', text: 'Ten thousand steps. Something sleeps at the top.', min: 480, need: 70, lead: 3, xp: 2600, find: 1, color: '#a83a3a' }
  ],
  // [what happens, [choice, chance it goes well, good text, bad text, what a good result gives]]
  EVENTS: [
    ['A merchant is stuck in the mud with a full cart.', ['Help push', .8, 'They pushed the cart free, and the merchant paid them well.', 'The cart rolled over someone\'s foot. The merchant said sorry.', 'loot'], ['Keep walking', .6, 'They kept a good pace and got ahead.', 'It started to rain, and there was no cart to hide under.', 'odds']],
    ['There is a door in the hill. It is humming.', ['Open it', .5, 'Behind it was a tiny treasure room, and a very surprised badger.', 'Behind it were bees. Many bees.', 'loot'], ['Hum back', .7, 'The door liked the song and showed them a safe path.', 'The door was not impressed.', 'odds']],
    ['A wolf cub follows the team.', ['Share some food', .8, 'The cub\'s mother walked with them all night, and nothing dared come close.', 'The cub ate everything and left.', 'odds'], ['Teach it tricks', .6, 'It learned to sit. The team learned to be patient.', 'It learned to steal socks.', 'xp']],
    ['The bridge is out.', ['Build a raft', .65, 'The raft held, and now everyone can build a raft.', 'The raft did not hold. Everyone can swim now.', 'xp'], ['Climb down', .55, 'At the bottom they found an old chest nobody had come back for.', 'It was a long climb for nothing.', 'loot']],
    ['Someone is singing in the fog.', ['Follow the song', .5, 'It was a lost miner, and he shared his findings with them.', 'It was a frog. A very good frog.', 'loot'], ['Sing louder', .7, 'Whatever it was, it ran away.', 'Something sang back even louder.', 'odds']],
    ['A troll wants to arm wrestle.', ['Accept', .5, 'They won, and the whole team is talking about it.', 'They lost quickly. The troll was very nice about it.', 'xp'], ['Offer a pumpkin', .85, 'The troll cried a little and showed them a shortcut.', 'The troll does not like pumpkins.', 'odds']],
    ['The map turns out to be upside down.', ['Turn it around', .75, 'Everything made sense again.', 'It was a map of a different place.', 'odds'], ['Trust it anyway', .45, 'They ended up somewhere better.', 'They walked in a circle and met themselves.', 'loot']],
    ['Bandits left a camp in a hurry.', ['Search the tents', .6, 'The bandits had left their savings.', 'The bandits had left their laundry.', 'loot'], ['Study their tracks', .7, 'The team learned how bandits think.', 'The tracks went up a tree. Nobody knows why.', 'xp']],
    ['An old statue holds out its hand.', ['Give it a coin', .7, 'The statue smiled. They are almost sure of it.', 'The statue kept the coin and did nothing.', 'odds'], ['Shake its hand', .5, 'A drawer opened in its chest, full of silver.', 'The hand came off. They left quickly.', 'loot']],
    ['A storm is coming in fast.', ['Find a cave', .75, 'They sat by the fire and told stories until it passed.', 'The cave was somebody\'s house.', 'xp'], ['Run for it', .5, 'They outran the storm and gained half a day.', 'They did not outrun the storm.', 'odds']]
  ],
  need: lv => Math.round(60 * Math.pow(1.24, lv - 1)), needWork: lv => Math.round(240 * Math.pow(1.22, lv - 1)),
  level: (xp, work) => { let l = 1, n = work ? K.needWork : K.need; while (l < 60 && xp >= n(l)) { xp -= n(l); l++; } return [l, xp, n(l)]; },
  person: (S, o) => { const used = new Set([...(S.ppl || []), ...Object.values(S.staff || {})].map(p => p.n)), free = NAMES.filter(n => !used.has(n)); S.pid = (S.pid || 0) + 1; return { id: S.pid, n: free.length ? pick(free) : pick(NAMES) + ' ' + S.pid, xp: 0, r: 0, t: pick(Object.keys(K.TRAIT)), ...o }; },
  // The people list always matches the army numbers and the workplaces, also for a save from before people had names.
  folk: S => { S.ppl = S.ppl || []; S.staff = S.staff || {}; S.trips = S.trips || []; const army = S.army || {};
    for (const u in army) { const L = S.ppl.filter(p => p.u === u); for (let i = L.length; i < army[u]; i++) S.ppl.push(K.person(S, { u })); L.sort((a, b) => a.xp - b.xp).slice(0, Math.max(0, L.length - army[u])).forEach(p => S.ppl.splice(S.ppl.indexOf(p), 1)); } S.ppl = S.ppl.filter(p => army[p.u]); for (const t of S.trips) t.team = t.team.filter(id => S.ppl.some(p => p.id === id));
    for (const k in S.staff) if (!S.b[k] || !K.B[S.b[k].k].jobs) { (S.bench = S.bench || []).push(S.staff[k]); delete S.staff[k]; } for (const k in S.b) if (K.B[S.b[k].k].jobs && !S.staff[k]) { const b = (S.bench || []).sort((x, y) => y.xp - x.xp).shift(); S.staff[k] = b || K.person(S, {}); } return S; },
  lvOf: p => K.level(p.xp)[0], gone: (S, p) => !!(S.trips || []).find(t => t.team.includes(p.id)), tired: (S, p) => Math.max(0, (p.rest || 0) - S.time), ready: S => (S.ppl || []).filter(p => !K.gone(S, p) && !K.tired(S, p)),
  slots: (S, r) => { const n = K.army(S); return r === 2 ? 1 + Math.floor(n / 5) : r === 3 ? 1 : 99; },
  // '' when this person can rise now, or what is missing
  rise: (S, p, work) => { const R = (work ? K.STAFF : K.RANK)[p.r + 1]; if (!R) return 'Top rank'; if (K.level(p.xp, work)[0] < R.lv) return `At level ${R.lv}`; if (work ? p.r + 1 === 4 && Object.values(S.staff).some(q => q.r === 4) : S.ppl.filter(q => q.r === p.r + 1).length >= K.slots(S, p.r + 1)) return p.r + 1 === 2 ? 'Needs more fighters' : 'Only one at a time'; return ''; },
  promote: (S, p, work) => { const R = (work ? K.STAFF : K.RANK)[p.r + 1]; if (K.rise(S, p, work) || S.res.gold < R.gold) return false; S.res.gold -= R.gold; p.r++; return true; },
  // leaders make everyone around them better
  lead: L => 1 + Math.min(4, L.filter(p => p.r === 2).length) * .05 + L.filter(p => p.r === 3).length * .15 + L.filter(p => p.r === 4).length * .2,
  force: p => (1 + .06 * (K.lvOf(p) - 1)) * K.RANK[p.r].by,
  teach: (S, ids, xp) => { const L = ids.map(id => (S.ppl || []).find(p => p.id === id)).filter(Boolean), kind = 1 + .1 * L.filter(p => p.t === 'kind').length, up = []; for (const p of L) { const was = K.lvOf(p); p.xp += Math.round(xp * kind * (p.t === 'clever' ? 1.25 : 1)); const lv = K.lvOf(p); if (lv > was) up.push([p, lv]); } return up; },
  gain: (S, p, a, pow = 1) => { const f = Math.pow(K.force(p), pow); a.p = p.id; a.r = p.r; a.hp *= f * (p.t === 'tough' ? 1.2 : 1); a.dmg *= f * (p.t === 'brave' ? 1.15 : 1); return a; },
  troops: S => { const P = K.ready(S), b = K.lead(P), L = P.map(p => { const a = K.gain(S, p, K.unit(S, p.u)); a.hp *= b; a.dmg *= b; return a; }); for (const c of K.heroes(S)) L.push(K.hero(S, c)); for (const a of L) { a.max = a.hp; a.t = Math.random() * a.cd; } return L; },
  dismiss: (S, u) => { if (!(S.army && S.army[u] > 0)) return; const p = K.ready(S).filter(p => p.u === u).sort((a, b) => a.xp - b.xp)[0]; if (!p) return; S.ppl.splice(S.ppl.indexOf(p), 1); if (!--S.army[u]) delete S.army[u]; },
  // nobody is lost after a bad night. They need ten minutes of rest.
  fallen: (S, R) => { let n = 0; if (R.over !== 'won') for (const a of R.A) if (a.p && a.hp <= 0) { const p = S.ppl.find(p => p.id === a.p); if (p) { p.rest = S.time + 600; n++; } } return n; },

  // ---- expeditions ----
  tripMax: S => Math.max(1, S.hall - 1),
  strength: (S, L) => { let y = 0, n = 0; for (const p of L) for (const c of p.u) { y += Math.max(1, K.yardLv(S, c)); n++; } return L.reduce((a, p) => a + [0, 1, 2.2, 4][p.u.length] * K.force(p), 0) * (1 + .12 * (n ? y / n - 1 : 0)) * K.lead(L); },
  odds: (S, L, d) => clamp(.15 + .65 * K.strength(S, L) / K.PLACES[d].need, .05, .97),
  minutes: (L, d) => K.PLACES[d].min * (L.some(p => p.t === 'quick') ? .9 : 1),
  send: (S, d, ids, now) => { const L = K.ready(S).filter(p => ids.includes(p.id)), P = K.PLACES[d]; if (!L.length) return 'Pick somebody first'; if (L.length > 5) return 'Five people at most'; if (S.trips.length >= K.tripMax(S)) return 'All your teams are out'; if (Math.max(...L.map(p => p.r)) < P.lead) return `This trip needs a ${K.RANK[P.lead].name.toLowerCase()}`;
    const n = P.min < 30 ? 1 : P.min < 200 ? 2 : 3, all = K.EVENTS.map((_, i) => i).sort(() => Math.random() - .5); L.sort((a, b) => b.r - a.r || b.xp - a.xp); S.trips.push({ d, at: now, end: now + K.minutes(L, d) * 60000, team: L.map(p => p.id), ev: all.slice(0, n).map((e, i) => ({ e, t: (i + .5) / (n + .3) })) }); return ''; },
  // the thing that waits for your answer, if there is one
  asks: (t, now) => t.ev.find(e => e.pick === undefined && now >= t.at + (t.end - t.at) * e.t && now < t.end),
  answer: (e, c, luck = Math.random()) => { const o = K.EVENTS[e.e][c + 1]; e.pick = c; e.ok = luck < o[1] ? 1 : 0; return e.ok ? o[2] : o[3]; },
  home: (S, t, P, luck = Math.random()) => { const pl = K.PLACES[t.d], L = t.team.map(id => S.ppl.find(p => p.id === id)).filter(Boolean), alone = []; for (const e of t.ev) if (e.pick === undefined) { K.answer(e, Math.random() < .5 ? 0 : 1); alone.push(e); }
    const got = k => t.ev.filter(e => e.ok && K.EVENTS[e.e][e.pick + 1][4] === k).length, odds = Math.min(.98, K.odds(S, L, t.d) + got('odds') * .12), how = luck < odds ? 2 : luck < odds + .35 ? 1 : 0, share = [.25, .6, 1][how] * (1 + got('loot') * .3) * (L.some(p => p.t === 'lucky') ? 1.2 : 1), min = pl.min;
    let rate = 0; const by = {}; for (const k in P.make) { const m = P.make[k]; by[m.res] = (by[m.res] || 0) + (m.rate || 0); } rate = by.gold || 0; const loot = { gold: Math.round((40 * Math.pow(2, S.hall - 1) * Math.sqrt(min) + rate * min * 60 * .25) * share) }, room = q => Math.max(0, K.cap(S) - S.res[q]), goods = ['food', 'wood', 'ore', 'bars', 'arrows'], r = pick(goods.filter(q => room(q) > K.cap(S) * .1).concat(goods.every(q => room(q) <= K.cap(S) * .1) ? goods : [])); loot[r] = Math.round((25 * Math.pow(2, S.hall - 1) * Math.sqrt(min) * (r === 'bars' ? .3 : 1) + (by[r] || 0) * min * 60 * .3) * share);
    loot[r] = Math.floor(Math.min(loot[r], room(r))); if (!loot[r]) delete loot[r]; for (const q in loot) S.res[q] += loot[q]; const gem = S.dig ? Math.round(Math.sqrt(min) / 2 * share) : 0; if (gem) S.dig.gem += gem;
    let keep = ''; if (how && Math.random() < pl.find * share) { S.keep = S.keep || {}; const F = Object.keys(K.KEEP).filter(k => !S.keep[k]); if (F.length) { keep = pick(F); S.keep[keep] = 1; } } S.trips.splice(S.trips.indexOf(t), 1); const xp = Math.round(pl.xp * [.5, .8, 1.1][how] * (1 + got('xp') * .3)), up = K.teach(S, t.team, xp); if (!how) for (const p of L) p.rest = S.time + 600; S.tripsDone = (S.tripsDone || 0) + 1; S.tripBest = Math.max(S.tripBest ?? -1, how ? t.d : -1);
    return { d: t.d, how, loot, gem, keep, xp, up, L, ev: t.ev, alone }; },
  goodFolk: s => (!s.ppl || (Array.isArray(s.ppl) && s.ppl.every(p => p && K.U[p.u] && Number.isFinite(p.xp) && K.RANK[p.r] && K.TRAIT[p.t] && typeof p.n === 'string'))) && (!s.staff || Object.values(s.staff).every(p => Number.isFinite(p.xp) && K.STAFF[p.r])) && (!s.trips || (Array.isArray(s.trips) && s.trips.every(t => K.PLACES[t.d] && Number.isFinite(t.end) && Array.isArray(t.team) && Array.isArray(t.ev))))
});
const wrap = (n, fn) => { const old = K[n]; K[n] = (...a) => fn(old, ...a); };
// the same person goes back to school, and keeps their name, level and rank
wrap('train', (old, S, P, y, from, id) => { const L = from ? K.ready(S).filter(p => p.u === from).sort((a, b) => b.xp - a.xp) : [], who = L.find(p => p.id === id) || L[0]; if (from && !who) return S.army && S.army[from] ? 'They are away or resting' : 'Nobody to send'; const bad = old(S, P, y, from); if (bad) return bad; if (who) who.u = [...from, y].sort().join(''); K.folk(S); return ''; });
wrap('raidEnd', (old, S, R) => { const o = old(S, R); o.up = K.teach(S, R.A.map(a => a.p).filter(Boolean), R.over === 'lost' ? 10 + R.n : 20 + R.n * 3); return o; });
wrap('campEnd', (old, S, R) => { const o = old(S, R); o.up = K.teach(S, R.A.map(a => a.p).filter(Boolean), R.over === 'won' ? 100 + R.camp * 50 : 25); return o; });
wrap('move', (old, S, a, b) => { const ok = old(S, a, b); if (ok && S.staff && S.staff[a]) { S.staff[b] = S.staff[a]; delete S.staff[a]; } return ok; });
// a good lead worker makes the whole workplace better, and learns while it runs
wrap('plan', (old, S) => { const P = old(S), staff = S.staff || {}, top = Object.values(staff).some(p => p.r === 4) ? 1.08 : 1; for (const k in P.make) { const m = P.make[k], p = staff[k], by = (p ? K.STAFF[p.r].by : 1) * top; m.why.staff = by; m.rate *= by; } return P; });
wrap('step', (old, S, dt, P) => { const got = old(S, dt, P); if (dt > 0) for (const k in S.staff || {}) { const p = S.staff[k]; if (P.d && k in P.d) p.xp += dt * (P.hungry ? .5 : 1) * (p.t === 'clever' ? 1.25 : 1); } return got; });
wrap('mul', (old, S, key) => { let m = old(S, key); for (const k in S.keep || {}) if (K.KEEP[k] && K.KEEP[k][1] === key) m *= K.KEEP[k][2]; return m; });
K.QUESTS.push({ t: 'Send a team on an expedition', done: S => (S.tripsDone || 0) + (S.trips || []).length > 0, gold: 500 }, { t: 'Promote somebody to captain', done: S => (S.ppl || []).some(p => p.r >= 2), gold: 5000 }, { t: 'Come back from the Sunken City', done: S => (S.tripBest ?? -1) >= 4, gold: 40000 }, { t: 'Raise a legend', done: S => (S.ppl || []).some(p => p.r >= 4), gold: 200000 });
}
