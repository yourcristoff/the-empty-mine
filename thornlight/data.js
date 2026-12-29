// Everything the game knows as words and numbers: plants, machines, halls, levels, story. No drawing in here.
// Colours: 0 plain, 1 heat, 2 cold, 3 spark. A machine glows in the colour that hurts it most.
export const COL = ['Plain', 'Heat', 'Cold', 'Spark'], LANES = 5, COLS = 8;

export const P = {
  quill: {n: 'Quill', cost: 10, cd: 4, hp: 300, c: 0, t: 'Shoots needles down its lane.', g: 'Quilled', gt: 'also shoots a needle now and then'},
  dew: {n: 'Dewcup', cost: 5, cd: 4.5, hp: 260, c: 0, t: 'Catches dew, so you can plant more.', g: 'Dewy', gt: 'also makes some dew'},
  bark: {n: 'Ironbark', cost: 6, cd: 15, hp: 2300, c: 0, t: 'Very tough. Stands in the way.', g: 'Barkclad', gt: 'three times as tough'},
  ember: {n: 'Emberpod', cost: 16, cd: 7, hp: 300, c: 1, t: 'Throws burning seeds. Melts plates.', g: 'Ember', gt: 'burns what it touches'},
  frost: {n: 'Frostfern', cost: 14, cd: 7, hp: 340, c: 2, t: 'Breathes cold at everything close by. Slows machines.', g: 'Frost', gt: 'slows what it touches'},
  volt: {n: 'Voltvine', cost: 18, cd: 7, hp: 300, c: 3, t: 'Lightning that jumps to three machines, in the next lanes too.', g: 'Volt', gt: 'its hits jump to a second machine'},
  coil: {n: 'Coilroot', cost: 13, cd: 12, hp: 420, c: 0, t: 'Grabs a machine and drags it back three tiles.', g: 'Coiled', gt: 'pushes machines back'},
  mirror: {n: 'Mirrorleaf', cost: 12, cd: 10, hp: 340, c: 0, t: 'Shots that fly through it also go down the two next lanes.', g: 'Mirrored', gt: 'also hits the two next lanes'},
  burst: {n: 'Burstcap', cost: 15, cd: 24, hp: 400, c: 0, t: 'Blows up a moment after you plant it. Only once.', g: 'Bursting', gt: 'blows up when it falls'},
  lily: {n: 'Lumen Lily', cost: 14, cd: 13, hp: 380, c: 0, t: 'Heals the plants around it, helps them grow and shows hidden machines.', g: 'Lumen', gt: 'heals itself and its neighbours'},
  moss: {n: 'Mindmoss', cost: 22, cd: 24, hp: 380, c: 0, t: 'Turns a machine around. It fights for you now.', g: 'Mind', gt: 'can turn the machine that breaks it'},
  reed: {n: 'Skyreed', cost: 17, cd: 8, hp: 300, c: 0, t: 'Seeds that find machines in every lane. Double against flyers.', g: 'Skyborn', gt: 'works a third faster'},
  lode: {n: 'Loderoot', cost: 14, cd: 15, hp: 1700, c: 0, t: 'Pulls machines from the next lanes into its own.', g: 'Lode', gt: 'its hits go straight through plates'},
  spear: {n: 'Sunspear', cost: 28, cd: 13, hp: 320, c: 1, t: 'Loads up, then burns a line through the whole lane.', g: 'Sunfed', gt: 'hits half again as hard'},
  bell: {n: 'Winterbell', cost: 24, cd: 15, hp: 340, c: 2, t: 'Rings, and machines in three lanes freeze.', g: 'Winter', gt: 'freezes close machines now and then'},
  storm: {n: 'Stormcrown', cost: 34, cd: 18, hp: 340, c: 3, t: 'Calls lightning on the strongest machine, anywhere.', g: 'Storm', gt: 'calls lightning into its lane'},
  mat: {n: 'Thornmat', cost: 9, cd: 8, hp: 900, c: 0, flat: 1, t: 'Machines walk over it and get cut. It spreads by itself.', g: 'Thorned', gt: 'cuts whatever bites it'},
  heart: {n: 'Heartwood', cost: 50, cd: 35, hp: 900, c: 0, t: 'Fires all three colours down three lanes and wakes every plant.', g: 'Heartborn', gt: 'grows up twice as fast'},
};
export const PK = Object.keys(P);

// hp, v speed in tiles a second, bite damage a second, plate extra hp that only heat melts well, shield that only spark breaks well, w how much of a wave it uses up
export const M = {
  picker: {n: 'Picker', hp: 200, v: .25, bite: 90, c: 0, w: 1, t: 'Walks and cuts. Nothing special.'},
  hauler: {n: 'Hauler', hp: 260, plate: 420, v: .21, bite: 100, c: 1, w: 2.3, t: 'Thick plates. Heat melts them.'},
  skitter: {n: 'Skitter', hp: 170, v: .5, bite: 70, c: 2, w: 1.4, t: 'Fast, and jumps over the first plant. Cold stops the jump.'},
  bubbler: {n: 'Bubbler', hp: 240, shield: 380, v: .23, bite: 90, c: 3, w: 2.4, t: 'Lives in a shield that comes back. Spark pops it.'},
  kite: {n: 'Kite', hp: 150, v: .36, bite: 0, c: 2, fly: 1, w: 1.6, t: 'Flies over your plants. Cold brings it down.'},
  mite: {n: 'Mite', hp: 48, v: .42, bite: 40, c: 0, w: .35, t: 'Tiny. Never alone.'},
  cutter: {n: 'Cutter', hp: 460, v: .22, bite: 420, c: 1, w: 2.6, t: 'Its saw goes through Ironbark in seconds.'},
  welder: {n: 'Welder', hp: 320, v: .23, bite: 50, c: 3, w: 2.4, t: 'Repairs the machines around it. Get it first.'},
  borer: {n: 'Borer', hp: 380, v: .34, bite: 130, c: 3, w: 2.4, t: 'Digs under your plants and comes up behind them. Spark reaches it below.'},
  carrier: {n: 'Carrier', hp: 820, v: .17, bite: 110, c: 1, w: 4, t: 'Full of mites. They get out when it breaks.'},
  jammer: {n: 'Jammer', hp: 380, v: .21, bite: 60, c: 3, w: 2.8, t: 'Plants near it fall asleep.'},
  lobber: {n: 'Lobber', hp: 340, v: .24, bite: 60, c: 1, w: 2.6, t: 'Stops far away and throws scrap at your plants.'},
  weaver: {n: 'Weaver', hp: 300, v: .3, bite: 90, c: 2, w: 2, t: 'Changes to the emptiest lane. Cold keeps it in place.'},
  glint: {n: 'Glint', hp: 280, v: .3, bite: 110, c: 2, w: 2.2, t: 'Hidden until it is close. A Lumen Lily or any cold shows it.'},
  siphon: {n: 'Siphon', hp: 330, v: .26, bite: 60, c: 3, w: 2.2, t: 'Drinks your dew while it walks.'},
  crusher: {n: 'Crusher', hp: 2700, v: .13, bite: 0, c: 1, big: 1, w: 9, t: 'Huge. One blow flattens a plant.'},
  tusk: {n: 'Old Tusk', hp: 7000, v: .05, bite: 0, c: 1, boss: 1, span: 1, w: 0, t: 'A digger as wide as three lanes.'},
  eclipse: {n: 'The Eclipse', hp: 8200, v: 0, bite: 0, c: 2, boss: 1, span: 1, fly: 1, w: 0, t: 'Its shadow puts plants to sleep.'},
  engine: {n: 'Engine Nine', hp: 11000, v: 0, bite: 0, c: 3, boss: 1, span: 0, w: 0, t: 'Loads up in a lane, then runs it down.'},
  levi: {n: 'Leviathan', hp: 1750, v: .3, bite: 260, c: 2, boss: 1, span: 0, w: 0, t: 'A long body that winds through every lane.'},
  foreman: {n: 'The Foreman', hp: 21000, v: .012, bite: 0, c: 1, boss: 1, span: 1, w: 0, t: 'It changes colour. Change with it.'},
};
export const MK = Object.keys(M);

export const HALLS = [
  {n: 'The Nursery', t: 'Warm glass, young leaves. The first hall.'},
  {n: 'Night Side', t: 'Dark. A sunbeam wanders over the beds: plants inside it work and grow faster.'},
  {n: 'The Switchyard', t: 'Rails cross the lanes. Machines follow them into another lane.'},
  {n: 'Glass Winter', t: 'Ice covers some beds. Heat next to it melts it. Rocks fall through the roof.'},
  {n: 'The Heart', t: 'The oldest tree in space lives here.'},
];
// w waves, b strength of the first wave, k how fast it rises, f machines, get the plant you win
const L = (n, w, b, k, f, get, o = {}) => ({n, w, b, k, f: f.split(' '), get, ...o});
export const LV = [
  L('First Shift', 4, 1, .5, 'picker', 'bark', {lanes: [2], give: 'dew quill', start: 20}),
  L('Tough Skin', 6, 1.2, .6, 'picker mite', 'ember', {lanes: [1, 2, 3], start: 20}),
  L('Plates', 7, 1.6, .6, 'picker hauler', 'frost'),
  L('Quick Feet', 8, 1.8, .65, 'picker skitter mite', 'burst', {graft: 1}),
  L('Two Colours', 9, 2, .7, 'picker hauler skitter', 'lily'),
  L('Old Tusk', 7, 2, .6, 'picker mite hauler', 'volt', {boss: 'tusk'}),
  L('Lights Out', 8, 2.4, .7, 'picker bubbler', 'coil', {sun: 1}),
  L('Wings', 9, 2.4, .75, 'picker kite skitter', 'reed', {sun: 1}),
  L('Saw Teeth', 9, 2.8, .8, 'picker cutter mite bubbler', 'mat', {sun: 1}),
  L('The Repair Crew', 9, 3, .85, 'hauler welder picker', 'mirror', {sun: 1}),
  L('Long Shadow', 10, 3.2, .85, 'kite bubbler cutter picker', 'lode', {sun: 1}),
  L('The Eclipse', 8, 3, .8, 'picker kite bubbler mite', 'spear', {boss: 'eclipse', sun: 1}),
  L('Crossing', 9, 3.4, .85, 'picker hauler skitter', 'moss', {bends: [[1, 4, 1], [3, 4, -1]]}),
  L('Underfoot', 10, 3.6, .9, 'picker borer mite', 'bell', {bends: [[0, 5, 1], [4, 5, -1]]}),
  L('Weavers', 10, 3.8, .9, 'weaver skitter picker bubbler', 'dew2', {bends: [[2, 5, -1], [1, 2, 1]]}),
  L('Cargo', 10, 4, .95, 'carrier hauler mite', 'storm', {bends: [[1, 5, -1], [3, 5, 1]], swap: 1}),
  L('All Points', 11, 4.2, .95, 'borer weaver cutter welder picker', 'slot', {bends: [[0, 5, 1], [2, 4, 1], [4, 5, -1]], swap: 1}),
  L('Engine Nine', 9, 4, .9, 'picker skitter borer mite', 'grow', {boss: 'engine', bends: [[1, 4, 1], [3, 4, -1]], swap: 1}),
  L('Cold Glass', 10, 4.6, .95, 'picker lobber skitter hauler', 'petal', {ice: [[0, 3], [1, 4], [2, 3], [3, 4], [4, 3]]}),
  L('Falling Stones', 10, 4.8, 1, 'picker kite cutter bubbler', 'seeds', {rocks: 1, ice: [[1, 2], [3, 2]]}),
  L('Quiet Ones', 11, 5, 1, 'glint picker weaver welder', 'seeds', {ice: [[0, 4], [2, 4], [4, 4]]}),
  L('Something Heavy', 11, 5.2, 1.05, 'crusher hauler mite lobber', 'heart', {rocks: 1}),
  L('Whiteout', 12, 5.4, 1.1, 'crusher glint kite cutter skitter', 'seeds', {rocks: 1, ice: [[0, 2], [1, 3], [2, 4], [3, 3], [4, 2]]}),
  L('Leviathan', 9, 5, 1, 'picker lobber glint mite', 'slot', {boss: 'levi', rocks: 1}),
  L('Thirst', 11, 5.8, 1.1, 'siphon picker bubbler weaver', 'seeds', {sun: 1}),
  L('Sleepwalkers', 11, 6, 1.15, 'jammer hauler skitter kite', 'seeds', {sun: 1, bends: [[1, 5, 1], [3, 5, -1]]}),
  L('The Wall Breaks', 12, 6.2, 1.2, 'crusher carrier cutter welder', 'seeds', {rocks: 1}),
  L('Every Colour', 12, 6.4, 1.25, 'hauler skitter bubbler borer weaver jammer', 'seeds', {bends: [[0, 5, 1], [4, 5, -1], [2, 3, 1]], swap: 1}),
  L('The Longest Night', 14, 6.6, 1.3, 'crusher siphon glint kite carrier lobber cutter', 'seeds', {sun: 1, rocks: 1}),
  L('The Foreman', 12, 6, 1.1, 'picker hauler skitter bubbler mite', 'seeds', {boss: 'foreman', sun: 1}),
];
LV.forEach((l, i) => { l.i = i; l.hall = i / 6 | 0; l.hard = 1 + Math.max(0, i - 7) * .022; });
export const GET = {dew2: 'Deep Roots: you start every level with 8 more dew.', slot: 'One more card in your hand.', grow: 'Old Soil: all plants grow a quarter faster.', petal: 'One more petal on the Seed.', seeds: 'A bag of 12 seeds.'};

// Small levels with one odd rule each
export const BONUS = [
  {n: 'Lucky Hand', t: 'You do not choose. A new free card comes every few seconds.', at: 3, rule: 'deal', w: 8, b: 1.5, k: .55, f: 'picker hauler skitter'},
  {n: 'Mite Storm', t: 'Hundreds of mites. Tap them to zap them.', at: 5, rule: 'zap', w: 9, b: 3, k: 1, f: 'mite'},
  {n: 'Graft Lab', t: 'Twelve old plants stand here. No new ones: only grafts.', at: 7, rule: 'lab', w: 8, b: 3, k: .8, f: 'picker hauler skitter bubbler'},
  {n: 'Tiny Garden', t: 'Only two columns of soil.', at: 9, rule: 'tiny', w: 8, b: 1.5, k: .42, f: 'picker hauler skitter bubbler'},
  {n: 'Fast Forward', t: 'Everything grows in seconds. The machines hurry too.', at: 11, rule: 'fast', w: 10, b: 3, k: 1, f: 'picker skitter cutter bubbler'},
  {n: 'Sky Full of Kites', t: 'They all fly.', at: 12, rule: 'none', w: 9, b: 3.4, k: 1, f: 'kite'},
  {n: 'No Dew', t: '140 dew to begin with. No more after that.', at: 14, rule: 'dry', w: 8, b: 2.4, k: .7, f: 'picker hauler skitter borer'},
  {n: 'Giants', t: 'Few machines, all of them huge.', at: 22, rule: 'giant', w: 7, b: 7, k: .8, f: 'crusher'},
  {n: 'Moving Rails', t: 'The rails change all the time.', at: 17, rule: 'rails', w: 10, b: 3.6, k: .9, f: 'picker weaver skitter hauler', bends: [[1, 5, 1], [3, 5, -1], [2, 3, 1]], swap: 1},
  {n: 'Two Bosses', t: 'Old Tusk brought a friend.', at: 24, rule: 'none', w: 7, b: 4, k: .8, f: 'picker mite hauler kite', boss: 'tusk eclipse'},
];

// Upgrades for the whole greenhouse. c is the price in seeds for each step.
export const UP = {
  start: {n: 'Rain Tank', t: 'Start each level with more dew.', s: ['+3 dew', '+6 dew', '+10 dew'], c: [6, 14, 26]},
  drip: {n: 'Drip Line', t: 'Dew comes in faster by itself.', s: ['+10%', '+20%', '+35%'], c: [8, 18, 32]},
  cards: {n: 'Quick Hands', t: 'Cards are ready again sooner.', s: ['8% sooner', '16% sooner', '25% sooner'], c: [8, 16, 28]},
  day: {n: 'Big Mirror', t: 'Daylight loads faster and burns harder.', s: ['+15%', '+30%', '+50%'], c: [8, 16, 28]},
  soil: {n: 'Rich Soil', t: 'Every plant is tougher.', s: ['+10%', '+20%', '+35%'], c: [8, 16, 28]},
  graft: {n: 'Sharp Knife', t: 'Grafts cost less dew.', s: ['15% less', '30% less', '45% less'], c: [8, 16, 28]},
  pulse: {n: 'Loud Seed', t: 'When a petal falls, the pulse hits more lanes.', s: ['1 lane more', 'every lane'], c: [14, 30]},
};
export const lvCost = l => [4, 8, 14, 22][l - 1]; // one plant from level l to l + 1, up to 5

// Things to pick in the endless night
export const BOON = {
  dmg: ['Sharp Season', 'All plants hit 15% harder.'], rate: ['Warm Wind', 'All plants work 12% faster.'], hp: ['Thick Bark', 'All plants are 25% tougher.'], dew: ['Heavy Dew', '25% more dew.'], grow: ['Long Summer', 'Plants grow 40% faster.'],
  heat: ['Red Season', 'Heat hits 30% harder.'], cold: ['Blue Season', 'Cold hits 30% harder.'], spark: ['Violet Season', 'Spark hits 30% harder.'], petal: ['New Petal', 'One petal grows back.'], day: ['Clear Sky', 'Daylight is ready now, and loads 25% faster.'], gift: ['Open Hand', '25 dew right now.'], cd: ['Light Fingers', 'Cards are ready 15% sooner.'],
};

// Who says what. W is Wren, head gardener, over the radio. M is Moss, an old garden robot. F is the Foreman.
export const WHO = {W: 'Wren, head gardener', M: 'Moss, garden robot', F: 'The Foreman', N: ''};
export const TALE = [
  [['N', 'Orchard Nine. The last garden there is, 400 kilometres above a grey world.'], ['W', 'You are the new gardener? Good. I am Wren. I am locked in the far dome, so you are my hands now.'], ['M', 'I am Moss. I carry water. There is something at the door. It is not water.']],
  [['W', 'Pickers. Salvage machines. They take dead stations apart. Somebody told them we are dead.'], ['M', 'I feel quite well.'], ['W', 'Give the plants time. They grow while they stand, and old ones hit much harder.']],
  [['W', 'These ones have plates, and an orange light. A machine glows in the colour that hurts it. Orange means heat.'], ['M', 'That is bad design. I will not tell them.']],
  [['W', 'Now the good part. Plant a card on top of another plant and you graft them. Two plants in one.'], ['M', 'She did it to my arm once. I had tomatoes until spring.']],
  [['W', 'Every plant can go on every other plant. That is over three hundred kinds. Nobody has seen them all.'], ['M', 'I have started a book. It has one page.']],
  [['M', 'Big steps in the corridor. Old steps. I know those steps.'], ['W', 'Old Tusk. It dug the holes our first trees stand in. Now it comes to pull them out.']],
  [['W', 'The Nursery holds. Now the Night Side: no lamps in there, only what the sun lets in.'], ['M', 'Follow the sunbeam. Plants like it. I like it too.']],
  [['W', 'They can fly now. Of course they can.'], ['M', 'A Skyreed finds them in every lane. I water it with respect.']],
  [['F', 'STATION NINE. YOU ARE LISTED AS SCRAP. PLEASE STOP GROWING.'], ['W', 'Who was that?'], ['M', 'That was the Foreman. We used to work together. It was always early.']],
  [['W', 'Look for the one with the violet torch. If it stays alive, everything stays alive.'], ['M', 'Repair is an honest job. It is a pity about the side they are on.']],
  [['F', 'YOUR FILE SAYS: NO LIFE SINCE THE YEAR OF THE GREY. PLEASE DO NOT ARGUE WITH THE FILE.'], ['W', 'Then the file is wrong. How do you tell a file that it is wrong?']],
  [['M', 'It is getting dark. That is not the night. Something is parked in front of the sun.'], ['W', 'Plants in its shadow sleep. Plant wide, and keep hitting it.']],
  [['W', 'The Switchyard. We moved whole trees on these rails once. Machines have to follow them.'], ['M', 'Look at the lit arrows on the floor. They tell you where everyone will go.']],
  [['W', 'Do you feel that under your feet?'], ['M', 'I have wheels. But yes.']],
  [['F', 'I HAVE COUNTED YOUR LEAVES. THE NUMBER WAS NOT ZERO. I WILL COUNT AGAIN.'], ['W', 'Did it sound unsure?'], ['M', 'It never counted twice before.']],
  [['W', 'Carriers. Do not stop when one breaks. That is when it gets busy.'], ['M', 'They pack mites like we pack seeds. Closely, and in the dark.']],
  [['W', 'They are changing the points while we work. Watch the arrows.'], ['M', 'I asked the points to stop. They said they only follow orders.']],
  [['M', 'Engine Nine. It pulled the train that brought me here. I sat in the second car.'], ['W', 'I am sorry, Moss.'], ['M', 'It was a good train. Please stand clear of the line.']],
  [['W', 'Glass Winter. The heating died in here years ago. Some beds are under ice, so put something hot next to them.'], ['M', 'My knees do not work below zero. I do not have knees. It is that cold.']],
  [['W', 'The roof is cracked. You will see a ring on the floor before a rock comes down.'], ['M', 'A plant is not quick. But an Ironbark does not need to be.']],
  [['W', 'I count six of them and see four.'], ['M', 'Glints. A Lumen Lily makes them shy.']],
  [['F', 'GARDENER. WHY DO YOU NOT STOP?'], ['W', 'Because it is alive, you old lump.'], ['F', 'THERE IS NO BOX FOR THAT ON THE FORM.']],
  [['W', 'I can see your lights from my dome. You are close now.'], ['M', 'Forty-one years since anybody opened that door for her. I have been counting too.']],
  [['M', 'The long one came through the roof. It has more than one middle.'], ['W', 'Break it piece by piece. When one part is gone the rest still moves.']],
  [['W', 'You opened my door. Look at you, soil up to the elbows. Come on, I will show you the Heart.'], ['M', 'The tree is older than all of us. It has not had a flower since the Grey.']],
  [['W', 'If the tree flowers, every sensor on this station will see it. Even the Foreman cannot file that as scrap.'], ['M', 'Then we only have to hold until it flowers. That is a normal gardening plan.']],
  [['F', 'I HAVE SENT EVERYTHING. I DO NOT KNOW WHAT ELSE TO SEND.'], ['M', 'It could send flowers.']],
  [['W', 'There is a bud. I am not joking. Top branch, left.'], ['M', 'I have looked at it for nine minutes. It is the best nine minutes.']],
  [['F', 'IF THE FILE IS WRONG, THEN WHAT HAVE I TAKEN APART, ALL THESE YEARS?'], ['W', '...'], ['M', 'Hold the hall tonight. I will talk to it in the morning.']],
  [['F', 'I WILL COME AND COUNT MYSELF.'], ['W', 'It is coming here. All of it.'], ['M', 'It changes colour when it is upset. Change with it.']],
];
export const END = [['N', 'The Foreman stands still. Above it, one flower opens, and then the whole tree.'], ['F', 'ONE. TWO. THREE. FOUR. FIVE...'], ['M', 'It is counting them.'], ['F', '...NINE HUNDRED AND TWELVE. STATION NINE: ALIVE. I AM CHANGING THE FILE.'], ['W', 'And the other machines?'], ['F', 'THEY NEED NEW WORK. DO YOU HAVE ANY?'], ['M', 'We could use help with the watering.'], ['N', 'Down on the grey world, a small green light is switched on. Then another one.']];
