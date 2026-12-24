// Rules and numbers only. No drawing here, so it can be tested in Node.
var Core = {
  // base = first price, grow = how fast it gets dearer, per = ore each second for one level, at = ore dug before they show up
  UP: {
    pick:  { name: 'Better pick',  base: 15,  grow: 1.5, text: 'Each tap digs more' },
    mole:  { name: 'Biscuit the mole', base: 60, grow: 1.32, per: 1.5, text: 'Digs by himself, even while you are away', at: 25 },
    cart:  { name: 'Ore cart',     base: 400, grow: 2.4, text: 'All ore up 25%', at: 250 },
    golem: { name: 'Pebble the golem', base: 900, grow: 1.33, per: 12, text: 'Slow, strong and never sleeps', at: 600 },
    bat:   { name: 'Echo the bat', base: 2.5e5, grow: 1.33, per: 150, text: 'Shouts until the ore falls off the wall', at: 6e4, say: 'A small bat lands on your lamp. She points at the wall and shouts. Ore falls out. She looks very proud.' },
    goat:  { name: 'Captain Bleat', base: 3e7, grow: 1.335, per: 3e3, text: 'A goat with a box of dynamite', at: 8e6, say: 'Nobody hired the goat. Nobody dares to tell him.' },
    ghost: { name: 'Old Nan', base: 5e9, grow: 1.34, per: 8e4, text: 'A ghost who never found the way out', at: 1.2e9, say: '"I have been down here for two hundred years," says Old Nan. "It was very quiet. Thank you for the noise."' },
    ember: { name: 'Ember', base: 1e12, grow: 1.345, per: 3e6, text: 'A very small dragon with a very hot sneeze', at: 2.5e11, say: 'The egg was not a rock. Ember sneezes, and the wall turns into soup.' },
    worm:  { name: 'Mister Worm', base: 3e14, grow: 1.35, per: 1.6e8, text: 'Eats stone and says thank you', at: 8e13, say: 'Mister Worm is as long as the village. He asks if he may finish this wall.' },
    engine:{ name: 'The Big Engine', base: 1e17, grow: 1.355, per: 1e10, text: 'Everyone built it. Nobody knows how it stops', at: 2.5e16, say: 'It took the whole village. It has a whistle. The whistle is the best part.' }
  },
  EVOLVE: 9000, FIGHT: 14,
  // The place grows as you dig. `total` is all the ore you dug in this mine.
  STEPS: [
    { at: 0,     id: 'start',   name: 'Empty mine', say: '"That mine is empty," they said, and laughed.' },
    { at: 30,    id: 'fire',    name: 'Empty mine', say: 'It is not empty. You light a campfire and decide to stay the night.' },
    { at: 160,   id: 'tent',    name: 'Camp',       say: 'A mole in a yellow helmet moves in. He does not ask first.' },
    { at: 600,   id: 'house1',  name: 'Camp',       say: 'A family sees your fire from the road. They build a house with a red roof.' },
    { at: 1500,  id: 'house2',  name: 'Hamlet',     say: 'The baker arrives. Morning now smells like bread.' },
    { at: 3500,  id: 'field',   name: 'Hamlet',     say: 'Someone plants pumpkins. Pebble guards them all night, very seriously.' },
    { at: 12000, id: 'mill',    name: 'Village',    say: 'A windmill turns on the hill. Traders have started to ask for you by name.' },
    { at: 26000, id: 'house3',  name: 'Village',    say: 'The people who laughed send a letter. They would like to visit. You use it to light the fire.' }
  ],
  // Going down. Each place has its own colors, crystals and a boss at the bottom. c: wall top, wall bottom, crystal, light, floor
  DEEP: [
    { name: 'The old mine', boss: 'Old Grumble', hp: 42000, c: ['#a8657a', '#55304f', '#9ff0dc', '#7fe8d0', '#8f6a4a'], say: '', win: 'He was only guarding the tunnel because nobody ever invited him upstairs. Pebble hands him a pumpkin.' },
    { name: 'Mushroom Cave', boss: 'Queen Puffcap', hp: 5e7, c: ['#3c5b6e', '#1d2f45', '#ff9ecb', '#ff9ecb', '#4a5a52'], say: 'The deep tunnel opens into a forest of mushrooms taller than houses. They glow, and they hum.', win: 'She only wanted someone to dance with. The whole cave dances until morning.' },
    { name: 'The Frozen Lake', boss: 'Frostjaw', hp: 5e10, c: ['#6fa3c9', '#2b4a78', '#e6f7ff', '#bfeaff', '#a9cfe3'], say: 'Under the mushrooms there is a lake that froze before anyone had a name for ice.', win: 'It turns out he had a toothache. For about four hundred years.' },
    { name: 'The Ember Vents', boss: 'The Cinder Snail', hp: 5e14, c: ['#7a3030', '#2c1420', '#ffb347', '#ff8a3c', '#5a3030'], say: 'The ice ends in one step. Beyond it the walls are warm, and something is breathing very slowly.', win: 'She was not angry. That is just how fast she moves away.' },
    { name: 'The Glass Garden', boss: 'The Glass Stag', hp: 3e18, c: ['#7b5bb0', '#33235f', '#c9f0ff', '#d9b3ff', '#6c5a90'], say: 'Flowers made of glass grow from the ceiling. If you walk softly, they play a song.', win: 'He bows. His antlers ring like a bell, and every flower opens.' },
    { name: 'The Sunken City', boss: 'Captain Barnacle', hp: 1e21, c: ['#2f7d7a', '#123c4c', '#ffe9a0', '#8ff0e0', '#4f7f78'], say: 'Streets. Doors. A bakery. Somebody lived down here, and they left in a hurry.', win: 'He has guarded an empty city for so long that he forgot to check whether anyone was coming. You came.' },
    { name: 'The Bone Sea', boss: 'Grandfather Bones', hp: 4e22, c: ['#b09a78', '#5a4636', '#fff4e6', '#ffe2b0', '#cbb48c'], say: 'The sand is white. It is not sand. Something enormous fell asleep here.', win: 'He would like to be told a story. A long one. You have plenty now.' },
    { name: 'The Star Pit', boss: 'The Fallen Star', hp: 1e24, c: ['#2b2f6e', '#0e1030', '#fff6a8', '#a8b8ff', '#34386e'], say: 'You look down and see the night sky. Nobody has a good explanation.', win: 'She fell a very long time ago and was too proud to ask for help. You offer her a lift.' },
    { name: 'The Quiet Library', boss: 'The Last Reader', hp: 3e25, c: ['#6e4f3a', '#2c1e1e', '#ffcf6b', '#ffd98a', '#7a5236'], say: 'Every book here is about a mine. The last one is about you. The final page is empty.', win: 'He closes the book and says "Shh". It is the nicest thing he has said in a thousand years.' },
    { name: 'The Heart', boss: 'The First Miner', hp: 1e27, c: ['#c25a4a', '#4a1430', '#ffd86b', '#fff0b0', '#8a3a3a'], say: 'It is warm, and it beats. Someone is already here, with an older pick than yours.', win: '"They told me it was empty too," he says, and hands you his pick.' }
  ],
  // Small lost things. Four in a set. A full set makes all ore half as much again.
  SETS: [
    ['Lost by miners', [['Tin lunch box', '🥪'], ['Lucky boot', '🥾'], ['Very old lamp', '🏮'], ['Love letter', '💌']]],
    ['From under the lake', [['Frozen fish', '🐟'], ['Blue pearl', '🦪'], ['Ice skate', '⛸️'], ['Message in a bottle', '🍾']]],
    ['Royal lost property', [['Small crown', '👑'], ['One gold tooth', '🦷'], ['The royal teapot', '🫖'], ['Broken scepter', '🪄']]],
    ['Things that should not be here', [['Seashell', '🐚'], ['Warm egg', '🥚'], ['Tiny door', '🚪'], ['A sunflower', '🌻']]],
    ['Old bones', [['Claw', '🦞'], ['Big footprint', '🐾'], ['A friendly skull', '💀'], ['Dragon tooth', '🐉']]],
    ['From the sky', [['Piece of moon', '🌙'], ['Slow comet', '☄️'], ['A jar of dark', '🫙'], ['The missing star', '⭐']]]
  ],
  SKILL: {
    boom: { name: 'Dynamite', icon: '🧨', cd: 60, at: 300, text: 'A minute and a half of digging in one bang' },
    bell: { name: 'Lunch bell', icon: '🔔', cd: 180, dur: 30, at: 5000, text: 'Helpers dig 3 times faster for 30 seconds' },
    gold: { name: 'Golden hand', icon: '✨', cd: 240, dur: 15, at: 40000, text: 'Taps dig 10 times more for 15 seconds' }
  },
  // Bought with lanterns, kept forever
  PERK: {
    old:   { name: 'Old friends', max: 5, cost: 1, text: 'Helpers you know start 10 levels higher' },
    hand:  { name: 'Restless hand', max: 5, cost: 1, text: 'Your pick swings twice a second by itself' },
    price: { name: 'Good name', max: 5, cost: 2, text: 'Everything costs 8% less' },
    crit:  { name: 'Sharp ears', max: 5, cost: 1, text: '4% more lucky hits' },
    brave: { name: 'Brave team', max: 5, cost: 2, text: 'Your team hits bosses 40% harder' },
    long:  { name: 'Louder bell', max: 4, cost: 2, text: 'Skills last 25% longer' },
    luck:  { name: 'Four-leaf clover', max: 4, cost: 3, text: 'Chests and golden bats come 25% more often' },
    stairs:{ name: 'Secret stairs', max: 3, cost: 4, text: 'Start one place deeper' }
  },
  HATS: [['Bare head', '', 0], ['Yellow helmet', 'helmet', 15], ['Pumpkin', 'pumpkin', 30], ['Flower crown', 'flower', 45], ['Wizard hat', 'wizard', 70], ['Bat ears', 'ears', 90], ['Gold crown', 'crown', 160]],
  GOALS: [
    { id: 'taps', name: 'Dig by hand', unit: 'taps', at: [100, 1000, 5000, 20000, 60000], of: S => S.n.taps },
    { id: 'life', name: 'Fill the bags', unit: 'ore in total', at: [1e3, 1e5, 1e7, 1e9, 1e12, 1e15, 1e18, 1e21, 1e24], of: S => S.life },
    { id: 'lvls', name: 'Train everyone', unit: 'levels', at: [20, 60, 120, 200, 300, 450, 600], of: S => S.n.lvls },
    { id: 'deep', name: 'Go deeper', unit: 'places', at: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], of: S => S.best },
    { id: 'rel', name: 'Lost and found', unit: 'treasures', at: [1, 4, 8, 12, 18, 24], of: S => Object.keys(S.rel).length },
    { id: 'chest', name: 'Open chests', unit: 'chests', at: [3, 15, 50, 150, 400], of: S => S.n.chest },
    { id: 'bat', name: 'Catch golden bats', unit: 'bats', at: [1, 8, 30, 100], of: S => S.n.bat },
    { id: 'spot', name: 'Hit weak spots', unit: 'hits', at: [5, 30, 100, 300], of: S => S.n.spot },
    { id: 'move', name: 'Follow the lantern', unit: 'new mines', at: [1, 3, 6, 10], of: S => S.moves }
  ],
  GIFTS: [5, 8, 10, 12, 15, 20, 40],
  fresh: run => Core.fix({ v: 1, run: run || 1, ore: 0, total: 0, lv: {}, gift: 0, boss: 0, step: 0, at: Date.now() }),
  // Old saves know nothing about the deep places: fill in what is missing.
  fix: S => { for (const id in Core.UP) S.lv[id] = S.lv[id] || 0; if (S.layer === undefined) S.layer = S.boss ? 1 : 0; S.best = Math.max(S.best || 0, S.layer); S.life = Math.max(S.life || 0, S.total);
    S.gem = S.gem || 0; S.rel = S.rel || {}; S.sk = S.sk || {}; S.perk = S.perk || {}; S.lamp = S.lamp || 0; S.lit = S.lit || 0; S.moves = S.moves || 0; S.got = S.got || {}; S.hats = S.hats || [0]; S.hat = S.hat || 0; S.cap = S.cap || 0; S.cat = S.cat || 0; S.day = S.day || ''; S.streak = S.streak || 0;
    S.n = { taps: 0, chest: 0, bat: 0, spot: 0, lvls: 0, ...S.n }; S.n.lvls = Math.max(S.n.lvls, Object.values(S.lv).reduce((a, b) => a + b, 0)); return S; },
  place: i => Core.DEEP[i] || { ...Core.DEEP[1 + (i - 10) % 9], name: 'Below everything, ' + (i - 9), boss: Core.DEEP[1 + (i - 10) % 9].boss + ', again', hp: Core.DEEP[9].hp * Math.pow(60, i - 9), say: 'The map ended a while ago. You keep digging.', win: 'You have met before. This time you both know the steps.' },
  perk: (S, k) => S.perk[k] || 0,
  dbl: n => Math.pow(2, Math.floor(n / 10)), // every 10 levels doubles that helper
  sets: S => Core.SETS.filter(([, L], i) => L.every((_, j) => S.rel[i * 4 + j])).length,
  goals: S => Object.values(S.got).reduce((a, b) => a + b, 0),
  bonus: S => (1 + .1 * Object.values(S.rel).reduce((a, b) => a + Math.min(5, b), 0)) * Math.pow(1.5, Core.sets(S)) * (1 + .1 * S.lit) * (1 + .03 * Core.goals(S)),
  mult: S => Math.pow(1.25, S.lv.cart) * Math.pow(2, S.layer) * Core.bonus(S),
  base: S => { let n = 0; for (const id in Core.UP) if (Core.UP[id].per && S.lv[id]) n += S.lv[id] * Core.UP[id].per * Core.dbl(S.lv[id]); return n * (S.gift ? 1.5 : 1) * Core.mult(S); },
  on: (S, k, now) => !!(S.sk[k] && now < S.sk[k] + Core.dur(S, k) * 1000),
  dur: (S, k) => (Core.SKILL[k].dur || 0) * (1 + .25 * Core.perk(S, 'long')),
  wait: (S, k, now) => Math.max(0, ((S.sk[k] || 0) + Core.SKILL[k].cd * 1000 - now) / 1000),
  per: (S, now = Date.now()) => Core.base(S) * (Core.on(S, 'bell', now) ? 3 : 1),
  tap: (S, now = Date.now()) => ((1 + S.lv.pick) * Core.dbl(S.lv.pick) * (S.gift ? 4 : 1) * Core.mult(S) + (S.gift ? Core.base(S) * .05 : 0)) * (Core.on(S, 'gold', now) ? 10 : 1),
  crit: S => .06 + .04 * Core.perk(S, 'crit'),
  cost: (S, id, n = 1) => { const u = Core.UP[id], c = u.base * Math.pow(u.grow, S.lv[id]) * Math.pow(.92, Core.perk(S, 'price')); return Math.round(n === 1 ? c : c * (Math.pow(u.grow, n) - 1) / (u.grow - 1)); },
  most: (S, id) => { const u = Core.UP[id], c = Core.cost(S, id); return S.ore < c ? 0 : Math.max(1, Math.floor(Math.log(S.ore * (u.grow - 1) / c + 1) / Math.log(u.grow) + 1e-9)); },
  open: (S, id) => S.total >= (Core.UP[id].at || 0) || S.lv[id] > 0,
  dig: (S, n) => { S.ore += n; S.total += n; S.life += n; },
  buy: (S, id, n = 1) => { if (!Core.open(S, id) || n < 1) return false; const c = Core.cost(S, id, n); if (S.ore < c) return false; S.ore -= c; S.lv[id] += n; S.n.lvls += n; return true; },
  canEvolve: S => !S.gift && S.total >= Core.EVOLVE,
  power: S => (Core.tap(S, 0) * 4 + Core.base(S) * 2) * (1 + .4 * Core.perk(S, 'brave')), // team damage each second in a fight
  odds: S => Core.power(S) * Core.FIGHT / Core.place(S.layer).hp, // 1 or more wins without touching the screen
  beat: S => { const p = Core.place(S.layer), first = S.layer + 1 > S.best; S.layer++; S.boss = 1; S.best = Math.max(S.best, S.layer); const g = first ? 10 + 5 * Math.min(10, S.layer) : 3; S.gem += g; return [p, g]; },
  // Leaving for a new mine: ore, helpers and depth start again. Everything found and earned stays.
  lamps: S => S.layer < 3 ? 0 : Math.floor(Math.pow(S.layer - 1, 1.7)),
  move: S => { const g = Core.lamps(S); if (!g) return 0; S.lamp += g; S.lit += g; S.moves++; S.run++; S.ore = S.total = 0; S.layer = Core.perk(S, 'stairs'); const k = 10 * Core.perk(S, 'old'); for (const id in Core.UP) S.lv[id] = Core.UP[id].per && S.lv[id] ? Math.min(k, S.lv[id]) : 0; S.sk = {}; return g; },
  perkCost: (S, k) => Core.PERK[k].cost * (Core.perk(S, k) + 1),
  learn: (S, k) => { const c = Core.perkCost(S, k); if (Core.perk(S, k) >= Core.PERK[k].max || S.lamp < c) return false; S.lamp -= c; S.perk[k] = Core.perk(S, k) + 1; return true; },
  find: (S, r = Math.random) => { const depth = Math.min(6, 2 + Math.floor(S.best / 2)), id = Math.floor(r() * depth * 4), isNew = !S.rel[id]; S.rel[id] = (S.rel[id] || 0) + 1; return [id, isNew]; },
  thing: id => Core.SETS[Math.floor(id / 4)][1][id % 4],
  // chest: mostly ore, sometimes crystals, sometimes something lost
  chest: (S, r = Math.random) => { S.n.chest++; const q = r(); if (q < .3 || S.n.chest === 1) { const [id, isNew] = Core.find(S, r); return { rel: id, isNew }; } if (q < .55) { const g = 2 + Math.floor(r() * 4); S.gem += g; return { gem: g }; } const n = Math.max(Core.base(S) * 90, Core.tap(S, 0) * 40); Core.dig(S, n); return { ore: n }; },
  claim: (S, g) => { const n = S.got[g.id] || 0; if (n >= g.at.length || g.of(S) < g.at[n]) return 0; S.got[g.id] = n + 1; const c = 4 + n * 3; S.gem += c; return c; },
  cap: S => (8 + 2 * S.cap) * 3600,
  away: (S, now) => { const s = Math.min(Core.cap(S), Math.max(0, (now - S.at) / 1000)); return s < 60 ? 0 : Math.floor(Core.base(S) * s); },
  gift: (S, today, yesterday) => { if (S.day === today) return 0; S.streak = S.day === yesterday ? S.streak + 1 : 1; S.day = today; const g = Core.GIFTS[(S.streak - 1) % 7]; S.gem += g; return g; },
  // Digging only goes up, so the save that is further along is always the right one.
  newer: (a, b) => !b || (a && (a.run > b.run || (a.run === b.run && a.total >= b.total))) ? a : b
};

if (typeof module !== 'undefined') module.exports = Core;
