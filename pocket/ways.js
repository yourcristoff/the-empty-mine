// What a kingdom can become. Only facts and numbers here; the rules are in sim.js and the pictures in ways-art.js.
var WAYS = (() => {
const LEVELS = [['Camp', 0], ['Village', 9], ['Castle town', 60], ['City', 160], ['Empire', 340], ['Sky city', 650]];
// n = name, w = who they are, good = what it does, eng = their war machine (from level 4), great = what the highest level can do once in a while
const LIST = {
  knight: { n: 'Medieval', one: 'a medieval kingdom', good: 'Armor: soldiers take 25% less damage', eng: 'catapult', great: 'charge', likes: { human: 5, dwarf: 2 }, army: ['Squire', 'Crossbow', 'Knight'] },
  magic: { n: 'Magical', one: 'a magical kingdom', good: 'Spells hit everyone close by, and people learn faster', eng: 'golem', great: 'meteor', likes: { elf: 4, human: 2, cat: 1 }, army: ['Apprentice', 'Fire mage', 'Archmage'] },
  steam: { n: 'Steam', one: 'a steam kingdom', good: 'Builds twice as fast, and makes twice the machines', eng: 'tank', great: 'bombs', likes: { dwarf: 5, human: 2 }, army: ['Mechanic', 'Rifle', 'Steam guard'] },
  forest: { n: 'Forest', one: 'a forest kingdom', good: 'Fields and trees grow better, and wounds heal', eng: 'mossbear', great: 'ents', likes: { elf: 5, cat: 1 }, army: ['Ranger', 'Archer', 'Druid'] },
  pirate: { n: 'Pirate', one: 'a pirate kingdom', good: 'Raids bring home twice as much, and boats are fast', eng: 'cannon', great: 'bombs', likes: { human: 2, cat: 3, orc: 2 }, army: ['Sailor', 'Pistol', 'Captain'], sea: 1 },
  sun: { n: 'Sun empire', one: 'a sun empire', good: 'Much more food and bigger families', eng: 'elephant', great: 'drought', likes: { cat: 5, human: 1 }, army: ['Spear', 'Sun archer', 'Sun guard'] },
  night: { n: 'Necromancer', one: 'a necromancer kingdom', good: 'Beaten enemies may get up and join their army', eng: 'bones', great: 'rise', likes: { orc: 2, elf: 1, human: 1 }, army: ['Cultist', 'Bone thrower', 'Death knight'] },
  blade: { n: 'Blade', one: 'a blade kingdom', good: 'Fast swords, and one hit in four misses them', eng: 'rockets', great: 'storm', likes: { cat: 2, human: 2, elf: 1 }, army: ['Blade', 'Longbow', 'Blade master'] },
  wild: { n: 'Beast tribe', one: 'a beast tribe', good: 'Hits harder the more it hurts, and wolves leave them alone', eng: 'mammoth', great: 'quake', likes: { orc: 6 }, army: ['Hunter', 'Spear thrower', 'Beast chief'] },
  star: { n: 'Star people', one: 'a kingdom of star people', good: 'Shields and lasers, and people learn faster', eng: 'walker', great: 'laser', likes: { elf: 1, dwarf: 1, human: 1, cat: 1 }, army: ['Trooper', 'Laser', 'Star guard'] }
};
const ENGINES = {
  catapult: { name: 'Catapult', hp: 260, dmg: 30, r: 7, cd: 3, sp: .8, shot: 'stone' }, golem: { name: 'Crystal golem', hp: 480, dmg: 26, r: 1.8, cd: 1.3, sp: .9 }, tank: { name: 'Steam tank', hp: 400, dmg: 28, r: 5, cd: 2.2, sp: 1, shot: 'ball' }, mossbear: { name: 'Moss bear', hp: 420, dmg: 24, r: 1.6, cd: 1, sp: 1.4 }, cannon: { name: 'Pirate cannon', hp: 240, dmg: 34, r: 7.5, cd: 3, sp: .9, shot: 'ball' },
  elephant: { name: 'War elephant', hp: 460, dmg: 26, r: 1.8, cd: 1.3, sp: 1.1 }, bones: { name: 'Bone giant', hp: 440, dmg: 28, r: 1.8, cd: 1.5, sp: .9 }, rockets: { name: 'Rocket cart', hp: 220, dmg: 24, r: 8, cd: 2.4, sp: 1, shot: 'rocket' }, mammoth: { name: 'Mammoth', hp: 480, dmg: 27, r: 1.8, cd: 1.4, sp: 1.1 }, walker: { name: 'Star walker', hp: 380, dmg: 30, r: 6, cd: 1.8, sp: 1.1, shot: 'laser' }
};
const GREAT = { charge: 'The great charge', meteor: 'A falling star', bombs: 'The big guns', ents: 'The forest walks', drought: 'The burning sun', rise: 'The dead get up', storm: 'The blade wind', quake: 'The ground drum', laser: 'Light from above' };
const MINDS = { fair: ['Fair', 'Fights only when things go wrong', 0], calm: ['Peaceful', 'Wants to be friends with everyone', 2.2], trade: ['Trader', 'Sends carts everywhere, hates wars', 1.2], bold: ['Warlike', 'Looks for a fight', -2.6] };
const DEALS = { land: ['Go to war for land', 'The winner takes villages'], raid: ['Send a raid', 'Steal food and wood, then go home'], serve: ['Demand that they serve', 'War until one of them kneels'], peace: ['Make peace', 'And ten years with no new war'], trade: ['Open a trade road', 'Carts bring food, wood and ideas'], ally: ['Make them allies', 'They join each other\'s wars'], wed: ['A royal wedding', 'Allies, and very good friends'], union: ['Join into one kingdom', 'The smaller one takes the bigger one\'s flag'], end: ['End the friendship', 'No alliance, no trade, some shouting'], free: ['Set them free', 'They stop serving'], lock: ['Peace for good', 'These two never fight each other again'], unlock: ['End the promise', 'They may fight again one day'] }, WARS = { free: ['Free to fight', 'They start wars when they are angry'], def: ['Only defend', 'They never attack first, but they fight back'], no: ['No wars', 'Nobody attacks them, and they attack nobody'] };
return { LEVELS, LIST, ENGINES, GREAT, MINDS, DEALS, WARS };
})();
if (typeof module !== 'undefined') module.exports = WAYS;
