// Rules and numbers only. No drawing here, so it can be tested in Node.
var Core = {
  UP: {
    pick:  { name: 'Better pick',  base: 15,  grow: 1.5, text: 'Each tap digs more' },
    mole:  { name: 'Biscuit the mole', base: 60, grow: 1.32, text: 'Digs by himself, even while you are away', at: 25 },
    cart:  { name: 'Ore cart',     base: 400, grow: 2.4, text: 'All ore up 25%', at: 250 },
    golem: { name: 'Pebble the golem', base: 900, grow: 1.33, text: 'Slow, strong and never sleeps', at: 600 }
  },
  EVOLVE: 9000, BOSS_HP: 42000, FIGHT: 14, AWAY_CAP: 8 * 3600,
  // The place grows as you dig. `total` is all the ore you ever dug.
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
  fresh: run => ({ v: 1, run: run || 1, ore: 0, total: 0, lv: { pick: 0, mole: 0, cart: 0, golem: 0 }, gift: 0, boss: 0, step: 0, at: Date.now() }),
  dbl: n => Math.pow(2, Math.floor(n / 10)), // every 10 levels doubles that helper
  mult: S => Math.pow(1.25, S.lv.cart) * (S.boss ? 2 : 1),
  tap: S => (1 + S.lv.pick) * Core.dbl(S.lv.pick) * (S.gift ? 4 : 1) * Core.mult(S),
  per: S => (S.lv.mole * 1.5 * Core.dbl(S.lv.mole) + S.lv.golem * 12 * Core.dbl(S.lv.golem)) * (S.gift ? 1.5 : 1) * Core.mult(S),
  cost: (S, id) => Math.round(Core.UP[id].base * Math.pow(Core.UP[id].grow, S.lv[id])),
  open: (S, id) => S.total >= (Core.UP[id].at || 0),
  dig: (S, n) => { S.ore += n; S.total += n; },
  buy: (S, id) => { const c = Core.cost(S, id); if (!Core.open(S, id) || S.ore < c) return false; S.ore -= c; S.lv[id]++; return true; },
  canEvolve: S => !S.gift && S.total >= Core.EVOLVE,
  power: S => Core.tap(S) * 4 + Core.per(S) * 2,        // team damage each second in a fight
  odds: S => Core.power(S) * Core.FIGHT / Core.BOSS_HP, // 1 or more wins
  away: (S, now) => { const s = Math.min(Core.AWAY_CAP, Math.max(0, (now - S.at) / 1000)); return s < 60 ? 0 : Math.floor(Core.per(S) * s); },
  // Digging only goes up, so the save that is further along is always the right one.
  newer: (a, b) => !b || (a && (a.run > b.run || (a.run === b.run && a.total >= b.total))) ? a : b
};
if (typeof module !== 'undefined') module.exports = Core;
