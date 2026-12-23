// Draws the kingdom with three.js. Buildings: KayKit Medieval Hexagon Pack (CC0). Monsters, carts and people are made here.
var World = (() => {
const T = THREE, dec = (s, A) => new A(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), Y = new T.Vector3(0, 1, 0);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let R, S3, C, W, mat, turf, sun, hemi, geo = {}, land = {}, tiles = {}, built = {}, roadG, spin = [], pops = [], carts = [], folk = [], foes = new Map(), shots = [], lamps = [], clouds = [], marks, rings, picks = [], camps = {}, troop = new Map(), drill = [], belts = [], fxs = [], aimAt = null, edge = 11, S0, dimT, dimM, night = 0, wantNight = 0, cv;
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
  if (kind.startsWith('person:')) { const [, u, rk] = kind.split(':'), hat = { s: '#c9d2e2', b: '#3f8f5a', m: '#7a55c7', bs: '#2f6d4a', bm: '#e2662f', ms: '#4a63b8', bms: '#ffc53d' }[u], coat = u.length > 1 ? '#fff4e6' : '#d8c3a5', cap = u.includes('m');
    b('cyl', '#4a3547', 0, .14, 0, .17, .28, .14); b('ball', coat, 0, .46, 0, .25, .28, .2); b('ball', '#f0bd92', 0, .86, 0, .19); eyes(o, .88, .16, .07, .03); b(cap ? 'cone' : 'ball', hat, 0, cap ? 1.2 : .96, -.01, .22, cap ? .5 : .15, .22);
    if (u.includes('s')) { b('box', '#e6edf8', .33, .72, .14, .06, .68, .04); b('box', '#8a5535', .33, .38, .14, .2, .06, .07); if (u !== 'bs') b('cyl', hat, -.32, .5, .14, .2, .05, .2, 1.57); }
    if (u.includes('b')) { b('cyl', '#8a5535', -.34, .56, .16, .03, .75, .03); b('box', '#fff4e6', -.27, .56, .16, .015, .72, .015); }
    if (+rk) { const gold = '#ffc53d', cape = ['', '', '#2f5fa8', '#8a2f8f', '#fff4e6'][rk]; if (+rk === 1) b('cyl', '#b8452f', 0, .7, 0, .19, .09, .17); if (cape) { b('cone', cape, 0, .42, -.17, .31, .72, .15); b('cyl', gold, 0, .68, 0, .2, .06, .18); } // a scarf, then a cape
      if (+rk === 2) b('cone', '#fff4e6', .16, 1.12, -.04, .06, .4, .06, -.4); if (rk > 2) { b('cyl', gold, 0, 1.03, 0, .2, .09, .2); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; b('cone', gold, Math.sin(a) * .18, 1.15, Math.cos(a) * .18, .05, +rk > 3 ? .3 : .18, .05); } } }
    if (u === 'm' || u === 'bm') { b('cyl', '#8a5535', .34, .5, .1, .03, .95, .03); b('ball', u === 'm' ? '#b58cff' : '#ff8a3c', .34, 1.02, .1, .11); }
    if (u === 'bms') b('box', '#b8452f', 0, .48, -.24, .4, .56, .04); }
  return o; };

// The red strip of the shared texture is repainted in the shader, so one model can wear any roof color.
const coats = {}, coat = c => { if (coats[c]) return coats[c]; const q = mat.clone(), [, hi, lo] = K.PAINT[c], a = new T.Color(hi).convertSRGBToLinear(), b = new T.Color(lo).convertSRGBToLinear();
  q.onBeforeCompile = s => { s.uniforms.roofA = { value: a }; s.uniforms.roofB = { value: b }; s.fragmentShader = 'uniform vec3 roofA; uniform vec3 roofB;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif (vUv.x > .125 && vUv.x < .25 && vUv.y > .75) diffuseColor.rgb = mix(roofA, roofB, (vUv.y - .75) * 4.);'); }; return coats[c] = q; };
const part = (n, i) => new T.Mesh(geo[n][i].g, mat);
const model = n => { const o = new T.Group(); geo[n].forEach((p, i) => { const q = part(n, i); q.position.set(...p.t); q.castShadow = q.receiveShadow = true; o.add(q); if (n === 'building_windmill_red' && i === 2) o.userData.blade = q; }); return o; };
const NAME = { home: lv => lv < 3 ? 'building_home_A_red' : 'building_home_B_red', farm: () => 'building_windmill_red', lumber: () => 'building_lumbermill_red', mine: () => 'building_mine_red', market: () => 'building_market_red', smithy: () => 'building_blacksmith_red', fletch: () => 'building_archeryrange_red', tower: lv => lv < 4 ? 'building_tower_A_red' : 'building_tower_B_red', cannon: () => 'building_tower_catapult_red', fire: () => 'building_tower_base_red', ice: () => 'building_tower_base_red', storm: () => 'building_tower_base_red',
  ware: () => 'crate_A_big', lab: () => 'building_tavern_red', sword: () => 'building_barracks_red', bow: () => 'building_archeryrange_red', spell: () => 'building_church_red' };
// small extras that tell buildings apart from far away
const trim = (o, kind) => { const b = (...a) => bit(o, ...a);
  if (kind === 'fire') { b('cyl', '#4a3547', 0, 1.56, 0, .3, .14, .3); b('cone', '#ff7a2f', 0, 1.9, 0, .24, .62, .24); b('cone', '#ffd15c', 0, 1.82, .1, .14, .42, .14); }
  if (kind === 'ice') { b('cone', '#aef0ff', 0, 1.9, 0, .2, .8, .2); b('cone', '#dffaff', .2, 1.7, .08, .11, .45, .11, 0, -.4); b('cone', '#dffaff', -.2, 1.7, -.05, .11, .45, .11, 0, .4); }
  if (kind === 'storm') { b('cyl', '#8a93ad', 0, 1.75, 0, .06, .6, .06); b('ball', '#c9a2ff', 0, 2.1, 0, .24); b('cyl', '#ffd15c', 0, 1.62, 0, .22, .05, .22); b('cyl', '#ffd15c', 0, 1.8, 0, .17, .05, .17); }
  if (kind === 'ware') { o.children.forEach(q => q.scale.setScalar(2.4)); [['crate_B_big', .46, 0, .2, 2.2], ['crate_A_big', -.42, 0, .22, 2], ['crate_B_big', .05, .5, .02, 1.9], ['barrel', .2, 0, .58, 2], ['barrel', -.2, 0, .6, 2], ['resource_lumber', 0, 0, -.5, 1.2]].forEach(([n, x, y, z, k]) => geo[n].forEach((p, i) => { const q = part(n, i); q.position.set(x, y, z); q.scale.setScalar(k); q.castShadow = q.receiveShadow = true; o.add(q); })); }
  if (kind === 'lab') { b('cyl', '#5b6270', -.42, 1.35, -.2, .09, .7, .09); b('cyl', '#5b6270', .4, 1.2, -.3, .07, .6, .07); b('ball', '#7ff0d8', .1, 1.62, .1, .17); }
  if (kind === 'sword') { b('box', '#e6edf8', 0, 2.3, 0, .1, .8, .05); b('box', '#ffc53d', 0, 1.95, 0, .36, .08, .08); }
  if (kind === 'bow') { b('cyl', '#fff4e6', 0, 1.95, 0, .26, .06, .26, 1.57); b('cyl', '#d9412c', 0, 1.95, .04, .17, .06, .17, 1.57); b('cyl', '#ffc53d', 0, 1.95, .08, .08, .06, .08, 1.57); }
  if (kind === 'spell') { b('ball', '#b58cff', 0, 2, 0, .2); b('cyl', '#ffc53d', 0, 2, 0, .32, .025, .32, .5); } };
const HALL = [null, ['building_tavern_red', 1.15], ['building_barracks_red', 1.1], ['building_castle_red', 1], ['building_castle_red', 1.22]];
const at = k => { const [x, z] = K.pos(...K.at(k)); return new T.Vector3(x, 0, z); };
const hash = k => { const [q, r] = K.at(k); return Math.abs((q * 73856093) ^ (r * 19349663)); };
const stale = () => { R.shadowMap.needsUpdate = true; };

const init = canvas => { cv = canvas;
  R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); R.setPixelRatio(Math.min(2, devicePixelRatio)); R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  S3 = new T.Scene(); C = new T.PerspectiveCamera(30, 1, 1, 260); W = new T.Group(); S3.add(W);
  const tex = new T.TextureLoader().load(TEX); tex.flipY = false; tex.encoding = T.sRGBEncoding; mat = new T.MeshStandardMaterial({ map: tex, roughness: .85 }); turf = mat.clone(); turf.color.set(0xb2d6c8); dimT = mat.clone(); dimT.color.set(0x343e5c); dimM = mat.clone(); dimM.color.set(0x484e72);
  hemi = new T.HemisphereLight(0xdff3ff, 0xb98a5e, .52); sun = new T.DirectionalLight(0xffe6c4, 1.3); sun.position.set(-14, 17, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 }); S3.add(hemi, sun);
  for (const n in MODELS) geo[n] = MODELS[n].map(p => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(Float32Array.from(dec(p.p, Int16Array), v => v / 32767 * p.s), 3)); g.setAttribute('normal', new T.BufferAttribute(dec(p.n, Int8Array), 3, true)); g.setAttribute('uv', new T.BufferAttribute(dec(p.u, Uint16Array), 2, true)); g.setIndex(new T.BufferAttribute(dec(p.i, Uint16Array), 1)); return { g, t: p.t }; });
  roadG = new T.Group(); marks = new T.Group(); rings = new T.Group(); W.add(roadG, marks, rings);
  for (let i = 0; i < 4; i++) { const l = new T.PointLight(0xffa84a, 0, 7, 1.6); W.add(l); lamps.push(l); }
  [[-10, 6, -8, 'cloud_big'], [9, 7, -10, 'cloud_small'], [12, 5, 5, 'cloud_small'], [-12, 4, 9, 'cloud_big']].forEach(([x, y, z, n]) => { const o = model(n); o.scale.setScalar(1.2); o.position.set(x, y, z); o.children.forEach(q => q.castShadow = false); S3.add(o); clouds.push(o); });
  size(); addEventListener('resize', size); };
const size = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); };

const pop = (o, s = 1) => { o.scale.setScalar(.01); pops.push([o, 0, s]); };
// make the scene match the save. Only what changed is rebuilt.
const sync = (S, P, quiet) => { S0 = S;
  // land behind an enemy camp is drawn dark until the camp is beaten
  const face = k => K.open(S, k) ? 1 : K.seen(S, k) ? 2 : 0;
  for (const k in land) if (land[k].userData.face !== face(k) || land[k].userData.t !== K.LAND[k]) { W.remove(land[k]); picks = picks.filter(p => p.userData.k !== k); delete land[k]; delete tiles[k]; }
  for (const k in K.LAND) { const fc = face(k); if (land[k] || !fc) continue; const dim = fc === 2, t = K.LAND[k], g = new T.Group(), h = hash(k); g.position.copy(at(k)); g.userData.face = fc; g.userData.t = t;
    const base = new T.Mesh(geo[t === 'water' ? 'hex_water' : 'hex_grass'][0].g, dim ? (t === 'water' ? dimM : dimT) : t === 'water' ? mat : turf); base.receiveShadow = !dim; base.castShadow = !dim; base.userData.k = k; g.add(base); picks.push(base);
    if (t === 'mountain' || t === 'forest') { const o = model(t === 'mountain' ? ['mountain_A_grass_trees', 'mountain_B_grass_trees', 'mountain_C_grass'][h % 3] : ['trees_A_large', 'trees_B_medium', 'trees_A_medium'][h % 3]); o.rotation.y = h % 6 * Math.PI / 3; o.children.forEach(q => { q.userData.k = k; picks.push(q); if (dim) { q.material = dimM; q.castShadow = q.receiveShadow = false; } }); g.add(o); tiles[k] = o; }
    W.add(g); land[k] = g; if (!quiet && !dim) pop(g); }
  K.CAMPS.forEach((c, i) => { const on = S.hall >= 4 && !K.won(S, i); if (camps[i] && !on) { W.remove(camps[i]); picks = picks.filter(p => p.userData.camp !== i); delete camps[i]; }
    if (!on || camps[i]) return; const o = new T.Group(), k = K.campAt(i), put = (n, x, z, sc, ry) => { const q = model(n); q.position.set(x, 0, z); q.scale.setScalar(sc); q.rotation.y = ry; o.add(q); }; o.position.copy(at(k)); put('building_destroyed', 0, -.5, 1.2, i); for (const [x, z, r] of [[-1.3, .5, .6], [1.3, .3, -.5], [.2, 1.5, 0]]) put('tent', x, z, 2.2, r); put('flag_red', -.6, 1.1, 4, 0); put('flag_red', .9, 1.2, 4, 0);
    bit(o, 'cone', '#ff7a2f', 0, .3, .8, .2, .6, .2); bit(o, 'cone', '#ffd15c', 0, .24, .9, .12, .4, .12); [c.kind, c.kind, 'troll'].forEach((n, j) => { const q = creature(n); q.scale.setScalar(j > 1 ? 1.3 : .75); q.position.set([-.9, 1, .1][j], 0, [1.5, 1.4, .1][j]); q.userData.mob = 1; o.add(q); });
    o.traverse(q => { if (q.isMesh) { q.userData.k = k; q.userData.camp = i; q.castShadow = false; picks.push(q); } }); W.add(o); camps[i] = o; });
  const far = (S.land || []).length > 0; if (!!sun.userData.far !== far) { sun.userData.far = far; const e = far ? 23 : 16; Object.assign(sun.shadow.camera, { left: -e, right: e, top: e, bottom: -e, far: 70 }); sun.position.set(-14, 17, 9).multiplyScalar(far ? 1.5 : 1); sun.shadow.mapSize.setScalar(far ? 3072 : 2048); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.camera.updateProjectionMatrix(); }
  edge = S.hall >= 4 ? 19 : 11;
  const want = { '0,0': 'hall' + S.hall }; for (const k in S.b) if (S.b[k].k !== 'road') want[k] = S.b[k].k + (S.b[k].k === 'home' ? S.b[k].lv >= 3 : S.b[k].k === 'tower' ? S.b[k].lv >= 4 : '');
  for (const k in built) if (built[k].id !== want[k]) { const b = built[k]; W.remove(b.o); picks = picks.filter(p => p.userData.k !== k || p.parent === land[k]); spin = spin.filter(s => s !== b.o.userData.blade); delete built[k]; }
  for (const k in want) if (!built[k]) { const hall = k === '0,0', o = hall ? model(HALL[S.hall][0]) : model(NAME[S.b[k].k](S.b[k].lv)), s = hall ? HALL[S.hall][1] : 1; o.position.copy(at(k)); o.rotation.y = hall ? 0 : Math.atan2(-o.position.x, -o.position.z) ;
      if (!hall && S.b[k].k === 'farm') { const g = new T.Mesh(geo.building_grain[0].g, mat); g.receiveShadow = true; g.scale.setScalar(.99); o.add(g); }
      if (!hall) trim(o, S.b[k].k); o.children.forEach(q => { q.userData.k = k; picks.push(q); }); if (o.userData.blade) spin.push(o.userData.blade); W.add(o); built[k] = { id: want[k], o, s }; quiet ? o.scale.setScalar(s) : pop(o, s); }
  for (const k in built) { const c = K.paint(S, k); if (built[k].c !== c) { built[k].c = c; built[k].o.children.forEach(q => { if (q.material === mat || q.userData.coat) { q.material = coat(c); q.userData.coat = 1; } }); } }
  // roads: a round spot on each road tile and a strip to every neighbour it serves
  roadG.clear(); belts = []; const strip = (a, b, fast) => { const p = at(a), q = at(b), d = q.clone().sub(p), s = new T.Mesh(G.box, m(fast ? '#59606f' : '#c99a63')); s.scale.set(.42, .05, 1.02); s.position.copy(p).addScaledVector(d, .25); s.position.y = .012; s.rotation.y = Math.atan2(d.x, d.z); s.receiveShadow = true; roadG.add(s); };
  for (const k in S.b) if (S.b[k].k === 'road') { const c = new T.Mesh(G.cyl, m(S.b[k].lv > 1 ? '#59606f' : k in P.d ? '#c99a63' : '#a08a78')); c.position.copy(at(k)); c.position.y = .012; c.scale.set(.27, .052, .27); c.receiveShadow = true; roadG.add(c); for (const n of K.near(k)) if (n === '0,0' || S.b[n]) { const fast = S.b[k].lv > 1; strip(k, n, fast); if (n === '0,0' || S.b[n].k !== 'road') strip(n, k, fast); }
    if (S.b[k].lv > 1 && P.from[k]) for (let j = 0; j < 2; j++) { const q = new T.Mesh(G.box, m(j ? '#ffd15c' : '#ffb03a')); q.scale.set(.16, .1, .16); roadG.add(q); belts.push({ o: q, a: at(k), b: at(P.from[k]), t: j / 2 }); } }
  // monster citizens stand by their job, or by the hall while they wait
  let i = 0; for (const c in K.C) { const has = c in S.cit, k = has && (S.cit[c] || 'idle'); let f = folk.find(f => f.c === c); if (!has) { if (f) { W.remove(f.o); folk = folk.filter(x => x !== f); } continue; }
    if (!f) { f = { c, o: creature(K.C[c].kind) }; f.o.scale.setScalar(.62); W.add(f.o); folk.push(f); f.o.children.forEach(q => q.userData.c = c); }
    const p = k === 'idle' ? new T.Vector3(Math.sin(i * .9 - .6) * 1.25, 0, Math.cos(i * .9 - .6) * 1.25) : at(k); if (k !== 'idle') { const v = p.clone().multiplyScalar(-1).setY(0).normalize().applyAxisAngle(Y, .75); p.addScaledVector(v, .78); } f.o.position.copy(p); f.y = 0; f.ph = i; i++; }
  // fighters wait by the yard they came from
  drill.forEach(o => W.remove(o)); drill = []; { const L = [], yards = Object.keys(S.b).filter(k => K.B[S.b[k].k].yard); for (const p of K.ready(S).sort((a, b) => b.r - a.r)) L.push(p.u + ':' + p.r);
    if (yards.length) L.slice(0, 24).forEach((u, j) => { const o = creature('person:' + u), n = Math.floor(j / yards.length), p = at(yards[j % yards.length]); o.scale.setScalar(.5); o.children.forEach(q => q.castShadow = false); o.position.set(p.x - .75 + n % 4 * .5, 0, p.z + .72 + Math.floor(n / 4) * .3); o.userData.ph = j; W.add(o); drill.push(o); }); }
  // carts run from each joined workshop to the hall and back
  carts.forEach(c => W.remove(c.o)); carts = []; const col = { wood: '#8a5535', food: '#f0c25e', ore: '#8d8f98', bars: '#dfe6f2', arrows: '#df7447', gold: '#ffd15c' };
  for (const k in P.make) { const t = S.b[k]; if (!P.make[k].joined || t.k === 'home' || carts.length > 26) continue; const path = []; for (let n = k; n; n = P.from[n]) path.push(at(n)); if (path.length < 2) continue;
    const o = new T.Group(); bit(o, 'box', '#8a5535', 0, .2, 0, .24, .1, .34); bit(o, 'box', col[P.make[k].res], 0, .29, 0, .18, .12, .26); for (const d of [-1, 1]) { const w = bit(o, 'cyl', '#5a3325', d * .14, .12, 0, .1, .04, .1); w.rotation.z = Math.PI / 2; } o.children.forEach(q => q.castShadow = false); W.add(o); carts.push({ o, path, t: hash(k) % 100 / 50 * path.length, k }); }
  const lit = Object.keys(S.b).filter(k => ['home', 'market', 'smithy'].includes(S.b[k].k)); lamps.forEach((l, i) => { const p = i ? at(lit[(i - 1) * Math.max(1, Math.floor(lit.length / 3))] || '0,0') : at('0,0'); l.position.set(p.x + .4, .9, p.z + 1); });
  stale(); };

// how far towers shoot: a soft disc with a clear edge
const reach = list => { rings.clear(); for (const [k, strong] of list) { const d = K.B[S0.b[k].k].range; [[new T.CircleGeometry(d, 72), strong ? .2 : .1, .07], [new T.RingGeometry(d - .13, d, 72), strong ? .95 : .5, .08]].forEach(([g, o, y]) => { const r = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x8fdcff, transparent: true, opacity: o, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.copy(at(k)); r.position.y = y; rings.add(r); }); } };
const show = list => { marks.clear(); for (const [k, c] of list) { const r = new T.Mesh(G.cyl, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .5 })); r.position.copy(at(k)); r.position.y = .05; r.scale.set(.82, .03, .82); marks.add(r); } };
const ray = new T.Raycaster(), v2 = new T.Vector2();
const aim = (x, y) => { const b = cv.getBoundingClientRect(); v2.set((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2); ray.setFromCamera(v2, C); };
const tileAt = (x, y) => { aim(x, y); const h = ray.intersectObjects(picks, false)[0]; return h ? h.object.userData.k : null; };
const groundAt = (x, y) => { aim(x, y); const p = ray.ray.intersectPlane(new T.Plane(Y, 0), new T.Vector3()); if (!p) return null; const r = p.z / Math.sqrt(3), q = p.x / 2 - r / 2, s = -q - r; let a = Math.round(q), b = Math.round(r), c = Math.round(s); const dq = Math.abs(a - q), dr = Math.abs(b - r), ds = Math.abs(c - s); if (dq > dr && dq > ds) a = -b - c; else if (dr > ds) b = -a - c; return K.key(a, b); };
const foeAt = (x, y) => { let best = null, d = 46; for (const [e, o] of foes) { if (e.hp <= 0) continue; const p = screen(o.position.x, .5, o.position.z), n = Math.hypot(p[0] - x, p[1] - y); if (n < d) { d = n; best = e; } } return best; };
const screen = (x, y, z) => { const p = new T.Vector3(x, y, z).project(C), b = cv.getBoundingClientRect(); return [(p.x + 1) / 2 * b.width + b.left, (1 - p.y) / 2 * b.height + b.top]; };
const tileScreen = (k, y = .8) => { const p = at(k); return screen(p.x, y, p.z); };
const look = (x, z, d) => { aimAt = { x, z, d }; };
const pan = (dx, dy) => { aimAt = null; const s = cam.d * .00135, c = Math.cos(cam.az), n = Math.sin(cam.az), l = edge, y = dy * 1.25; cam.x = Math.max(-l, Math.min(l, cam.x - (dx * c + y * n) * s)); cam.z = Math.max(-l, Math.min(l, cam.z - (-dx * n + y * c) * s)); };
const turn = a => { cam.az += a; }, zoom = f => { cam.d = Math.max(13, Math.min(edge > 11 ? 96 : 64, cam.d * f)); }, shake = k => { const o = tiles[k] || (built[k] && built[k].o); if (o && !pops.some(p => p[0] === o)) pops.push([o, .72, built[k] ? built[k].s : 1]); };

// The red circle under each raider is its health: it empties like a battery. A faint copy shows through trees and walls.
const ARC = 60, ringM = {}, ringMat = (c, o, x) => new T.MeshBasicMaterial({ color: new T.Color(c).convertSRGBToLinear(), transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, ...x });
const lifeRing = (r, ally) => { if (!ringM.on) Object.assign(ringM, { glow: ringMat(0xff2a1f, .24), off: ringMat(0x3a0d14, .75), on: ringMat(0xff2a1f, 1), thru: ringMat(0xff2a1f, .4, { depthFunc: T.GreaterDepth }), blue: ringMat(0x3fa9ff, 1), sky: ringMat(0x3fa9ff, .2), bthru: ringMat(0x3fa9ff, .35, { depthFunc: T.GreaterDepth }) });
  const g = new T.Group(), arc = new T.RingGeometry(r * .76, r * 1.02, ARC, 1, Math.PI / 2, Math.PI * 2), base = new T.RingGeometry(r * .7, r * 1.08, ARC), disc = new T.CircleGeometry(r * .78, 32);
  [[disc, ally ? ringM.sky : ringM.glow, .085], [base, ringM.off, .09], [arc, ally ? ringM.blue : ringM.on, .1], [arc, ally ? ringM.bthru : ringM.thru, .1]].forEach(([q, mt, y], i) => { const o = new T.Mesh(q, mt); o.rotation.x = -Math.PI / 2; o.position.y = y; o.renderOrder = 2 + i; g.add(o); }); g.userData.arc = arc; W.add(g); return g; };
const dropFoe = o => { W.remove(o); const g = o.userData.ring; W.remove(g); g.children.forEach(q => q.geometry.dispose()); };
const SHOT = { arrow: ['#fff0b0', [.05, .05, .5], 4, .7], rock: ['#8d8f98', [.14, .14, .14], 4, .7], ball: ['#2c2f3a', [.2, .2, .2], 2.6, 1.8], fire: ['#ff8a3c', [.2, .2, .2], 5, .1], ice: ['#aef0ff', [.13, .13, .3], 4, .3], magic: ['#b58cff', [.15, .15, .15], 3.5, .5] }; // color, size, speed, arc
const FX = { ball: 0xffb03a, fire: 0xff7a2f, ice: 0x9fe8ff, magic: 0xb58cff, heal: 0x7ff0a0, stun: 0xffd970, slam: 0xffffff, club: 0xff9a5a, leap: 0xd6e2ff, steal: 0xffd15c }, ringG = new T.RingGeometry(.72, 1, 40), boltM = new T.MeshBasicMaterial({ color: 0xfff27a });
const puff = (x, z, r, c) => { if (fxs.length > 24) return; const o = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: new T.Color(c).convertSRGBToLinear(), transparent: true, opacity: .9, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(x, .14, z); o.renderOrder = 8; W.add(o); fxs.push({ o, r, t: 0 }); };
// one raider or fighter: walks, jabs, falls over, and carries its health circle
const actor = (e, map, dt, t, kind, size, ringR, ally) => { let o = map.get(e); if (!o && e.hp > 0 && !(e.wait > 0)) { o = creature(kind); o.scale.setScalar(size); o.position.set(e.x, 0, e.z); o.userData = { ring: lifeRing(ringR, ally), ph: Math.random() * 6 }; o.children.forEach(q => q.castShadow = false); W.add(o); map.set(e, o); }
  if (!o) return; const d = o.userData; if (e.hp <= 0) { d.out = (d.out || 0) + dt * (ally ? 1.6 : 3); const f = Math.max(0, 1 - d.out); d.ring.visible = false; if (ally) { o.rotation.x = -1.5 * Math.min(1, d.out * 2); o.position.y = .1; } else { o.position.y += dt * 2; o.rotation.y += dt * 9; } o.scale.setScalar(Math.max(.001, (ally ? Math.min(1, f * 3) : f) * size)); if (!f) { dropFoe(o); map.delete(e); } return; }
  const going = Math.hypot(e.x - (d.x ?? e.x), e.z - (d.z ?? e.z)) > .004; d.x = e.x; d.z = e.z; o.position.set(e.x, going ? Math.abs(Math.sin(t * 9 + d.ph)) * .16 : 0, e.z); if (e.f !== undefined) o.rotation.y = e.f; if (e.hit) { e.hit = 0; d.jab = 1; } if (d.jab > 0) { d.jab -= dt * 5; o.position.x += Math.sin(e.f || 0) * .25 * d.jab; o.position.z += Math.cos(e.f || 0) * .25 * d.jab; }
  d.ring.position.set(e.x, 0, e.z); d.ring.rotation.y = cam.az; d.ring.userData.arc.setDrawRange(0, Math.ceil(ARC * Math.max(0, e.hp / e.max)) * 6); };
const raidDraw = (R3, dt, t) => {
  if (!troop.size && R3.A.length) { folk.forEach(f => f.o.visible = !R3.A.some(a => a.c === f.c)); drill.forEach(o => o.visible = false); if (camps[R3.camp]) camps[R3.camp].children.forEach(q => { if (q.userData.mob) q.visible = false; }); }
  for (const e of R3.L) actor(e, foes, dt, t, e.kind, e.boss ? 1.7 : .72, e.boss ? 1.25 : .66);
  for (const a of R3.A) actor(a, troop, dt, t, a.u ? `person:${a.u}:${a.r || 0}` : K.C[a.c].kind, a.u ? [0, .6, .68, .8][a.u.length] : .74, a.u ? .4 : .5, 1);
  for (const x of R3.fx.splice(0)) puff(x.x, x.z, x.r, FX[x.what] || 0xffffff);
  for (const s of R3.shots.splice(0)) { const a = new T.Vector3(s.x, s.h, s.z); if (s.kind === 'bolt') { const b = new T.Vector3(s.e.x, .6, s.e.z), o = new T.Mesh(G.box, boltM); o.position.copy(a).lerp(b, .5); o.scale.set(.09, .09, a.distanceTo(b)); W.add(o); o.lookAt(b); shots.push({ o, a, e: s.e, t: 0, sp: 6, still: 1 }); continue; }
    const [c, z, sp, up] = SHOT[s.kind] || SHOT.arrow, o = new T.Mesh(s.kind === 'arrow' || s.kind === 'ice' ? G.box : G.ball, m(c)); o.scale.set(...z); W.add(o); shots.push({ o, a, e: s.e, t: 0, sp, up, boom: FX[s.kind] }); } };
const raidClear = () => { for (const L of [foes, troop]) { for (const o of L.values()) dropFoe(o); L.clear(); } folk.forEach(f => f.o.visible = true); drill.forEach(o => o.visible = true); for (const i in camps) camps[i].children.forEach(q => q.visible = true); };

const back = new T.Vector3();
const draw = (dt, t) => {
  night += (wantNight - night) * Math.min(1, dt * 2.5); sun.intensity = 1.3 - .85 * night; hemi.intensity = .52 - .24 * night; sun.color.setRGB(1 - .42 * night, .9 - .22 * night, .76 + .24 * night); lamps.forEach((l, i) => l.intensity = night * (1.5 + (calm ? 0 : Math.sin(t * 6 + i * 2) * .2)));
  if (!calm) { spin.forEach(s => s.rotation.z += dt * .9); clouds.forEach((c, i) => c.position.x += Math.sin(t / 7 + i * 2) * dt * .25); }
  for (const f of folk) { f.o.position.y = Math.abs(Math.sin(t * 3 + f.ph)) * .1; f.o.rotation.y = Math.sin(t * .6 + f.ph) * .7 + cam.az * .6; }
  for (const c of carts) { const L = c.path.length - 1; c.t = (c.t + dt * .55) % (L * 2); const u = c.t < L ? c.t : L * 2 - c.t, i = Math.min(L - 1, Math.floor(u)); c.o.position.lerpVectors(c.path[i], c.path[i + 1], u - i); c.o.position.y = .03; back.subVectors(c.path[i + 1], c.path[i]); c.o.rotation.y = Math.atan2(back.x, back.z) + (c.t < L ? 0 : Math.PI); c.o.children[1].visible = c.t < L; const near = Math.min(u, L - u); c.o.visible = near > .3 || L > 1 && near > .3; }
  for (let i = shots.length; i--;) { const s = shots[i]; s.t += dt * s.sp; if (s.still) { if (s.t >= 1) { W.remove(s.o); shots.splice(i, 1); } continue; } const e = new T.Vector3(s.e.x, .5, s.e.z); s.o.position.lerpVectors(s.a, e, Math.min(1, s.t)); s.o.position.y += Math.sin(Math.min(1, s.t) * Math.PI) * s.up; s.o.lookAt(e); if (s.t >= 1) { W.remove(s.o); shots.splice(i, 1); if (s.boom && Math.random() < .6) puff(s.e.x, s.e.z, .9, s.boom); } }
  for (let i = fxs.length; i--;) { const x = fxs[i]; x.t += dt * 2.4; x.o.scale.setScalar(Math.max(.01, x.r * Math.sqrt(x.t))); x.o.material.opacity = .9 * Math.max(0, 1 - x.t); if (x.t >= 1) { W.remove(x.o); x.o.material.dispose(); fxs.splice(i, 1); } }
  for (const b of belts) { b.t = (b.t + dt * .9) % 1; b.o.position.lerpVectors(b.a, b.b, b.t); b.o.position.y = .1; }
  drill.forEach(o => { o.position.y = Math.max(0, Math.sin(t * 2.4 + o.userData.ph)) * .06; o.rotation.y = Math.sin(t * .7 + o.userData.ph) * .4 + cam.az; });
  if (aimAt) { const w = Math.min(1, dt * 3); cam.x += (aimAt.x - cam.x) * w; cam.z += (aimAt.z - cam.z) * w; if (aimAt.d) cam.d += (aimAt.d - cam.d) * w; if (Math.hypot(aimAt.x - cam.x, aimAt.z - cam.z) < .05) aimAt = null; }
  if (pops.length) { for (let i = pops.length; i--;) { const p = pops[i]; p[1] = Math.min(1, p[1] + dt * 2.6); const x = p[1] - 1; p[0].scale.setScalar(Math.max(.01, (1 + 2.7 * x * x * x + 1.7 * x * x) * p[2])); if (p[1] === 1) pops.splice(i, 1); } stale(); }
  marks.children.forEach(q => q.material.opacity = .42 + Math.sin(t * 4) * .14);
  C.position.set(cam.x + Math.sin(cam.az) * Math.cos(cam.el) * cam.d, Math.sin(cam.el) * cam.d, cam.z + Math.cos(cam.az) * Math.cos(cam.el) * cam.d); C.lookAt(cam.x, 0, cam.z); R.render(S3, C); };
return { kit: () => ({ T, R, m, bit, eyes, G, cv }), creature, model, coat, trim, init, sync, show, reach, look, puff, info: () => R.info.render, draw, tileAt, groundAt, foeAt, tileScreen, pan, turn, zoom, shake, raidDraw, raidClear, cam, night: n => { wantNight = n; }, fit: S => { aimAt = null; const r = K.HALL[S.hall].r + ((S.land || []).length ? 2 : 0); cam.d = cv.clientWidth < cv.clientHeight ? 25 + r * 3 : 18 + r * 2; } };
})();
