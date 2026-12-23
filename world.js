// Draws the kingdom with three.js. Buildings: KayKit Medieval Hexagon Pack (CC0). Monsters, carts and people are made here.
var World = (() => {
const T = THREE, dec = (s, A) => new A(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), Y = new T.Vector3(0, 1, 0);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let R, S3, C, W, mat, turf, sun, hemi, geo = {}, land = {}, tiles = {}, built = {}, roadG, spin = [], pops = [], carts = [], folk = [], foes = new Map(), shots = [], lamps = [], clouds = [], marks, rings, picks = [], night = 0, wantNight = 0, cv;
const cam = { x: 0, z: 0, az: .42, el: .82, d: 30 };
const lam = c => new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: .85 }), M = {}, m = c => M[c] || (M[c] = lam(c));
const G = { ball: new T.SphereGeometry(1, 14, 10), box: new T.BoxGeometry(1, 1, 1), cone: new T.ConeGeometry(1, 1, 8), cyl: new T.CylinderGeometry(1, 1, 1, 14), rock: new T.DodecahedronGeometry(1, 0) };
const bit = (o, g, c, x, y, z, sx, sy = sx, sz = sx, rx = 0, rz = 0) => { const p = new T.Mesh(G[g], m(c)); p.position.set(x, y, z); p.scale.set(sx, sy, sz); p.rotation.set(rx, 0, rz); p.castShadow = true; o.add(p); return p; };
const eyes = (o, y, z, w, s, c = '#1c1016') => { for (const d of [-1, 1]) { bit(o, 'ball', '#fff8e8', d * w, y, z, s * 1.5); bit(o, 'ball', c, d * w, y, z + s * 1.05, s * .8); } };

// every monster is about 1 unit tall and looks along +z
const creature = kind => { const o = new T.Group(), b = (...a) => bit(o, ...a);
  if (kind === 'mole') { b('ball', '#6b4a45', 0, .42, 0, .4, .44, .38); b('ball', '#f0c25e', 0, .68, 0, .36, .24, .36); b('cyl', '#f0c25e', 0, .62, .06, .42, .03, .42); b('ball', '#fff8dc', 0, .74, .33, .09); b('ball', '#f3a3a0', 0, .44, .4, .1); eyes(o, .54, .32, .15, .045); for (const d of [-1, 1]) b('ball', '#f3c6b0', d * .4, .3, .16, .13, .1, .13); }
  if (kind === 'golem') { b('rock', '#8d8f98', 0, .62, 0, .46, .44, .38); b('ball', '#6f8f63', 0, 1, -.04, .34, .1, .28); for (const d of [-1, 1]) { b('rock', '#767882', d * .54, .5, .04, .19, .3, .19); b('rock', '#666873', d * .2, .14, 0, .18); b('ball', '#9ff0dc', d * .15, .72, .36, .065); } }
  if (kind === 'goblin') { b('ball', '#7a5a4a', 0, .3, 0, .25, .28, .22); b('ball', '#86b04c', 0, .72, 0, .28, .26, .26); eyes(o, .76, .23, .11, .05); b('cone', '#719a3c', 0, .68, .32, .06, .16, .06, 1.6); for (const d of [-1, 1]) { b('cone', '#86b04c', d * .38, .78, -.02, .09, .36, .06, 0, -d * 1.3); b('ball', '#86b04c', d * .27, .34, .08, .08); b('box', '#4a3547', d * .11, .06, .03, .12, .12, .18); } }
  if (kind === 'slime') { b('ball', '#58c7b5', 0, .32, 0, .46, .38, .44); b('ball', '#9ff0dc', -.14, .54, .14, .12, .08, .1); eyes(o, .38, .4, .15, .055); }
  if (kind === 'wolf') { b('ball', '#8a93ad', 0, .48, -.08, .22, .24, .42); b('ball', '#a9b2ca', 0, .72, .34, .2); b('cone', '#a9b2ca', 0, .67, .55, .1, .24, .1, 1.57); b('ball', '#1c1016', 0, .68, .67, .04); eyes(o, .78, .48, .09, .032, '#e8833a'); for (const d of [-1, 1]) { b('cone', '#8a93ad', d * .11, .94, .3, .07, .18, .05); for (const z of [.18, -.34]) b('cyl', '#747d98', d * .13, .16, z, .055, .32, .055); } b('cone', '#a9b2ca', 0, .6, -.58, .1, .4, .1, -2.1); }
  if (kind === 'troll') { b('rock', '#7d7a5e', 0, .66, 0, .5, .5, .42); b('ball', '#93906f', 0, .98, .1, .33, .29, .3); b('ball', '#4f7350', 0, 1.2, .02, .32, .14, .3); eyes(o, 1.03, .37, .13, .05); b('ball', '#b3ae88', 0, .93, .42, .09); for (const d of [-1, 1]) { b('cone', '#fff4e6', d * .12, .85, .4, .035, .13, .035); b('ball', '#7d7a5e', d * .55, .55, .08, .16, .34, .18); b('rock', '#57553f', d * .22, .14, .02, .2); } }
  return o; };

// The red strip of the shared texture is repainted in the shader, so one model can wear any roof color.
const coats = {}, coat = c => { if (coats[c]) return coats[c]; const q = mat.clone(), [, hi, lo] = K.PAINT[c], a = new T.Color(hi).convertSRGBToLinear(), b = new T.Color(lo).convertSRGBToLinear();
  q.onBeforeCompile = s => { s.uniforms.roofA = { value: a }; s.uniforms.roofB = { value: b }; s.fragmentShader = 'uniform vec3 roofA; uniform vec3 roofB;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif (vUv.x > .125 && vUv.x < .25 && vUv.y > .75) diffuseColor.rgb = mix(roofA, roofB, (vUv.y - .75) * 4.);'); }; return coats[c] = q; };
const part = (n, i) => new T.Mesh(geo[n][i].g, mat);
const model = n => { const o = new T.Group(); geo[n].forEach((p, i) => { const q = part(n, i); q.position.set(...p.t); q.castShadow = q.receiveShadow = true; o.add(q); if (n === 'building_windmill_red' && i === 2) o.userData.blade = q; }); return o; };
const NAME = { home: lv => lv < 3 ? 'building_home_A_red' : 'building_home_B_red', farm: () => 'building_windmill_red', lumber: () => 'building_lumbermill_red', mine: () => 'building_mine_red', market: () => 'building_market_red', smithy: () => 'building_blacksmith_red', fletch: () => 'building_archeryrange_red', tower: lv => lv < 4 ? 'building_tower_A_red' : 'building_tower_catapult_red' };
const HALL = [null, ['building_tavern_red', 1.15], ['building_barracks_red', 1.1], ['building_castle_red', 1], ['building_castle_red', 1.22]];
const at = k => { const [x, z] = K.pos(...K.at(k)); return new T.Vector3(x, 0, z); };
const hash = k => { const [q, r] = K.at(k); return Math.abs((q * 73856093) ^ (r * 19349663)); };
const stale = () => { R.shadowMap.needsUpdate = true; };

const init = canvas => { cv = canvas;
  R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); R.setPixelRatio(Math.min(2, devicePixelRatio)); R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  S3 = new T.Scene(); C = new T.PerspectiveCamera(30, 1, 1, 160); W = new T.Group(); S3.add(W);
  const tex = new T.TextureLoader().load(TEX); tex.flipY = false; tex.encoding = T.sRGBEncoding; mat = new T.MeshStandardMaterial({ map: tex, roughness: .85 }); turf = mat.clone(); turf.color.set(0xb2d6c8);
  hemi = new T.HemisphereLight(0xdff3ff, 0xb98a5e, .52); sun = new T.DirectionalLight(0xffe6c4, 1.3); sun.position.set(-14, 17, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 }); S3.add(hemi, sun);
  for (const n in MODELS) geo[n] = MODELS[n].map(p => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(dec(p.p, Int16Array), v => v / 32767 * p.s), 3)); g.setAttribute('normal', new T.BufferAttribute(dec(p.n, Int8Array), 3, true)); g.setAttribute('uv', new T.BufferAttribute(dec(p.u, Uint16Array), 2, true)); g.setIndex(new T.BufferAttribute(dec(p.i, Uint16Array), 1)); return { g, t: p.t }; });
  roadG = new T.Group(); marks = new T.Group(); rings = new T.Group(); W.add(roadG, marks, rings);
  for (let i = 0; i < 4; i++) { const l = new T.PointLight(0xffa84a, 0, 7, 1.6); W.add(l); lamps.push(l); }
  [[-10, 6, -8, 'cloud_big'], [9, 7, -10, 'cloud_small'], [12, 5, 5, 'cloud_small'], [-12, 4, 9, 'cloud_big']].forEach(([x, y, z, n]) => { const o = model(n); o.scale.setScalar(1.2); o.position.set(x, y, z); o.children.forEach(q => q.castShadow = false); S3.add(o); clouds.push(o); });
  size(); addEventListener('resize', size); };
const size = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); };

const pop = (o, s = 1) => { o.scale.setScalar(.01); pops.push([o, 0, s]); };
// make the scene match the save. Only what changed is rebuilt.
const sync = (S, P, quiet) => {
  for (const k in land) if (!K.open(S, k)) { W.remove(land[k]); picks = picks.filter(p => p.userData.k !== k); delete land[k]; delete tiles[k]; }
  for (const k in K.LAND) if (!land[k] && K.open(S, k)) { const t = K.LAND[k], g = new T.Group(), h = hash(k); g.position.copy(at(k));
      const base = new T.Mesh(geo[t === 'water' ? 'hex_water' : 'hex_grass'][0].g, t === 'water' ? mat : turf); base.receiveShadow = true; base.castShadow = true; base.userData.k = k; g.add(base); picks.push(base);
      if (t === 'mountain' || t === 'forest') { const o = model(t === 'mountain' ? ['mountain_A_grass_trees', 'mountain_B_grass_trees', 'mountain_C_grass'][h % 3] : ['trees_A_large', 'trees_B_medium', 'trees_A_medium'][h % 3]); o.rotation.y = h % 6 * Math.PI / 3; o.children.forEach(q => { q.userData.k = k; picks.push(q); }); g.add(o); tiles[k] = o; }
      W.add(g); land[k] = g; if (!quiet) pop(g); }
  const want = { '0,0': 'hall' + S.hall }; for (const k in S.b) if (S.b[k].k !== 'road') want[k] = S.b[k].k + (S.b[k].k === 'home' ? S.b[k].lv >= 3 : S.b[k].k === 'tower' ? S.b[k].lv >= 4 : '');
  for (const k in built) if (built[k].id !== want[k]) { const b = built[k]; W.remove(b.o); picks = picks.filter(p => p.userData.k !== k || p.parent === land[k]); spin = spin.filter(s => s !== b.o.userData.blade); delete built[k]; }
  for (const k in want) if (!built[k]) { const hall = k === '0,0', o = hall ? model(HALL[S.hall][0]) : model(NAME[S.b[k].k](S.b[k].lv)), s = hall ? HALL[S.hall][1] : 1; o.position.copy(at(k)); o.rotation.y = hall ? 0 : Math.atan2(-o.position.x, -o.position.z) ;
      if (!hall && S.b[k].k === 'farm') { const g = new T.Mesh(geo.building_grain[0].g, mat); g.receiveShadow = true; g.scale.setScalar(.99); o.add(g); }
      o.children.forEach(q => { q.userData.k = k; picks.push(q); }); if (o.userData.blade) spin.push(o.userData.blade); W.add(o); built[k] = { id: want[k], o, s }; quiet ? o.scale.setScalar(s) : pop(o, s); }
  for (const k in built) { const c = K.paint(S, k); if (built[k].c !== c) { built[k].c = c; built[k].o.children.forEach(q => { q.material = coat(c); }); } }
  // roads: a round spot on each road tile and a strip to every neighbour it serves
  roadG.clear(); const strip = (a, b) => { const p = at(a), q = at(b), d = q.clone().sub(p), s = new T.Mesh(G.box, m('#c99a63')); s.scale.set(.42, .05, 1.02); s.position.copy(p).addScaledVector(d, .25); s.position.y = .012; s.rotation.y = Math.atan2(d.x, d.z); s.receiveShadow = true; roadG.add(s); };
  for (const k in S.b) if (S.b[k].k === 'road') { const c = new T.Mesh(G.cyl, m(k in P.d ? '#c99a63' : '#a08a78')); c.position.copy(at(k)); c.position.y = .012; c.scale.set(.27, .052, .27); c.receiveShadow = true; roadG.add(c); for (const n of K.near(k)) if (n === '0,0' || S.b[n]) { strip(k, n); if (n === '0,0' || S.b[n].k !== 'road') strip(n, k); } }
  // monster citizens stand by their job, or by the hall while they wait
  let i = 0; for (const c in K.C) { const has = c in S.cit, k = has && (S.cit[c] || 'idle'); let f = folk.find(f => f.c === c); if (!has) { if (f) { W.remove(f.o); folk = folk.filter(x => x !== f); } continue; }
    if (!f) { f = { c, o: creature(K.C[c].kind) }; f.o.scale.setScalar(.62); W.add(f.o); folk.push(f); f.o.children.forEach(q => q.userData.c = c); }
    const p = k === 'idle' ? new T.Vector3(Math.sin(i * .9 - .6) * 1.25, 0, Math.cos(i * .9 - .6) * 1.25) : at(k); if (k !== 'idle') { const v = p.clone().multiplyScalar(-1).setY(0).normalize().applyAxisAngle(Y, .75); p.addScaledVector(v, .78); } f.o.position.copy(p); f.y = 0; f.ph = i; i++; }
  // carts run from each joined workshop to the hall and back
  carts.forEach(c => W.remove(c.o)); carts = []; const col = { wood: '#8a5535', food: '#f0c25e', ore: '#8d8f98', bars: '#dfe6f2', arrows: '#df7447', gold: '#ffd15c' };
  for (const k in P.make) { const t = S.b[k]; if (!P.make[k].joined || t.k === 'home' || carts.length > 26) continue; const path = []; for (let n = k; n; n = P.from[n]) path.push(at(n)); if (path.length < 2) continue;
    const o = new T.Group(); bit(o, 'box', '#8a5535', 0, .2, 0, .24, .1, .34); bit(o, 'box', col[P.make[k].res], 0, .29, 0, .18, .12, .26); for (const d of [-1, 1]) { const w = bit(o, 'cyl', '#5a3325', d * .14, .12, 0, .1, .04, .1); w.rotation.z = Math.PI / 2; } o.children.forEach(q => q.castShadow = false); W.add(o); carts.push({ o, path, t: hash(k) % 100 / 50 * path.length, k }); }
  const lit = Object.keys(S.b).filter(k => ['home', 'market', 'smithy'].includes(S.b[k].k)); lamps.forEach((l, i) => { const p = i ? at(lit[(i - 1) * Math.max(1, Math.floor(lit.length / 3))] || '0,0') : at('0,0'); l.position.set(p.x + .4, .9, p.z + 1); });
  stale(); };

// how far towers shoot: a soft disc with a clear edge
const reach = list => { rings.clear(); for (const [k, strong] of list) { const d = K.B.tower.range; [[new T.CircleGeometry(d, 72), strong ? .2 : .1, .07], [new T.RingGeometry(d - .13, d, 72), strong ? .95 : .5, .08]].forEach(([g, o, y]) => { const r = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x8fdcff, transparent: true, opacity: o, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.copy(at(k)); r.position.y = y; rings.add(r); }); } };
const show = list => { marks.clear(); for (const [k, c] of list) { const r = new T.Mesh(G.cyl, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .5 })); r.position.copy(at(k)); r.position.y = .05; r.scale.set(.82, .03, .82); marks.add(r); } };
const ray = new T.Raycaster(), v2 = new T.Vector2();
const aim = (x, y) => { const b = cv.getBoundingClientRect(); v2.set((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2); ray.setFromCamera(v2, C); };
const tileAt = (x, y) => { aim(x, y); const h = ray.intersectObjects(picks, false)[0]; return h ? h.object.userData.k : null; };
const groundAt = (x, y) => { aim(x, y); const p = ray.ray.intersectPlane(new T.Plane(Y, 0), new T.Vector3()); if (!p) return null; const r = p.z / Math.sqrt(3), q = p.x / 2 - r / 2, s = -q - r; let a = Math.round(q), b = Math.round(r), c = Math.round(s); const dq = Math.abs(a - q), dr = Math.abs(b - r), ds = Math.abs(c - s); if (dq > dr && dq > ds) a = -b - c; else if (dr > ds) b = -a - c; return K.key(a, b); };
const foeAt = (x, y) => { let best = null, d = 46; for (const [e, o] of foes) { if (e.hp <= 0) continue; const p = screen(o.position.x, .5, o.position.z), n = Math.hypot(p[0] - x, p[1] - y); if (n < d) { d = n; best = e; } } return best; };
const screen = (x, y, z) => { const p = new T.Vector3(x, y, z).project(C), b = cv.getBoundingClientRect(); return [(p.x + 1) / 2 * b.width + b.left, (1 - p.y) / 2 * b.height + b.top]; };
const tileScreen = (k, y = .8) => { const p = at(k); return screen(p.x, y, p.z); };
const pan = (dx, dy) => { const s = cam.d * .00135, c = Math.cos(cam.az), n = Math.sin(cam.az), l = 11, y = dy * 1.25; cam.x = Math.max(-l, Math.min(l, cam.x - (dx * c + y * n) * s)); cam.z = Math.max(-l, Math.min(l, cam.z - (-dx * n + y * c) * s)); };
const turn = a => { cam.az += a; }, zoom = f => { cam.d = Math.max(13, Math.min(64, cam.d * f)); }, shake = k => { const o = tiles[k] || (built[k] && built[k].o); if (o && !pops.some(p => p[0] === o)) pops.push([o, .72, built[k] ? built[k].s : 1]); };

// The red circle under each raider is its health: it empties like a battery. A faint copy shows through trees and walls.
const ARC = 60, ringM = {}, ringMat = (c, o, x) => new T.MeshBasicMaterial({ color: new T.Color(c).convertSRGBToLinear(), transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, ...x });
const lifeRing = r => { if (!ringM.on) Object.assign(ringM, { glow: ringMat(0xff2a1f, .24), off: ringMat(0x3a0d14, .75), on: ringMat(0xff2a1f, 1), thru: ringMat(0xff2a1f, .4, { depthFunc: T.GreaterDepth }) });
  const g = new T.Group(), arc = new T.RingGeometry(r * .76, r * 1.02, ARC, 1, Math.PI / 2, Math.PI * 2), base = new T.RingGeometry(r * .7, r * 1.08, ARC), disc = new T.CircleGeometry(r * .78, 32);
  [[disc, ringM.glow, .085], [base, ringM.off, .09], [arc, ringM.on, .1], [arc, ringM.thru, .1]].forEach(([q, mt, y], i) => { const o = new T.Mesh(q, mt); o.rotation.x = -Math.PI / 2; o.position.y = y; o.renderOrder = 2 + i; g.add(o); }); g.userData.arc = arc; W.add(g); return g; };
const dropFoe = o => { W.remove(o); const g = o.userData.ring; W.remove(g); g.children.forEach(q => q.geometry.dispose()); };
const raidDraw = (R3, dt, t) => {
  for (const e of R3.L) { let o = foes.get(e); if (!o && e.hp > 0 && e.wait <= 0) { o = creature(e.kind); const s = e.boss ? 1.7 : .72; o.scale.setScalar(s); o.userData = { ring: lifeRing(e.boss ? 1.25 : .66) }; o.children.forEach(q => q.castShadow = false); W.add(o); foes.set(e, o); }
    if (!o) continue; if (e.hp <= 0) { o.userData.out = (o.userData.out || 0) + dt * 3; const f = Math.max(0, 1 - o.userData.out); o.scale.setScalar(Math.max(.001, f * (e.boss ? 1.7 : .72))); o.position.y += dt * 2; o.rotation.y += dt * 9; o.userData.ring.visible = false; if (!f) { dropFoe(o); foes.delete(e); } continue; }
    o.position.set(e.x, Math.abs(Math.sin(t * 7 + e.max + e.wait * 3)) * .16, e.z); o.rotation.y = Math.atan2(-e.x, -e.z); const f = Math.max(0, e.hp / e.max); const g = o.userData.ring; g.position.set(e.x, 0, e.z); g.rotation.y = cam.az; g.userData.arc.setDrawRange(0, Math.ceil(ARC * f) * 6); }
  for (const s of R3.shots.splice(0)) { const o = new T.Mesh(G.box, m(s.arrow ? '#fff0b0' : '#8d8f98')); s.arrow ? o.scale.set(.05, .05, .5) : o.scale.setScalar(.14); W.add(o); shots.push({ o, a: new T.Vector3(s.x, s.h, s.z), e: s.e, t: 0 }); } };
const raidClear = () => { for (const o of foes.values()) dropFoe(o); foes.clear(); };

const back = new T.Vector3();
const draw = (dt, t) => {
  night += (wantNight - night) * Math.min(1, dt * 2.5); sun.intensity = 1.3 - .85 * night; hemi.intensity = .52 - .24 * night; sun.color.setRGB(1 - .42 * night, .9 - .22 * night, .76 + .24 * night); lamps.forEach((l, i) => l.intensity = night * (1.5 + (calm ? 0 : Math.sin(t * 6 + i * 2) * .2)));
  if (!calm) { spin.forEach(s => s.rotation.z += dt * .9); clouds.forEach((c, i) => c.position.x += Math.sin(t / 7 + i * 2) * dt * .25); }
  for (const f of folk) { f.o.position.y = Math.abs(Math.sin(t * 3 + f.ph)) * .1; f.o.rotation.y = Math.sin(t * .6 + f.ph) * .7 + cam.az * .6; }
  for (const c of carts) { const L = c.path.length - 1; c.t = (c.t + dt * .55) % (L * 2); const u = c.t < L ? c.t : L * 2 - c.t, i = Math.min(L - 1, Math.floor(u)); c.o.position.lerpVectors(c.path[i], c.path[i + 1], u - i); c.o.position.y = .03; back.subVectors(c.path[i + 1], c.path[i]); c.o.rotation.y = Math.atan2(back.x, back.z) + (c.t < L ? 0 : Math.PI); c.o.children[1].visible = c.t < L; const near = Math.min(u, L - u); c.o.visible = near > .3 || L > 1 && near > .3; }
  for (let i = shots.length; i--;) { const s = shots[i]; s.t += dt * 4; const e = new T.Vector3(s.e.x, .5, s.e.z); s.o.position.lerpVectors(s.a, e, Math.min(1, s.t)); s.o.position.y += Math.sin(Math.min(1, s.t) * Math.PI) * .7; s.o.lookAt(e); if (s.t >= 1) { W.remove(s.o); shots.splice(i, 1); } }
  if (pops.length) { for (let i = pops.length; i--;) { const p = pops[i]; p[1] = Math.min(1, p[1] + dt * 2.6); const x = p[1] - 1; p[0].scale.setScalar(Math.max(.01, (1 + 2.7 * x * x * x + 1.7 * x * x) * p[2])); if (p[1] === 1) pops.splice(i, 1); } stale(); }
  marks.children.forEach(q => q.material.opacity = .42 + Math.sin(t * 4) * .14);
  C.position.set(cam.x + Math.sin(cam.az) * Math.cos(cam.el) * cam.d, Math.sin(cam.el) * cam.d, cam.z + Math.cos(cam.az) * Math.cos(cam.el) * cam.d); C.lookAt(cam.x, 0, cam.z); R.render(S3, C); };
return { init, sync, show, reach, draw, tileAt, groundAt, foeAt, tileScreen, pan, turn, zoom, shake, raidDraw, raidClear, cam, night: n => { wantNight = n; }, fit: S => { cam.d = cv.clientWidth < cv.clientHeight ? 25 + K.HALL[S.hall].r * 3 : 18 + K.HALL[S.hall].r * 2; } };
})();
