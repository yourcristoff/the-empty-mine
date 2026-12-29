// A small shape builder, and the one material used for bridges, pylons, special buildings, cars and trains.
import {T, sin, cos, PI, max, min, hypot, abs, CM} from './look.js';
// kinds of surface: 0 matte, 1 metal, 2 glass, 3 road deck, 4 light, 5 leaves, 6 rows of windows, 7 plasma, 8 pool, 9 sun panels, 10 light only at night, 11 grass, 12 moving light strip
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.k = []; this.u = []; this.i = []; this.C = [.6, .6, .6]; this.K = 0; this.E = 0; this.Q = 0; }
  set(c, k = 0, e = 0, spin = 0) { this.C = Array.isArray(c) ? c : [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255].map(v => v ** 2.2); this.K = k; this.E = e; this.Q = spin; return this; }
  v(x, y, z, a, b, c, u = 0, w = 0) { this.p.push(x, y, z); this.n.push(a, b, c); this.c.push(...this.C); this.k.push(this.K, this.E, this.Q); this.u.push(u, w); return this.p.length / 3 - 1; }
  quad(a, b, c, d, uv) { const [x1, y1, z1] = a, e = [b[0] - x1, b[1] - y1, b[2] - z1], f = [d[0] - x1, d[1] - y1, d[2] - z1]; let nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0]; const l = hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const L = hypot(...e), H = hypot(...f); uv = uv || [0, 0, L, 0, L, H, 0, H]; const q = [a, b, c, d].map((p, i) => this.v(p[0], p[1], p[2], nx, ny, nz, uv[i * 2], uv[i * 2 + 1])); this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); return this; }
  box(x, y, z, w, h, d, r = 0, o = {}) { const c = cos(r), s = sin(r), t = o.t == null ? 1 : o.t, tz = o.tz == null ? t : o.tz, P = (a, b, e) => { const k = b ? t : 1, kz = b ? tz : 1, X = a * w / 2 * k, Z = e * d / 2 * kz; return [x + X * c + Z * s, y + b * h, z - X * s + Z * c]; }; const A = P(-1, 0, 1), B = P(1, 0, 1), C = P(1, 0, -1), D = P(-1, 0, -1), a = P(-1, 1, 1), b = P(1, 1, 1), e = P(1, 1, -1), f = P(-1, 1, -1); this.quad(A, B, b, a).quad(B, C, e, b).quad(C, D, f, e).quad(D, A, a, f).quad(a, b, e, f); if (o.under) this.quad(D, C, B, A); return this; }
  // turned shape: rings of [radius, height], around x,z
  lathe(x, y, z, rings, n = 24, o = {}) { const sx = o.sx || 1, sz = o.sz || 1, a0 = o.a0 || 0, a1 = o.a1 == null ? PI * 2 : o.a1; for (let k = 0; k < rings.length - 1; k++) { const [r0, h0] = rings[k], [r1, h1] = rings[k + 1], dr = r1 - r0, dh = h1 - h0, l = hypot(dr, dh) || 1, ny = -dr / l, nr = dh / l, b = this.p.length / 3; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, c = cos(a), s = sin(a), q = o.flat ? 0 : 0; this.v(x + c * r0 * sx, y + h0, z + s * r0 * sz, c * nr, ny, s * nr, (a - a0) * max(r0, r1), h0); this.v(x + c * r1 * sx, y + h1, z + s * r1 * sz, c * nr, ny, s * nr, (a - a0) * max(r0, r1), h1); } for (let i = 0; i < n; i++) { const q = b + i * 2; this.i.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } return this; }
  smooth(x, y, z, rings, n = 28, o = {}) { const R = rings, sx = o.sx || 1, sz = o.sz || 1, a0 = o.a0 || 0, a1 = o.a1 == null ? PI * 2 : o.a1, b = this.p.length / 3; for (let k = 0; k < R.length; k++) { const p = R[max(0, k - 1)], q = R[min(R.length - 1, k + 1)], l = hypot(q[0] - p[0], q[1] - p[1]) || 1, nr = (q[1] - p[1]) / l, ny = -(q[0] - p[0]) / l; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, c = cos(a), s = sin(a); this.v(x + c * R[k][0] * sx, y + R[k][1], z + s * R[k][0] * sz, c * nr, ny, s * nr, (a - a0) * 10, R[k][1]); } } for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < n; i++) { const q = b + k * (n + 1) + i; this.i.push(q, q + n + 1, q + 1, q + n + 1, q + n + 2, q + 1); } return this; }
  dome(x, y, z, r, h = r, n = 28, m = 8, o) { const R = []; for (let i = 0; i <= m; i++) { const a = i / m * PI / 2; R.push([cos(a) * r, sin(a) * h]); } return this.smooth(x, y, z, R, n, o); }
  ball(x, y, z, r, n = 16) { const R = []; for (let i = 0; i <= n / 2; i++) { const a = -PI / 2 + i / (n / 2) * PI; R.push([cos(a) * r, sin(a) * r]); } return this.smooth(x, y, z, R, n); }
  // a tube along points
  tube(P, r, n = 8, closed = false) { const m = P.length, b = this.p.length / 3, rad = i => typeof r == 'function' ? r(i / (m - 1)) : r; let len = 0; for (let i = 0; i < m; i++) { const p = P[i], a = P[closed ? (i + m - 1) % m : max(0, i - 1)], e = P[closed ? (i + 1) % m : min(m - 1, i + 1)]; let tx = e[0] - a[0], ty = e[1] - a[1], tz = e[2] - a[2], l = hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; let ux = abs(ty) > .9 ? 1 : 0, uy = abs(ty) > .9 ? 0 : 1, uz = 0; let bx = ty * uz - tz * uy, by = tz * ux - tx * uz, bz = tx * uy - ty * ux; l = hypot(bx, by, bz) || 1; bx /= l; by /= l; bz /= l; ux = by * tz - bz * ty; uy = bz * tx - bx * tz; uz = bx * ty - by * tx; if (i) len += hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1], p[2] - P[i - 1][2]); for (let j = 0; j <= n; j++) { const q = j / n * PI * 2, c = cos(q), s = sin(q), X = bx * c + ux * s, Y = by * c + uy * s, Z = bz * c + uz * s, R = rad(i); this.v(p[0] + X * R, p[1] + Y * R, p[2] + Z * R, X, Y, Z, j / n * R * 6, len); } } const M = closed ? m : m - 1; for (let i = 0; i < M; i++) for (let j = 0; j < n; j++) { const q = b + i * (n + 1) + j, w = b + (i + 1) % m * (n + 1) + j; this.i.push(q, q + 1, w, q + 1, w + 1, w); } return this; }
  ring(x, y, z, R, r, n = 64, k = 8, tilt = 0) { const P = []; for (let i = 0; i < n; i++) { const a = i / n * PI * 2; P.push([x + cos(a) * R, y + sin(a) * R * sin(tilt), z + sin(a) * R * cos(tilt)]); } return this.tube(P, r, k, true); }
  disc(x, y, z, r, n = 24, sx = 1, sz = 1) { const b = this.v(x, y, z, 0, 1, 0, 0, 0); for (let i = 0; i <= n; i++) { const a = i / n * PI * 2; this.v(x + cos(a) * r * sx, y, z + sin(a) * r * sz, 0, 1, 0, cos(a) * r, sin(a) * r); } for (let i = 0; i < n; i++) this.i.push(b, b + i + 2, b + i + 1); return this; }
  build() { const g = new T.BufferGeometry(), f = (a, n) => new T.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('aC', f(this.c, 3)); g.setAttribute('aK', f(this.k, 3)); g.setAttribute('uv', f(this.u, 2)); g.setIndex(this.p.length / 3 > 65535 ? new T.BufferAttribute(new Uint32Array(this.i), 1) : new T.BufferAttribute(new Uint16Array(this.i), 1)); return g; }
}
// instance data: iP = place and turn, iT = [top of the finished part, how much light, spin angle, size], iC = tint
const VH = `attribute vec3 aC,aK;varying vec3 vC,vO;varying vec2 vU;varying vec4 vK;varying float vLi,vCl;
#ifdef INST
attribute vec4 iP,iT;attribute vec3 iC;
#endif
`, VB = `vC=aC;vU=uv;vK=vec4(aK,0.);vec3 o=position,n=normal;vO=o;
#ifdef INST
if(aK.z>.5){float a=iT.z*(aK.z>1.5?-1.:1.);if(aK.z<2.5){float py=float(PIV);o.y-=py;float c=cos(a),s=sin(a);o.xy=vec2(o.x*c-o.y*s,o.x*s+o.y*c);n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);o.y+=py;}else if(aK.z>3.5){float py=aK.z<5.5?.9:1.42;float a2=sin(iT.z+(aK.z<4.5||aK.z>6.5?3.14:0.))*(aK.z<5.5?.55:.4);o.y-=py;float c=cos(a2),s=sin(a2);o.yz=vec2(o.y*c-o.z*s,o.y*s+o.z*c);o.y+=py;}else{float c=cos(iT.z*.3),s=sin(iT.z*.3);o.xz=vec2(o.x*c-o.z*s,o.x*s+o.z*c);n.xz=vec2(n.x*c-n.z*s,n.x*s+n.z*c);}}
float cr=cos(iP.w),sr=sin(iP.w);o*=iT.w;vP=vec3(o.x*cr+o.z*sr,o.y,-o.x*sr+o.z*cr)+iP.xyz;vN=vec3(n.x*cr+n.z*sr,n.y,-n.x*sr+n.z*cr);vLi=iT.y;vCl=iT.x;if(aC.r<0.)vC=iC*-aC.r;vK.w=fract(iP.x*.137+iP.z*.071);
#else
vP=o;vN=n;vLi=1.;vCl=9999.;
#endif
`;
export const SOLID = `varying vec3 vC,vO;varying vec2 vU;varying vec4 vK;varying float vLi,vCl;`, SOLF = `
vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;float k=floor(vK.x+.5);
#ifdef INST
if(vP.y>vCl){vec2 g=abs(fract(vP.xz*.5+vP.y*.5)-.5);if(fract(vP.y*.35)<.08||min(g.x,g.y)<.03){if(h2(gl_FragCoord.xy)>.55)discard;gl_FragColor=vec4(air(vec3(.1,.75,1.)*(.5+1.2*uN),vP),1.);return;}discard;}
#endif
vec3 a=vC,e=vec3(0.);float ro=.7,re=.04,ao=clamp(.55+vP.y*.08,0.,1.);
if(k<.5){a*=.85+.3*n2(vP.xz*.7+vP.y*.9);}
else if(k<1.5){ro=.28;re=.35;}
else if(k<2.5){ro=.08;re=.5;float w=step(.35,h2(floor(vU*vec2(.4,.3))+vK.w*9.));e=vec3(1.,.72,.42)*w*uN*.55*vLi*step(.01,vK.y);a*=.3;}
else if(k<3.5){float x=vU.x,z=vU.y;a=vec3(.035,.036,.04)*(.8+.4*n2(vP.xz*2.));float d=max(0.,1.-vd*.004);a=mix(a,vec3(.55),smoothstep(.16,.08,abs(abs(x)-3.7))*.7);a=mix(a,vec3(.6),smoothstep(.12,.06,abs(x))*step(.5,fract(z*.12))*.8);ro=mix(.8,.25,uWet);re=.04+.2*uWet;e=vec3(.2,.75,1.)*smoothstep(.3,.0,abs(abs(x)-4.3))*(.15+uN*.9);}
else if(k<4.5)e=vC*vK.y*mix(.4,1.,uN)*max(vLi,.05);
else if(k<5.5){float n=n2(vP.xz*1.7+vP.y)*.6+n2(vP.xz*5.+vP.y*4.)*.4;a*=.45+1.1*n;ro=.9;a=mix(a,vec3(.75,.8,.85),uSnow*step(.3,N.y)*step(.35,n));}
else if(k<6.5){vec2 q=vU/vec2(2.6,3.4),c=floor(q),f=fract(q);float af=clamp(1.6-fwidth(q.y)*2.,0.,1.),w=smoothstep(.06,.1,f.x)*smoothstep(.94,.9,f.x)*smoothstep(.24,.28,f.y)*smoothstep(.95,.91,f.y);float on=step(1.-.55*uN-.06,h2(c+floor(vK.w*99.)));w=mix(.62,w,af);a=mix(a,vec3(.02,.03,.04),w);re=mix(.04,.45,w);ro=mix(.7,.08,w);e=mix(vec3(1.,.66,.34),vec3(.75,.88,1.),step(.6,h2(c.yx+3.)))*w*mix(.5,on,af)*uN*1.15*vLi*(.5+.8*h2(c+5.));}
else if(k<7.5){float n=n2(vO.xz*.6+uT*.9)+n2(vO.xy*.9-uT*1.3);float fr=pow(1.-abs(dot(N,V)),1.5);e=mix(vec3(1.4,.75,.3),vec3(.5,.9,1.6),n*.6)*(1.+n)*vK.y*(1.2-fr*.7);a=vec3(0.);}
else if(k<8.5){N.xz+=(vec2(n2(vP.xz*1.4+uT*.6),n2(vP.zx*1.5-uT*.5))-.5)*.09;N=normalize(N);a=vec3(.015,.05,.06);re=.12;ro=.04;}
else if(k<9.5){vec2 g=abs(fract(vU*vec2(.5,.8))-.5);a=mix(vec3(.012,.02,.05),vec3(.2,.22,.25),smoothstep(.45,.48,max(g.x,g.y))*max(0.,1.-vd*.003));ro=.12;re=.5;}
else if(k<10.5)e=vC*vK.y*uN*max(vLi,.0);
else if(k<11.5){float n=fb(vP.xz*.5);a=mix(vec3(.03,.075,.018),vec3(.075,.13,.03),n)*(.7+.6*n2(vP.xz*7.));a=mix(a,vec3(.75,.8,.86),uSnow*.9);ro=.95;}
else {float s=fract(vU.y*.02-uT*.5+vK.w);e=vC*vK.y*(.25+pow(s,8.)*2.)*mix(.5,1.,uN);}
#ifdef BIG
a=mix(a,vec3(.8,.84,.9),uSnow*smoothstep(.6,.85,N.y)*.8*step(k,1.5));
#endif
float s=shd();vec3 c=lit(a*(1.-re*.5),N,vP,ao,s);vec3 rv=reflect(-V,N);float F=re+(1.-re)*pow(1.-max(dot(N,V),0.),5.)*(1.-ro);vec3 sk=skyc(rv)*(rv.y>0.?1.:.35);c+=sk*F*(1.-ro*.6)*mix(vec3(1.),a*2.2+.2,step(.5,k)*step(k,1.5));c+=uSunC*ggx(N,V,uSun,max(ro,.07))*F*s*.6*step(0.,dot(N,uSun));
#ifdef HOTL
c+=vC*vLi*HOTL;
#endif
c+=e;gl_FragColor=vec4(air(c,vP),1.);`;
export const solidMat = (W, inst, o = {}) => { const def = {PIV: (o.piv || 0).toFixed(2), ...(inst ? {INST: 1} : {BIG: 1}), ...(o.def || {})}, m = W.mat({vh: VH, v: VB, fh: SOLID, f: SOLF, def, side: o.side}); if (!o.side) W.flips.push(m); m.dep = W.depth(VH + 'uniform float uN;', VB, '\n#ifdef INST\nif(vP.y>vCl)discard;\n#endif\n', {def, fh: 'varying float vCl;'}); return m; };
// a crowd of copies of one shape
export const crowd = (W, g, n, o = {}) => { const b = new T.InstancedBufferGeometry(); for (const k in g.attributes) b.setAttribute(k, g.attributes[k]); b.index = g.index; const P = W.ia(n, 4), t = W.ia(n, 4), c = W.ia(n, 3); b.setAttribute('iP', P); b.setAttribute('iT', t); b.setAttribute('iC', c); b.instanceCount = 0; const m = o.mat || solidMat(W, true, o), M = new T.Mesh(b, m); M.customDepthMaterial = m.dep; M.frustumCulled = false; M.castShadow = o.cast !== false; M.receiveShadow = true; if (o.layer) M.layers.set(o.layer); W.S.add(M);
  return {M, n: 0, max: n, clear() { this.n = 0; }, put(x, y, z, r, top = 9999, li = 1, spin = 0, s = 1, R = .6, G = .6, B = .6) { const i = this.n; if (i >= n) return; this.n++; let q = i * 4; const p = P.array, u = t.array, w = c.array; p[q] = x; p[q + 1] = y; p[q + 2] = z; p[q + 3] = r; u[q] = top; u[q + 1] = li; u[q + 2] = spin; u[q + 3] = s; q = i * 3; w[q] = R; w[q + 1] = G; w[q + 2] = B; }, done() { b.instanceCount = this.n; M.visible = this.n > 0; for (const a of [P, t, c]) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * a.itemSize); a.needsUpdate = true; } }}; };
