// The light: time of day, sky, shadows, mirror, bloom and the film look. Every material shares the same numbers (U) and the same light code (LIT).
import * as T from 'three';
export {T};
export const {sin, cos, min, max, PI, hypot, floor, abs, exp, sqrt, atan2, round, random: rnd} = Math;
export const cl = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const hs = (x, y = 0) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
export const small = min(innerWidth, innerHeight) < 600;

export const CM = `uniform float uT,uN,uWet,uRain,uMist,uHaze,uSnow,uFlash,uAur,uTier,uOv;uniform vec3 uSun,uSunC,uHz,uZn,uFc,uCam;
float h1(float n){return fract(sin(n*91.345)*47453.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}
vec3 skyc(vec3 v){float y=max(v.y,0.),m=max(dot(v,uSun),0.);vec3 c=mix(uHz,uZn,pow(y,.40));c+=uSunC*(pow(m,6.)*.05+pow(m,48.)*.10)*(1.-uRain*.8);return c;}
vec3 fogc(vec3 v){float m=max(dot(v,uSun),0.);return uFc+uSunC*(pow(m,5.)*.075)*(1.-uRain*.8);}
vec3 air(vec3 c,vec3 p){vec3 d=p-uCam;float l=length(d);vec3 v=d/l;float y0=max(uCam.y,0.),y1=max(p.y,0.),dy=y1-y0,ym=(y0+y1)*.5,a,b;if(abs(dy)<1.5){a=exp(-ym/260.);b=exp(-ym/26.);}else{a=(exp(-y0/260.)-exp(-y1/260.))*260./dy;b=(exp(-y0/26.)-exp(-y1/26.))*26./dy;}
float od=l*(uHaze*abs(a)+uMist*abs(b));return mix(c,fogc(v),1.-exp(-od));}
vec3 toLin(vec3 c){return c*c;}`;
// light with the sun, its shadow, the sky and the glow of the streets
export const LV = `#include <common>
#include <shadowmap_pars_vertex>`, SV = `vec3 transformedNormal=(viewMatrix*vec4(vN,0.)).xyz;vec4 worldPosition=vec4(vP,1.);
#include <shadowmap_vertex>
`;
export const LIT = `#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
uniform sampler2D tSoft;
#ifndef CITY
#define CITY 1536.
#endif
#if NUM_DIR_LIGHT_SHADOWS>0
float sT(vec2 u,float z){return step(z,unpackRGBAToDepth(texture2D(directionalShadowMap[0],u)));}
float shd(){vec3 q=vDirectionalShadowCoord[0].xyz;if(q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z>1.)return 1.;float z=q.z+directionalLightShadows[0].shadowBias;vec2 S=directionalLightShadows[0].shadowMapSize,p=q.xy*S-.5,f=fract(p);p=(floor(p)+.5)/S;vec2 e=1./S;
#ifdef SOFT
vec4 a=vec4(sT(p+e*vec2(-1,-1),z),sT(p+e*vec2(0,-1),z),sT(p+e*vec2(1,-1),z),sT(p+e*vec2(2,-1),z)),b=vec4(sT(p+e*vec2(-1,0),z),sT(p,z),sT(p+e*vec2(1,0),z),sT(p+e*vec2(2,0),z)),c=vec4(sT(p+e*vec2(-1,1),z),sT(p+e*vec2(0,1),z),sT(p+e*vec2(1,1),z),sT(p+e*vec2(2,1),z)),d=vec4(sT(p+e*vec2(-1,2),z),sT(p+e*vec2(0,2),z),sT(p+e*vec2(1,2),z),sT(p+e*vec2(2,2),z));
vec4 w=vec4(1.-f.x,1.,1.,f.x),r=vec4(dot(a,w),dot(b,w),dot(c,w),dot(d,w));float s=dot(r,vec4(1.-f.y,1.,1.,f.y))/9.;
#else
float s=mix(mix(sT(p,z),sT(p+vec2(e.x,0.),z),f.x),mix(sT(p+vec2(0.,e.y),z),sT(p+e,z),f.x),f.y);
#endif
vec2 g=min(q.xy,1.-q.xy);return mix(1.,s,smoothstep(.0,.06,min(g.x,g.y)));}
#else
float shd(){return 1.;}
#endif
vec3 amb(vec3 n){float k=n.y*.5+.5;vec3 u=mix(uZn,uHz,.30)*1.3+.012,g=uHz*vec3(.32,.29,.25)+uSunC*.035*max(uSun.y,0.);return mix(g,u,k)*(1.+uFlash*6.);}
vec3 glow(vec3 p){vec2 u=p.xz/CITY+.5;if(min(u.x,u.y)<0.||max(u.x,u.y)>1.)return vec3(0.);vec4 s=texture2D(tSoft,u);return vec3(1.,.62,.30)*s.g*uN*exp(-max(p.y,0.)/16.);}
vec3 lit(vec3 a,vec3 n,vec3 p,float ao,float s){return a*(uSunC*max(dot(n,uSun),0.)*s+amb(n)*ao+glow(p)*(.75+.25*n.y));}
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r,d=max(dot(n,h),0.);d=d*d*(a*a-1.)+1.;return a*a/(3.14*d*d+1e-5);}
`;
const KEY = [ // hour, straight up, horizon, sun colour, haze
  [0, .009, .018, .046, .034, .044, .080, .17, .25, .43, 1.3], [4.6, .008, .014, .04, .045, .04, .06, .05, .07, .13, 1.2], [5.5, .035, .065, .18, .30, .18, .17, 1.1, .42, .16, 1.6], [6.4, .075, .17, .42, .66, .43, .33, 3.6, 1.85, .85, 1.55], [8, .09, .26, .68, .58, .62, .70, 4.6, 3.5, 2.4, 1.05], [12, .07, .23, .70, .42, .60, .84, 5, 4.6, 3.9, .75], [16, .085, .24, .64, .56, .58, .62, 4.9, 3.8, 2.5, .85], [18, .085, .19, .52, .72, .46, .31, 4.1, 2.15, .9, 1.35], [19, .038, .078, .27, .50, .27, .24, 2.0, .92, .44, 1.2], [19.9, .014, .02, .068, .13, .068, .085, .06, .08, .15, 1.3], [21.2, .010, .019, .049, .040, .046, .084, .16, .24, .40, 1.3], [24, .009, .018, .046, .034, .044, .080, .17, .25, .43, 1.3]];

export function makeLook(host) {
  const R = new T.WebGLRenderer({antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false}); host.append(R.domElement);
  R.shadowMap.enabled = true; R.shadowMap.type = T.BasicShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = T.NoToneMapping; R.outputColorSpace = T.LinearSRGBColorSpace; R.info.autoReset = false; R.autoClear = true;
  const S = new T.Scene(), C = new T.PerspectiveCamera(46, 1, 1, 9000), col = (r = 0, g = 0, b = 0) => new T.Color().setRGB(r, g, b, T.LinearSRGBColorSpace); C.layers.enable(1);
  const W = {R, S, C, tier: small ? 1 : 0, hour: 9, rain: 0, wet: 0, mist: 0, fogx: 0, ev: 1, blur: 0, mute: 0, look: 0, zoomK: 1};
  const v = x => ({value: x}), one = new T.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); one.needsUpdate = true;
  const U = W.U = {uT: v(0), uN: v(0), uWet: v(0), uRain: v(0), uMist: v(0), uHaze: v(.0002), uSnow: v(0), uFlash: v(0), uAur: v(0), uTier: v(0), uOv: v(0), uSun: v(new T.Vector3(.5, .6, .3)), uSunC: v(col(4, 4, 4)), uHz: v(col()), uZn: v(col()), uFc: v(col()), uCam: v(new T.Vector3()), tSoft: v(one), tCell: v(one), tSel: v(one), tCov: v(one), tMir: v(one), uMirM: v(new T.Matrix4()), uMirOn: v(0), uMirY: v(0), uRes: v(new T.Vector2(1, 1))};
  const lights = T.UniformsLib.lights;
  // a lit material: vertex code must set vP (world place) and vN (world direction)
  W.mat = (o) => { const u = T.UniformsUtils.clone(lights); Object.assign(u, U, o.u || {}); const m = new T.ShaderMaterial({uniforms: u, lights: true, side: o.side || T.FrontSide, transparent: !!o.tr, depthWrite: o.dw !== false, blending: o.blend || T.NormalBlending, polygonOffset: !!o.po, polygonOffsetFactor: o.po || 0, polygonOffsetUnits: o.po || 0, defines: {...(small ? {} : {SOFT: 1}), ...(o.def || {})},
    vertexShader: LV + '\nuniform float uT,uN;uniform vec3 uCam;varying vec3 vP,vN;' + (o.vh || '') + 'void main(){' + o.v + SV + 'gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);' + (o.ve || '') + '}',
    fragmentShader: LIT.replace('uniform sampler2D tSoft;', CM + 'uniform sampler2D tSoft;varying vec3 vP,vN;') + (o.fh || '') + 'void main(){vec3 V=normalize(uCam-vP);float vd=length(uCam-vP);' + o.f + '}'}); return m; };
  W.depth = (vh, v, f = '', o = {}) => new T.ShaderMaterial({uniforms: {...U, ...(o.u || {})}, side: T.DoubleSide, defines: o.def || {}, vertexShader: 'uniform float uT;varying vec3 vP;varying vec3 vN;' + vh + 'void main(){' + v + 'gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}', fragmentShader: '#include <packing>\nvarying vec3 vP;' + (o.fh || '') + 'void main(){' + f + 'gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}'});

  // ---- sky ----
  const skyF = CM + `varying vec3 d;uniform float uLow;void main(){vec3 v=normalize(d);float y=max(v.y,0.),m=max(dot(v,uSun),0.);vec3 c=skyc(v);float day=1.-uN;
if(uN<.95)c+=uSunC*smoothstep(.99985,.99993,m)*14.*(1.-uRain)*smoothstep(-.01,.02,v.y);
if(uN>.05){float md=dot(v,uSun);vec3 e=v-uSun;c+=vec3(.9,1.,1.15)*smoothstep(.99988,.99993,md)*(.75+.5*n2(e.xy*260.+3.))*uN*(1.-uRain)*1.3+vec3(.16,.2,.3)*pow(max(md,0.),500.)*uN*.7;
vec2 g=vec2(atan(v.x,v.z)*130.*max(cos(asin(v.y)),.25),asin(v.y)*130.),i=floor(g);float s=h2(i+3.);vec2 o=fract(g)-.5-(vec2(h2(i+7.),h2(i+11.))-.5)*.6;float band=exp(-pow(dot(v,normalize(vec3(.5,.45,-.6))),2.)*9.);c+=step(.93-band*.05,s)*exp(-dot(o,o)*260.)*uN*uN*(1.-uRain)*(.25+2.6*pow(h2(i),7.))*smoothstep(.02,.35,y)*mix(vec3(.75,.85,1.2),vec3(1.2,.95,.7),h2(i+19.));c+=vec3(.012,.013,.022)*band*fb(v.xz*6.+v.y*4.)*uN*(1.-uRain);}
if(uAur*uN>.01&&uLow<.5){float a=0.;vec2 q=v.xz/(v.y+.22);for(int k=0;k<9;k++){float f=float(k)/9.;vec2 r=q*(1.+f*.42);float w=n2(vec2(r.x*.9+uT*.03,r.y*.5-uT*.015))+.5*n2(r*2.3+uT*.05);float l=exp(-pow((w-.78)*9.,2.));a+=l*(1.-f)*.16;c+=mix(vec3(.05,.9,.45),vec3(.45,.15,.9),f)*l*(1.-f)*.05*uN*uAur*smoothstep(.05,.3,v.y)*(1.-uRain);}}
if(uLow<.5&&v.y>0.){vec2 q=v.xz/(v.y+.12);float t=uT*.004;float a=fb(q*.85+vec2(t,0.)+3.),b=fb(q*2.3+a*1.4-vec2(t*1.7,0.));float cov=mix(.56,.18,uRain);float f=smoothstep(cov,cov+.34,a*.72+b*.42)*smoothstep(.005,.12,y);float l=fb(q*.85+vec2(t,0.)+3.+uSun.xz*.16);float li=clamp((a-l)*4.5+.42+pow(m,5.)*.7,0.,1.3);
vec3 cc=mix(uHz*.62+uZn*.35,uHz*.75+uSunC*.17,li);cc=mix(cc,uHz*.55+vec3(.006),uRain*.85);cc+=uSunC*pow(m,14.)*.28*(1.-f)*(1.-uRain);c=mix(c,cc,f*.88);float ci=fb(vec2(q.x*.35+t*2.,q.y*1.7)+9.);c=mix(c,uHz*.8+uSunC*.16,smoothstep(.5,.85,ci)*.33*smoothstep(.1,.4,y)*(1.-uRain));}
c+=vec3(.6,.7,1.)*uFlash*(.25+.6*y);c=mix(c,fogc(v),1.-smoothstep(-.03,.11+uMist*12.,v.y));gl_FragColor=vec4(c,1.);}`;
  const skyM = new T.ShaderMaterial({side: T.BackSide, depthWrite: false, depthTest: false, uniforms: {...U, uLow: v(0)}, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}', fragmentShader: skyF});
  const sky = new T.Mesh(new T.SphereGeometry(10, 48, 32), skyM); sky.frustumCulled = false; sky.renderOrder = -10; S.add(sky);

  const sun = new T.DirectionalLight(0xffffff, 1); sun.castShadow = true; const sz = small ? 1024 : 2048; sun.shadow.mapSize.set(sz, sz); sun.shadow.camera.near = 10; sun.shadow.camera.far = 2600; S.add(sun, sun.target); W.sun = sun;

  // ---- film ----
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), QS = new T.Scene(), QC = new T.Camera(); quad.frustumCulled = false; QS.add(quad);
  const half = {type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false}; let main, mir, bl = [], w = 0, h = 0, dpr = 1;
  const VS = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', q = (f, un) => new T.ShaderMaterial({uniforms: un, vertexShader: VS, fragmentShader: 'varying vec2 u;' + f, depthTest: false, depthWrite: false});
  const down = q(`uniform sampler2D t;uniform vec2 e;uniform float k;void main(){vec3 a=texture2D(t,u).rgb*4.;a+=texture2D(t,u+e*vec2(-1,-1)).rgb+texture2D(t,u+e*vec2(1,-1)).rgb+texture2D(t,u+e*vec2(-1,1)).rgb+texture2D(t,u+e).rgb;a/=8.;if(k>0.){a=min(max(a,0.),vec3(30.));float l=max(a.r,max(a.g,a.b));a*=max(l-k,0.)/(l+.35);a/=1.+max(a.r,max(a.g,a.b))*.06;}gl_FragColor=vec4(a,1.);}`, {t: v(null), e: v(new T.Vector2()), k: v(0)});
  const up = q(`uniform sampler2D t,s;uniform vec2 e;uniform float k;void main(){vec3 a=(texture2D(t,u+e*vec2(-1,0)).rgb+texture2D(t,u+e*vec2(1,0)).rgb+texture2D(t,u+e*vec2(0,1)).rgb+texture2D(t,u+e*vec2(0,-1)).rgb)/6.+(texture2D(t,u+e*vec2(-.7,-.7)).rgb+texture2D(t,u+e*vec2(.7,-.7)).rgb+texture2D(t,u+e*vec2(-.7,.7)).rgb+texture2D(t,u+e*vec2(.7,.7)).rgb)/12.;gl_FragColor=vec4(texture2D(s,u).rgb+a*k,1.);}`, {t: v(null), s: v(null), e: v(new T.Vector2()), k: v(1)});
  const fin = W.fin = q(`uniform sampler2D t,b;uniform float uT,ev,bk,vg,gr,sat,warm,blur,foc,uN;uniform sampler2D dp;uniform vec2 nf,px;uniform vec3 fade;
vec3 aces(vec3 x){x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x;vec3 a=x*(x+.0245786)-.000090537,c=x*(.983729*x+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/c),0.,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ld(vec2 u){float z=texture2D(dp,u).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
void main(){vec3 c;if(blur>.01){float d=ld(u),r=clamp(abs(1./foc-1./d)*foc,0.,1.)*blur*13.;c=vec3(0.);float ws=0.;for(int i=0;i<34;i++){float a=float(i)*2.39996+h(u)*1.,q=sqrt((float(i)+.5)/34.);vec2 o=u+vec2(cos(a),sin(a))*q*r*px;float e=ld(o),rr=clamp(abs(1./foc-1./e)*foc,0.,1.)*blur*13.;float w=e<d-1.&&rr<q*r?.03:1.;vec3 s=min(texture2D(t,o).rgb,12.);w*=1.+dot(s,vec3(.12));c+=s*w;ws+=w;}c/=ws;}else c=texture2D(t,u).rgb;
c=max(c,0.);if(!(c.r+c.g+c.b<1e5))c=vec3(0.);c+=texture2D(b,u).rgb*bk;c*=ev;float l=dot(c,vec3(.25,.6,.15));c=mix(vec3(l),c,sat);c*=mix(vec3(1.),vec3(1.09,1.,.86),warm);c=aces(c*1.02);
c=mix(c,c*c*(3.-2.*c),.22);c=mix(c,c*vec3(.93,1.,1.07)+vec3(0.,.003,.008),(1.-smoothstep(0.,.5,l))*.5);vec2 q=u-.5;c*=1.-vg*smoothstep(.16,.62,dot(q,q)*1.35);c=pow(c,vec3(1./2.2));c+=(h(u*917.+fract(uT)*7.)-.5)*gr;c=mix(fade,c,1.);gl_FragColor=vec4(c,1.);}`, {t: v(null), b: v(null), dp: v(null), uT: U.uT, uN: U.uN, ev: v(1), bk: v(.1), vg: v(.5), gr: v(.028), sat: v(1.06), warm: v(0), blur: v(0), foc: v(200), nf: v(new T.Vector2(1, 9000)), px: v(new T.Vector2()), fade: v(col())});
  const pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(QS, QC); };
  const DP = small ? [1.6, 1.35, 1.1, .9, .72] : [1.7, 1.35, 1.1, .9, .75];
  W.size = (W2, H2, k) => { const a = innerWidth, b = innerHeight; dpr = k || min(devicePixelRatio || 1, DP[W.tier]); R.setPixelRatio(1); w = max(2, round((W2 || a) * dpr)); h = max(2, round((H2 || b) * dpr)); R.setSize(w, h, false); Object.assign(R.domElement.style, {width: '100%', height: '100%'}); C.aspect = w / h; C.updateProjectionMatrix(); main && main.dispose(); mir && mir.dispose(); bl.forEach(t => t.dispose()); const dt = new T.DepthTexture(w, h); dt.type = T.UnsignedIntType; main = new T.WebGLRenderTarget(w, h, {type: T.HalfFloatType, samples: W.tier < 3 && !W.noaa ? 4 : 0, depthTexture: dt}); const ms = [.5, .4, .3, .22, .2][W.tier]; mir = new T.WebGLRenderTarget(max(2, w * ms | 0), max(2, h * ms | 0), {type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter}); bl = []; let x = w, y = h; for (let i = 0; i < 6; i++) { x = max(2, x >> 1); y = max(2, y >> 1); bl.push(new T.WebGLRenderTarget(x, y, half), new T.WebGLRenderTarget(x, y, half)); } U.uRes.value.set(w, h); U.uTier.value = W.tier; W.w = w; W.h = h; };

  // ---- mirror for water and wet streets ----
  const MC = new T.PerspectiveCamera(), rf = new T.Matrix4(), pl = new T.Plane(), cp = new T.Vector4(), qv = new T.Vector4();
  const mirror = () => {
    const Y = W.mirY = C.position.y < 70 ? .06 : -1.4; rf.set(1, 0, 0, 0, 0, -1, 0, 2 * Y, 0, 0, 1, 0, 0, 0, 0, 1); MC.matrixAutoUpdate = false; MC.matrixWorldAutoUpdate = false; MC.matrixWorld.multiplyMatrices(rf, C.matrixWorld); MC.matrixWorldInverse.copy(MC.matrixWorld).invert(); MC.projectionMatrix.copy(C.projectionMatrix); MC.position.set(C.position.x, 2 * Y - C.position.y, C.position.z);
    // cut everything under the mirror
    pl.set(new T.Vector3(0, 1, 0), -Y - .02).applyMatrix4(MC.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const p = MC.projectionMatrix, e = p.elements; qv.set((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); cp.multiplyScalar(2 / cp.dot(qv)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1; e[14] = cp.w; MC.projectionMatrixInverse.copy(p).invert();
    U.uMirM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(C.projectionMatrix).multiply(MC.matrixWorldInverse); // looks up with the untouched lens
    const cam = U.uCam.value.clone(); U.uCam.value.copy(MC.position); skyM.uniforms.uLow.value = 0; W.flip(true); R.setRenderTarget(mir); R.render(S, MC); W.flip(false); U.uCam.value.copy(cam); U.uMirOn.value = 1; };
  const flips = []; W.flips = flips; W.flip = on => { for (const m of flips) m.side = on ? T.BackSide : T.FrontSide; skyM.side = on ? T.FrontSide : T.BackSide; };
  MC.layers.set(0);

  // ---- time of day ----
  const sd = new T.Vector3(), tmp = new T.Vector3(); let shT = 0; const foc = W.focus = new T.Vector3(); W.shX = 200;
  W.light = dt => {
    const H = W.hour, k = KEY; let i = 0; while (k[i + 1][0] < H) i++; const a = k[i], b = k[i + 1], f = sm(a[0], b[0], H), g = n => mix(a[n], b[n], f), rn = W.rain, dim = 1 - rn * .55;
    const el = (H - 5.6) / 13.4 * PI, day = H > 5.3 && H < 19.4; if (day) sd.set(-cos(el) * .82, max(.055, sin(el) * .86), .42 + .25 * sin(el)).normalize(); else sd.set(-.45, .62, -.55).normalize(); U.uSun.value.copy(sd);
    U.uSunC.value.setRGB(g(7) * (1 - rn * .86), g(8) * (1 - rn * .86), g(9) * (1 - rn * .84)); const gy = (g(4) + g(5) + g(6)) / 3; U.uZn.value.setRGB(mix(g(1), gy * .5, rn * .85) * dim, mix(g(2), gy * .54, rn * .85) * dim, mix(g(3), gy * .62, rn * .85) * dim); U.uHz.value.setRGB(mix(g(4), gy * .9, rn * .8) * dim, mix(g(5), gy, rn * .8) * dim, mix(g(6), gy * 1.1, rn * .8) * dim);
    const n = U.uN.value = 1 - sm(5.2, 6.9, H) * (1 - sm(17.9, 19.7, H)); U.uFc.value.copy(U.uHz.value).lerp(U.uZn.value, .18 + .27 * sm(17.8, 19, H) * (1 - sm(19.6, 20.5, H))); if (n > 0) { U.uFc.value.r += .034 * n * W.cityGlow; U.uFc.value.g += .024 * n * W.cityGlow; U.uFc.value.b += .020 * n * W.cityGlow; U.uHz.value.r += .022 * n * W.cityGlow; U.uHz.value.g += .013 * n * W.cityGlow; }
    U.uHaze.value = .00019 * g(10) * (1 + rn * 2.2) * (1 + W.fogx * 2); const dawn = sm(4.6, 5.8, H) * (1 - sm(7.2, 9, H)); U.uMist.value = (.0010 * dawn + W.fogx * .008 + rn * .0008) * W.mistK; U.uRain.value = rn; U.uWet.value = W.wet; fin.uniforms.ev.value = W.ev * mix(1.12 + dawn * .6 + sm(16.8, 18.6, H) * (1 - n) * .35, 1.7, n) * (1 + rn * .25 * (1 - n)); fin.uniforms.bk.value = mix(.10, .22, n); };
  W.cityGlow = 0; W.mistK = 1;
  const shadow = () => { const X = W.shX, c = sun.shadow.camera; c.left = -X; c.right = X; c.top = X; c.bottom = -X; c.updateProjectionMatrix(); const st = 2 * X / sz; sun.position.copy(U.uSun.value).multiplyScalar(1200); sun.target.position.set(0, 0, 0); sun.updateMatrixWorld(); tmp.copy(foc); const m = new T.Matrix4().lookAt(sun.position, sun.target.position, new T.Vector3(0, 1, 0)), im = m.clone().invert(); tmp.applyMatrix4(im); tmp.x = round(tmp.x / st) * st; tmp.y = round(tmp.y / st) * st; tmp.applyMatrix4(m); sun.target.position.copy(tmp); sun.position.add(tmp); sun.target.updateMatrixWorld(); sun.updateMatrixWorld(); sun.shadow.bias = -.0006 - X * .0000012; sun.shadow.normalBias = .12 + X * .0021; R.shadowMap.needsUpdate = true; };
  W.cityGlow = 0;
  let fr = 0; const lastC = new T.Vector3(), lastF = new T.Vector3();
  W.draw = (dt = .016) => {
    if (W.mute) return; fr++; R.info.reset(); C.updateMatrixWorld(); U.uCam.value.copy(C.position); C.near = cl(C.position.y * .03, .25, 8); C.updateProjectionMatrix(); fin.uniforms.nf.value.set(C.near, C.far); fin.uniforms.blur.value = W.blur; fin.uniforms.foc.value = W.foc || 200; fin.uniforms.px.value.set(1.1 / h * h / w * (h / 900), 1.1 / h * (h / 900));
    const moved = lastF.distanceTo(foc) > W.shX * .02; const every = W.tier < 2 ? 2 : W.tier < 3 ? 4 : 8; if (fr < 4 || W.still || fr % every == 0 || moved) { lastF.copy(foc); shadow(); }
    U.uMirOn.value = 0; const wantM = W.tier < 3 && (C.position.y > 70 ? W.hasWater : W.wet > .05 || W.hasWater); const nu = R.shadowMap.needsUpdate; R.shadowMap.needsUpdate = false; if (wantM) mirror(); R.shadowMap.needsUpdate = nu; U.tMir.value = wantM ? mir.texture : one;
    R.setRenderTarget(main); R.render(S, C);
    const D = down.uniforms, Q = up.uniforms; let src = main.texture, x = w, y = h; for (let i = 0; i < 6; i++) { D.t.value = src; D.e.value.set(1 / x, 1 / y); D.k.value = i ? 0 : .72; const t = bl[i * 2]; pass(down, t); src = t.texture; x = t.width; y = t.height; }
    let prev = bl[10]; for (let i = 4; i >= 0; i--) { Q.t.value = prev.texture; Q.s.value = bl[i * 2].texture; Q.e.value.set(1.6 / prev.width, 1.6 / prev.height); Q.k.value = .92; pass(up, bl[i * 2 + 1]); prev = bl[i * 2 + 1]; }
    fin.uniforms.t.value = main.texture; fin.uniforms.b.value = prev.texture; fin.uniforms.dp.value = main.depthTexture; pass(fin, null); };
  // ---- keeps it smooth: fewer pixels when the phone is slow ----
  let ema = 16, hold = 0, good = 0; W.pace = ms => { if (W.still || W.fixTier != null || ms > 400) return; ema += (min(ms, 120) - ema) * .05; hold += ms; if (hold < 2500) return; if (ema > 27 && W.tier < 4) { W.tier++; hold = 0; ema = 18; good = -2; W.size(); W.onTier && W.onTier(); } else if (ema < 12.5 && W.tier > (small ? 1 : 0)) { good++; hold = 0; if (good > 6) { good = -20; W.tier--; W.size(); W.onTier && W.onTier(); } } else hold = 1500; };
  W.mirT = () => mir; W.main = () => main; W.size(); addEventListener('resize', () => { if (!W.shot) W.size(); });
  W.ia = (n, k) => { const t = new T.InstancedBufferAttribute(new Float32Array(n * k), k); t.setUsage(T.DynamicDrawUsage); return t; };
  return W;
}
