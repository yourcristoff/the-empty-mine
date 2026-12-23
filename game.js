{
const $ = i => document.getElementById(i), KEY = 'pumpkin-hollow-save', inClaude = !!window.claude;
let S, P, R = null, mode = '', sel = '', start = '', dirty = true, rates = {}, queue = [], unsaved = false, sure = 0;
const f = n => { n = Math.floor(n + 1e-6); if (n < 1e4) return n.toLocaleString('en-US'); const i = Math.min(4, Math.floor(Math.log10(n) / 3)); return (n / 1000 ** i).toFixed(1) + ['', 'K', 'M', 'B', 'T'][i]; };
const f1 = n => Math.abs(n) >= 10 ? f(n) : (Math.round(n * 10) / 10).toString(), ico = r => `<svg aria-hidden="true"><use href="#i-${r}"/></svg>`;
const costs = c => `<span class="cost">${Object.keys(c).map(r => `<span class="${S.res[r] >= c[r] ? '' : 'lack'}">${ico(r)}${f(c[r])}</span>`).join('')}</span>`;

// ---- saving: this phone, plus the person's private cloud copy when opened inside Claude ----
const good = s => s && s.v === 1 && s.res && s.b && s.cit && Number.isFinite(s.time) && Object.keys(K.RES).every(r => Number.isFinite(s.res[r])) && Object.keys(s.b).every(k => K.LAND[k] && Object.hasOwn(K.B, s.b[k].k)) && Object.keys(s.cit).every(c => Object.hasOwn(K.C, c));
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const save = () => { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} unsaved = true; };
let cloud = null, busy = false, cAt = 0;
const push = async now => { if (!cloud || busy || !unsaved || (!now && Date.now() - cAt < 20000)) return; busy = true; unsaved = false; cAt = Date.now(); try { await cloud.set({ json: JSON.stringify(S) }); } catch { unsaved = true; } busy = false; };
(async () => { try { if (!inClaude || !claude.use) return; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return; const ref = db.doc('data/users/' + await user.id() + '/kingdom'), sn = await ref.get(); if (sn.exists) { let o = null; try { o = JSON.parse(sn.data().json); } catch {} if (good(o) && K.newer(S, o) === o) { S = o; begin(); } } cloud = ref; push(true); } catch {} })();

let tt; const toast = t => { $('toast').textContent = t; $('toast').style.bottom = innerHeight - $('panel').getBoundingClientRect().top + 14 + 'px'; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2600); };
const pop = (x, y, r, n) => { if ($('pops').childElementCount > 30) return; const e = document.createElement('span'); e.className = 'pop'; e.innerHTML = (r ? ico(r) : '') + n; e.style.left = x - 20 + Math.random() * 16 + 'px'; e.style.top = y - 34 + 'px'; $('pops').append(e); setTimeout(() => e.remove(), 900); };
const popAt = (k, r, n) => pop(...World.tileScreen(k), r, n);
const modal = (h, t, btns) => { queue.push([h, t, btns]); if (queue.length === 1) nextM(); };
const nextM = () => { const q = queue[0]; $('veil').hidden = !q; if (!q) return; $('mh').textContent = q[0]; $('mt').textContent = q[1]; $('mb').replaceChildren(...q[2].map(([l, fn, main]) => { const b = document.createElement(typeof fn === 'string' ? 'a' : 'button'); b.textContent = l; if (main) b.className = 'main'; if (typeof fn === 'string') b.href = fn; else b.onclick = () => { queue.shift(); if (fn) fn(); nextM(); }; return b; })); };

const change = () => { P = K.plan(S); World.sync(S, P); dirty = true; marks(); save(); };
const marks = () => World.show(mode ? Object.keys(K.LAND).filter(k => K.fits(S, mode, k)).map(k => { const nb = K.B[mode].near; const g = nb ? K.near(k).filter(n => K.open(S, n) && (S.b[n] ? S.b[n].k : K.LAND[n]) === nb[0]).length : 0; return [k, g ? 0xffe28a : 0xffffff]; }).concat(start ? [[start, 0xff7a4a]] : []) : sel && sel !== '0,0' ? [[sel, 0xffe28a]] : []);

// ---- the bottom panel ----
const cards = () => { const q = K.QUESTS[S.quest]; return `<div class="row" id="cards">${Object.keys(K.B).map(k => { const c = K.cost(S, k); return `<button class="card${mode === k ? ' on' : ''}${K.can(S, c) ? '' : ' no'}" data-a="mode" data-v="${k}"><span>${K.B[k].name}</span>${costs(c)}</button>`; }).join('')}</div>${mode ? `<div class="in top" style="display:flex;padding-top:9px"><p>${K.B[mode].text}</p><button class="plain" data-a="mode" data-v="">Done</button></div>` : ''}`; };
const crew = k => { const b = S.b[k], L = Object.keys(S.cit).sort((x, y) => K.C[y].best.includes(b.k) - K.C[x].best.includes(b.k)); if (!L.length) return ''; return `<div class="crew">${L.map(c => { const best = K.C[c].best.includes(b.k), on = S.cit[c] === k; return `<button data-a="cit" data-v="${c}" class="${on ? 'on' : best ? 'best' : ''}">${K.C[c].name}<small>${on ? 'Works here' : (best ? 'Double here' : '40% more') + (S.cit[c] ? ', busy' : '')}</small></button>`; }).join('')}</div>`; };
const way = k => { const L = K.route(S, k, '0,0'); return L && L.length ? `<button class="go" data-a="join">Join it to the hall ${costs({ gold: L.length * K.B.road.cost.gold })}</button>` : ''; };
const info = k => { const b = S.b[k], B = K.B[b.k], m = P.make[k], L = [];
  if (m) { if (!m.joined) L.push(`<p class="warn">No road to the hall, so nothing gets delivered.</p>${way(k)}`); else { L.push(`<p>Makes ${f1(m.rate)} ${K.RES[m.res].toLowerCase()} a second${m.helps ? `, with help from ${m.helps} ${{ forest: 'forest', mountain: 'mountain', farm: 'farm', home: 'home', mine: 'mine', smithy: 'smithy' }[B.near[0]]}${m.helps > 1 ? (B.near[0] === 'smithy' ? '' : 's') : ''} next door` : ''}.</p>`);
      if (P.hungry) L.push('<p class="warn">Everyone is hungry. Build more farms.</p>'); else if (B.jobs && P.work < 1) L.push(`<p class="warn">Not enough people: ${P.people} for ${P.jobs} jobs. Build homes.</p>`); else if (B.use && m.now < m.rate * .5 && S.res[m.res] < K.cap(S) - 1) L.push(`<p class="warn">Waiting for ${Object.keys(B.use).filter(r => S.res[r] < 1).map(r => K.RES[r].toLowerCase()).join(' and ') || 'materials'}.</p>`); else if (m.res !== 'gold' && S.res[m.res] >= K.cap(S) - 1) L.push('<p class="warn">Storage is full. Raise the hall for more room.</p>'); } }
  if (b.k === 'tower') L.push(`<p>Hits for ${f1(B.dmg * Math.pow(1.6, b.lv - 1) * K.gift(S, k))}. ${S.res.arrows < 1 ? 'No arrows, so it throws small rocks.' : f(S.res.arrows) + ' arrows ready.'}</p>`);
  if (b.k === 'road') L.push(`<p>${B.text}</p>`);
  const max = b.lv >= K.MAXLV, c = K.upCost(S, k), road = b.k === 'road';
  return `<div class="in"><div class="top"><h3>${B.name}${road ? '' : ', level ' + b.lv}</h3><button class="x" data-a="close" aria-label="Close">×</button></div>${L.join('')}${road ? '' : crew(k)}<div class="btns">${road ? '<span></span>' : max ? '<button class="go" disabled>Top level</button>' : `<button class="go" data-a="up">Upgrade ${costs(c)}</button>`}<button class="plain" data-a="rm">${Date.now() - sure < 3000 ? 'Sure?' : 'Remove'}</button></div></div>`; };
const hallInfo = () => { const n = K.HALL[S.hall + 1]; return `<div class="in"><div class="top"><h3>${K.HALL[S.hall].name}</h3><button class="x" data-a="close" aria-label="Close">×</button></div><p>${P.people} people, ${P.jobs} jobs. Holds ${f(K.cap(S))} of each good.</p>${n ? `<p>A ${n.name.toLowerCase()} opens new land, holds ${f(n.store)} and makes every tap stronger.</p><button class="go" data-a="hall">Raise to ${n.name.toLowerCase()} ${costs(n.cost)}</button>` : '<p>The grandest castle in the valley. For now.</p>'}</div>`; };
let html = ''; const panel = force => { const h = sel === '0,0' ? hallInfo() : sel && S.b[sel] ? info(sel) : cards(); if (h === html && !force) return; html = h; const row = $('cards'), crewEl = $('panel').querySelector('.crew'), x = row ? row.scrollLeft : crewEl ? crewEl.scrollLeft : 0; $('panel').innerHTML = h; const n = $('cards') || $('panel').querySelector('.crew'); if (n) n.scrollLeft = x; };
let down = false; $('panel').addEventListener('pointerdown', () => { down = true; }); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => { down = false; }, 60));
$('panel').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const { a, v } = b.dataset;
  if (a === 'mode') { mode = mode === v ? '' : v; sel = start = ''; Sound.tap(); if (mode) toast(mode === 'road' ? 'Tap the first tile, then the second one' : K.B[mode].must ? 'Tap a bright tile next to a mountain' : 'Tap a bright tile. Yellow ones are best'); }
  if (a === 'close') sel = '';
  if (a === 'up') { if (K.upgrade(S, sel)) { Sound.good(); World.shake(sel); change(); } else { Sound.no(); toast('Not enough yet'); } }
  if (a === 'rm') { if (Date.now() - sure < 3000) { sure = 0; K.remove(S, sel); sel = ''; Sound.road(); change(); } else sure = Date.now(); }
  if (a === 'join') join(sel, '0,0');
  if (a === 'cit') { K.assign(S, v, S.cit[v] === sel ? '' : sel); Sound.good(); change(); }
  if (a === 'hall') { if (K.upHall(S)) { Sound.good(); sel = ''; change(); World.fit(S); modal(K.HALL[S.hall].name, 'The whole valley can see your walls now. New land is open around you, and your stores are bigger.', [['Look around', null, 1]]); } else { Sound.no(); toast('Not enough yet'); } }
  marks(); panel(true); });

// ---- touching the world ----
const roadTap = k => { if (!start) { if (k !== '0,0' && !S.b[k] && !K.fits(S, 'road', k)) { toast('Roads cannot start there'); Sound.no(); return; } start = k; Sound.tap(); toast('Now tap where the road should go'); marks(); return; }
  if (join(start, k)) start = k; marks(); };
const join = (a, b) => { const L = K.route(S, a, b); if (!L) { toast('There is no way through. Try another tile'); Sound.no(); return false; } if (!L.length) { toast('These are already joined'); return true; }
  if (!K.pave(S, L)) { toast(`That road needs ${f(L.length * K.B.road.cost.gold)} gold`); Sound.no(); return false; } Sound.road(); change(); toast(`Road built for ${f(L.length * K.B.road.cost.gold)} gold`); return true; };
const place = k => { if (!K.fits(S, mode, k)) { if (mode !== 'road') toast(K.LAND[k] !== 'grass' || !K.open(S, k) ? 'You can only build on open grass' : S.b[k] ? 'Something is already here' : 'A mine must touch a mountain'); return; }
  if (!K.build(S, mode, k)) { toast('Not enough ' + Object.entries(K.cost(S, mode)).filter(([r, n]) => S.res[r] < n).map(([r]) => K.RES[r].toLowerCase()).join(' and ')); Sound.no(); return; }
  mode === 'road' ? Sound.road() : Sound.build(); const was = mode; change(); if (was !== 'road') { mode = ''; if (!(k in P.d) && was !== 'tower') { sel = k; toast('Built! Now join it to the hall'); } marks(); panel(true); } };
const touch = (x, y) => { if (R) { const e = World.foeAt(x, y); if (e) { K.strike(S, R, e); pop(x, y, '', 'Hit'); Sound.hit(); return; } }
  if (mode) { const k = World.groundAt(x, y); if (K.LAND[k] && (K.open(S, k) || k === '0,0')) mode === 'road' ? roadTap(k) : place(k); return; }
  const k = World.tileAt(x, y); if (!k) { sel = ''; panel(); marks(); return; }
  if (k === '0,0' || S.b[k]) { sel = sel === k ? '' : k; Sound.tap(); marks(); panel(true); return; }
  const t = K.LAND[k]; if (t === 'mountain' || t === 'forest') { const r = t === 'mountain' ? 'ore' : 'wood', lucky = Math.random() < .02, n = Math.min(K.tap(S), K.cap(S) - S.res[r]); if (n < 1) { toast('Storage is full. Raise the hall for more room'); return; } S.res[r] += n; if (r === 'ore') S.taps++; World.shake(k); pop(x, y, r, '+' + n); r === 'ore' ? Sound.dig() : Sound.chop(); if (lucky) { const g = 15 * K.tap(S); S.res.gold += g; pop(x, y - 30, 'gold', '+' + g); Sound.good(); toast('You found something shiny'); } sel = ''; dirty = true; return; }
  sel = ''; marks(); panel(true); };
const cv = $('c'), F = new Map(); let moved = 0, pinch = null, paint = '';
cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch {} F.set(e.pointerId, [e.clientX, e.clientY]); if (F.size === 1) { moved = 0; paint = mode === 'road' ? 'on' : ''; } else paint = ''; pinch = null; });
cv.addEventListener('pointermove', e => { const p = F.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (F.size === 2) { const [a, b] = [...F.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), w = Math.atan2(b[1] - a[1], b[0] - a[0]); if (pinch) { World.zoom(pinch[0] / d); let t = w - pinch[1]; if (t > Math.PI) t -= 2 * Math.PI; if (t < -Math.PI) t += 2 * Math.PI; World.turn(t); } pinch = [d, w]; moved = 99; return; }
  if (paint) { if (moved > 8) { const k = World.groundAt(e.clientX, e.clientY); if (k !== paint) { paint = k; start = ''; if (K.fits(S, 'road', k)) place(k); } } } else if (moved > 8) { if (e.buttons === 2) World.turn(dx * .008); else World.pan(dx, dy); } });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { const p = F.get(e.pointerId); F.delete(e.pointerId); pinch = null; if (p && n === 'pointerup' && moved <= 8 && !F.size) touch(e.clientX, e.clientY); });
cv.addEventListener('wheel', e => { e.preventDefault(); World.zoom(1 + e.deltaY * .001); }, { passive: false }); cv.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());

// ---- raids ----
const startRaid = () => { if (R) return; R = K.raid(S); World.night(1); document.body.classList.add('night'); mode = ''; marks(); Sound.night(1); Sound.horn(); toast(R.L.some(e => e.boss) ? 'A troll is coming. Your towers will do the work' : 'Raiders are coming. Your towers will shoot by themselves'); dirty = true; };
const endRaid = () => { const r = R, x = K.raidEnd(S, r); World.raidClear(); World.night(0); Sound.night(0); document.body.classList.remove('night'); R = null; change();
  if (r.over === 'lost') { Sound.lost(); modal('They got through', `They grabbed ${f(x.gold)} gold and ${f(x.food)} food and ran off laughing. Nobody is hurt.\n\nMore towers near the hall, better levels and plenty of arrows will stop them next time.`, [['Get ready', null, 1]]); return; }
  Sound.good(); Sound.coin(); popAt('0,0', 'gold', '+' + f(x.gold)); if (x.join) { const c = K.C[x.join]; modal(`${c.name} wants to stay`, `${c.say}\n\nGift: ${c.gift.toLowerCase()}. Doubles the work of a ${c.best.map(b => K.B[b].name.toLowerCase()).join(' or a ')}.\n\nTap a building to give ${c.name} a job.`, [['Welcome home', null, 1]]); } else toast(`Night ${r.n} is over. You earned ${f(x.gold)} gold`); };
$('raid').onclick = () => { if (!R) startRaid(); };
$('quest').onclick = () => { const q = K.QUESTS[S.quest]; if (q) toast(`Goal: ${q.t}. Reward: ${f(q.gold)} gold`); };

$('res').innerHTML = Object.keys(K.RES).map(r => `<button id="r-${r}" aria-label="${K.RES[r]}">${ico(r)}<small>${K.RES[r]}</small><span><b></b><em></em></span></button>`).join('');
for (const r in K.RES) $('r-' + r).onclick = () => { Sound.tap(); modal(K.RES[r], K.ABOUT[r], [['Got it', null, 1]]); };
const text = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const hud = () => { for (const r in K.RES) { const e = $('r-' + r), n = rates[r] || 0, full = r !== 'gold' && S.res[r] >= K.cap(S) - 1; e.className = full ? 'full' : n < -.05 ? 'bad' : ''; text(e.querySelector('em'), full ? 'full' : Math.abs(n) < .05 ? '' : (n > 0 ? '+' : '') + (Math.abs(n) < 10 ? f1(n) : f(Math.round(n)))); text(e.querySelector('b'), f(S.res[r])); }
  const left = Math.max(0, Math.ceil(S.raidIn)), rt = R ? `Night ${R.n}<small>${Math.max(0, R.hall - R.hits)} hearts left</small>` : `Night ${S.raid}<small>${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</small>`; if ($('raid').innerHTML !== rt) $('raid').innerHTML = rt;
  const q = K.QUESTS[S.quest], n = q && q.n ? q.n(S) : 0, qt = q ? `${q.t} <small>${n ? n[0] + ' of ' + n[1] : ''}</small>` : ''; if ($('quest').innerHTML !== qt) $('quest').innerHTML = qt; };

// ---- menu ----
$('menu').onclick = () => modal('Pumpkin Hollow', 'One finger moves the map. Two fingers zoom and turn it.\n\nBuildings: KayKit by Kay Lousberg.', [['Back to the kingdom', null, 1], [Sound.noMusic() ? 'Turn music on' : 'Turn music off', Sound.toggleMusic], [Sound.isMuted() ? 'Turn sounds on' : 'Turn sounds off', Sound.toggleFx], ...(inClaude ? [] : [['Play the old mine', 'mine/']]), ['Start over', () => modal('Start over?', 'This erases your whole kingdom. You cannot undo it.', [['Keep my kingdom', null, 1], ['Erase it', () => { S = K.fresh(S.run + 1); save(); push(true); World.raidClear(); R = null; sel = mode = ''; begin(); }]])]]);

// ---- start and clock ----
const begin = () => { const a = K.away(S, Date.now()); P = K.plan(S); World.sync(S, P, true); World.fit(S); World.night(0); Sound.night(0); document.body.classList.remove('night'); R = null; if (a && Object.keys(a).length) modal('Welcome back', 'Your kingdom kept working:\n' + Object.entries(a).map(([r, n]) => `${f(n)} ${K.RES[r].toLowerCase()}`).join('\n'), [['Thank you, everyone', null, 1]]); save(); dirty = true; panel(true); };
World.init(cv);
{ const s = read(KEY), old = read('mine-idle-save'); if (good(s)) S = s; else { const g = old && Number.isFinite(old.total) ? (old.boss ? 150 : Math.min(100, Math.floor(old.total / 150))) : 0; S = K.fresh(1, g);
  modal('Pumpkin Hollow', `The deep tunnel led somewhere: a quiet valley, one home and a small wooden hall. Biscuit came along.\n\nBuild a kingdom here. Join your buildings with roads, and get towers up before the first night raid.${g ? `\n\nYou brought ${g} gold from the old mine.` : ''}`, [['Start building', null, 1]]); } }
begin(); $('load').remove();
let last = performance.now(), slow = 0, sv = 0, acc = {}, accT = 0;
const tick = now => { const dt = Math.min(1, (now - last) / 1000), t = now / 1000; last = now;
  try { const got = K.step(S, dt, P); for (const r in got) acc[r] = (acc[r] || 0) + got[r]; accT += dt; if (accT > 1) { for (const r in K.RES) rates[r] = (acc[r] || 0) / accT; acc = {}; accT = 0; const h = P.hungry; P = K.plan(S); if (h !== P.hungry && P.hungry) toast('The food has run out. Build more farms'); }
    if (R) { for (let l = dt; l > 0; l -= .05) K.raidStep(S, R, Math.min(.05, l)); if (R.shots.length) Sound.shot(); World.raidDraw(R, dt, t); if (R.over) endRaid(); } else if (!queue.length) { S.raidIn -= dt; if (S.raidIn <= 0) startRaid(); }
    slow += dt; sv += dt; if (slow > .25 || dirty) { slow = 0; dirty = false; hud(); if (!down) panel(); const q = K.QUESTS[S.quest]; if (q && q.done(S, P)) { S.quest++; S.res.gold += q.gold; Sound.good(); toast(`Done! You earned ${f(q.gold)} gold`); popAt('0,0', 'gold', '+' + f(q.gold)); Sound.coin(); $('quest').classList.remove('pulse'); $('quest').getBoundingClientRect(); $('quest').classList.add('pulse'); } }
    if (sv > 5) { sv = 0; if (!R && Object.values(P.make).some(m => m.joined)) Sound.cart(); if (!R) save(); push(); } World.draw(Math.min(.05, dt), t); } catch (e) { console.error(e); }
  requestAnimationFrame(tick); }; requestAnimationFrame(tick);
document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); push(true); } else { const a = K.away(S, Date.now()); if (a && Object.keys(a).length) { modal('Welcome back', 'Your kingdom kept working:\n' + Object.entries(a).map(([r, n]) => `${f(n)} ${K.RES[r].toLowerCase()}`).join('\n'), [['Thank you, everyone', null, 1]]); save(); } last = performance.now(); } });
if (location.hash === '#test') window.TEST = { S: () => S, K, change, start: startRaid, R: () => R, pick: k => { sel = k; panel(true); marks(); } };
}
