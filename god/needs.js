// What cities need, what goes wrong, and what it costs a god to help: crises, Faith, your style, and the goals of every age.
// No drawing here. Crises run on real seconds, so a faster world never gives you less time to think.
import {ang,ageOf,count} from './planet.js';
const {min,max,floor}=Math,cl=(v,a=0,b=1)=>max(a,min(b,v)),KEY='hand-of-sky-god';
export const NEED={food:'Food',water:'Water',health:'Health',safe:'Safety'};
// every answer: name, cost, what it does, style, what happens. h: heals at once. fix: lasts for ever. move: part of the city walks away. lose: part of the city dies
export const CRISIS={
 drought:{n:'Drought',need:'water',c:'#ffb45e',t:(c,e)=>!e?'The stream beside the camp is only stones now. The children count the clouds. There are none.':`The wells of ${c} are dry, and the children count the clouds. There are none.`,o:[
  {n:'Send rain',f:14,d:'It ends today',s:'kind',h:1,r:'It rains for a night and a day. People stand outside with open mouths, like small birds.'},
  {n:'Teach them to dig wells',f:5,d:'Slower, but it lasts',s:'free',fix:1,r:'They dig for weeks. Then somebody shouts, very deep down, and the shout is wet.'},
  {n:'Lead them to another city',f:0,d:'Some of them leave for good',s:'wild',move:.14,h:1,r:'They walk by night, when it is cool. The dry city gets quiet, and slowly the grass comes back.'}]},
 sick:{n:'Sickness',need:'health',c:'#9be58a',spread:1,t:(c,e)=>!e?'Somebody coughs in the night. By morning it is half the camp.':`People in ${c} are coughing. It began in one house. Now it is a whole street.`,o:[
  {n:'Heal them',f:18,d:'It ends today',s:'kind',h:1,r:'In the morning, every fever is gone. An old man complains that he is hungry. Everybody cheers.'},
  {n:'Teach them to wash their hands',f:6,d:'Slower, but it lasts',s:'free',fix:1,r:'It sounds silly to them. They do it anyway. It works, and nobody can explain why, yet.'},
  {n:'Close the gates',f:0,d:'It cannot spread, but people inside suffer',s:'awe',lock:1,hap:-.12,r:'The gates shut. Nobody goes in and nobody goes out. At night they sing to each other over the wall.'}]},
 winter:{n:'Hard winter',need:'food',c:'#bfe4ff',t:(c,e)=>!e?'Snow lies over the tents, and the berries are gone. It is a long way to spring.':`Snow lies up to the windows in ${c}. The food will not last until spring.`,o:[
  {n:'Bring an early spring',f:14,d:'It ends today',s:'kind',h:1,r:'The snow lets go of the roofs with one long sigh. By evening there are flowers, very surprised ones.'},
  {n:'Teach them to store food',f:5,d:'Slower, but it lasts',s:'free',fix:1,r:'Salt, smoke and clay pots. It is a hungry winter, but it is the last hungry one.'},
  {n:'The strong eat first',f:0,d:'It ends, but some will die',s:'awe',lose:.07,h:1,hap:-.1,r:'The city lives. At the long table there are empty places, and nobody talks about them.'}]},
 flood:{n:'Flood',need:'safe',c:'#6fb4ff',t:(c,e)=>!e?'Water runs between the tents. The fire hisses, and everybody lifts what they can carry.':`The river has come into ${c} without knocking. Chairs float down the street.`,o:[
  {n:'Hold back the water',f:16,d:'It ends today',s:'kind',h:1,r:'The water stops, as if it had walked into glass. Then it turns round and goes home.'},
  {n:'Teach them to build walls',f:6,d:'Slower, but it lasts',s:'free',fix:1,r:'Stone on stone, all night, everybody together. The wall is ugly. They love it.'},
  {n:'Give the land to the river',f:0,d:'Some of them leave for good',s:'wild',move:.12,h:1,r:'They move uphill and away. A year later there are herons in the old market.'}]},
 fire:{n:'Great fire',need:'safe',c:'#ff7a4a',t:c=>`A lamp fell over in ${c}. The wind did the rest.`,o:[
  {n:'Put it out',f:12,d:'It ends today',s:'kind',h:1,r:'One cold breath from the sky, and the fire is only smoke. Someone finds their cat.'},
  {n:'Teach them to build with stone',f:5,d:'Slower, but it lasts',s:'free',fix:1,r:'They lose a street and learn a trade. The new houses are cold, and proud, and do not burn.'},
  {n:'Let it burn itself out',f:0,d:'It ends, but some will die',s:'wild',lose:.05,h:1,r:'In spring the black ground turns green, greener than anywhere else.'}]},
 unrest:{n:'Unrest',need:'safe',c:'#ff8fa8',t:c=>`People are shouting in the square of ${c}. They say nobody listens to them.`,o:[
  {n:'Speak to them gently',f:10,d:'It ends today',s:'kind',h:1,hap:.12,r:'You listen, mostly. It takes until morning. They go home tired, and a little proud.'},
  {n:'Let them choose their own leader',f:3,d:'Slower, but it lasts',s:'free',fix:1,hap:.05,r:'They count the hands three times. The baker wins. She is as surprised as anybody.'},
  {n:'Thunder',f:6,d:'It ends at once. They will be afraid',s:'awe',h:1,hap:-.14,faith:.12,r:'One word from the sky, and the square is empty. Only the hats are left.'}]}};
export const STYLE={kind:{n:'A kind god',d:'Cities are happier and hold festivals'},awe:{n:'A feared god',d:'They build faster and raise temples, but there is more unrest'},free:{n:'A quiet god',d:'They invent more by themselves, but you get less Faith'},wild:{n:'A wild god',d:'Forests and animals come closer, and cities grow more slowly'}};
// what a miracle costs. Things that are drawn cost a little for every touch
export const COST={idea:15,bless:.5,baby:10,slam:12,meteor:25,rain:45,bolt:4,beam:1.2,tornado:22,quake:28,volcano:40,wave:35,hole:55,sunb:75,fire:.6,raise:.35,lower:.35,forest:.6,city:10,heal:.6,isle:15,lake:8,herd:4,snow:.6,wets:6,up:15,down:15,lamp:3,gbless:8,grain:12,gmeteor:35,gsettle:8};export const BUILD=4;
// one goal after another. o: powers it opens
export const GOALS=[
 {t:'Help your people through one hard time',v:g=>g.helped,n:1,o:['raise','lower','lake','herd'],w:'Shape land, lakes and animals'},
 {t:'Reach the village age',v:(g,p)=>ageOf(p.lead()),n:1,o:['jump','fire','wets','lamp'],w:'Time jump, fire, storms and sky lanterns'},
 {t:'Found 2 new cities',v:(g,p)=>p.live().filter(c=>c.from>=0).length,n:2,o:['isle','snow'],w:'New islands and ice'},
 {t:'Help 4 cities in trouble',v:g=>g.helped,n:4,o:['slam','quake','tornado'],w:'Slam, earthquake and tornado'},
 {t:'Reach the kingdom age',v:(g,p)=>ageOf(p.lead()),n:2,o:['meteor','beam'],w:'Meteors and the sky beam'},
 {t:'Help 9 cities in trouble',v:g=>g.helped,n:9,o:['wave','volcano','up','down'],w:'Giant waves, volcanoes and the sea'},
 {t:'Reach 1 billion people',v:(g,p)=>p.total(),n:1e9,o:['rain'],w:'Star fall'},
 {t:'Help 18 cities in trouble',v:g=>g.helped,n:18,o:['hole'],w:'The black hole'},
 {t:'Reach the star age',v:(g,p)=>ageOf(p.lead()),n:5,o:['sunb'],w:'Sunburst, the biggest one'},
 {t:'Reach 8 billion people, with no city in trouble',v:(g,p)=>p.live().some(c=>c.cr)?min(p.total(),7.9e9):p.total(),n:8e9,o:[],w:'The thanks of a whole planet'}];
const LOCK=new Set(GOALS.flatMap(g=>g.o)),WARN=40,RUN=95;
export function makeNeeds(S,on,rnd=Math.random){
let p=null,next=70,inc=0;const g={faith:40,goal:0,helped:0,taught:0,calm:false,open:false,shown:{},seen:0};
const me={g,WARN,RUN,set(q){p=q;for(const c of p.cities)if(c.cr&&!CRISIS[c.cr.k])delete c.cr;next=max(next,45)}};
me.load=t=>{try{const o=JSON.parse(t);for(const k of['faith','goal','helped','taught','seen'])if(isFinite(o[k])&&o[k]>=0)g[k]=+o[k];g.goal=min(GOALS.length,floor(g.goal));g.calm=!!o.calm;g.open=!!o.open;if(o.shown&&typeof o.shown=='object')g.shown=o.shown;return true}catch{return false}};me.save=()=>JSON.stringify({...g,faith:+g.faith.toFixed(2)});
me.reset=()=>Object.assign(g,{faith:40,goal:0,helped:0,taught:0,open:false,shown:{},seen:0});
me.max=()=>100+g.goal*5;me.has=k=>g.calm||g.open||!LOCK.has(k)||GOALS.slice(0,g.goal).some(q=>q.o.includes(k));me.cost=k=>g.calm?0:k.startsWith('b_')?BUILD:COST[k]||0;
me.can=k=>g.faith>=me.cost(k);me.pay=k=>{g.faith=max(0,g.faith-me.cost(k))};me.gain=v=>{g.faith=min(me.max(),g.faith+v)};
// who you are becomes clear from what you do
me.style=()=>{const a=['kind','awe','free','wild'].map(k=>[S[k]||0,k]).sort((a,b)=>b[0]-a[0]),t=a.reduce((s,x)=>s+x[0],0);return t>=4&&a[0][0]>=t*.34&&a[0][0]>a[1][0]?a[0][1]:null};me.deed=(k,n=1)=>S[k]=(S[k]||0)+n;
me.rate=()=>{const L=p.live();if(!L.length)return .15;const b=L.reduce((a,c)=>a+(c.bel??.5),0)/L.length;return(.10+.38*b)*({free:.8,awe:1.1}[me.style()]||1)};
const strike=(c,k)=>{const f=c.fix?.[CRISIS[k].need]||0;c.cr={k,t:0,s:cl((.75+rnd()*.35)*(1-.2*f),.25,1)};on.start?.(c,CRISIS[k])};me.strike=strike;
const over=(c,how)=>{const k=c.cr.k;delete c.cr;on.end?.(c,CRISIS[k],how)};
// answer 0, 1, 2 of the crisis, or -1 to let it run
me.answer=(c,i)=>{if(!c.cr)return null;const C=CRISIS[c.cr.k];if(i<0){c.cr.left=1;me.deed('free',.5);return{r:'You only watch. It is hard to do.',o:null}}const o=C.o[i];if(!o||c.cr.i!=null)return null;const f=g.calm?0:o.f;if(g.faith<f)return null;g.faith-=f;me.deed(o.s);g.helped++;c.bel=cl((c.bel??.5)+(o.f?.14:.04)+(o.faith||0));if(o.hap)on.hap(c,o.hap);if(o.lose)on.lose(c,o.lose);if(o.move){const to=p.live().filter(k=>k!=c).sort((a,b)=>ang(a.d,c.d)-ang(b.d,c.d))[0],n=c.pop*o.move;on.lose(c,o.move,1);if(to&&to.id!=p.at)to.pop+=n}
 if(o.fix){(c.fix||={})[C.need]=min(3,(c.fix[C.need]||0)+1);g.taught++;c.know+=0;c.cr.i=i;c.cr.t=max(c.cr.t,WARN)}else if(o.lock){c.cr.i=i;c.cr.t=max(c.cr.t,WARN)}else{c[C.need]=max(c[C.need]??.8,.95);over(c,'helped')}return{r:o.r,o}};
const pickCity=()=>{const L=p.live().filter(c=>!c.cr&&(c.id==p.at||c.pop>12));if(!L.length)return null;const h=p.here();if(h?.pop&&!h.cr&&rnd()<.4)return h;let b=null,bk=-1;for(const c of L){const k=rnd()*(1.5-min(c.food,c.water??.8,c.health??.8,c.safe??.8));if(k>bk){bk=k;b=c}}return b};
const pickKind=c=>{const e=ageOf(c.know),w={drought:1.3-(c.water??.8),sick:(1.3-(c.health??.8))*(e?1:.6),winter:(1.25-c.food)*(Math.abs(c.d[1])>.3||!e?1.2:.5),flood:(1.2-(c.safe??.8))*.8,fire:e?(1.2-(c.safe??.8))*.8:0,unrest:e>=2?(1.35-c.hap)*(me.style()=='awe'?2.6:.8):0};let t=0;for(const k in w)t+=w[k]=max(.05,w[k]);t*=rnd();for(const k in w)if((t-=w[k])<=0)return k;return'drought'};
// ---- one step of real time
me.step=dt=>{if(!p)return;if(g.calm){for(const c of p.cities)if(c.cr)over(c,'calm');g.faith=me.max()}else{me.gain(me.rate()*dt);const L=p.live(),A=L.filter(c=>c.cr),most=L.length<10?1:L.length<25?2:3;
  if((next-=dt)<=0){next=62+rnd()*42;if(A.filter(c=>c.cr.i==null&&!c.cr.left).length<most){const c=g.seen?pickCity():p.here();if(c&&c.pop){strike(c,g.seen?pickKind(c):'drought');g.seen++}}}
  for(const c of A){const r=c.cr;if(!r)continue;const C=CRISIS[r.k];r.t+=dt;if(r.t<WARN)continue;const o=r.i!=null?C.o[r.i]:null,k=r.s*(o?.fix?.4:1);on.lose(c,k*.0085*dt);on.hap(c,-k*.006*dt);c[C.need]=max(.15,(c[C.need]??.8)-k*.008*dt);
   if(C.spread&&!o&&rnd()<dt*.016){const n=L.filter(q=>q!=c&&!q.cr&&ang(q.d,c.d)<.5&&!(q.fix?.health>1))[0];if(n&&A.length<most+2){strike(n,r.k);n.cr.from=c.n}}
   if(r.t>WARN+(o?.fix?26:o?.lock?55:RUN)){if(o)c.bel=cl((c.bel??.5)+.03);else c.bel=cl((c.bel??.5)-(r.left?.1:.2));if(o?.fix)c[C.need]=max(c[C.need],.9);over(c,o?'learned':'alone')}}}
 for(const c of p.live())c.bel=cl((c.bel??.5)+(.5-(c.bel??.5))*dt*.0016);
 if((inc+=dt)>.5){inc=0;while(g.goal<GOALS.length&&GOALS[g.goal].v(g,p)>=GOALS[g.goal].n){const q=GOALS[g.goal++];me.gain(30);on.goal?.(q,GOALS[g.goal])}}};
me.goal=()=>{const q=GOALS[g.goal];if(!q)return null;const v=min(q.n,q.v(g,p));return{...q,v,text:q.n>1&&!/age$/.test(q.t)?`${q.t} (${q.n>1e6?count(v):floor(v)}${q.n>1e6?'':'/'+q.n})`:q.t}};
me.clear=()=>{for(const c of p.cities)delete c.cr;next=60};
return me}
