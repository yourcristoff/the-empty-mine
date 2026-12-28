// Copper Moon, the big journey: new worlds, wave styles, enemies, machines and prizes. Only numbers and words. sim.js reads this first.
var M2 = c => ({
  WORLD: [
    { n: 'Copper Moon', from: 0, to: 8, need: 0, t: 'Where it all began' },
    { n: 'Winterlight', from: 8, to: 12, need: 3, t: 'A world of ice under green lights' },
    { n: 'Glowmoss', from: 12, to: 16, need: 2, t: 'A jungle that shines in the dark' },
    { n: 'Ember Deep', from: 16, to: 20, need: 2, t: 'Rivers of fire. Their home' }
  ],
  // lv: how hard it is, next to the eight places of the moon
  SEC: [
    { n: 'Soft Landing', lv: 3, w: 38, h: 44, waves: 12, ore: [0, 1, 2, 3], foe: ['wolf', 'skit', 'stomp', 'moth', 'shard'], boss: [12, 'mother'], base: 8, grow: 2.8, first: 95, gap: 38, kit: { copper: 600, tin: 300, bronze: 120, coal: 60 }, t: 'Snow, silence, and paw prints that are too big.' },
    { n: 'Frozen Harbor', lv: 4, w: 46, h: 46, waves: 18, gates: 2, ore: [0, 1, 2, 3, 4], foe: ['wolf', 'stomp', 'moth', 'shard', 'split', 'bulw'], boss: [9, 'harv', 'mother'], base: 9, grow: 3.2, first: 100, gap: 38, kit: { copper: 800, tin: 400, bronze: 200, coal: 80, glass: 60 }, t: 'Two ways in, across the ice.' },
    { n: 'The White Wall', lv: 5, w: 46, h: 54, attack: 1, ore: [0, 1, 2, 3, 4], foe: ['wolf', 'shard', 'moth', 'shld', 'spit'], base: 8, grow: 2.5, first: 130, gap: 55, hp: 12000, guard: ['harv', 'mother'], kit: { copper: 1000, tin: 500, bronze: 300, glass: 120, coal: 80 }, guns: 12, t: 'They built a fort in the snow. Take it down.' },
    { n: 'Queen of Snow', lv: 6, w: 50, h: 50, waves: 20, gates: 3, ore: [0, 1, 2, 3, 4], foe: ['wolf', 'stomp', 'shard', 'moth', 'medic', 'carry', 'bulw'], boss: [10, 'queen', 'mother'], base: 11, grow: 3.4, first: 110, gap: 38, kit: { copper: 1400, tin: 800, bronze: 500, glass: 300, steel: 100, coal: 100 }, t: 'Three gates. She has been waiting for you.' },
    { n: 'First Glow', lv: 4, w: 40, h: 46, waves: 15, ore: [0, 1, 2, 3], foe: ['beetle', 'mite', 'jelly', 'stomp', 'split'], boss: [15, 'bloom'], base: 9, grow: 3.4, first: 95, gap: 38, kit: { copper: 900, tin: 500, bronze: 300, glass: 120, coal: 80 }, t: 'Everything here glows. Some of it bites.' },
    { n: 'Deep Roots', lv: 5, w: 46, h: 48, waves: 18, gates: 2, ore: [0, 1, 2, 3, 4], foe: ['beetle', 'jelly', 'mole', 'stomp', 'medic', 'ghost'], boss: [9, 'grind', 'bloom'], base: 10, grow: 3.7, first: 100, gap: 38, kit: { copper: 1100, tin: 600, bronze: 400, glass: 200, coal: 90 }, t: 'They dig. Listen to the ground.' },
    { n: 'Hollow Tree', lv: 6, w: 48, h: 56, attack: 1, ore: [0, 1, 2, 3, 4], foe: ['beetle', 'jelly', 'ghost', 'shld', 'mole', 'spit'], base: 9, grow: 2.8, first: 130, gap: 55, hp: 15000, guard: ['grind', 'bloom'], kit: { copper: 1300, tin: 700, bronze: 500, glass: 300, steel: 80, coal: 90 }, guns: 14, t: 'Their core grows inside a giant tree.' },
    { n: 'The Great Bloom', lv: 7, w: 50, h: 50, waves: 22, gates: 3, ore: [0, 1, 2, 3, 4], foe: ['beetle', 'jelly', 'split', 'mole', 'ghost', 'carry', 'jam'], boss: [11, 'queen', 'bloom'], base: 12, grow: 3.5, first: 110, gap: 38, kit: { copper: 1700, tin: 900, bronze: 700, glass: 450, steel: 150, coal: 100 }, t: 'Once in a hundred years it opens. Today.' },
    { n: 'Ash Gate', lv: 5, w: 42, h: 46, waves: 15, ore: [0, 1, 2, 3, 4], foe: ['slag', 'stomp', 'fire', 'bulw', 'split'], boss: [15, 'furnace'], base: 10, grow: 4, first: 95, gap: 38, kit: { copper: 1300, tin: 700, bronze: 500, glass: 250, steel: 80, coal: 120 }, t: 'The ground is warm. Then it is hot.' },
    { n: 'Two Rivers', lv: 6, w: 48, h: 48, waves: 20, gates: 2, ore: [0, 1, 2, 3, 4], foe: ['slag', 'fire', 'stomp', 'shld', 'bulw', 'ghost', 'jam'], boss: [10, 'grind', 'furnace'], base: 11, grow: 4, first: 100, gap: 38, kit: { copper: 1500, tin: 800, bronze: 600, glass: 350, steel: 150, coal: 120 }, t: 'Two rivers of fire, and an army on each.' },
    { n: 'The Anvil', lv: 7, w: 50, h: 50, waves: 25, gates: 3, ore: [0, 1, 2, 3, 4], foe: ['slag', 'fire', 'bulw', 'medic', 'spit', 'jam', 'bomb', 'carry'], boss: [8, 'titan', 'furnace', 'mother'], base: 12, grow: 3.4, first: 110, gap: 38, kit: { copper: 1900, tin: 1000, bronze: 800, glass: 500, steel: 250, coal: 150 }, t: 'Where all their machines are born.' },
    { n: 'The Sun Eater', lv: 8, w: 52, h: 60, attack: 1, ore: [0, 1, 2, 3, 4], foe: ['slag', 'fire', 'shld', 'ghost', 'spit', 'jam', 'bomb', 'carry'], base: 11, grow: 3, first: 160, gap: 55, hp: 18000, guard: ['furnace', 'suneater'], kit: { copper: 2400, tin: 1300, bronze: 1000, glass: 700, steel: 400, chip: 80, coal: 150 }, guns: 18, t: 'It eats stars. End it here, and every world is free.' }
  ],
  // lv: from which place on they may join a special wave. tip: said the first time you meet one
  FOE: {
    split: { n: 'Splitter', v: 4, hp: 190, sp: .8, d: 12, cd: .9, rg: 3.2, sz: .42, kids: ['mite', 4], lv: 2, tip: 'Breaks into four small ones. Mortars clean them up.' },
    shld: { n: 'Shield bearer', v: 5, hp: 260, sp: .7, d: 10, cd: 1.1, rg: 3, sz: .45, shield: 2.8, lv: 3, tip: 'Everybody near it takes half damage. A sky strike helps.' },
    medic: { n: 'Fixer', v: 4, hp: 170, sp: .8, d: 0, cd: 9, rg: 1, sz: .36, heal: 3, lv: 4, tip: 'Repairs the others. Many guns at once stop it.' },
    mole: { n: 'Digger', v: 4, hp: 230, sp: 1.1, d: 22, cd: .8, rg: 1.6, sz: .4, dig: 1, lv: 3, tip: 'Digs under your guns and comes up near the core.' },
    jam: { n: 'Jammer', v: 5, hp: 240, sp: .75, d: 0, cd: 9, rg: 3.4, sz: .4, jam: 4.2, lv: 5, tip: 'Guns near it shoot at half speed.' },
    carry: { n: 'Carrier', v: 10, hp: 640, sp: .65, d: 10, cd: .7, rg: 3, fly: 1, sz: .75, armor: 2, lays: ['mite', 3], lv: 4, tip: 'A flying box full of Swarmers. Bring it down early.' },
    ghost: { n: 'Blinker', v: 3, hp: 125, sp: 1, d: 14, cd: .6, rg: 2.8, sz: .34, blink: 1, lv: 5, tip: 'Jumps ahead when you hit it.' },
    wolf: { n: 'Ice wolf', v: 1.5, hp: 62, sp: 2, d: 12, cd: .6, rg: 1, sz: .32, lv: 9, tip: 'Fast, and always in a pack.' },
    shard: { n: 'Shardback', v: 6, hp: 500, sp: .5, d: 26, cd: 1.6, rg: 4.6, sz: .55, armor: 3, chill: 1, lv: 9, tip: 'Its ice slows the gun it hits.' },
    beetle: { n: 'Glow beetle', v: 2, hp: 120, sp: 1, d: 13, cd: .7, rg: 1.2, sz: .36, armor: 2, lv: 9, tip: 'A hard shell. Bronze and steel go through.' },
    jelly: { n: 'Floater', v: 3, hp: 150, sp: .8, d: 9, cd: .5, rg: 3, fly: 1, sz: .42, lv: 9, tip: 'It flies, slowly. Pulse guns and Arc guns reach it.' },
    slag: { n: 'Slag crawler', v: 2.5, hp: 150, sp: .8, d: 14, cd: .9, rg: 1.6, sz: .4, die: 45, armor: 2, lv: 9, tip: 'Blows up when it breaks. Stop it far away.' },
    fire: { n: 'Firebird', v: 4, hp: 170, sp: 1.8, d: 16, cd: .5, rg: 3, fly: 1, sz: .42, lv: 9, tip: 'Dives at your guns. Everything that shoots up helps.' },
    mother: { n: 'The Frost Mother', v: 34, hp: 3300, sp: .42, d: 46, cd: 1.2, rg: 5.5, area: 1.3, sz: 1.2, armor: 5, boss: 1, trick: ['ice', 'kids'], kids2: 'wolf', tip: 'She freezes your guns. Spread them out.' },
    bloom: { n: 'The Bloom', v: 38, hp: 4000, sp: .36, d: 40, cd: 1, rg: 5.5, area: 1.4, sz: 1.25, armor: 4, boss: 1, trick: ['kids', 'rain'], kids2: 'beetle', tip: 'It never comes alone.' },
    furnace: { n: 'The Furnace King', v: 42, hp: 4800, sp: .36, d: 80, cd: 1.5, rg: 6, area: 1.5, sz: 1.3, armor: 8, boss: 1, trick: ['rain', 'quake'], tip: 'Fire rains where the circles are.' },
    suneater: { n: 'The Sun Eater', v: 60, hp: 9000, sp: .32, d: 90, cd: 1.1, rg: 7, area: 1.6, sz: 1.5, armor: 8, boss: 1, trick: ['rain', 'kids', 'quake', 'ice'], kids2: 'fire', tip: 'The last one. Give it everything.' }
  },
  // the styles of a wave. g: good guns against it. f: who comes. sp, hp: how they change
  STY: {
    mix: { n: 'Mixed group', t: 'A bit of everything.', g: [] },
    swarm: { n: 'Swarm', t: 'Very many, very small. Mortars and Flamers eat them.', g: ['thump', 'flame', 'zap'], f: ['mite', 'skit', 'wolf'], k: 1.05 },
    air: { n: 'Air raid', t: 'They all fly. Pulse, Arc and Storm guns reach them.', g: ['pop', 'zap', 'storm', 'rocket', 'ray'], f: ['moth', 'bomb', 'jelly', 'fire', 'carry'] },
    rush: { n: 'Stampede', t: 'Fast, and all at the same time.', g: ['frost', 'pop', 'flame'], sp: 1.45, hp: .75, burst: 1 },
    armor: { n: 'Iron column', t: 'Few, slow and thick. Strong shots win.', g: ['thump', 'beam', 'rail', 'ray', 'storm'], f: ['bulw', 'stomp', 'shard', 'slag', 'beetle'], hp: 1.15, sp: .9 },
    siege: { n: 'Siege', t: 'They shoot from far away. Mortars and sky strikes reach them.', g: ['thump', 'rail', 'rocket'], f: ['spit', 'shld', 'stomp'], lv: 4 },
    drop: { n: 'Sky drop', t: 'Pods fall close to your base. Watch the red circles.', g: ['pop', 'zap', 'storm'], pods: 1, k: .8, lv: 1 },
    shield: { n: 'Under a shield', t: 'Break the Shield bearers first.', g: ['thump', 'beam', 'rail', 'zap'], f: ['shld', 'stomp', 'medic', 'wolf', 'beetle'], lv: 3 },
    dig: { n: 'From below', t: 'You cannot see them until they are close.', g: ['pop', 'zap', 'flame'], f: ['mole', 'mite'], lv: 3 },
    champ: { n: 'Champion', t: 'One giant, and its friends.', g: ['ray', 'beam', 'rail', 'storm'], k: .6, champ: 1 },
    meteor: { n: 'Meteor rain', t: 'Rocks fall on everybody. Every rock leaves you some ore.', g: [], k: .8, met: 1, lv: 1 }
  },
  // which styles a place uses, by how hard it is
  MENU: [['swarm', 'rush'], ['swarm', 'air', 'champ', 'drop'], ['rush', 'air', 'drop', 'meteor'], ['swarm', 'armor', 'drop', 'champ', 'dig'], ['air', 'rush', 'meteor', 'drop', 'siege'], ['armor', 'siege', 'shield', 'champ', 'meteor'], ['swarm', 'drop', 'air', 'siege', 'rush', 'dig', 'shield', 'champ', 'meteor', 'armor'], ['drop', 'shield', 'champ', 'dig', 'air', 'siege', 'rush', 'meteor'], ['drop', 'shield', 'champ', 'dig', 'air', 'siege', 'rush', 'meteor', 'armor']],
  B: {
    flame: { n: 'Flamer', z: 1, hp: 380, cost: c({ copper: 50, tin: 25 }), tab: 'defend', gun: 1, r: 3.8, cd: .14, ground: 1, air: 1, flame: 8, ammo: { 3: 8 }, per: 14, d: 'Burns everything in front of it. Very short, very strong. Loads coal.' },
    ray: { n: 'Heat ray', z: 1, hp: 340, cost: c({ bronze: 50, glass: 40 }), tab: 'defend', gun: 1, r: 8, cd: .16, ray: 5, pw: .7, air: 1, ground: 1, d: 'Gets hotter the longer it hits the same target. Made for bosses. Needs power.' },
    rail: { n: 'Rail gun', z: 2, hp: 900, cost: c({ steel: 90, chip: 40, glass: 60 }), tab: 'defend', gun: 1, r: 14, cd: 3, pw: 1.4, beam: 420, air: 1, ground: 1, d: 'One giant shot through everything, also in the air. Needs power.' },
    grav: { n: 'Gravity well', z: 1, hp: 420, cost: c({ bronze: 80, chip: 20 }), tab: 'defend', gun: 1, r: 5, aura: 1, pull: 1, pw: .8, air: 1, ground: 1, d: 'Pulls them together and holds them there. Needs power.' },
    layer: { n: 'Mine layer', z: 1, hp: 260, cost: c({ copper: 60, bronze: 25 }), tab: 'defend', r: 9, d: 'Puts mines on their way, again and again.' },
    dome: { n: 'Shield dome', z: 1, hp: 400, cost: c({ bronze: 90, glass: 90 }), tab: 'defend', r: 4.6, pw: 1, d: 'Shots at the machines under it hit the shield first. Needs power.' },
    port: { n: 'Cargo port', z: 2, hp: 420, cost: c({ copper: 120, tin: 60, bronze: 40 }), tab: 'make', d: 'A small rocket brings you what you need most, every 40 seconds.' },
    dish: { n: 'Sky dish', z: 2, hp: 360, cost: c({ bronze: 80, glass: 80, tin: 60 }), tab: 'defend', pw: .5, d: 'The sky strike charges much faster. Needs power.' }
  },
  TECH: {
    port: { pre: ['smelt'], cost: c({ copper: 250, bronze: 50 }) }, layer: { pre: ['smelt', 'thump'], cost: c({ copper: 180, bronze: 80 }) }, flame: { pre: ['burner'], cost: c({ copper: 200, coal: 60 }) }, ray: { pre: ['zap', 'kiln'], cost: c({ bronze: 180, glass: 120 }) }, dish: { pre: ['burner', 'kiln'], cost: c({ bronze: 150, glass: 120 }) }, dome: { pre: ['frost'], cost: c({ bronze: 200, glass: 180 }) }, grav: { pre: ['chips', 'frost'], cost: c({ bronze: 250, chip: 40 }) }, rail: { pre: ['beam', 'chips'], cost: c({ steel: 250, chip: 100 }) },
    sky2: { up: 1, n: 'Bigger strike', d: 'The sky strike is wider and hits 50% harder', pre: ['dish'], cost: c({ bronze: 250, glass: 200 }) }, sky3: { up: 1, n: 'Triple strike', d: 'Three beams instead of one', pre: ['sky2', 'chips'], cost: c({ steel: 150, chip: 100 }) }
  },
  // prizes for every boss. They stay with this base
  PERK: {
    dmg: { n: 'Hot barrels', d: 'All guns hit 20% harder', i: 'b:storm' }, fast: { n: 'Quick loaders', d: 'All guns shoot 15% faster', i: 'b:pop' }, dig: { n: 'Rich ground', d: 'All drills are 40% faster', i: 'b:drill2' }, core: { n: 'Second skin', d: 'Your core is 50% stronger, and new again', i: 'b:core' }, sky: { n: 'Open sky', d: 'The sky strike charges 40% faster', i: 'b:dish' }, cold: { n: 'Heavy air', d: 'All enemies are 10% slower', i: 'b:frost' }, scrap: { n: 'Scrap hunters', d: 'Three times as much copper from broken machines', i: 'u:me' }, hull: { n: 'Thick plates', d: 'All your machines are 35% stronger', i: 'b:wall3' }
  }
});
if (typeof module !== 'undefined') module.exports = M2;
