{
const C = Core, $ = id => document.getElementById(id), KEY = 'mine-idle-save', snd = k => { try { Sound[k](); } catch {} };
let S = C.fresh(), fight = null, dirty = false, queue = [], tab = 'team', amount = 1, up = false, html = '', fx = {};
const UNITS = ['', 'K', 'M', 'B', 'T']; for (const a of 'abcdefghij') for (const b of 'abcdefghijklmnopqrstuvwxyz') UNITS.push(a + b);
const fmt = n => { n = Math.floor(n); if (n < 1e4) return n.toLocaleString('en-US'); const i = Math.min(UNITS.length - 1, Math.floor(Math.log10(n) / 3 + 1e-9)), q = n / 1000 ** i; return (q >= 100 ? Math.floor(q) : q.toFixed(1)) + UNITS[i]; };
const small = n => n < 10 && n % 1 ? n.toFixed(1) : fmt(n), plus = n => `${n} crystal${n === 1 ? '' : 's'}`;
const GEM = '<svg viewBox="0 0 24 24" width="16" height="16" style="vertical-align:-2px"><path d="M12 1l8 8-8 14L4 9z" fill="#3fb59c"/><path d="M12 1l8 8-8 14z" fill="#1f7f6c"/><path d="M4 9h16L12 1z" fill="#bff5e6"/></svg>', LAMP = '<svg viewBox="0 0 24 24" width="17" height="17" style="vertical-align:-2px"><path d="M8 5h8v3H8z" fill="#8a5535"/><path d="M6 8h12v11H6z" fill="#ffd23f"/><path d="M12 10q4 4 0 8-4-4 0-8z" fill="#e8583f"/><path d="M5 19h14v3H5z" fill="#8a5535"/></svg>';

// ---- saving: this phone first, and the person's private cloud copy when the page has one ----
const good = s => s && s.v === 1 && s.lv && Number.isFinite(s.total) && Number.isFinite(s.ore);
const read = k => { try { const s = JSON.parse(localStorage.getItem(k)); return good(s) ? C.fix(s) : null; } catch { return null; } };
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
    if (snap.exists) { let r = null; try { r = JSON.parse(snap.data().json); } catch {} if (good(r) && C.newer(S, r) === r) { S = C.fix(r); begin(); } }
    cloud = ref; dirty = true; push(true);
  } catch {}
})();

// ---- the picture ----
const replay = (el, cls) => { el.classList.remove(cls); el.getBoundingClientRect(); el.classList.add(cls); };
const showArt = (id, on, fresh) => { const e = $(id); if (!e || !e.classList.contains('grow')) return; if (on && !e.classList.contains('on')) { e.classList.add('on'); if (fresh) { e.classList.add('new'); setTimeout(() => e.classList.remove('new'), 650); } } else if (!on) e.classList.remove('on'); };
const grumble = $('boss').innerHTML;
const put = (id, key, h) => { if (fx[id] !== key) { fx[id] = key; $(id).innerHTML = h; } };
const deep = () => S.layer > 0 && !up;
const town = fresh => { const d = deep(), p = C.place(S.layer);
  C.STEPS.forEach((s, i) => showArt(s.id, i <= S.step, fresh)); showArt('mole', S.lv.mole > 0, fresh); showArt('golem', S.lv.golem > 0, fresh);
  $('app').classList.toggle('won', !!S.boss && !d); $('place').textContent = d ? p.name : S.best ? 'Pumpkin Hollow' : C.STEPS[S.step].name; $('deep').setAttribute('opacity', S.gift ? .8 : .25);
  put('under', d ? 'u' + S.layer : '', d ? Deep.under(S.layer) : ''); const gem = document.querySelector('#vein .tint'); if (gem) { gem.style.fill = d ? p.c[2] : S.boss ? '#ffd86b' : ''; }
  const crew = Object.keys(Deep.HELP).filter(k => S.lv[k] > 0 && (d || k === 'bat' || k === 'goat' || k === 'ember')); put('crew', crew.join(), crew.map((k, i) => `<g class="fly ${i % 2 ? 'h2' : ''}">${Deep.HELP[k]}</g>`).join(''));
  put('hat', 'h' + S.hat, Deep.HAT[C.HATS[S.hat][1]]); put('cat', 'c' + S.cat, S.cat ? Deep.CAT : ''); $('view').hidden = !S.layer; $('view').textContent = up ? 'Go down' : 'See the village'; };
const say = t => { $('say').textContent = t; };
const pop = (x, y, t, crit) => { const p = $('pops'); if (p.childElementCount > 45) return; const e = document.createElement('span'); e.className = 'pop' + (crit ? ' crit' : ''); e.textContent = t; e.style.left = x - 14 + Math.random() * 20 + 'px'; e.style.top = y - 34 + 'px'; p.append(e); setTimeout(() => e.remove(), 800); };
const chips = (x, y, n) => { const c = deep() ? C.place(S.layer).c[2] : ''; for (let i = 0; i < n && $('pops').childElementCount < 45; i++) { const e = document.createElement('span'); e.className = 'chip' + (i % 2 ? ' r' : ''); e.style.cssText = `left:${x}px;top:${y}px;--x:${Math.random() * 130 - 65}px;--y:${Math.random() * -90 + 20}px;${c && !(i % 2) ? 'background:' + c : ''}`; $('pops').append(e); setTimeout(() => e.remove(), 600); } };
const spot = (x, y) => { const r = $('scene').getBoundingClientRect(), k = Math.max(r.width / 390, r.height / 400); return [r.width / 2 + (x - 195) * k, r.height - (400 - y) * k]; }; // from picture to screen
const shake = () => { replay($('scene'), 'shake'); };

// ---- the pages under the picture ----
const TABS = { team: ['Team', '<path d="M5 20L16 7M9 5q7-3 12 5-5-2-7 1" />'], finds: ['Finds', '<path d="M3 11q0-6 9-6t9 6v8H3zM3 12h18M10 11h4v4h-4z"/>'], shop: ['Shop', '<path d="M12 3l7 7-7 11-7-11zM5 10h14"/>'], goals: ['Goals', '<path d="M6 21V4h12l-3 4 3 4H6"/>'], lamp: ['Lantern', '<path d="M9 3h6v3H9zM7 6h10v12H7zM6 21h12M12 9q3 3 0 6-3-3 0-6z"/>'] };
const lvlText = id => { const b = C.UP[id]; if (id === 'cart') return b.text; const n = step(id), S1 = { ...S, lv: { ...S.lv, [id]: S.lv[id] + n } }; if (id === 'pick') return `Each tap: ${small(C.tap(S, 0))} to ${small(C.tap(S1, 0))}`; return S.lv[id] ? `Digs ${small(C.base(S1) - C.base(S))} more a second` : b.text; };
const step = id => amount === 'max' ? Math.max(1, C.most(S, id)) : amount;
const row = (act, n, d, e, cls = '', bar = -1) => `<button class="up ${cls}" data-a="${act}"${cls.includes('off') ? ' disabled' : ''}><span><b>${n}</b><small>${d}</small>${bar >= 0 ? `<i class="bar"><i style="width:${Math.round(Math.min(1, bar) * 100)}%"></i></i>` : ''}</span><em>${e}</em></button>`;
const ready = () => ({ goals: C.GOALS.some(g => (S.got[g.id] || 0) < g.at.length && g.of(S) >= g.at[S.got[g.id] || 0]), lamp: Object.keys(C.PERK).some(k => C.perk(S, k) < C.PERK[k].max && S.lamp >= C.perkCost(S, k)) });
const PAGE = {
  team: () => { const seenIds = Object.keys(C.UP), ids = seenIds.filter((id, i) => C.open(S, id) || i < 4 || C.open(S, seenIds[i - 1])); return `<div class="seg">${[1, 10, 'max'].map(a => `<button data-a="x:${a}" class="${amount === a ? 'on' : ''}">${a === 'max' ? 'Max' : 'Buy ' + a}</button>`).join('')}</div>` + ids.map(id => { const op = C.open(S, id), n = step(id), c = C.cost(S, id, n), next = id === 'cart' || !S.lv[id] ? '' : `<span style="opacity:.65;font-weight:500;font-size:15px"> ×2 at ${(Math.floor(S.lv[id] / 10) + 1) * 10}</span>`; return op ? row('u:' + id, C.UP[id].name + (S.lv[id] ? `, ${S.lv[id]}` : '') + next, lvlText(id), fmt(c) + (n > 1 ? `<br><small>+${n}</small>` : ''), S.ore >= c && !fight ? 'ok' : '') : row('u:' + id, 'Someone new', `Dig ${fmt(C.UP[id].at)} ore in total`, 'Soon', 'off', S.total / C.UP[id].at); }).join(''); },
  finds: () => `<p class="note">Open chests to find lost things. Each one makes all ore 10% better, and a full set makes it half as much again. Bonus now: <b>×${C.bonus(S) < 1000 ? C.bonus(S).toFixed(2) : fmt(C.bonus(S))}</b></p>` + C.SETS.map(([n, L], i) => { const deepOk = i < Math.min(6, 2 + Math.floor(S.best / 2)), have = L.filter((_, j) => S.rel[i * 4 + j]).length; return `<p class="head">${n}<small>${deepOk ? have === 4 ? 'Set complete!' : have + ' of 4' : 'Go deeper to find these'}</small></p><div class="shelf">${L.map(([t, e], j) => { const c = S.rel[i * 4 + j]; return `<button data-a="r:${i * 4 + j}" class="${c ? have === 4 ? 'set' : '' : 'no'}"><i>${e}</i>${c ? t : '?'}${c > 1 ? ` ×${c}` : ''}</button>`; }).join('')}</div>`; }).join(''),
  shop: () => `<p class="note">You have <b>${plus(S.gem)}</b>. Golden bats, chests, bosses and goals give you more.</p>` + row('s:clock', 'Old clock', 'One hour of digging, right now', GEM + ' 12', S.gem >= 12 && C.base(S) > 0 ? 'ok' : '') + row('s:ready', 'Strong coffee', 'All skills are ready again', GEM + ' 4', S.gem >= 4 ? 'ok' : '') + (S.cap < 8 ? row('s:cap', `Long shift, ${8 + 2 * S.cap} hours`, 'Helpers dig 2 hours longer while you are away', `${GEM} ${15 + 10 * S.cap}`, S.gem >= 15 + 10 * S.cap ? 'ok' : '') : row('', 'Long shift, 24 hours', 'Helpers dig all day while you are away', 'Done', 'done off')) + (S.cat ? row('', 'The mine cat', 'She brings you a crystal every 2 minutes', 'Yours', 'done off') : row('s:cat', 'The mine cat', 'Brings you a crystal every 2 minutes you play', GEM + ' 60', S.gem >= 60 ? 'ok' : '')) + `<p class="head">Hats<small>Only for looking good</small></p><div class="shelf">${C.HATS.map(([n, k, c], i) => `<button data-a="h:${i}" class="${S.hat === i ? 'on' : ''}"><svg viewBox="180 176 86 76"><ellipse cx="222" cy="250" rx="17" ry="19" fill="#f0bd92"/><path d="M203 254q-5-29 17-31 22 0 22 22-9-8-17-7-10 3-14 0-2 9-8 16z" fill="#4a2a25"/>${Deep.HAT[k]}</svg>${n}<span>${S.hats.includes(i) ? S.hat === i ? 'On' : 'Wear' : GEM + ' ' + c}</span></button>`).join('')}</div>`,
  goals: () => `<p class="note">Every goal gives crystals and makes all ore 3% better for good.</p>` + C.GOALS.map(g => { const n = S.got[g.id] || 0, v = g.of(S); if (n >= g.at.length) return row('', g.name, 'All done', 'Done', 'done off'); const t = g.at[n]; return row('g:' + g.id, g.name, `${fmt(Math.min(v, t))} of ${fmt(t)} ${g.unit}`, `${GEM} ${4 + n * 3}`, v >= t ? 'ok' : '', v / t); }).join(''),
  lamp: () => { const g = C.lamps(S); return `<p class="note">Somewhere there is always another mine that people call empty. If you follow the lantern, you leave your ore, helpers and depth behind. Treasures, crystals, hats and lanterns stay, and each lantern makes all ore 10% better forever.</p>` + (g ? row('move', 'Follow the lantern', `Start a new mine with ${g} new lantern${g === 1 ? '' : 's'}`, `${LAMP} +${g}`, 'big ok') : row('', 'Follow the lantern', S.moves ? 'Reach The Ember Vents again first' : 'Reach The Ember Vents first', `${Math.min(3, S.layer)} of 3`, 'off', S.layer / 3)) + (S.lit || g ? `<p class="head">What you learn on the way<small>${LAMP} ${S.lamp} to spend, ${S.lit} in all</small></p>` + Object.entries(C.PERK).map(([k, p]) => { const n = C.perk(S, k), c = C.perkCost(S, k); return row('p:' + k, `${p.name}, ${n} of ${p.max}`, p.text, n >= p.max ? 'Done' : `${LAMP} ${c}`, n >= p.max ? 'done off' : S.lamp >= c ? 'ok' : ''); }).join('') : ''); }
};
let bigKind = '';
const draw = force => { const now = Date.now(); $('ore').textContent = fmt(S.ore); $('rate').textContent = `${small(C.tap(S, now))} per tap, ${small(C.per(S, now))} per second`; $('gems').hidden = !S.gem && !S.n.chest; $('gems').lastChild.textContent = fmt(S.gem); $('app').classList.toggle('goldtime', C.on(S, 'gold', now));
  const h = PAGE[tab](); if (h !== html || force) { html = h; $('page').innerHTML = h; }
  const r = ready(), t = Object.entries(TABS).map(([k, [n, p]]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''} ${r[k] ? 'dot' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${p}</svg>${n}</button>`).join(''); put('tabs', t, t);
  const o = C.odds(S), p = C.place(S.layer), kind = fight ? '' : C.canEvolve(S) ? 'evolve' : S.gift ? 'boss' + S.layer + (o >= 1.05 ? 3 : o >= .55 ? 2 : 1) : '';
  if (kind !== bigKind) { bigKind = kind; const q = +kind.slice(-1);
    $('big').innerHTML = kind === 'evolve' ? '<button class="up big ok" data-a="evolve"><span><b>Your gift is changing</b><small>The stone is answering your hand</small></span><em>Evolve</em></button>'
      : kind ? `<button class="up big boss ok" data-a="fight"><span><b>${p.boss} blocks the way down</b><small>${['', 'Much too strong for now. Upgrade first', 'Close! Hit the weak spots to win', 'Your team is ready'][q]}</small></span><em>Fight</em></button>` : ''; }
  const sk = Object.entries(C.SKILL).filter(([k, s]) => S.life >= s.at); if ($('skills').childElementCount !== sk.length) $('skills').innerHTML = sk.map(([k, s]) => `<button data-k="${k}" aria-label="${s.name}">${s.icon}<i></i><b></b></button>`).join('');
  sk.forEach(([k, s], i) => { const b = $('skills').children[i], w = C.wait(S, k, now), on = C.on(S, k, now); b.className = on ? 'live' : w > 0 ? 'wait' : ''; b.children[0].style.transform = `scaleY(${on ? 0 : w / s.cd})`; const tx = on ? Math.ceil((S.sk[k] / 1000 + C.dur(S, k)) - now / 1000) + '' : w > 0 ? Math.ceil(w) + '' : ''; if (b.children[1].textContent !== tx) b.children[1].textContent = tx; }); };

const modal = (h, t, b, fn, more = [], big = '') => { queue.push([h, t, b, fn, more, big]); if (queue.length === 1) nextModal(); };
const nextModal = () => { const q = queue[0]; $('veil').hidden = !q; if (!q) return; $('mh').textContent = q[0]; $('mt').textContent = q[1]; if (q[5]) { const e = document.createElement('span'); e.className = 'em'; e.textContent = q[5]; $('mt').prepend(e); } $('mb').textContent = q[2]; $('more').replaceChildren(...q[4].map(([l, go]) => { const link = typeof go === 'string', b = document.createElement(link ? 'a' : 'button'); b.textContent = l; if (link) b.href = go; else b.onclick = () => { snd('tap'); queue.shift(); go(); nextModal(); }; return b; })); $('mb').focus({ preventScroll: true }); };
$('mb').onclick = () => { snd('tap'); const q = queue.shift(); if (q && q[3]) q[3](); nextModal(); };

// ---- playing ----
const steps = () => { let grew = false; while (C.STEPS[S.step + 1] && S.total >= C.STEPS[S.step + 1].at) { S.step++; grew = true; } if (grew) { say(C.STEPS[S.step].say); snd('good'); town(true); save(); } };
const swing = (x, y, hand) => { const crit = Math.random() < C.crit(S), n = C.tap(S) * (crit ? 5 : 1); C.dig(S, n); replay($('arm'), 'hit'); replay($('vein'), 'hit'); pop(x, y, '+' + small(n), crit); chips(x, y, crit ? 9 : S.gift ? 5 : 3); if (hand) { S.n.taps++; if (S.gift) [1, 2].forEach(i => setTimeout(() => chips(x + Math.random() * 80 - 40, y + Math.random() * 60 - 30, 2), i * 70)); if (crit) snd('coin'); else snd('dig'); } };
$('scene').addEventListener('pointerdown', e => { if (e.target.closest('button') || fight || !$('veil').hidden) return; e.preventDefault(); const r = $('scene').getBoundingClientRect(); swing(e.clientX - r.left, e.clientY - r.top, true); chestTry(.012); steps(); draw(); });
document.addEventListener('dblclick', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());
$('skills').onclick = e => { const b = e.target.closest('[data-k]'); if (!b || fight) return; const k = b.dataset.k, now = Date.now(); if (C.wait(S, k, now) > 0) { say(`${C.SKILL[k].name}: ${C.SKILL[k].text}. Ready in ${Math.ceil(C.wait(S, k, now))} seconds.`); return; } S.sk[k] = now; const [x, y] = spot(300, 350);
  if (k === 'boom') { const n = C.base(S) * 90 + C.tap(S, now) * 30; C.dig(S, n); snd('boom'); shake(); for (let i = 0; i < 4; i++) setTimeout(() => chips(x + Math.random() * 120 - 60, y + Math.random() * 80 - 40, 9), i * 60); pop(x - 60, y - 40, '+' + fmt(n), true); say('Everyone is fine. Captain Bleat would like to do it again.'); } else { snd(k === 'bell' ? 'good' : 'coin'); say(C.SKILL[k].text + '.'); } save(); steps(); draw(); };

// chests in the rock and golden bats in the air
const CHEST = '<svg viewBox="0 0 60 60"><ellipse cx="30" cy="54" rx="25" ry="4" fill="#0006"/><path d="M6 26h48v26H6z" fill="#a8622f"/><path d="M6 26q0-18 24-18t24 18z" fill="#c67c3e"/><path d="M36 8q18 2 18 18v26H40z" fill="#7a431f" opacity=".6"/><path d="M4 24h52v6H4zM12 10h6v42h-6zM42 10h6v42h-6z" fill="#ffd23f"/><path d="M24 22h12v13H24z" fill="#ffe99a"/><circle cx="30" cy="28" r="3" fill="#7a431f"/></svg>', BAT = '<svg viewBox="-50 -26 100 60"><path class="wing" d="M0 0q-20-26-44-12 10 4 10 14 10-4 14 4 8-6 20 2zM0 0q20-26 44-12-10 4-10 14-10-4-14 4-8-6-20 2z" fill="#ffc21f"/><circle r="14" cy="2" fill="#ffe36b"/><path d="M-10-6l-4-16 12 8zM10-6l4-16-12 8z" fill="#ffe36b"/><circle cx="-5" r="3.500" fill="#fff"/><circle cx="5" r="3.500" fill="#fff"/><circle cx="-4.500" cy=".5" r="2" fill="#2a1a2a"/><circle cx="5.500" cy=".5" r="2" fill="#2a1a2a"/><path d="M-4 7q4 6 8 0z" fill="#8a4a1f"/></svg>';
let chest = null, bat = null, chestAt = 25, batAt = 45, cat = 0, auto = 0;
const luck = () => 1 + .25 * C.perk(S, 'luck'), thing = (cls, h, label, fn) => { const b = document.createElement('button'); b.className = cls; b.innerHTML = h; b.setAttribute('aria-label', label); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(b); }); $('things').append(b); return b; };
const chestTry = p => { if (chest || fight || S.life < 200 || Math.random() > p * luck()) return; newChest(); };
const newChest = () => { const [x, y] = spot(70 + Math.random() * 70, 300 + Math.random() * 40); chest = thing('chest', CHEST, 'Open the chest', b => { b.remove(); chest = null; chestAt = 70 / luck(); const g = C.chest(S); snd('good'); chips(x, y, 12); if (g.ore) { pop(x, y, '+' + fmt(g.ore), true); say('The chest was full of ore.'); } else if (g.gem) { pop(x, y, `+${g.gem}`, true); say(`${plus(g.gem)}! They were wrapped in an old sock.`); } else { const [n, e] = C.thing(g.rel), set = Math.floor(g.rel / 4), full = g.isNew && [0, 1, 2, 3].every(j => S.rel[set * 4 + j]); if (g.isNew) modal(n, full ? `That completes "${C.SETS[set][0]}". All ore is half as much again!` : `Something somebody lost. All ore is 10% better.\n\n${C.SETS[set][0]}: ${[0, 1, 2, 3].filter(j => S.rel[set * 4 + j]).length} of 4`, 'Put it on the shelf', null, [], e); else { pop(x, y, n, true); say(`Another ${n.toLowerCase()}. ${S.rel[g.rel] > 5 ? 'The shelf is full of them.' : 'Ore is a little better.'}`); } } save(); draw(); }); chest.style.left = x + 'px'; chest.style.top = y + 'px'; };
const newBat = () => { const w = $('scene').clientWidth, h = $('scene').clientHeight, left = Math.random() < .5; bat = { t: 0, left, y: h * (.42 + Math.random() * .2), w, el: thing('gbat', BAT, 'Catch the golden bat', b => { b.remove(); const [x, y] = [bat.x, bat.yy]; bat = null; S.n.bat++; const g = 1 + Math.floor(Math.random() * 3), n = Math.max(C.base(S) * 60, C.tap(S, 0) * 30); S.gem += g; C.dig(S, n); snd('coin'); chips(x, y, 14); pop(x, y, '+' + fmt(n), true); say(`Got her! ${plus(g)} and a bag of ore. She will be back.`); save(); draw(); }) }; };
const around = dt => { if (fight || !$('veil').hidden) return; chestAt -= dt; batAt -= dt; if (chestAt <= 0) { chestAt = 90 / luck(); if (!chest && S.life > 200) newChest(); } if (batAt <= 0) { batAt = (70 + Math.random() * 50) / luck(); if (!bat && S.life > 800) newBat(); }
  if (bat) { bat.t += dt; const p = bat.t / 7; bat.x = (bat.left ? p : 1 - p) * (bat.w + 120) - 60; bat.yy = bat.y + Math.sin(bat.t * 3.2) * 46; bat.el.style.transform = `translate(${bat.x}px,${bat.yy}px)`; if (p > 1) { bat.el.remove(); bat = null; } }
  if (S.cat && (cat += dt) > 120) { cat = 0; S.gem++; const [x, y] = spot(262, 360); pop(x, y, '+1 crystal'); } const hand = C.perk(S, 'hand'); if (hand && (auto += dt * 2) >= 1) { auto %= 1; const [x, y] = spot(300, 340); const n = C.tap(S) * (hand - 1); if (n) C.dig(S, n); swing(x + Math.random() * 40 - 20, y, false); } };

const DO = {
  x: a => { amount = a === 'max' ? 'max' : +a; }, evolve: () => evolve(), fight: () => startFight(), move: () => follow(),
  u: id => { const first = !S.lv[id], n = step(id), was = Math.floor(S.lv[id] / 10); if (!C.buy(S, id, n)) { snd('no'); return; } snd('build'); if (first && id === 'mole') say('"Biscuit," says the mole, and points at himself. Or he is hungry. Either way, he starts digging.'); if (first && id === 'golem') say('The big rock by the path stands up and bows. It has been waiting for someone to say hello.'); if (first && C.UP[id].say) modal(C.UP[id].name, C.UP[id].say, 'Welcome');
    if (Math.floor(S.lv[id] / 10) > was && id !== 'cart') { snd('good'); say(`Level ${S.lv[id]}! ${C.UP[id].name} is now twice as good.`); } town(true); save(); },
  s: k => { const cost = { clock: 12, ready: 4, cap: 15 + 10 * S.cap, cat: 60 }[k]; if (S.gem < cost || (k === 'clock' && !C.base(S))) { snd('no'); say('You need more crystals for that.'); return; } S.gem -= cost; snd('coin'); if (k === 'clock') { const n = C.base(S) * 3600; C.dig(S, n); say(`The hands spin around. ${fmt(n)} ore, all at once.`); } if (k === 'ready') { S.sk = {}; say('Everyone is very awake now.'); } if (k === 'cap') { S.cap++; say(`Helpers now dig for ${8 + 2 * S.cap} hours while you are away.`); } if (k === 'cat') { S.cat = 1; say('She was here first. She has decided to let you stay.'); town(true); } save(); },
  h: i => { i = +i; if (!S.hats.includes(i)) { const c = C.HATS[i][2]; if (S.gem < c) { snd('no'); say('You need more crystals for that hat.'); return; } S.gem -= c; S.hats.push(i); } snd('coin'); S.hat = i; town(true); save(); },
  g: id => { const c = C.claim(S, C.GOALS.find(g => g.id === id)); if (!c) { snd('no'); return; } snd('good'); say(`Goal done. ${plus(c)} for you, and all ore is 3% better.`); save(); },
  p: k => { if (!C.learn(S, k)) { snd('no'); return; } snd('good'); say(C.PERK[k].name + ': ' + C.PERK[k].text.toLowerCase() + '.'); save(); },
  r: i => { const n = S.rel[i], [t, e] = C.thing(+i); say(n ? `${t}. You found ${n === 1 ? 'one' : n}.` : 'Nobody has found this yet. Keep opening chests.'); }
};
const press = e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled || fight || !b.dataset.a) return; const [k, v] = b.dataset.a.split(':'); DO[k](v); steps(); draw(); }; $('page').onclick = $('big').onclick = press;
$('tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; snd('tap'); tab = b.dataset.t; $('panel').scrollTop = 0; draw(); };
$('view').onclick = () => { snd('tap'); up = !up; town(false); if (up) say('Up here the baker waves at you. Everything you built is still standing.'); else say(C.place(S.layer).say); };

const evolve = () => { S.gift = 1; snd('good'); save(); town(true); modal('Echo Strike', 'You always thought your gift was "hitting rocks". Now you hear how the stone is built, and one hit rings all the way through it.\n\nTaps dig 4 times more. Helpers dig 50% faster.', 'Try it', () => say('Far below, something heavy wakes up and complains.')); };
const follow = () => { const g = C.lamps(S); modal('Follow the lantern?', `You leave this mine to your friends and walk to the next one.\n\nStarts again: ore, helpers, depth.\nStays: treasures, crystals, hats, goals, lanterns.\n\nYou get ${g} lantern${g === 1 ? '' : 's'}. That makes all ore ${g * 10}% better.`, 'Follow it', () => { C.move(S); up = false; html = ''; snd('horn'); town(false); save(); push(true); tab = 'lamp'; draw(); modal('A new empty mine', '"That mine is empty," they said, and laughed. You have heard that one before.\n\nSpend your lanterns first.', 'Dig'); }, [['Not yet', () => {}]]); };

// ---- bosses: the team fights by itself, and you can hit the weak spots ----
const startFight = () => { const p = C.place(S.layer); fight = { t: 0, max: p.hp, boss: p.hp, team: 1, hit: 0, pw: C.power(S), spot: .7, p }; if (up) { up = false; town(false); } put('boss', 'b' + S.layer, S.layer ? Deep.boss(S.layer) : grumble); if (chest) { chest.remove(); chest = null; } if (bat) { bat.el.remove(); bat = null; } $('app').classList.add('fight'); $('bars').hidden = false; $('bn').textContent = p.boss; snd('horn'); say('Your team knows what to do. Tap the glowing rings to help.'); draw(); };
const weak = f => { const [x, y] = spot(258 + Math.random() * 92, 262 + Math.random() * 90), life = Math.max(.95, 1.5 - S.layer * .04), b = thing('spot', '', 'Weak spot', () => { b.remove(); f.sp = null; if (fight !== f) return; S.n.spot++; f.combo = (f.combo || 0) + 1; const n = Math.max(f.pw * .9, f.max * .012) * Math.min(3, 1 + f.combo * .15); f.boss -= n; snd('boom'); shake(); replay($('boss'), 'hit'); pop(x, y, fmt(n), true); chips(x, y, 10); }); b.style.cssText = `left:${x}px;top:${y}px;--t:${life}s`; f.sp = { b, t: life }; };
const stepFight = dt => { const f = fight; f.t += dt; f.boss -= f.pw * dt; f.team = Math.max(0, 1 - f.t / C.FIGHT); f.hit -= dt;
  if (f.sp) { f.sp.t -= dt; if (f.sp.t <= 0) { f.sp.b.remove(); f.sp = null; f.combo = 0; } } else if ((f.spot -= dt) <= 0) { f.spot = .25 + Math.random() * .3; weak(f); }
  if (f.hit <= 0) { f.hit = .5; replay($('boss'), 'hit'); const r = $('scene').getBoundingClientRect(), x = r.width * (.68 + Math.random() * .18), y = r.height * (.6 + Math.random() * .2); pop(x, y, fmt(f.pw * .5)); chips(x, y, 4); snd('hit'); }
  $('hpB').style.transform = `scaleX(${Math.max(0, f.boss / f.max)})`; $('hpT').style.transform = `scaleX(${f.team})`;
  if (f.boss <= 0 || f.team <= 0) { const win = f.boss <= 0; if (f.sp) f.sp.b.remove(); fight = null; $('app').classList.remove('fight'); $('bars').hidden = true;
    if (win) { const [p, g] = C.beat(S), nx = C.place(S.layer); snd('good'); save(); town(true); say(nx.say); modal(`${p.boss} gives up`, `${p.win}\n\nThe way down is open: ${nx.name}. All ore is doubled, and you find ${plus(g)}.` + (S.layer === 3 && !S.moves ? '\n\nA lantern is burning on the wall. Look at the new Lantern page.' : ''), 'Go down'); }
    else { say(`Pushed back up the stairs. ${f.p.boss} had ${Math.ceil(f.boss / f.max * 100)}% strength left. Upgrade, hit more rings and try again.`); snd('lost'); }
    draw(); } };

// ---- start, clock, controls ----
const day = d => { const t = new Date(); t.setDate(t.getDate() - d); return t.toLocaleDateString('en-CA'); };
const daily = () => { if (S.life < 500) return; const g = C.gift(S, day(0), day(1)); if (g) { save(); modal(`Day ${S.streak} at the mine`, `The baker left a small bag at your door: ${plus(g)}.\n\nCome back tomorrow for ${C.GIFTS[S.streak % 7]}.`, 'How kind', () => draw(), [], '🎁'); } };
const back = () => { const a = C.away(S, Date.now()); if (a) { C.dig(S, a); modal('Welcome back', `Your helpers kept digging while you were away. They saved you ${fmt(a)} ore.`, 'Thank you', () => draw()); } };
const begin = () => { fight = null; up = false; fx = {}; html = ''; $('app').classList.remove('fight'); $('bars').hidden = true; const old = S.life > 500 && !S.v2; back(); S.v2 = 1;
  while (C.STEPS[S.step + 1] && S.total >= C.STEPS[S.step + 1].at) S.step++;
  if (old) modal('The mine goes deeper', 'There are nine new places under Old Grumble, each with its own boss.\n\nSix new helpers. Three skills. Chests with 24 lost treasures. Golden bats to catch. Hats. Goals. And one day, a lantern that leads to another mine.\n\nEverything you had is still here.', 'Let me see', null, [], '⛏️'); daily();
  save(); say(S.total ? S.layer ? C.place(S.layer).say : C.STEPS[S.step].say : C.STEPS[0].say + ' Tap the mine to dig.'); town(false); bigKind = 'x'; draw(true); };
try { if (localStorage.getItem(KEY + '-mute') === '1') { localStorage.removeItem(KEY + '-mute'); if (!Sound.isMuted()) Sound.toggleFx(); if (!Sound.noMusic()) Sound.toggleMusic(); } } catch {}
const home = /\/mine\/(index\.html)?$/.test(location.pathname);
$('menu').onclick = () => { if (fight) return; save(); snd('tap'); modal('The empty mine', `This game is saved. You dug ${fmt(S.life)} ore in ${S.moves + 1} mine${S.moves ? 's' : ''}. Deepest place: ${C.place(S.best).name}.`, 'Keep digging', null, [...(home ? [['All my games', '../']] : []), [Sound.noMusic() ? 'Turn music on' : 'Turn music off', Sound.toggleMusic], [Sound.isMuted() ? 'Turn sounds on' : 'Turn sounds off', Sound.toggleFx], ['Start over', () => modal('Erase everything?', 'Your ore, treasures, crystals and hats will be gone. You cannot undo this.', 'No, keep my mine', null, [['Yes, erase it all', () => { S = C.fresh(S.run + 1); S.v2 = 1; tab = 'team'; begin(); push(true); }]])]]); };
S = load() || S; begin();
let last = performance.now(), slow = 0, sv = 0;
const tick = now => { const dt = Math.min(1, Math.max(0, (now - last) / 1000)); last = now;
  if (fight) stepFight(dt); else if (queue.length === 0) { C.dig(S, C.per(S) * dt); around(dt); }
  slow += dt; sv += dt; if (slow > .12) { slow = 0; steps(); draw(); } if (sv > 5) { sv = 0; save(); push(); }
  requestAnimationFrame(tick); };
requestAnimationFrame(tick);
if (location.hash === '#test') window.TEST = { get S() { return S; }, set S(v) { S = v; town(false); draw(true); }, C, newBat, newChest, get fight() { return fight; }, go: v => { tab = v; draw(); }, view: v => { up = v; town(false); } };
// coming back to an old copy of this page: load the newer save instead of writing over it
const stale = () => { const d = read(KEY); return d && d.at > seen; };
addEventListener('pageshow', e => { if (e.persisted && stale()) location.reload(); }); addEventListener('pagehide', () => { if (!stale()) save(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!stale()) save(); push(true); } else if (stale()) location.reload(); else { back(); daily(); last = performance.now(); } });
}
