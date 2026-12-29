// The picture: sky, wet ground with a real mirror, lamp light, smoke and fire, halos, marks on the ground, and the film look.
import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
export {T};
export const {sin, cos, min, max, PI, hypot, floor, abs, exp, sqrt, atan2, random: rnd} = Math;
export const cl = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, rr = (a, b) => a + rnd() * (b - a), pickOf = a => a[rnd() * a.length | 0];
export const hs = (x, y = 0) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
export const small = min(innerWidth, innerHeight) < 600;
export const PT = 62, NB = 3, SEA = 224, EDGE = 222; // one block with its street, blocks each way from the middle, where the water starts
export const isSea = (x, z) => z > SEA && !(x > 44 && x < 116 && z < 268);

export const NOISE = `float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
// Every street lamp lights the things near it. Two lamps for each quarter of a block, read from a small picture so they can break.
export const LAMPS = `uniform float uT,uN,uSt,uWet;uniform highp sampler2D tL,tB;
vec3 lampL(vec3 p,vec3 n,vec3 v,float gl){vec2 id=floor(p.xz/62.+.5);if(max(abs(id.x),abs(id.y))>3.5||p.y>9.)return vec3(0.);
vec2 b=p.xz-id*62.,s=vec2(b.x<0.?-1.:1.,b.y<0.?-1.:1.);ivec2 t=ivec2(int(id.x+3.)*4+(s.x>0.?2:0),int(id.y+3.)*2+(s.y>0.?1:0));vec3 o=vec3(0.);
for(int k=0;k<2;k++){vec3 q=vec3(id.x*62.+s.x*(k==0?24.:11.),6.1,id.y*62.+s.y*(k==0?11.:24.))-p;float d2=dot(q,q);vec3 l=q*inversesqrt(d2);vec4 c=texelFetch(tL,t+ivec2(k,0),0);
float f=(max(dot(n,l),0.)+.06)*smoothstep(-.05,.8,l.y)*34./(d2+7.);if(gl>0.)f+=gl*pow(max(dot(n,normalize(l+v)),0.),90.)*smoothstep(.1,.6,l.y)*min(1.,60./d2);o+=c.rgb*c.a*f;}return o*uN;}`;

export function makeWorld(host, opt = {}) {
const R = new T.WebGLRenderer({antialias: false, powerPreference: 'high-performance'}); host.append(R.domElement);
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.info.autoReset = false;
let dpr = min(devicePixelRatio || 1, small ? 1.35 : 1.6), tier = 0;
const S = new T.Scene(), C = new T.PerspectiveCamera(62, 1, .1, 2600); S.fog = new T.FogExp2(0x9db4c8, .004);
const tex = (w, h, d) => { const t = new T.DataTexture(d || new Uint8Array(w * h * 4), w, h, T.RGBAFormat, T.UnsignedByteType); t.needsUpdate = true; return t; };
const v4 = () => new T.Vector4(0, -99, 0, 0), four = [0, 1, 2, 3];
const U = {uT: {value: 0}, uSun: {value: new T.Vector3(.5, .6, .3)}, uN: {value: 0}, uSt: {value: 0}, uWet: {value: .6}, uHz: {value: new T.Color()}, uZn: {value: new T.Color()}, uSc: {value: new T.Color()}, uP: {value: four.map(v4)}, uPc: {value: four.map(() => new T.Color())}, tL: {value: tex(28, 14)}, tB: {value: tex(7, 7)}, tR: {value: null}, uRM: {value: new T.Matrix4()}, uRz: {value: 8}, uFg: {value: 0}, uBo: {value: 0}, uFc: {value: S.fog.color}};
const col = new T.Color(), O = new T.Object3D();

// ---- materials: every lit thing gets the street lamps added through this ----
const mat = (p, h = {}) => {
  const m = new T.MeshStandardMaterial(p); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, h.u || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (h.vc || '')).replace('#include <color_vertex>', h.vk || '#include <color_vertex>').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (h.vn || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (h.vb || ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (h.nolamp ? 'uniform float uT,uN,uSt,uWet;uniform highp sampler2D tL,tB;' : LAMPS) + NOISE + (h.fc || '')).replace('#include <color_fragment>', '#include <color_fragment>\nvec3 Vw=(vec4(vViewPosition,0.)*viewMatrix).xyz,wp=cameraPosition-Vw;Vw=normalize(Vw);\n' + (h.fk || '')).replace('#include <roughnessmap_fragment>', h.fr || '#include <roughnessmap_fragment>').replace('#include <metalnessmap_fragment>', h.fm || '#include <metalnessmap_fragment>').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (h.fn || '')).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (h.nolamp ? '' : 'float kd=length(vViewPosition);vec3 Nw=normalize((vec4(normal,0.)*viewMatrix).xyz);vec3 LL=lampL(wp,Nw,Vw,' + (h.gl || '0.') + ')' + (h.key == 'ground' ? '' : '+vec3(.8,.84,1.)*(.12+uN)*(.35+.65*max(dot(Nw,Vw),0.))*.55/(1.+kd*kd*.035)') + ';totalEmissiveRadiance+=diffuseColor.rgb*LL;') + (h.fe || ''));
  }; m.customProgramCacheKey = () => h.key || JSON.stringify([h.vc, h.vb, h.fk, h.fe, h.gl, h.vk]); return m;
};

// ---- sky ----
const SK = `uniform vec3 uSun,uHz,uZn,uSc,uFc;uniform float uN,uT,uSt,uFg,uBo;vec3 skyc(vec3 v){float y=max(v.y,0.),m=max(dot(v,uSun),0.);vec3 c=mix(uHz,uZn,pow(y,.42));c+=uSc*(pow(m,5.)*.22+pow(m,60.)*.5);c+=vec3(.13,.055,.06)*exp(-y*7.)*uN;c*=1.-uSt*.68;return c;}`;
const skyM = new T.ShaderMaterial({side: T.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NOISE + SK + `varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=skyc(v);float y=max(v.y,0.),m=max(dot(v,uSun),0.);c+=uSc*smoothstep(.99955,.9998,m)*26.*(1.-uSt);
vec3 mo=normalize(vec3(-.5,.42,-.72));float md=dot(v,mo);c+=vec3(.75,.85,1.)*smoothstep(.99965,.99978,md)*(.7+.5*n2(v.xy*190.))*uN*1.5*(1.-uSt)+vec3(.2,.26,.4)*pow(max(md,0.),300.)*uN;
vec2 g=vec2(atan(v.x,v.z)*150.,asin(v.y)*150.),i=floor(g);c+=step(.982,h2(i+3.))*smoothstep(.3,0.,length(fract(g)-.5))*uN*uN*(1.-uSt)*(.4+1.2*h2(i))*smoothstep(.06,.4,y);
vec2 q=v.xz/(v.y+.16);float a=fb(q*1.1+vec2(uT*.006,0.)),b=fb(q*2.7+a*1.5-vec2(uT*.01,0.)),f=smoothstep(.46-uSt*.3,.86-uSt*.3,a*.7+b*.42)*smoothstep(0.,.14,y);float l=fb(q*1.1+vec2(uT*.006,0.)+uSun.xz*.13);vec3 cc=mix(uHz*.55+uSc*.1,uHz*.9+uSc*.95,clamp((a-l)*4.+.45+pow(m,6.)*.6,0.,1.));cc+=vec3(.05,.022,.026)*uN*exp(-y*2.);cc=mix(cc,vec3(.05,.06,.075)*(1.-uN*.5),uSt*.86);c=mix(c,cc,f*.9);c+=vec3(.55,.62,.9)*uBo*(.12+f*(.5+l));c=mix(c,uFc,uFg*(1.-.12*y));gl_FragColor=vec4(c,1.);}`});
const sky = new T.Mesh(new T.SphereGeometry(1500, 40, 24), skyM); sky.frustumCulled = false; S.add(sky);

// ---- the ground: asphalt, pavement, grass, water. All of it reflects through a mirror picture that gets blurry on rough spots ----
const gm = mat({roughness: .8}, {key: 'ground', gl: '0.', fc: `uniform vec4 uP[4];uniform vec3 uPc[4];uniform sampler2D tR;uniform mat4 uRM;uniform float uRz;
float bump(vec2 p){return n2(p*7.)*.6+n2(p*19.)*.4;}`, fk: `
vec2 id=floor(wp.xz/62.+.5),b=wp.xz-id*62.,ab=abs(b);float inC=step(max(abs(id.x),abs(id.y)),3.5);float e=max(ab.x,ab.y);vec4 bt=inC>.5?texelFetch(tB,ivec2(id+3.),0):vec4(0.);float typ=floor(bt.r*255./40.+.5);
float cd=length(cameraPosition-wp),fw=clamp(1.-cd*.012,0.,1.);
float sea=step(224.,wp.z)*(1.-step(44.,wp.x)*step(wp.x,116.)*step(wp.z,268.)),pier=step(224.,wp.z)*(1.-sea);
float road=smoothstep(23.95,24.05,e)*(1.-sea)*(1.-pier),n=fb(wp.xz*.13),g=n2(wp.xz*9.),g2=fb(wp.xz*1.3),fine=n2(wp.xz*34.);
vec3 as=vec3(.034,.035,.038)*(.6+.35*g+.5*g2+.35*fine*fw);float patchy=step(.62,n2(floor(wp.xz*vec2(.11,.17))+3.));as*=1.-patchy*.28;
float cr=abs(fb(wp.xz*.55+7.)-.47);as*=mix(1.,smoothstep(0.,.012,cr),.55*fw);
vec2 r2=31.-ab;float mn=min(r2.x,r2.y),mx=max(r2.x,r2.y);float along=r2.x<r2.y?wp.z:wp.x;
float ln=(smoothstep(.02,.05,mn)-smoothstep(.13,.16,mn))*step(10.6,mx);float dash=(1.-smoothstep(.07,.1,abs(mn-4.55)))*step(.5,fract(along*.14))*step(10.6,mx);
float zb=step(7.5,mx)*step(mx,10.3)*step(mn,6.7)*step(.5,fract(mn*.82+.1));float stop=step(10.9,mx)*step(mx,11.3)*step(mn,6.7);
float wear=smoothstep(.25,.6,g2+.25*fine);vec3 c=mix(as,vec3(.42,.4,.36),max(max(zb,stop)*.85,dash*.5)*wear);c=mix(c,vec3(.5,.34,.06),ln*.7*wear);
vec2 mh=wp.xz-id*62.-sign(b)*vec2(28.6,14.5);float md=length(mh);c=mix(c,vec3(.03)*(.6+.8*step(.5,fract(mh.x*7.))*step(.5,fract(mh.y*7.))),1.-smoothstep(.36,.4,md));
vec2 ts=typ<.5||typ>3.5?vec2(1.6,.8):vec2(1.2);vec2 tq=wp.xz/ts;tq.x+=.5*mod(floor(tq.y),2.);vec2 tl=abs(fract(tq)-.5);vec3 pv=vec3(.135,.13,.122)*(.68+.42*h2(floor(tq)+9.)+.22*g+.16*fine*fw)*(1.-.55*smoothstep(.465,.49,max(tl.x,tl.y))*fw);pv*=.75+.4*g2;
if(typ>3.5&&e<19.2){float rg=length(b);pv=mix(vec3(.15,.125,.1),vec3(.075,.08,.09),step(.5,fract(rg*.16)))*(.7+.4*h2(vec2(floor(rg*1.6),floor(atan(b.y,b.x)*max(4.,floor(rg*2.5)))))+.2*g);}
float kerb=smoothstep(23.5,23.58,e);pv=mix(pv,vec3(.2,.195,.185)*(.8+.3*g)*(1.-.5*step(.97,fract(along*.8))),kerb*(1.-pier));
float grass=0.;if(typ>.5&&typ<1.5){float pth=min(abs(ab.x-ab.y),abs(e-9.));grass=step(e,19.)*smoothstep(1.1,1.3,pth+.3*g);}if(typ>1.5&&typ<2.5)grass=step(e,19.)*smoothstep(.75,.85,abs(ab.x-9.6))*step(e,18.8);
vec3 gr=mix(vec3(.022,.042,.012),vec3(.06,.085,.025),g2)*(.55+.9*fine*fw+.3*g);pv=mix(pv,gr,grass);if(typ>2.5&&typ<3.5&&e<19.2)pv=vec3(.1,.098,.092)*(.7+.5*g2+.2*fine)*(1.-.4*step(.985,max(fract(wp.x*.2),fract(wp.z*.2))));
if(pier>.5){pv=vec3(.13,.085,.05)*(.6+.5*h2(vec2(floor(wp.z*3.),floor(wp.x*.2))))*(1.-.7*step(.93,fract(wp.z*3.)));}
if(typ>4.5&&typ<5.5&&e<19.2)pv=mix(vec3(.05,.12,.06),vec3(.5),step(abs(e-14.),.08)+step(abs(length(b)-4.),.08)+step(ab.x,.08)*step(ab.y,14.))*(.7+.4*g);
c=mix(pv,c,road);float outer=1.-inC;c=mix(c,vec3(.03,.032,.03)*(.6+.6*g2),outer*(1.-sea)*(1.-pier));
float pud=smoothstep(.5,.6,n+.06*g2+(uWet-.6)*.42)*mix(.75,1.,road)*(1.-grass)*step(.05,uWet);pud=max(pud,smoothstep(.55,.0,abs(e-24.4))*.6*road*uWet);
if(sea>.5){pud=1.;c=vec3(.004,.012,.016);}
diffuseColor.rgb=c*mix(1.,.62,uWet*(1.-grass)*(1.-sea));float wetR=mix(1.-uWet*.55,.03,pud);`,
fr: 'float roughnessFactor=mix(mix(.95,.42,uWet),.12,pud);if(grass>.5)roughnessFactor=.95;', fn: `
vec2 dn=vec2(0.);if(sea>.5){vec2 q=wp.xz;dn=vec2(n2(q*.35+uT*.5)-n2(q*.35+vec2(1.3,0.)+uT*.5),n2(q*.3-uT*.4)-n2(q*.3+vec2(0.,1.3)-uT*.4))*.16+vec2(n2(q*1.7+uT)-.5,n2(q*1.9-uT*1.2)-.5)*.09;dn/=1.+cd*.012;}
else{dn=(vec2(bump(wp.xz),bump(wp.xz+31.))-.5)*mix(.16,.012,pud)*fw;if(uSt>.05){for(int i=0;i<2;i++){vec2 q=wp.xz*(1.1+float(i)*.7)+float(i)*9.,ii=floor(q),f=fract(q)-.5;float t=fract(uT*1.3+h2(ii)*7.);float d=length(f-(h2(ii+floor(uT*1.3+h2(ii)*7.))-.5)*.4);dn+=normalize(f+.001)*sin((d-t*.5)*44.)*exp(-abs(d-t*.5)*26.)*(1.-t)*.3*uSt*fw*mix(.3,1.,pud);}}}
normal=normalize((viewMatrix*vec4(normalize(vec3(-dn.x,1.,-dn.y)),0.)).xyz);`,
fe: `{vec4 rp=uRM*vec4(wp,1.);vec2 ru=rp.xy/rp.w;float ro=sea>.5?.12:wetR,F=.05+.95*pow(1.-clamp(Vw.y,0.,1.),4.2);ru+=dn*vec2(.35,.7)*(sea>.5?1.3:.8)/(1.+cd*.02);float lod=ro*4.6,st=ro*.055/(1.+cd*.01);vec3 rf=vec3(0.);float ws=0.;for(int i=-2;i<=2;i++){float w=1.-abs(float(i))*.27;rf+=w*min(textureLod(tR,ru+vec2((fine-.5)*ro*.012,(float(i)+g-.5)*st),lod).rgb,vec3(7.));ws+=w;}rf/=ws;
float am=mix(F*.95,F*.9+.1,pud)*(sea>.5?1.:mix(.16+.4*uWet,1.,pud)*step(.02,uWet))*(1.-grass*.9);totalEmissiveRadiance+=rf*am;
if(sea<.5){float sh=bt.g*smoothstep(4.4,0.,e-19.2)*step(19.2,e)*inC;float hq=h2(floor(vec2(along,0.)/6.4)+id*3.);vec3 sc=hq<.4?vec3(1.,.66,.36):hq<.6?vec3(1.,.28,.5):hq<.8?vec3(.3,.8,1.):vec3(.9,.85,.7);totalEmissiveRadiance+=diffuseColor.rgb*sc*sh*2.6*(.08+uN);}
for(int i=0;i<4;i++){vec3 q=wp-uP[i].xyz;totalEmissiveRadiance+=uPc[i]*diffuseColor.rgb*uP[i].w/(1.+dot(q,q)*.05);}
diffuseColor.rgb*=1.-.0*sea;}`});
const ground = new T.Mesh(new T.PlaneGeometry(1800, 1800).rotateX(-PI / 2), gm); ground.receiveShadow = true; S.add(ground);

// ---- light ----
const sun = new T.DirectionalLight(0xffffff, 4); sun.castShadow = true; const sz = small ? 1024 : 2048; sun.shadow.mapSize.set(sz, sz);
Object.assign(sun.shadow.camera, {left: -58, right: 58, top: 58, bottom: -58, near: 20, far: 460}); sun.shadow.bias = -.0004; sun.shadow.normalBias = .09; S.add(sun, sun.target);
const hemi = new T.HemisphereLight(0xa8c4e8, 0x4a4030, 1); S.add(hemi);
const fl = four.map(() => { const l = new T.PointLight(0xffa050, 0, 60, 1.5); S.add(l); l.v = 0; l.k = 4; return l; });
const flash = (x, y, z, v, c = 0xffa050, k = 5) => { const l = fl.reduce((a, b) => a.v < b.v ? a : b); l.position.set(x, y, z); l.color.set(c); l.v = v; l.k = k; }, glow = (i, x, y, z, v, c) => { const l = fl[i]; l.position.set(x, y, z); if (c != null) l.color.set(c); l.v = max(l.v, v); l.k = 9; };

const pm = new T.PMREMGenerator(R), es = new T.Scene(); es.add(new T.Mesh(sky.geometry, skyM)); let env;

// ---- smoke, fire, sparks: one cloud of soft puffs, lit by the sky and by your powers ----
const PN = 2600, pg = new T.InstancedBufferGeometry(), q0 = new T.PlaneGeometry(1, 1); pg.index = q0.index; pg.setAttribute('position', q0.attributes.position);
const ia = (g, n, k, N) => { const a = new Float32Array(N * k), t = new T.InstancedBufferAttribute(a, k).setUsage(T.DynamicDrawUsage); g.setAttribute(n, t); return [a, t]; };
const [pA, aA] = ia(pg, 'A', 4, PN), [pB, aB] = ia(pg, 'B', 4, PN), [pC, aC] = ia(pg, 'K', 3, PN);
const prem = {transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor};
const pM = new T.ShaderMaterial({...prem, uniforms: U, vertexShader: `attribute vec4 A,B;attribute vec3 K;varying vec2 v;varying vec4 b;varying vec3 k,su,pl;uniform vec3 uSun;uniform vec4 uP[4];uniform vec3 uPc[4];void main(){v=position.xy*2.;b=B;k=K;float c=cos(B.z),s=sin(B.z);vec4 m=viewMatrix*vec4(A.xyz,1.);vec2 q=mat2(c,s,-s,c)*position.xy*A.w;
if(B.w>.5){vec3 d=(viewMatrix*vec4(0.,-1.,0.,0.)).xyz;q=position.x*vec2(d.y,-d.x)*A.w*.35+position.y*d.xy*A.w*16.;}
m.xy+=q;pl=vec3(0.);for(int i=0;i<4;i++){vec3 d=A.xyz-uP[i].xyz;pl+=uPc[i]*uP[i].w/(1.+dot(d,d)*.09);}su=(viewMatrix*vec4(uSun,0.)).xyz;su.xy=mat2(c,-s,s,c)*su.xy;gl_Position=projectionMatrix*m;}`,
fragmentShader: NOISE + `varying vec2 v;varying vec4 b;varying vec3 k,su,pl;uniform float uN,uSt;uniform vec3 uSc,uHz;void main(){float r=length(v);if(r>1.)discard;if(b.y>1.5){float d=pow(1.-r,2.2);gl_FragColor=vec4(k*d*b.x,0.);return;}
float n=fb(v*1.7+b.z*13.),n3=fb(v*4.+b.z*7.);float d=smoothstep(1.,.1,r+(n-.42)*.95+(n3-.45)*.35);d*=.82+.5*(n3-.35);float a=clamp(d*b.x*1.12,0.,1.);if(a<.004)discard;vec3 nn=normalize(vec3(v+(vec2(n,n3)-.45)*1.4,.75));float l=clamp(dot(nn,su)*.6+.4,0.,1.);
vec3 lit=k*(uSc*l*1.15+uHz*.55*(1.-uSt*.5)+vec3(.03,.028,.034)*uN+pl*(.5+.5*n));float h=b.y;vec3 fire=mix(vec3(.7,.05,.005),vec3(3.4,1.,.12),smoothstep(.2,.7,d*h*1.3));fire=mix(fire,vec3(7.,4.2,1.7),smoothstep(.62,1.05,d*h*1.25));if(k.b>k.r*1.6)fire=fire.bgr*vec3(1.,.8,1.15);
lit*=mix(1.12,.62,d*(.45+.55*smoothstep(.55,-.6,nn.y+n-.45)));vec3 c=mix(lit,fire,smoothstep(.05,.5,h*d*1.4));gl_FragColor=vec4(c*a,a*(1.-h*.55));}`});
const puffs = new T.Mesh(pg, pM); puffs.frustumCulled = false; puffs.renderOrder = 5; S.add(puffs);
const P = [], puff = o => { if (P.length >= (small && !W.rich ? 1300 : PN)) { P[rnd() * P.length | 0] = P[P.length - 1]; P.pop(); } o.t = 0; o.a ??= 1; o.r = rnd() * 7; o.w ??= (rnd() - .5) * .6; o.vx ??= 0; o.vy ??= 0; o.vz ??= 0; o.drag ??= .6; o.g ??= 0; o.gr ??= 0; o.s0 = o.s; P.push(o); };
const smoke = (x, y, z, s, l, c = .2, h = 0, v = 2) => puff({x, y, z, s, gr: s * .55, l: l * (.7 + rnd() * .6), c: [c, c * .96, c * .92], h, vx: (rnd() - .5) * v, vy: v * (.6 + rnd() * .6), vz: (rnd() - .5) * v});
const spark = (x, y, z, v, c = [4, 1.8, .5], s = .6, l = 1.2, up = 1) => { const a = rnd() * 7, e = rnd() * 1.2, q = v * (.4 + rnd() * .7); puff({x, y, z, s, gr: -s * .3, l: l * (.5 + rnd()), c, k: 2, vx: cos(a) * cos(e) * q, vy: sin(e) * q * up + v * .2, vz: sin(a) * cos(e) * q, g: 16, drag: .25}); };

// ---- halos: the soft glow around every lamp and headlight ----
const HN = 620, hg = new T.InstancedBufferGeometry(); hg.index = q0.index; hg.setAttribute('position', q0.attributes.position); const [hA, hAa] = ia(hg, 'A', 4, HN), [hC, hCa] = ia(hg, 'K', 3, HN); let hn = 0;
const halos = new T.Mesh(hg, new T.ShaderMaterial({...prem, vertexShader: 'attribute vec4 A;attribute vec3 K;varying vec2 v;varying vec3 k;void main(){v=position.xy*2.;vec4 m=viewMatrix*vec4(A.xyz,1.);float d=-m.z;m.xyz*=1.-min(.5,.35/max(d,.5));k=K*exp(-d*.006);m.xy+=position.xy*A.w*(1.+d*.006);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec2 v;varying vec3 k;void main(){float r=length(v);if(r>1.)discard;float f=pow(1.-r,3.)*.3+exp(-r*r*70.)*1.1;f+=.12*exp(-abs(v.y)*34.)*(1.-abs(v.x))*(1.-abs(v.x));gl_FragColor=vec4(k*f,0.);}'})); halos.frustumCulled = false; halos.renderOrder = 6; S.add(halos);
const halo = (x, y, z, s, r, g, b) => { if (hn >= HN) return; hA[hn * 4] = x; hA[hn * 4 + 1] = y; hA[hn * 4 + 2] = z; hA[hn * 4 + 3] = s; hC[hn * 3] = r; hC[hn * 3 + 1] = g; hC[hn * 3 + 2] = b; hn++; };

// ---- marks on the ground: 0 shadow, 1 burn, 2 cracks, 3 frost, 4 headlight, 5 job ring, 6 hot cracks ----
const DN = 420, dg = new T.InstancedBufferGeometry(), dq = new T.PlaneGeometry(1, 1).rotateX(-PI / 2); dg.index = dq.index; dg.setAttribute('position', dq.attributes.position); const [dA, dAa] = ia(dg, 'A', 4, DN), [dB, dBa] = ia(dg, 'B', 4, DN), [dC, dCa] = ia(dg, 'K', 3, DN); let dn = 0; const marks = [];
const decM = new T.ShaderMaterial({...prem, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: U, vertexShader: 'attribute vec4 A,B;attribute vec3 K;varying vec2 v;varying vec4 b;varying vec3 k;varying float D;void main(){v=position.xz*2.;b=B;k=K;float c=cos(B.x),s=sin(B.x);vec3 p=vec3(position.x*B.y,0.,position.z*A.w);p.xz=mat2(c,-s,s,c)*p.xz;vec4 m=viewMatrix*vec4(p+A.xyz,1.);D=-m.z;gl_Position=projectionMatrix*m;}',
fragmentShader: NOISE + `varying vec2 v;varying vec4 b;varying vec3 k;varying float D;uniform float uN,uT;uniform vec3 uHz,uSc;void main(){float r=length(v),t=b.z,a=b.w;vec4 o=vec4(0.);
if(t>6.5){o=vec4(k*pow(max(0.,1.-r),1.6)*a,0.);}else if(t<.5){vec2 q=abs(v);float d=mix(r,length(max(q-.35,0.))/.65,k.r);o=vec4(0.,0.,0.,smoothstep(1.,.15,d)*a);}
else if(t<1.5){float n=fb(v*3.+k.r*30.),s=smoothstep(1.,.25,r+(n-.45)*.9);o=vec4(vec3(.004),s*a*.9);}
else if(t<3.&&t>1.5&&t<2.5||t>5.5){float n=fb(v*2.+k.r*30.),an=atan(v.y,v.x),c=1.;for(int i=0;i<2;i++){float fi=float(i),q=an*(2.2+fi*1.9)+n*3.+k.r*9.+fi;c=min(c,abs(fract(q)-.5)*2.*r*(1.1-fi*.2)+.0);}float ring=min(abs(r-.35-n*.2),abs(r-.7-n*.2));float w=.05*(1.-r*.8);float ck=1.-smoothstep(w*.3,w,min(c,ring*1.6));ck*=smoothstep(1.,.7,r);if(t>5.5){float hot=.6+.4*sin(uT*3.+n*20.);o=vec4(vec3(5.,1.1,.12)*ck*hot*a+vec3(.5,.08,.01)*smoothstep(1.,.0,r)*a*.5,ck*a);}else o=vec4(vec3(0.),max(ck*.9,smoothstep(.45,.1,r+n*.3)*.5)*a);}
else if(t<3.5){vec2 q=v*b.y*.5,w=q+vec2(fb(q*1.3+k.r*9.),fb(q*1.3+k.r*17.))*1.1;float n=fb(v*2.6+k.r*30.);float s=smoothstep(1.02,.5,r+(n-.42)*1.15);float an=atan(w.y,w.x),f1=0.;for(int i=0;i<3;i++){float fi=float(i),ca=cos(fi*1.05+k.r*6.),sa=sin(fi*1.05+k.r*6.);vec2 z=mat2(ca,-sa,sa,ca)*w;float st=abs(fract(z.x*.9+fi*.37)-.5)*2.,ba=abs(fract(z.y*7.+st*3.2+n2(w*3.)*1.4)-.5)*2.;f1=max(f1,smoothstep(.62,.96,ba)*smoothstep(.95,.1,st)*.85+smoothstep(.93,1.,1.-st)*.7);}float fw=1.-smoothstep(8.,46.,D);f1=mix(.34,f1,fw);float gr=n2(q*38.);float wt=clamp(.2+.75*f1+.35*smoothstep(.45,.85,n)+.2*gr*fw,0.,1.);vec3 c=vec3(.62,.67,.71)*(uHz*.42+uSc*.4+vec3(.05,.055,.075)*uN);o=vec4(c*wt,wt*.82+.12)*s*a;}
else if(t<4.5){float y=v.y*.5+.5;float w=.16+y*.75;float s=exp(-pow(v.x/w,2.)*2.4)*smoothstep(1.,.35,y)*smoothstep(0.,.16,y);o=vec4(k*s*a,0.);}
else{float s=smoothstep(.12,0.,abs(r-.82))*.9+smoothstep(1.,.2,r)*.12+smoothstep(.05,0.,abs(r-fract(uT*.5)*.82))*.4;o=vec4(k*s*a,s*a*.2);}
float f=exp(-D*.012);gl_FragColor=o*f;}`});
const decals = new T.Mesh(dg, decM); decals.frustumCulled = false; decals.renderOrder = 1; S.add(decals);
const dec = (x, y, z, w, l, a, t, al, r = 0, g = 0, b = 0) => { if (dn >= DN) return; const i = dn++; dA[i * 4] = x; dA[i * 4 + 1] = y + .025 + (i % 9) * .0015; dA[i * 4 + 2] = z; dA[i * 4 + 3] = l; dB[i * 4] = a; dB[i * 4 + 1] = w; dB[i * 4 + 2] = t; dB[i * 4 + 3] = al; dC[i * 3] = r; dC[i * 3 + 1] = g; dC[i * 3 + 2] = b; };
const mark = (x, z, s, t, l = 60, y = 0) => { if (marks.length > 130) marks.shift(); marks.push({x, y, z, s, t, l, age: 0, a: rnd() * 7, q: rnd()}); };

// ---- after-picture: heat rings, gravity lens, speed blur, glow, grain, colour ----
const rt = new T.WebGLRenderTarget(4, 4, {type: T.HalfFloatType, samples: small ? 2 : 4}), co = new EffectComposer(R, rt), rp = new RenderPass(S, C); co.addPass(rp);
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const lens = new ShaderPass({uniforms: {tDiffuse: {value: null}, w: {value: [new T.Vector4(), new T.Vector4(), new T.Vector4()]}, as: {value: 1}, bh: {value: new T.Vector4()}, sp: {value: 0}, tm: {value: 0}, ht: {value: [new T.Vector4(), new T.Vector4()]}}, vertexShader: VS, fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform vec4 w[3],bh,ht[2];uniform float as,sp,tm;void main(){vec2 p=u;for(int i=0;i<2;i++){if(ht[i].w>.01){vec2 d=(u-ht[i].xy)*vec2(as,1.)/ht[i].z;d.y=d.y>0.?d.y*.42:d.y*1.3;float m=exp(-dot(d,d)*1.6)*ht[i].w;p+=m*vec2(sin(u.y*170.-tm*13.+sin(u.x*70.+tm*3.)*1.5),cos(u.y*110.-tm*9.+u.x*50.)*.6)*.0026;}}for(int i=0;i<3;i++){if(w[i].w>.001){vec2 d=(u-w[i].xy)*vec2(as,1.);float l=length(d),q=(l-w[i].z)/(.03+w[i].z*.12);p-=d/max(l,.001)*exp(-q*q)*w[i].w*vec2(1./as,1.);}}
float dk=1.,rim=0.;if(bh.w>.001){vec2 d=(u-bh.xy)*vec2(as,1.);float l=length(d);p-=d/max(l,.001)*bh.z*bh.z/max(l,bh.z*.6)*1.4*vec2(1./as,1.)*bh.w;dk=mix(1.,smoothstep(bh.z*.92,bh.z*1.05,l),bh.w);rim=exp(-pow((l-bh.z*1.12)/(bh.z*.09),2.))*bh.w;}
vec3 c;if(sp>.02){c=vec3(0.);for(int i=0;i<7;i++)c+=texture2D(tDiffuse,clamp(mix(p,vec2(.5),float(i)*sp*.012*smoothstep(.1,.6,length(p-.5))),.001,.999)).rgb;c/=7.;}else c=texture2D(tDiffuse,clamp(p,.001,.999)).rgb;c=c*dk+vec3(2.6,1.5,3.6)*rim;for(int i=0;i<3;i++)if(!(c[i]>=0.&&c[i]<60.))c[i]=c[i]>=60.?60.:0.;gl_FragColor=vec4(c,1.);}`}); co.addPass(lens);
const bl = new UnrealBloomPass(new T.Vector2(4, 4), .4, .62, 1.15); co.addPass(bl); co.addPass(new OutputPass());
const gp = new ShaderPass({uniforms: {tDiffuse: {value: null}, n: {value: 0}, f: {value: 0}, sl: {value: 0}, ik: {value: new T.Vector4()}, uN: U.uN}, vertexShader: VS, fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform float n,f,sl,uN;uniform vec4 ik;vec2 vu(){return u;}void main(){vec2 u=vu(),e=vec2(cos(ik.z),sin(ik.z));float sd=dot(u-.5,vec2(-e.y,e.x));u+=e*ik.y*sign(sd);vec2 d=u-.5;float q=dot(d,d);vec3 c=vec3(texture2D(tDiffuse,u+d*q*(.006+sl*.02)).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-d*q*(.006+sl*.02)).b);c=mix(c,c*c*(3.-2.*c),.32);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12-sl*.45);c+=mix(vec3(-.006,.004,.016),vec3(.02,.008,-.012),smoothstep(.1,.7,l))*(1.-l);c*=1.-q*.7;if(ik.x>0.){float w=smoothstep(.05,.3,l+(fract(sin(dot(floor(gl_FragCoord.xy*.5),vec2(12.9,78.2)))*43758.5)-.5)*.05);vec3 k=mix(vec3(.93,.9,.84),vec3(.03,.03,.04),w);if(c.r>c.b*2.2&&l>.35)k=vec3(.72,.06,.04);c=mix(c,k,ik.x);}c=mix(c,vec3(1.8),ik.w*smoothstep(.0035,0.,abs(sd)*(1.+3.*abs(dot(u-.5,e)))));c=mix(c,vec3(1.,.97,.9),f);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2))+n)*43758.5)-.5)*.022;gl_FragColor=vec4(c,1.);}`}); co.addPass(gp);

// ---- the mirror ----
const mr = new T.WebGLRenderTarget(8, 8, {type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter}), mc = new T.PerspectiveCamera(); U.tR.value = mr.texture;
const clip = new T.Vector4(), qv = new T.Vector4(), pl = new T.Plane(), a1 = new T.Vector3(), a2 = new T.Vector3(), bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
const mirror = () => {
  C.getWorldPosition(a1); C.getWorldDirection(a2); mc.position.set(a1.x, -a1.y, a1.z); mc.up.set(0, 1, 0).applyQuaternion(C.quaternion); mc.up.y *= -1; mc.lookAt(a1.x + a2.x, -(a1.y + a2.y), a1.z + a2.z); mc.near = C.near; mc.far = C.far; mc.layers.set(0); mc.layers.enable(2); mc.updateMatrixWorld(); mc.projectionMatrix.copy(C.projectionMatrix);
  U.uRM.value.copy(bias).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
  pl.setFromNormalAndCoplanarPoint(a2.set(0, 1, 0), a1.set(0, -.02, 0)).applyMatrix4(mc.matrixWorldInverse); clip.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = mc.projectionMatrix.elements;
  qv.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); clip.multiplyScalar(2 / clip.dot(qv)); e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w; mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert();
  ground.visible = decals.visible = false; const hid = W.noMirror.filter(o => o.visible); hid.forEach(o => o.visible = false); const sa = R.shadowMap.autoUpdate, sn = R.shadowMap.needsUpdate; R.shadowMap.autoUpdate = R.shadowMap.needsUpdate = false; R.setRenderTarget(mr); R.clear(); R.render(S, mc); R.setRenderTarget(null); R.shadowMap.autoUpdate = sa; R.shadowMap.needsUpdate = sn; ground.visible = decals.visible = true; hid.forEach(o => o.visible = true);
};
const size = () => { const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight; R.setPixelRatio(dpr); co.setPixelRatio(dpr); R.setSize(w, h); co.setSize(w, h); bl.setSize(w * dpr * .5, h * dpr * .5); const k = small ? .42 : .5; mr.setSize(max(8, w * dpr * k | 0), max(8, h * dpr * k | 0)); C.aspect = w / h; C.fov = w < h ? 74 : 62; C.updateProjectionMatrix(); }; size(); addEventListener('resize', size);

const W = {T, S, C, R, U, O, col, P, mat, tex, puff, smoke, spark, flash, glow, halo, dec, mark, marks, ground, noMirror: [], shake: 0, white: 0, tod: .508, storm: 0, stormT: 0, wet: .62, rings: [], bl, ink: (k, s, a, l = 0) => gp.uniforms.ik.value.set(k, s, a, l), slow: 0, speed: 0, hole: null, calm: opt.calm, fog: 0, fogT: 0, wr: .9, bolt: 0, rich: small ? opt.rich || 0 : 0};
W.heat = (x, y, z, r, k) => { if (hots.length < 40) hots.push([x, y, z, r, k]); }; let hots = [], good = 0, bad = 0, wx0 = 0; const DP = [1.35, 1.75, 2.2], setRich = () => { dpr = min(devicePixelRatio || 1, DP[W.rich]); const n = W.rich ? 2048 : 1024; if (sun.shadow.mapSize.x != n) { sun.shadow.mapSize.set(n, n); sun.shadow.map?.dispose(); sun.shadow.map = null; } size(); }; if (W.rich) setRich();
W.ring = (x, y, z, p = .05, v = 30) => { W.rings.push({x, y, z, p, v, t: 0}); if (W.rings.length > 3) W.rings.shift(); };
W.setLamp = (n, r, g, b, a) => { const d = U.tL.value.image.data; d[n * 4] = r * 255; d[n * 4 + 1] = g * 255; d[n * 4 + 2] = b * 255; d[n * 4 + 3] = a * 255; U.tL.value.needsUpdate = true; };
W.setBlock = (i, j, t, shop) => { const n = ((j + NB) * 7 + i + NB) * 4, d = U.tB.value.image.data; d[n] = t * 40; d[n + 1] = shop * 255; d[n + 3] = 255; U.tB.value.needsUpdate = true; };
const V = new T.Vector3(), V2 = new T.Vector3(); let ev = -99, fc = 0, ft = 0, fn = 0, slowT = 0; const hz = new T.Color(), zn = new T.Color(), sc = new T.Color(), lp = (c, a, b, t) => c.setRGB(mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t));
W.night = () => U.uN.value;
W.frame = (dt, time, raw, foc) => {
  U.uT.value = time % 1000; { const q = raw * W.wr; W.stormT += cl(W.storm - W.stormT, -q, q); W.fogT += cl(W.fog - W.fogT, -q, q); } W.bolt *= exp(-raw * 5.5); const bo = W.bolt * (.55 + .45 * sin(time * 61)); U.uBo.value = bo; U.uFg.value = sm(0, 1, W.fogT) * .97; U.uSt.value = W.stormT; U.uWet.value = max(W.wet, W.stormT);
  const a = W.tod * 2 * PI, el = sin(a), n = sm(.1, -.13, el), lo = sm(.5, .04, el); U.uN.value = n; U.uSun.value.set(cos(a) * .8, max(el, -.25), .42).normalize();
  lp(hz, [.58, .71, .89], [1, .5, .3], lo); lp(zn, [.13, .28, .6], [.17, .17, .42], lo); lp(sc, [1.25, 1.12, .95], [1.7, .6, .24], lo);
  const dk = sm(-.02, -.24, el); // after sunset: pink and violet first, then deep blue
  hz.lerp(col.setRGB(mix(.24, .028, dk), mix(.1, .036, dk), mix(.15, .072, dk)), n); zn.lerp(col.setRGB(mix(.022, .005, dk), mix(.03, .009, dk), mix(.1, .028, dk)), n); sc.multiplyScalar(1 - n).add(col.setRGB(mix(.16, .05, dk) * n, mix(.06, .065, dk) * n, mix(.1, .11, dk) * n));
  U.uHz.value.copy(hz); U.uZn.value.copy(zn); U.uSc.value.copy(sc);
  const sd = n > .5 ? V2.set(-.5, .62, -.72) : V2.copy(U.uSun.value).setY(max(U.uSun.value.y, .16)); sd.normalize(); const tx = 116 / sz * 4; sun.target.position.set(Math.round(foc.x / tx) * tx, 0, Math.round(foc.z / tx) * tx); sun.position.copy(sd).multiplyScalar(220).add(sun.target.position);
  sun.intensity = (n > .5 ? .8 * sm(.5, .9, n) : 5.4 * (1 - n * 2)) * (1 - W.stormT * .82) * (1 - W.fogT * .72); sun.color.setRGB(...(n > .5 ? [.6, .7, 1] : [1, mix(.95, .55, lo), mix(.86, .28, lo)]));
  hemi.intensity = mix(mix(.95, .7, lo), .55, n) * (1 - W.stormT * .3) + bo * 3.2; hemi.color.setRGB(mix(.8, .55, n), mix(.84, .55, n), mix(.9, .8, n)); hemi.groundColor.setRGB(mix(.29, .3, n), mix(.25, .19, n), mix(.19, .16, n)); S.environmentIntensity = mix(.62, .55, n) + bo * .6;
  S.fog.color.copy(hz).multiplyScalar((1 - W.stormT * .7) * .9).add(col.setRGB(.035 * n, .018 * n, .024 * n)); if (W.fogT > .01) { const c = S.fog.color, l = (c.r * .3 + c.g * .5 + c.b * .2) * mix(1, 1.5, n), f = W.fogT * .75; c.lerp(col.setRGB(l, l * 1.01, l * 1.04), f); } S.fog.density = mix(mix(.0022, .0034, n), .0085, W.stormT) + sm(0, 1, W.fogT) * mix(.0165, .013, n); if (abs(wx0 - W.stormT - W.fogT * 2) > .2) { wx0 = W.stormT + W.fogT * 2; W.envNow = 1; }
  if (abs(W.tod - ev) > .011 || !env || W.envNow) { W.envNow = 0; ev = W.tod; const e = pm.fromScene(es, 0, 1, 3000); env?.dispose(); env = e; S.environment = e.texture; }
  fl.forEach((l, i) => { l.v *= exp(-raw * l.k); l.intensity = l.v; U.uP.value[i].set(l.position.x, l.position.y, l.position.z, l.v * .02); U.uPc.value[i].copy(l.color); });
  for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt / p.l; if (p.t >= 1 || (p.rain && p.y < 0)) { P[i] = P[P.length - 1]; P.pop(); continue; } const d = exp(-p.drag * dt); p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.g * dt; if (p.f) p.f(p, dt); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .04 && p.g > 0) { p.y = .04; p.vy *= -.35; p.vx *= .6; p.vz *= .6; } p.s += p.gr * dt * (1 - p.t * .6); p.r += p.w * dt; p.d = (p.x - C.position.x) ** 2 + (p.y - C.position.y) ** 2 + (p.z - C.position.z) ** 2; }
  if (!W.mute) {
    P.sort((a, b) => b.d - a.d); const pn = min(PN, P.length); for (let i = 0; i < pn; i++) { const p = P[i], f = p.k == 2 ? 1 - p.t : min(1, p.t * 9) * (1 - p.t) ** 1.3, near = p.k == 2 ? 1 : sm(.3, 2.2, sqrt(p.d) - p.s * .25); pA[i * 4] = p.x; pA[i * 4 + 1] = p.y; pA[i * 4 + 2] = p.z; pA[i * 4 + 3] = max(.02, p.s); pB[i * 4] = f * p.a * near; pB[i * 4 + 1] = p.k == 2 ? 2 : p.h ? max(0, p.h * (1 - p.t * (p.hc || 2.6))) : 0; pB[i * 4 + 2] = p.r; pB[i * 4 + 3] = p.rain ? 1 : 0; pC[i * 3] = p.c[0]; pC[i * 3 + 1] = p.c[1]; pC[i * 3 + 2] = p.c[2]; }
    pg.instanceCount = pn; aA.needsUpdate = aB.needsUpdate = aC.needsUpdate = true;
  }
  for (let i = marks.length - 1; i >= 0; i--) { const m = marks[i]; m.age += dt; if (m.age > m.l) { marks.splice(i, 1); continue; } const gs = m.t == 3 ? m.s * (.25 + .75 * sm(0, 2.6, m.age)) : m.s; dec(m.x, m.y, m.z, gs, gs, m.a, m.t, min(1, m.age * 5) * min(1, (m.l - m.age) * .5), m.q); }
  hg.instanceCount = hn; hAa.needsUpdate = hCa.needsUpdate = true; dg.instanceCount = dn; dAa.needsUpdate = dBa.needsUpdate = dCa.needsUpdate = true;
  const sv = V.copy(C.position).clone(); W.shake *= exp(-raw * 3); if (W.shake > .01 && !opt.calm) { const q = min(W.shake, 2.5) * .09; C.position.x += (sin(time * 73) + sin(time * 41)) * q * .6; C.position.y += sin(time * 89) * q; } sky.position.set(C.position.x, 0, C.position.z); C.updateMatrixWorld();
  W.rings = W.rings.filter(r => (r.t += dt) < 1.2); const L = lens.uniforms, tn2 = 2 * Math.tan(C.fov * PI / 360); L.as.value = C.aspect; L.sp.value = opt.calm ? 0 : W.speed;
  for (let i = 0; i < 3; i++) { const r = W.rings[i], w = L.w.value[i]; if (!r) { w.w = 0; continue; } V.set(r.x, r.y, r.z).project(C); const D = C.position.distanceTo(V2.set(r.x, r.y, r.z)); w.set(V.x * .5 + .5, V.y * .5 + .5, r.t * r.v / max(D, 2) / tn2, V.z < 1 ? r.p * (1 - r.t / 1.2) ** 2 : 0); }
  if (W.hole) { V.set(W.hole.x, W.hole.y, W.hole.z).project(C); const D = C.position.distanceTo(V2.set(W.hole.x, W.hole.y, W.hole.z)); L.bh.value.set(V.x * .5 + .5, V.y * .5 + .5, W.hole.r / max(D, 1) / tn2, V.z < 1 ? 1 : 0); } else L.bh.value.w = 0;
  W.white *= exp(-raw * 4); gp.uniforms.f.value = opt.calm ? min(.12, W.white) : W.white; gp.uniforms.n.value = time % 7; slowT += ((W.slow ? 1 : 0) - slowT) * min(1, raw * 6); gp.uniforms.sl.value = slowT; R.toneMappingExposure = mix(.95, 1.28, n);
  { const L2 = lens.uniforms.ht.value; for (const h of hots) h[5] = h[4] / (1 + C.position.distanceTo(V2.set(h[0], h[1], h[2])) * .06); hots.sort((a, b) => b[5] - a[5]); for (let i = 0; i < 2; i++) { const h = hots[i], w = L2[i]; if (!h || opt.calm) { w.w *= exp(-raw * 6); continue; } const D = C.position.distanceTo(V2.set(h[0], h[1], h[2])); V.set(h[0], h[1], h[2]).project(C); w.set(V.x * .5 + .5, V.y * .5 + .5, h[3] / max(D, 2) / tn2, V.z < 1 ? min(1, h[5]) : 0); } hots.length = 0; lens.uniforms.tm.value = time % 100; }
  // a new picture size empties the screen, so it is set before drawing and never after
  if (raw < .3) { ft += raw; fn++; } if (fn == 40) { if (small && !opt.fixed && !tier) { const q = ft / fn; if (q < .0186 && W.rich < 2 && !W.richEnd) { bad = 0; if (++good > 4) { good = 0; W.rich++; setRich(); W.onRich?.(W.rich); } } else { good = 0; if (W.rich && q > .0215) { if (++bad > 1) { bad = 0; W.rich--; W.richEnd = 1; setRich(); W.onRich?.(W.rich); } } else bad = 0; } } if (ft / fn > .037 && !opt.fixed && tier < 7) { tier++; if (tier == 5) { bl.enabled = false; sun.shadow.mapSize.set(512, 512); sun.shadow.map?.dispose(); sun.shadow.map = null; } if (tier != 2 && tier != 3) { dpr = max(.6, dpr * .84); size(); } } ft = fn = 0; }
  R.shadowMap.autoUpdate = false; fc++; if (tier < 3 ? fc % 2 : fc % 5 == 0) R.shadowMap.needsUpdate = true;
  if (!W.mute) { R.info.reset(); if (tier < 2 || fc % 2 == 0) mirror(); co.render(); } hn = dn = 0; C.position.copy(sv);
};
return W; }
