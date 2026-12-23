{
const C = Core, $ = id => document.getElementById(id), KEY = 'mine-idle-save';
let S = C.fresh(), fight = null, muted = false, dirty = false, queue = [], started = false;
const fmt = n => { n = Math.floor(n); if (n < 1e4) return n.toLocaleString('en-US'); const u = ['', 'K', 'M', 'B', 'T'], i = Math.min(4, Math.floor(Math.log10(n) / 3)); return (n / 1000 ** i).toFixed(1) + u[i]; };
const small = n => n < 10 && n % 1 ? n.toFixed(1) : fmt(n);

// ---- saving: this phone first, and the person's private cloud copy when the page has one ----
const good = s => s && s.v === 1 && s.lv && Number.isFinite(s.total) && Number.isFinite(s.ore);
const read = k => { try { const s = JSON.parse(localStorage.getItem(k)); return good(s) ? s : null; } catch { return null; } };
const load = () => { const s = read(KEY) || read(KEY + '-backup'); if (s) try { localStorage.setItem(KEY + '-backup', JSON.stringify(s)); } catch {} return s; };
let cloud = null, busy = false, cloudAt = 0, seen = 0;
const save = () => { S.at = seen = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} dirty = true; };
const push = async force => {
  if (!cloud || busy || !dirty || (!force && Date.now() - cloudAt < 15000)) return;
  busy = true; dirty = false; cloudAt = Date.now();
  try { await cloud.set({ json: JSON.stringify(S) }); } catch { dirty = true; }
  busy = false;
};
(async () => {
  try {
    const cl = window.claude; if (!cl || !cl.use) return;
    const [db, user] = await Promise.all([cl.use('db'), cl.use('user')]); if (!db || !user) return;
    const ref = db.doc('data/users/' + await user.id() + '/save'), snap = await ref.get();
    if (snap.exists) { let r = null; try { r = JSON.parse(snap.data().json); } catch {} if (good(r) && C.newer(S, r) === r) { S = r; begin(); } }
    cloud = ref; dirty = true; push(true);
  } catch {}
})();

// ---- sound ----
let ac;
const tone = (f, d = .08, type = 'triangle', v = .12, when = 0) => {
  if (muted) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .7, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch {}
};
const chime = () => [523, 659, 784].forEach((f, i) => tone(f, .25, 'sine', .12, i * .09));

// ---- drawing ----
const replay = (el, cls) => { el.classList.remove(cls); el.getBoundingClientRect(); el.classList.add(cls); };
const showArt = (id, on, fresh) => { const e = $(id); if (!e || !e.classList.contains('grow')) return; if (on && !e.classList.contains('on')) { e.classList.add('on'); if (fresh) { e.classList.add('new'); setTimeout(() => e.classList.remove('new'), 650); } } else if (!on) e.classList.remove('on'); };
const town = fresh => { C.STEPS.forEach((s, i) => showArt(s.id, i <= S.step, fresh)); showArt('mole', S.lv.mole > 0, fresh); showArt('golem', S.lv.golem > 0, fresh); $('app').classList.toggle('won', !!S.boss); $('place').textContent = S.boss ? 'Pumpkin Hollow' : C.STEPS[S.step].name; $('deep').setAttribute('opacity', S.gift ? .8 : .25); };
const say = t => { $('say').textContent = t; };
const pop = (x, y, t, crit) => { const p = $('pops'); if (p.childElementCount > 45) return; const e = document.createElement('span'); e.className = 'pop' + (crit ? ' crit' : ''); e.textContent = t; e.style.left = x - 14 + Math.random() * 20 + 'px'; e.style.top = y - 34 + 'px'; p.append(e); setTimeout(() => e.remove(), 800); };
const chips = (x, y, n) => { for (let i = 0; i < n && $('pops').childElementCount < 45; i++) { const e = document.createElement('span'); e.className = 'chip' + (i % 2 ? ' r' : ''); e.style.cssText = `left:${x}px;top:${y}px;--x:${Math.random() * 130 - 65}px;--y:${Math.random() * -90 + 20}px`; $('pops').append(e); setTimeout(() => e.remove(), 600); } };

const lvlText = id => { const S1 = { ...S, lv: { ...S.lv, [id]: S.lv[id] + 1 } };
  if (id === 'pick') return `Each tap: ${small(C.tap(S))} to ${small(C.tap(S1))}`;
  if (id === 'cart') return C.UP.cart.text;
  return S.lv[id] ? `Digs ${small(C.per(S1) - C.per(S))} more every second` : C.UP[id].text; };
$('ups').innerHTML = Object.keys(C.UP).map(id => `<button class="up" id="u-${id}"><span><b></b><small></small></span><em></em></button>`).join('');
$('big').innerHTML = '';
let bigKind = '';
const draw = () => {
  $('ore').textContent = fmt(S.ore); $('rate').textContent = `${small(C.tap(S))} per tap, ${small(C.per(S))} per second`;
  for (const id in C.UP) { const b = $('u-' + id), op = C.open(S, id), [n, d] = [b.querySelector('b'), b.querySelector('small')], e = b.querySelector('em');
    const set = (el, t) => { if (el.textContent !== t) el.textContent = t; };
    set(n, op ? C.UP[id].name + (S.lv[id] ? `, level ${S.lv[id]}` : '') : 'Someone new'); set(d, op ? lvlText(id) : `Dig ${fmt(C.UP[id].at)} ore in total`); set(e, op ? fmt(C.cost(S, id)) : 'Soon');
    b.disabled = !op; b.classList.toggle('ok', op && S.ore >= C.cost(S, id) && !fight); }
  const o = C.odds(S), kind = fight ? '' : C.canEvolve(S) ? 'evolve' : S.gift && !S.boss ? 'boss' + (o >= 1.05 ? 3 : o >= .8 ? 2 : 1) : '';
  if (kind !== bigKind) { bigKind = kind;
    $('big').innerHTML = kind === 'evolve' ? '<button class="up big ok" id="evo"><span><b>Your gift is changing</b><small>The stone is answering your hand</small></span><em>Evolve</em></button>'
      : kind ? `<button class="up big boss ok" id="go"><span><b>Old Grumble blocks the deep tunnel</b><small>${['', 'He looks much too strong. Upgrade first', 'It would be very close', 'Your team is ready'][+kind[4]]}</small></span><em>Fight</em></button>` : '';
    if ($('evo')) $('evo').onclick = evolve; if ($('go')) $('go').onclick = startFight; }
};

const modal = (h, t, b, fn, more = []) => { queue.push([h, t, b, fn, more]); if (queue.length === 1) nextModal(); };
const nextModal = () => { const q = queue[0]; $('veil').hidden = !q; if (!q) return; $('mh').textContent = q[0]; $('mt').textContent = q[1]; $('mb').textContent = q[2]; $('more').replaceChildren(...q[4].map(([l, go]) => { const link = typeof go === 'string', b = document.createElement(link ? 'a' : 'button'); b.textContent = l; if (link) b.href = go; else b.onclick = () => { queue.shift(); go(); nextModal(); }; return b; })); $('mb').focus({ preventScroll: true }); };
$('mb').onclick = () => { const q = queue.shift(); if (q && q[3]) q[3](); nextModal(); };

// ---- playing ----
const steps = () => { let up = false; while (C.STEPS[S.step + 1] && S.total >= C.STEPS[S.step + 1].at) { S.step++; up = true; } if (up) { say(C.STEPS[S.step].say); chime(); town(true); save(); } };
$('scene').addEventListener('pointerdown', e => {
  if (e.target.closest('#snd') || fight || !$('veil').hidden) return;
  e.preventDefault();
  const r = $('scene').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, crit = Math.random() < .06, n = C.tap(S) * (crit ? 5 : 1);
  C.dig(S, n); replay($('arm'), 'hit'); replay($('vein'), 'hit'); pop(x, y, '+' + small(n), crit); chips(x, y, crit ? 9 : S.gift ? 5 : 3);
  if (S.gift) [1, 2].forEach(i => setTimeout(() => chips(x + Math.random() * 80 - 40, y + Math.random() * 60 - 30, 2), i * 70));
  tone(crit ? 880 : 420 + Math.random() * 90, crit ? .18 : .07); steps(); draw();
});
document.addEventListener('dblclick', e => e.preventDefault());
for (const id in C.UP) $('u-' + id).onclick = () => { if (fight) return; const first = !S.lv[id];
  if (!C.buy(S, id)) { tone(160, .08, 'sine', .08); return; }
  tone(620, .1); if (first && id === 'mole') say('"Biscuit," says the mole, and points at himself. Or he is hungry. Either way, he starts digging.');
  if (first && id === 'golem') say('The big rock by the path stands up and bows. It has been waiting for someone to say hello.');
  if (S.lv[id] % 10 === 0 && id !== 'cart') { chime(); say(`Level ${S.lv[id]}! ${C.UP[id].name} is now twice as good.`); }
  town(true); save(); draw(); };

const evolve = () => { S.gift = 1; chime(); save(); town(true); draw();
  modal('Echo Strike', 'You always thought your gift was "hitting rocks". Now you hear how the stone is built, and one hit rings all the way through it.\n\nTaps dig 4 times more. Helpers dig 50% faster.', 'Try it', () => say('Far below, something heavy wakes up and complains.')); };

const startFight = () => { fight = { t: 0, boss: C.BOSS_HP, team: 1, hit: 0, pw: C.power(S) }; $('app').classList.add('fight'); $('bars').hidden = false; say('Your team knows what to do. Hold on and watch.'); draw(); };
const stepFight = dt => { const f = fight; f.t += dt; f.boss -= f.pw * dt; f.team = Math.max(0, 1 - f.t / C.FIGHT); f.hit -= dt;
  if (f.hit <= 0) { f.hit = .5; replay($('boss'), 'hit'); const r = $('scene').getBoundingClientRect(), x = r.width * (.68 + Math.random() * .18), y = r.height * (.6 + Math.random() * .2); pop(x, y, fmt(f.pw * .5)); chips(x, y, 4); tone(200 + Math.random() * 60, .12, 'square', .05); }
  $('hpB').style.transform = `scaleX(${Math.max(0, f.boss / C.BOSS_HP)})`; $('hpT').style.transform = `scaleX(${f.team})`;
  if (f.boss <= 0 || f.team <= 0) { const win = f.boss <= 0; fight = null; $('app').classList.remove('fight'); $('bars').hidden = true;
    if (win) { S.boss = 1; chime(); save(); town(true); say('Old Grumble sits by the fire now. He tells terrible jokes, and the children love him.');
      modal('Old Grumble gives up', 'He was only guarding the tunnel because nobody ever invited him upstairs. Pebble hands him a pumpkin.\n\nThe deep tunnel is open, and it is full of gold. All ore is doubled.\n\nThis is the end of the test. You can keep digging as long as you like.', 'Keep digging'); }
    else { say(`He yawns and pushes you back up the stairs. He had ${Math.ceil(f.boss / C.BOSS_HP * 100)}% of his strength left. Upgrade and try again.`); tone(140, .4, 'sine'); }
    draw(); } };

// ---- start, clock, controls ----
const begin = () => { const away = C.away(S, Date.now()); fight = null; $('app').classList.remove('fight'); $('bars').hidden = true;
  if (away > 0) { C.dig(S, away); modal('Welcome back', `Your helpers kept digging while you were away. They saved you ${fmt(away)} ore.`, 'Thank you'); }
  while (C.STEPS[S.step + 1] && S.total >= C.STEPS[S.step + 1].at) S.step++;
  save(); say(S.total ? C.STEPS[S.step].say : C.STEPS[0].say + ' Tap the mine to dig.'); town(false); bigKind = 'x'; draw(); };
const icon = () => { $('snd').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${muted ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 9q2 3 0 6M20 7q3 5 0 10"/>'}</svg>`; $('snd').setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off'); };
try { muted = localStorage.getItem(KEY + '-mute') === '1'; } catch {}
icon(); const sound = () => { muted = !muted; try { localStorage.setItem(KEY + '-mute', muted ? '1' : '0'); } catch {} icon(); }; $('snd').onclick = sound;
let sure = 0;
const home = /\/mine\/(index\.html)?$/.test(location.pathname);
$('menu').onclick = () => { save(); modal('The empty mine', 'This game is saved. Your helpers keep digging while you are away.', 'Keep digging', null, [...(home ? [['Go to Pumpkin Hollow', '../']] : []), [muted ? 'Turn sound on' : 'Turn sound off', sound]]); };
$('reset').onclick = () => { if (Date.now() - sure > 4000) { sure = Date.now(); $('reset').textContent = 'Tap again to erase everything'; setTimeout(() => $('reset').textContent = 'Start over', 4000); return; } sure = 0; S = C.fresh(S.run + 1); $('reset').textContent = 'Start over'; begin(); push(true); };
S = load() || S; begin();
let last = performance.now(), slow = 0, sv = 0;
const tick = now => { const dt = Math.min(1, (now - last) / 1000); last = now;
  if (fight) stepFight(dt); else if (queue.length === 0) C.dig(S, C.per(S) * dt);
  slow += dt; sv += dt; if (slow > .1) { slow = 0; steps(); draw(); } if (sv > 5) { sv = 0; save(); push(); }
  requestAnimationFrame(tick); };
requestAnimationFrame(tick);
// coming back to an old copy of this page: load the newer save instead of writing over it
const stale = () => { const d = read(KEY); return d && d.at > seen; };
addEventListener('pageshow', e => { if (e.persisted && stale()) location.reload(); }); addEventListener('pagehide', () => { if (!stale()) save(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!stale()) save(); push(true); } else if (stale()) location.reload(); else { const a = C.away(S, Date.now()); if (a) { C.dig(S, a); modal('Welcome back', `Your helpers kept digging while you were away. They saved you ${fmt(a)} ore.`, 'Thank you'); } last = performance.now(); } });
}
