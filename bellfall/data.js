// Everything you can read or tune: fighters, lands, the story, looks and upgrades. No drawing here.
// hp, dmg (per hit), reach or range in metres, wind = seconds until the hit lands, cyc = seconds per attack, v = metres per second
export const U = {
  hauler: { n: 'Hauler', d: 'Digs ember and carries it home', cost: 50, pop: 1, hp: 45, dmg: 5, reach: 1.2, wind: .35, cyc: 1.1, v: 2.5, tr: 3.5, rank: 9, r: .3, s: .95, m: 1 },
  blade: { n: 'Blade', d: 'Fast and cheap. Leaps into the fight', cost: 75, pop: 1, hp: 105, dmg: 17, reach: 1.5, wind: .26, cyc: .82, v: 4.1, tr: 3, rank: 2, r: .32, s: 1, m: 1, sp: 'leap', scd: 7 },
  bow: { n: 'Bow', d: 'Shoots from the back', cost: 120, pop: 1, hp: 62, dmg: 16, range: 19, reach: 1.1, wind: .8, cyc: 1.7, v: 3.3, tr: 4, rank: 6, r: .3, s: .98, m: .9, sp: 'fan', scd: 9 },
  bulwark: { n: 'Bulwark', d: 'Big shield. Stops arrows, holds the line', cost: 140, pop: 1, hp: 250, dmg: 15, reach: 1.45, wind: .36, cyc: 1.15, v: 2.7, tr: 5, rank: 0, r: .4, s: 1.06, m: 2, block: 1, sp: 'bash', scd: 8 },
  pike: { n: 'Pike', d: 'Long reach. Hurts giants and riders most', cost: 115, pop: 1, hp: 120, dmg: 25, reach: 2.9, wind: .4, cyc: 1.2, v: 3.1, tr: 4, rank: 1, r: .32, s: 1.02, m: 1.1, big: 2.1, sp: 'brace', scd: 9 },
  lamp: { n: 'Lampkeeper', d: 'Her light heals friends', cost: 170, pop: 1, hp: 85, dmg: 9, range: 6.5, reach: 1.2, wind: .5, cyc: 1.9, v: 3, tr: 6, rank: 4, r: .3, s: .98, m: .9, heal: 17, sp: 'glow', scd: 14 },
  rider: { n: 'Elk Rider', d: 'Gallops in and throws them aside', cost: 250, pop: 2, hp: 290, dmg: 36, reach: 2.2, wind: .34, cyc: 1.15, v: 7, tr: 8, rank: 3, r: .75, s: 1, m: 3.5, mount: 1, sp: 'charge', scd: 9 },
  kite: { n: 'Kitewing', d: 'Flies over them and drops fire', cost: 230, pop: 2, hp: 90, dmg: 34, range: 2.2, reach: 1, wind: .3, cyc: 2.1, v: 5, tr: 8, rank: 5, r: .5, s: .95, m: 1, fly: 5.6, sp: 'carpet', scd: 12 },
  cantor: { n: 'Storm Cantor', d: 'Sings lightning down', cost: 330, pop: 2, hp: 95, dmg: 46, range: 15, reach: 1.2, wind: 1.1, cyc: 3.1, v: 2.7, tr: 10, rank: 7, r: .3, s: 1.03, m: .9, area: 2.5, sp: 'storm', scd: 16 },
  colossus: { n: 'Colossus', d: 'A walking hill with a tree in its hands', cost: 650, pop: 5, hp: 1550, dmg: 72, reach: 3.4, wind: .85, cyc: 2.2, v: 1.75, tr: 16, rank: .5, r: 1.1, s: 2.75, m: 14, sweep: 2.4, fling: 1, sp: 'slam', scd: 10 },
  // heroes, one at a time
  ila: { n: 'Ila, the Warden', d: 'Great sword. Cuts whole rows', cost: 260, pop: 0, hp: 950, dmg: 46, reach: 2.2, wind: .32, cyc: .9, v: 4.3, tr: 5, rank: .8, r: .42, s: 1.16, m: 3, sweep: 1.5, hero: 1, sp: 'whirl', scd: 8 },
  toren: { n: 'Toren Elkheart', d: 'Rides the white elk', cost: 300, pop: 0, hp: 1250, dmg: 60, reach: 2.7, wind: .34, cyc: 1, v: 7.6, tr: 6, rank: 2.5, r: .85, s: 1.18, m: 6, mount: 1, sweep: 1.6, hero: 1, sp: 'charge', scd: 7 },
  vesper: { n: 'Old Vesper', d: 'The storm answers her', cost: 300, pop: 0, hp: 620, dmg: 62, range: 16, reach: 1.4, wind: .7, cyc: 1.9, v: 3.2, tr: 6, rank: 5.5, r: .36, s: 1.08, m: 2, area: 2.9, hero: 1, sp: 'storm', scd: 10 },
  // the Hush
  husk: { n: 'Husk', cost: 40, pop: 1, hp: 58, dmg: 11, reach: 1.25, wind: .24, cyc: .75, v: 4.7, tr: 1.8, rank: 2, r: .3, s: .93, m: .8 },
  moth: { n: 'Pale Moth', cost: 120, pop: 1, hp: 60, dmg: 13, reach: 1.3, wind: .25, cyc: 1, v: 5.4, tr: 4, rank: 3, r: .4, s: 1, m: .6, fly: 3.6, dive: 1.4 },
  howler: { n: 'Howler', cost: 260, pop: 2, hp: 150, dmg: 22, range: 9, reach: 1.2, wind: .9, cyc: 3.2, v: 2.8, tr: 8, rank: 4, r: .36, s: 1.15, m: 1.4, howl: 1 },
  brute: { n: 'Brute', cost: 340, pop: 3, hp: 620, dmg: 42, reach: 2.3, wind: .6, cyc: 1.7, v: 2.4, tr: 9, rank: .5, r: .7, s: 1.75, m: 6, sweep: 1.7, fling: .7 },
  // bosses
  duke: { n: 'The Tin Duke', cost: 0, pop: 0, hp: 5200, dmg: 70, reach: 3.2, wind: .75, cyc: 1.9, v: 2, tr: 1, rank: .5, r: 1, s: 2.35, m: 18, sweep: 2, fling: .8, block: 1, boss: 1, scd: 9 },
  mother: { n: 'Mother Moth', cost: 0, pop: 0, hp: 5600, dmg: 60, reach: 3, wind: .5, cyc: 2, v: 5, tr: 1, rank: 3, r: 1.5, s: 4.2, m: 12, sweep: 2.4, fling: .7, fly: 7, dive: 2.6, boss: 1, scd: 8 },
  wyrm: { n: 'The Ashwyrm', cost: 0, pop: 0, hp: 7000, dmg: 66, reach: 3.4, wind: .5, cyc: 1.9, v: 7, tr: 1, rank: 3, r: 1.6, s: 3, m: 20, sweep: 3, fling: 1, fly: 7.5, dive: 2.4, boss: 1, scd: 9 },
  king: { n: 'The Hollow King', cost: 0, pop: 0, hp: 9800, dmg: 80, reach: 4.6, wind: .95, cyc: 2.3, v: 1.9, tr: 1, rank: .5, r: 1.3, s: 3.3, m: 30, sweep: 3, fling: 1.2, boss: 1, scd: 8 },
};
export const ARMY = ['hauler', 'blade', 'bow', 'bulwark', 'pike', 'lamp', 'rider', 'kite', 'cantor', 'colossus'], HEROES = ['ila', 'toren', 'vesper'];
export const SP = { leap: 'Leap', fan: 'Volley', bash: 'Bash', brace: 'Sweep', glow: 'Heal', charge: 'Charge', carpet: 'Bombs', storm: 'Storm', slam: 'Slam', whirl: 'Whirl' };

// ---- the story, sixteen battles ----
// w = what the enemy likes to train, haul = their diggers, first/every = seconds between pushes, inc = how rich they are, elv = their level
export const LEVELS = [
  { n: 'First Toll', land: 'amber', L: 78, bell: 900, new: 'blade', par: 240, start: ['blade'], ai: { w: { husk: 1 }, haul: 2, first: 60, every: 45, inc: 0.5, cap: 12 },
    say: ['Bells keep the dark asleep. For a thousand years, every town rang one at dusk.', 'Then the Hollow King took the bells and melted them down. Without them the Hush woke up. It is a silence that wears armour.', 'One bell is left, on wheels, on the Long Road. It is yours. Go and break his black bells.'] },
  { n: 'The Barley Line', land: 'amber', L: 84, bell: 1400, new: 'bow', par: 270, ai: { w: { husk: 3, blade: 1 }, haul: 3, first: 65, every: 50, inc: 0.68, cap: 20 },
    say: ['The farmers heard you ring. They come out of the barley with hunting bows.'] },
  { n: 'Mill on Fire', land: 'mill', L: 88, bell: 1900, new: 'bulwark', hero: 'ila', par: 300, ai: { w: { husk: 3, bow: 2 }, haul: 3, first: 60, every: 50, inc: 0.8, cap: 26 },
    say: ['The mill burned all night so you would see it. It is a trap, and everyone knows.', 'Ila was the last Warden of the bells. She walks out of the smoke with a sword as long as she is.'] },
  { n: 'Reed Marsh', land: 'marsh', L: 92, bell: 2300, new: 'pike', par: 320, ai: { w: { husk: 3, blade: 2, brute: 1 }, haul: 4, first: 65, every: 50, inc: 0.95, cap: 32 },
    say: ['Rain for nine days. Something big has been walking in the reeds.', 'Long pikes were made for big things.'] },
  { n: 'Hold the Ford', land: 'marsh', L: 84, mode: 'hold', dur: 200, new: 'lamp', par: 0, ai: { waves: { b0: 130, grow: 46, gap: 17, w: { husk: 5, bow: 2, brute: 1, blade: 2 } } },
    say: ['The wheels are stuck in the river mud. It takes until dawn to free them.', 'Do not let them reach the bell.'] },
  { n: 'The Tin Duke', land: 'mill', L: 88, mode: 'boss', boss: 'duke', new: 'rider', par: 330, ai: { w: { blade: 2, bulwark: 2, bow: 2 }, haul: 3, first: 50, every: 45, inc: 0.75, cap: 20 },
    say: ['The Tin Duke sold his bell for a suit no arrow can pass. Now he cannot take it off.', 'Riders on great elk come down from the hills to help. Be quick around him. He is slow.'] },
  { n: 'White Pass', land: 'snow', L: 96, bell: 3000, par: 340, ai: { w: { husk: 2, bulwark: 2, bow: 2, howler: 1 }, haul: 4, first: 60, every: 50, inc: 1.1, cap: 40 },
    say: ['The pass is quiet even for snow. The Howlers stand in it with their mouths open, and nothing comes out.'] },
  { n: 'The Frozen Fleet', land: 'snow', L: 100, bell: 3500, new: 'kite', hero: 'toren', par: 360, ai: { w: { blade: 3, pike: 2, bow: 2, brute: 1 }, haul: 5, first: 60, every: 50, inc: 1.25, cap: 46 },
    say: ['Forty ships stand locked in the ice. Their sails still catch the wind, and your people learn to fly with them.', 'Toren rides in on a white elk. He says he was only passing by. Nobody passes by here.'] },
  { n: 'Lantern Wood', land: 'wood', L: 100, bell: 3900, par: 360, ai: { w: { moth: 3, husk: 3, howler: 1 }, haul: 5, first: 50, every: 45, inc: 1.3, cap: 52 },
    say: ['In this wood the lights hang in the trees by themselves. Then you see that they have wings.'] },
  { n: 'Mother Moth', land: 'wood', L: 92, mode: 'boss', boss: 'mother', new: 'cantor', par: 360, ai: { w: { moth: 3, husk: 2 }, haul: 3, first: 45, every: 40, inc: 0.9, cap: 26 },
    say: ['She has eaten the light of six cities. She is coming for your lamp next.', 'The Cantors know old songs that the sky has to answer.'] },
  { n: 'Glass Shore', land: 'shore', L: 104, bell: 4600, hero: 'vesper', par: 380, ai: { w: { blade: 2, bulwark: 2, bow: 3, brute: 1, moth: 1 }, haul: 5, first: 55, every: 48, inc: 1.5, cap: 58 },
    say: ['The sea turned to glass the night the last lighthouse bell went. Old Vesper kept its light alone for thirty years.', 'She asks if you have a spare umbrella. She does not need it. The rain does what she says.'] },
  { n: 'The Drowned Choir', land: 'shore', L: 90, mode: 'hold', dur: 240, new: 'colossus', par: 0, ai: { waves: { b0: 330, grow: 85, gap: 17, w: { husk: 4, howler: 1, brute: 2, moth: 2, bow: 2 } } },
    say: ['At low tide the drowned come up the beach to sing. No sound, only mouths.', 'Behind you a hill stands up. The hills have picked a side.'] },
  { n: 'Field of Fallen Bells', land: 'dunes', L: 110, bell: 5400, par: 400, ai: { w: { blade: 2, pike: 2, bow: 2, rider: 2, colossus: 1 }, haul: 6, first: 55, every: 50, inc: 1.6, cap: 64 },
    say: ['This is where he dropped the bells he could not melt. Each one is as big as a church. The sand hums at night.'] },
  { n: 'The Ashwyrm', land: 'dunes', L: 100, mode: 'boss', boss: 'wyrm', par: 400, ai: { w: { husk: 3, bow: 2, brute: 1 }, haul: 4, first: 45, every: 45, inc: 1.0, cap: 32 },
    say: ['The fire that melted the bells was alive. It is still hungry, and it has seen you.'] },
  { n: 'Gates of Quiet', land: 'quiet', L: 112, bell: 6800, par: 420, ai: { w: { husk: 2, bulwark: 2, bow: 2, howler: 2, brute: 2, moth: 2, colossus: 1 }, haul: 7, first: 50, every: 45, inc: 1.8, cap: 76, toll: 1 },
    say: ['The sun has a hole in it here. Your bell makes the only sound for a hundred miles.'] },
  { n: 'The Hollow King', land: 'quiet', L: 104, mode: 'boss', boss: 'king', par: 460, ai: { w: { husk: 3, blade: 2, bow: 2, howler: 1, brute: 1 }, haul: 5, first: 40, every: 40, inc: 1.2, cap: 42, toll: 1 },
    say: ['He wears the crown over nothing. In his hand he swings every bell he ever took, melted into one.', 'Ring louder.'], end: ['The great bell cracks, and a thousand years of evenings come out of it at once.', 'Down the whole Long Road, one after another, the towns ring back.', 'Then somebody has to pull your bell home again. It is going to take a while. Nobody minds.'] },
];

// ---- lands: colours are linear light, sun = [across, up], how thick the fog is, what falls from the sky ----
export const LANDS = {
  amber: { n: 'Amber Fields', sun: [-.36, .115], sunC: [2.6, 1.12, .36], hz: [1.05, .46, .17], zn: [.075, .12, .27], amb: [.11, .12, .19], fog: [.72, .34, .16], fd: .0085, fh: .16, cloud: .55, g0: [.1, .062, .026], g1: [.2, .13, .05], grass: [.42, .23, .06], gh: .62, gd: 1, mt: 34, wx: 'motes', wet: 0, grade: [1.04, 1, .94], key: 0, bpm: 84, trees: 'oak', mark: 'mill' },
  mill: { n: 'Burnt Mill', sun: [.3, .06], sunC: [1.5, .52, .2], hz: [.44, .16, .085], zn: [.018, .024, .055], amb: [.055, .06, .1], fog: [.28, .115, .07], fd: .013, fh: .14, cloud: .8, g0: [.045, .032, .024], g1: [.1, .06, .035], grass: [.16, .075, .03], gh: .4, gd: .6, mt: 20, wx: 'embers', wet: 0, grade: [1.05, .98, .93], key: -2, bpm: 92, trees: 'dead', mark: 'fire' },
  marsh: { n: 'Reed Marsh', sun: [.22, .22], sunC: [.72, .86, 1.02], hz: [.26, .33, .4], zn: [.03, .045, .07], amb: [.075, .095, .13], fog: [.2, .26, .32], fd: .017, fh: .12, cloud: 1.05, g0: [.03, .034, .03], g1: [.07, .072, .052], grass: [.1, .13, .06], gh: 1, gd: .8, mt: 18, wx: 'rain', wet: 1, grade: [.95, 1, 1.05], key: -4, bpm: 76, trees: 'dead', mark: 'arches', storm: 1 },
  snow: { n: 'White Pass', sun: [-.28, .15], sunC: [1.9, 1.3, .92], hz: [.72, .66, .74], zn: [.1, .2, .42], amb: [.16, .21, .33], fog: [.56, .56, .68], fd: .0105, fh: .12, cloud: .6, g0: [.36, .42, .55], g1: [.62, .67, .76], grass: [.3, .27, .22], gh: .3, gd: .22, mt: 62, wx: 'snow', wet: .12, grade: [.98, 1, 1.04], key: 3, bpm: 80, trees: 'pine', mark: 'ships', snow: 1 },
  wood: { n: 'Lantern Wood', sun: [.17, .17], sunC: [.36, .62, .92], hz: [.055, .13, .17], zn: [.006, .016, .04], amb: [.035, .06, .085], fog: [.05, .125, .15], fd: .02, fh: .1, cloud: .5, g0: [.016, .024, .02], g1: [.034, .05, .034], grass: [.03, .085, .05], gh: .55, gd: 1, mt: 14, wx: 'spores', wet: .35, grade: [.94, 1.02, 1.04], key: -5, bpm: 72, trees: 'giant', mark: 'lamps', night: 1 },
  shore: { n: 'Glass Shore', sun: [.3, .1], sunC: [2.3, 1.02, .72], hz: [.94, .46, .42], zn: [.13, .16, .36], amb: [.13, .125, .2], fog: [.62, .36, .37], fd: .0075, fh: .2, cloud: .7, g0: [.1, .08, .066], g1: [.2, .155, .115], grass: [.2, .17, .09], gh: .5, gd: .45, mt: 0, wx: 'spray', wet: .7, grade: [1.02, .98, 1.02], key: 2, bpm: 78, trees: 'none', mark: 'light', sea: 1 },
  dunes: { n: 'Fallen Bells', sun: [-.2, .13], sunC: [2.7, .92, .3], hz: [.92, .32, .12], zn: [.13, .065, .09], amb: [.13, .085, .1], fog: [.62, .24, .11], fd: .0125, fh: .17, cloud: .45, g0: [.2, .095, .045], g1: [.36, .18, .085], grass: [.24, .13, .05], gh: .35, gd: .16, mt: 24, wx: 'dust', wet: 0, grade: [1.05, .98, .92], key: -1, bpm: 88, trees: 'none', mark: 'bells' },
  quiet: { n: 'The Quiet', sun: [.05, .105], sunC: [.95, .86, 1.15], hz: [.15, .12, .2], zn: [.008, .007, .016], amb: [.05, .05, .085], fog: [.11, .09, .15], fd: .013, fh: .12, cloud: .7, g0: [.022, .02, .026], g1: [.055, .05, .06], grass: [.06, .055, .075], gh: .4, gd: .4, mt: 26, wx: 'ash', wet: .3, grade: [1, .97, 1.05], key: -6, bpm: 68, trees: 'dead', mark: 'crown', eclipse: 1 },
};

// ---- between battles ----
export const cost = l => [90, 170, 300, 480, 720][l];
export const BASE = {
  bell: { n: 'Bell bronze', d: 'A stronger bell', max: 5 }, toll: { n: 'Clapper', d: 'Toll is ready sooner and hits harder', max: 5 },
  purse: { n: 'Ember store', d: 'Start with more ember', max: 5 }, dig: { n: 'Sharp picks', d: 'Haulers bring more', max: 5 },
  camp: { n: 'Bigger camp', d: 'Room for 8 more fighters', max: 5 }, tower: { n: 'Tower bows', d: 'The bell tower shoots back', max: 5 },
};
// armour sets: metal colour, trim, extra plates, horns or crest, glow. weapons: blade colour, width, glow
export const ARMOUR = {
  road: { n: 'Road cloth', m: [.05, .045, .045], tr: [.3, .16, .06], pl: 0, cr: 0, how: '' },
  iron: { n: 'Iron coat', m: [.13, .135, .15], tr: [.34, .3, .26], pl: 1, cr: 0, price: 250, how: '' },
  stag: { n: 'Stag guard', m: [.075, .06, .045], tr: [.55, .45, .3], pl: 1, cr: 2, price: 500, how: '' },
  frost: { n: 'Frost plate', m: [.22, .28, .36], tr: [.55, .75, 1], pl: 2, cr: 1, gl: [.35, .8, 1.5], price: 900, how: '' },
  gilt: { n: 'Gilded', m: [.55, .33, .09], tr: [.95, .72, .3], pl: 2, cr: 3, how: 'Win the Silver Cup', cup: 1 },
  star: { n: 'Starfall', m: [.03, .028, .035], tr: [1, .42, .1], pl: 2, cr: 2, gl: [2.6, .9, .2], how: 'Finish the story', story: 16 },
};
export const WEAPON = {
  steel: { n: 'Plain steel', c: [.42, .43, .46], w: 1 }, broad: { n: 'Broad iron', c: [.26, .25, .26], w: 1.5, price: 200 },
  bone: { n: 'Wyrm bone', c: [.62, .55, .42], w: 1.2, price: 450 }, ice: { n: 'Black ice', c: [.3, .55, .8], w: 1.1, gl: [.3, .9, 1.8], price: 800 },
  sun: { n: 'Sun edge', c: [.9, .5, .16], w: 1.15, gl: [3, 1.25, .3], how: 'Win the Gold Cup', cup: 2 }, hush: { n: 'Hush glass', c: [.1, .06, .16], w: 1.35, gl: [1.3, .35, 2.4], how: 'Reach wave 20 in Long Night', wave: 20 },
};
export const CLOTH = { ember: ['Ember', [.33, .05, .022]], gold: ['Gold', [.55, .29, .045]], leaf: ['Leaf', [.09, .34, .1]], tide: ['Tide', [.03, .24, .5]], plum: ['Plum', [.33, .05, .36]], bone: ['Bone', [.6, .55, .46]] };

// ---- the tournament ----
export const CLANS = [
  { n: 'Reedwalkers', c: [.1, .42, .2], w: { blade: 3, bow: 3 }, p: 1 }, { n: 'House Marrow', c: [.62, .58, .5], w: { bulwark: 3, bow: 2, lamp: 1 }, p: 1.05 },
  { n: 'Salt Crows', c: [.08, .1, .16], w: { bow: 3, kite: 2, blade: 1 }, p: 1.1 }, { n: 'The Antlered', c: [.4, .2, .06], w: { rider: 3, pike: 2, blade: 1 }, p: 1.15 },
  { n: 'Red Anvil', c: [.6, .06, .04], w: { bulwark: 2, pike: 3, colossus: 1 }, p: 1.2 }, { n: 'Thunder School', c: [.2, .24, .66], w: { cantor: 2, bulwark: 2, bow: 1 }, p: 1.2 },
  { n: 'Hillfolk', c: [.34, .3, .12], w: { colossus: 2, blade: 3, lamp: 1 }, p: 1.25 },
];
export const CUPS = [{ n: 'Copper Cup', inc: .95, elv: 1, prize: 300 }, { n: 'Silver Cup', inc: 1.25, elv: 3, prize: 600 }, { n: 'Gold Cup', inc: 1.55, elv: 5, prize: 1200 }];
// gifts between waves in Lone Hero
export const GIFTS = {
  edge: ['Keener edge', 'Hit 25% harder'], heart: ['Big heart', '30% more health, and heal now'], thirst: ['Second wind', 'Each kill heals you a little'], swift: ['Quick feet', 'Move and strike 12% faster'],
  long: ['Long arms', 'Reach 20% farther'], often: ['Deep breath', 'Your special is ready 25% sooner'], friends: ['Old friends', 'Four Blades join you'], archers: ['Farm bows', 'Three Bows join you'], thorn: ['Thorn coat', 'Attackers get hurt too'],
};
