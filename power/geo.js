// Small shape builder. Every point carries a colour and: paint (takes the colour of the thing), glow, roughness, metal.
import {T} from './world.js';
const c0 = new T.Color(), m4 = new T.Matrix4(), e0 = new T.Euler(), q0 = new T.Quaternion(), v0 = new T.Vector3(), one = new T.Vector3(1, 1, 1);
export class Geo {
  constructor() { this.P = []; this.N = []; this.K = []; this.M = []; }
  add(g, c = '#ffffff', o = {}) { if (o.rot || o.at) g.applyMatrix4(m4.compose(v0.set(...(o.at || [0, 0, 0])), q0.setFromEuler(e0.set(...(o.rot || [0, 0, 0]))), one)); const a = g.index ? g.toNonIndexed() : g, p = a.attributes.position.array, n = a.attributes.normal.array; c0.set(c); for (let i = 0; i < p.length; i++) { this.P.push(p[i]); this.N.push(n[i]); } for (let i = 0; i < p.length / 3; i++) { this.K.push(c0.r, c0.g, c0.b); this.M.push(o.p || 0, o.e || 0, o.r ?? .8, o.m || 0); } return this; }
  box(w, h, d, x, y, z, c, o = {}) { return this.add(new T.BoxGeometry(w, h, d), c, {...o, at: [x, y, z]}); }
  cyl(a, b, h, x, y, z, c, o = {}, s = 10) { return this.add(new T.CylinderGeometry(a, b, h, s), c, {...o, at: [x, y, z]}); }
  ball(r, x, y, z, c, o = {}, s = 10) { return this.add(new T.SphereGeometry(r, s, s * .7 | 0), c, {...o, at: [x, y, z]}); }
  geo() { const g = new T.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new T.Float32BufferAttribute(a, k)); A('position', this.P, 3); A('normal', this.N, 3); A('color', this.K, 3); A('aM', this.M, 4); return g; }
}
export const propMat = (W, h = {}, p = {}) => W.mat({vertexColors: true, ...p}, {key: 'prop' + (h.key || ''), gl: '.5', ...h, vc: 'attribute vec4 aM;varying vec4 vM;' + (h.vc || ''), vk: '#if defined(USE_INSTANCING_COLOR)\nvColor=color*mix(vec3(1.),instanceColor.xyz,aM.x);\n#else\nvColor=color;\n#endif\nvM=aM;', fc: 'varying vec4 vM;' + (h.fc || ''), fr: 'float roughnessFactor=vM.z;' + (h.fr || ''), fm: 'float metalnessFactor=vM.w;' + (h.fm || ''), fe: 'totalEmissiveRadiance+=vColor*vM.y;\n' + (h.fe || '')});
// a tube through rings. ring: {x,y,z,a,b,k}: centre, half widths, squareness. along: which way the tube runs
export const loft = (rings, seg = 14, cap = 3) => { const P = [], I = [], n = rings.length; for (const r of rings) for (let i = 0; i < seg; i++) { const t = i / seg * 6.28318, c = Math.cos(t), s = Math.sin(t), k = 2 / (r.k || 2), f = v => Math.sign(v) * Math.abs(v) ** k; P.push(r.x + (r.ux ? r.ux[0] : 1) * f(c) * r.a + (r.uy ? r.uy[0] : 0) * f(s) * r.b, r.y + (r.ux ? r.ux[1] : 0) * f(c) * r.a + (r.uy ? r.uy[1] : 0) * f(s) * r.b, r.z + (r.ux ? r.ux[2] : 0) * f(c) * r.a + (r.uy ? r.uy[2] : 1) * f(s) * r.b); }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg, c = a + seg, d = b + seg; I.push(a, b, c, b, d, c); }
  if (cap & 1) { const k = P.length / 3; P.push(rings[0].x, rings[0].y, rings[0].z); for (let i = 0; i < seg; i++) I.push(k, (i + 1) % seg, i); } if (cap & 2) { const k = P.length / 3, r = rings[n - 1], o = (n - 1) * seg; P.push(r.x, r.y, r.z); for (let i = 0; i < seg; i++) I.push(k, o + i, o + (i + 1) % seg); }
  const a = rings[0], z = rings[n - 1], X = a.ux || [1, 0, 0], Y = a.uy || [0, 0, 1], d = (z.x - a.x) * (X[1] * Y[2] - X[2] * Y[1]) + (z.y - a.y) * (X[2] * Y[0] - X[0] * Y[2]) + (z.z - a.z) * (X[0] * Y[1] - X[1] * Y[0]); if (d < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
export const flat = g => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };
