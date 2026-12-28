// The five heroes: how they look, what each is good at, how they grow, and the three missions each of them has.
import {T, sin, cos, min, max, PI, hypot, floor, rnd, cl, mix, rr, small} from './world.js';
import {g} from './ctx.js'; import {nz, tn} from './sound.js'; import {makers, makeCrowd} from './people.js';
const c0 = new T.Color(), hex = (...a) => a.map(h => { c0.set(h); return [c0.r, c0.g, c0.b]; }), W1 = '#ffffff';
export const LV = [0, 60, 160, 320, 560], HERO = {
  stranger: {n: 'The Stranger', d: 'Woke up with everything at once', p: 'Awaken fills a third faster', c: null, l: {}, pw: {}, m: [
    {t: 'Up there', k: 'rings', say: ['Ines here. Do you remember the night on the roof?', 'Fly the same way again. Maybe something comes back.']},
    {t: 'Same coat, same face', k: 'rival', say: ['There is somebody else in this city like you.', 'They have been asking where you sleep.']},
    {t: 'The file', k: 'truck', say: ['Halden is moving the last papers about you tonight.', 'Stop the truck and we finally know who you were.']}]},
  runner: {n: 'The Runner', d: 'Kai carried parcels until the night of the light', p: 'Runs faster, and straight up walls', c: hex('#8a5a3c', '#a83a1c', '#16181c', '#0d0b0b', '#dcd6ca', W1, W1, '#23262b'), l: {short: 1, hair: {vol: .03, mess: 2.4, fringe: .012, side: .2, back: -.35}, arm: .98}, pw: {rush: 1.3}, st: {sp: 1.42}, need: 'Finish 3 jobs', ok: () => g.jobsDone >= 3, m: [
    {t: 'Last delivery', k: 'home', o: {far: 1}, say: ['Kai? There is a courier who is too scared to walk alone.', 'You know that job. Bring them home.']},
    {t: 'Faster than that', k: 'thief', say: ['Somebody took a bag and he is quick.', 'Not as quick as you.']},
    {t: 'No brakes, again', k: 'bus', say: ['Another bus without brakes. The same company.', 'Run, Kai. Run!']}]},
  guardian: {n: 'The Guardian', d: 'Bram built half of this city. Now he holds it up', p: 'Picks up cars by hand. Stronger fists and Shield', c: hex('#b98462', '#3a4a3a', '#22252a', '#3a2a1c', '#2a1c12', W1, W1, '#6a5232'), l: {hem: 1, wide: 1.13, arm: 1.3, hair: {vol: .006, mess: .4, back: -.35}}, size: 1.12, pw: {fist: 1.7, shield: 1.35}, st: {sp: .94, tough: .65}, need: 'Bring down 2 buildings, or reach wave 5 in a night run', ok: () => (g.ruins || 0) >= 2 || (g.best.run || 0) >= 5, m: [
    {t: 'Under the crane', k: 'crane', say: ['Bram, your old crew is under that crane.', 'You always caught things before they fell.']},
    {t: 'Hold the line', k: 'bots', o: {waves: 3, up: 3}, say: ['Three waves of machines, and people in the houses behind you.', 'Do not let them through.']},
    {t: 'What they built', k: 'smash', say: ['Halden paid for those towers with other people\'s homes.', 'You laid the stones. You may take them back.']}]},
  healer: {n: 'The Healer', d: 'Doctor Sanaa stopped counting shifts long ago', p: 'Glides when she falls. Heals everybody near', c: hex('#7a4a30', '#c9c4b8', '#2b4a48', '#0e0b0a', '#5a4632', W1, W1, '#2f6f68'), l: {f: 1, arm: .88, hair: {vol: .018, long: 1, side: .1, back: -.7}}, size: .97, pw: {heal: 1.6}, need: 'Help 4 people', ok: () => (g.healedN || 0) >= 4, m: [
    {t: 'House call', k: 'carry', say: ['Doctor, the ambulance cannot get through.', 'You will have to bring them out yourself.']},
    {t: 'Smoke', k: 'fire', say: ['There is a fire, and somebody up on the roof.', 'They asked for you by name.']},
    {t: 'Small patient', k: 'dog', say: ['This one is not a person. But she is very small and very lost.', 'I told them you would not say no.']}]},
  shadow: {n: 'The Shadow', d: 'Nobody knows the name. That is the point', p: 'Cannot be seen in the dark. Stronger Blink and Drain', c: hex('#d8b49c', '#0c0b10', '#0b0b0e', '#0a0a0c', '#08080a', W1, W1, '#1c1626'), l: {hood: 1, arm: .98, hair: {vol: .01, back: -.3}}, size: .99, pw: {drain: 1.5, blink: 1.35}, st: {blinkWait: .6}, need: 'Beat Kestrel once', ok: () => (g.rv?.n || 0) >= 1, m: [
    {t: 'Pull the plug', k: 'dark', say: ['Somebody left the Neon Quarter in the dark.', 'You like it that way. Still, turn it on. People live there.']},
    {t: 'Quiet hands', k: 'thief', say: ['A thief is out there tonight, in your dark.', 'Remind him whose it is.']},
    {t: 'Two shadows', k: 'rival', say: ['Kestrel wants to see which of you the night likes more.']}]}
};
export const HID = Object.keys(HERO);

export const makeHero = (POW, save, base) => { const {W, me, D} = g, bodies = {}; HERO.stranger.c = base; g.HERO = HERO;
  g.hx = {}; g.hm = {}; g.hopen = {stranger: 1}; for (const k of HID) { const n = v => Number.isFinite(v) ? v : 0; g.hx[k] = cl(n(save.hx?.[k]), 0, 1e6); g.hm[k] = cl(n(save.hm?.[k]), 0, 3) | 0; if (save.hopen?.[k]) g.hopen[k] = 1; } g.hero = HERO[save.hero] && g.hopen[save.hero] ? save.hero : 'stranger'; g.healedN = Number.isFinite(save.healedN) ? save.healedN : 0; g.ruins = Number.isFinite(save.ruins) ? save.ruins : 0;
  const lvOf = k => { let l = 0; LV.forEach((v, i) => { if (g.hx[k] >= v) l = i; }); return l; }; g.heroLv = (k = g.hero) => lvOf(k); g.heroIs = k => g.hero == k; g.heroPw = k => (1 + .07 * lvOf(g.hero)) * (HERO[g.hero].pw[k] || 1); g.heroSt = k => HERO[g.hero].st?.[k] || 1; g.heroSize = () => HERO[g.hero].size || 1;
  const body = k => bodies[k] ||= makeCrowd(W, makers.you(HERO[k].l), 23, 3, {double: 1});
  g.wear = k => { if (!g.hopen[k]) return; g.dropAll(); const was = bodies[g.hero]; if (was) { was.begin(); was.end(); } g.hero = k; const b = body(k); g.setBody(b, HERO[k].c.map(c => c.slice())); me.hid = 0; if (g.play) { W.ring(me.p.x, me.p.y + 1, me.p.z, .05, 26); g.title(HERO[k].n, HERO[k].p); } g.save(); };
  g.body0 = () => [body(g.hero), HERO[g.hero].c.map(c => c.slice())];
  g.checkHeroes = quiet => { for (const k of HID) if (!g.hopen[k] && HERO[k].ok()) { g.hopen[k] = 1; if (!quiet) { g.title(`${HERO[k].n} is here`, 'A new hero. Open the menu to play'); tn(.14, 1, 392, 784, 'triangle'); tn(.12, 1.2, 588, 1176, 'triangle', .14); g.save(); } return; } };
  const gain0 = g.gain; g.gain = n => { gain0(n); const a = lvOf(g.hero); g.hx[g.hero] += n; const b = lvOf(g.hero); if (b > a) { g.title(`${HERO[g.hero].n}, level ${b + 1}`, 'All powers are a little stronger'); tn(.14, .9, 440, 880, 'triangle'); } };
  g.mission = k => { const i = g.hm[k], m = HERO[k].m[i]; if (!m) return null; return {...m, i, hero: k}; };
  let ct = 0, calm = 0, gl = 0; g.heroStep = (dt, raw) => { if ((ct -= raw) <= 0) { ct = 1; g.checkHeroes(); } if (!dt) return; const h = g.hero;
    if (h == 'stranger' && g.using()) g.full = min(1, g.full + dt * .008);
    if (h == 'healer') { if (g.glide = me.air && !me.fly && !me.ride && me.v.y < -2.6 && !me.dive && !(me.swing > 0)) { me.v.y = mix(me.v.y, -2.6, min(1, dt * 9)); if (rnd() < dt * 24) W.puff({x: me.p.x + rr(-.6, .6), y: me.p.y + rr(.4, 1.6), z: me.p.z + rr(-.6, .6), s: .06, l: .9, k: 2, c: [1.2, 3, 1.8], vy: 1}); } if (g.using() && g.cur == 'heal') { if ((gl -= dt) <= 0) gl = .25; for (const b of D) if (b.k == 'man' && !b.dead && !b.held && b.well < .97 && b.p.distanceTo(me.p) < 10) { b.well = min(.98, b.well + dt * .2 * g.pw('heal')); if (gl == .25) for (let i = 0; i < 3; i++) W.puff({x: b.p.x + rr(-.4, .4), y: b.p.y + rr(-.5, .5), z: b.p.z + rr(-.4, .4), s: .08, l: .8, k: 2, c: [1.2, 3.6, 1.6], vy: 1.4}); if (b.well >= .97 && b.walk) { g.know(b, 1); g.gain(2); } } } if (me.hurtT <= 1 && me.hp < 100) me.hp = min(100, me.hp + dt * 5); } else g.glide = 0;
    if (h == 'shadow') { calm = g.using() || me.atk || me.act > .1 ? 0 : calm + raw; const dark = W.night() > .45 || W.fogT > .5, on = dark && calm > 1.4 && !me.fly; if (on && !me.hid) { tn(.1, .5, 260, 90); if (!g.seenHid) { g.seenHid = 1; g.say('Nobody can see you now. Your first hit is three times as strong'); } } if (me.hid && !on && (me.atk || g.using())) me.crit = 3; me.hid = on ? 1 : 0; if (on) for (const b of D) if ((b.k == 'bot' || b.k == 'rob') && !b.boss) b.cdn = max(b.cdn || 0, .7); if (on && rnd() < dt * 18) W.puff({x: me.p.x + rr(-.3, .3), y: me.p.y + rr(.1, 1.6), z: me.p.z + rr(-.3, .3), s: .3, gr: .7, l: .9, c: [.01, .008, .016], a: .45, vy: .4}); } else me.hid = 0; };
};
