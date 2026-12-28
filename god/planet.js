// A whole planet in numbers: continents, many cities, billions of people. No drawing here, so it can be tested alone.
// The city you stand in is simulated person by person in life.js. Every other city lives here, as totals, on the same clock.
const {sin,cos,min,max,PI,hypot,floor,abs,sqrt,exp,log,acos,asin,atan2}=Math,cl=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
export const AGE=[0,12,62,240,820,2100];// the same knowledge steps as ERA in life.js
// how many people one city and its lands can feed, age by age
const CAP=[70,7e3,6e5,1.6e7,1.15e8,2.5e8],SPAN=[120,240,250,300,420,900];// seconds one age takes
const MOST=[6,14,26,38,48,56],REACH=[.3,.42,.75,1.5,4,4];export const LIMIT=64;
export const FOCUS={food:{n:'Food',d:'More food, and room for more people'},homes:{n:'Families',d:'The city grows faster'},learn:{n:'Learning',d:'New ideas come sooner'},roam:{n:'Explore',d:'They found new cities more often'}};
export const TINT=['#ffc46b','#7fd0ff','#ff8f7a','#9be58a','#d3a4ff','#ffe98a'];
const PEOPLE=[['the First Fire','Am Lar Fair Bright Har Os Moss East Salt Wind','mouth field haven water row mere gate fold wick helm'],['the Tidefolk','Na Ke Lo Ma Ti Hau Pu Wai Ka Mo','lani koa mea rua hina tua nui wana'],['the Red Hills','Ta Zer Kha Bar Sa Dju Mer Ta Ou Ha','dour qan rif moun zag lem ba rash'],['the Pine People','Skol Hal Vin Bjor Nor Ul Ey Grim Sten Tor','dal vik heim gard holm nes by fors'],['the River Children','Shu Lin An Han Mei Yun Qi Ro Bao Jin','zhou gan ping lu hai dong shan he'],['the Sun Walkers','Cu Te Pa Xi Hua Ko Ma Qui Ola To','tlan cara lpa mazo rillo yac pan zuma']];
const FAR={dorrum:['the Old Stone','Gru Had Um Kor Bod Tol Nod Om','m rest bra rum stones sit dda gar'],selu:['the Low Tide','Ulu Sil Oa Elu Nai Lu Vee Ail','ma uai lu une mi oa lia si'],thessil:['the Tall Quiet','Under Fern Root Night Moth Moss Leaf Deep','leaf hold song bough light well shade home'],pyrril:['the Quick Sparks','Zik Hot Cin Rix Pip Fiz Tik Kez','zak foot der a pot ember ko spark'],oonai:['the Halo','Ae Ori Hal Lum Sol Ion Ave Eo','lin el fall is oria ara une rin']};
const hash=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647-1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const n3=(x,y,z)=>{const i=floor(x),j=floor(y),k=floor(z);let u=x-i,v=y-j,w=z-k;u*=u*(3-2*u);v*=v*(3-2*v);w*=w*(3-2*w);return mix(mix(mix(hash(i,j,k),hash(i+1,j,k),u),mix(hash(i,j+1,k),hash(i+1,j+1,k),u),v),mix(mix(hash(i,j,k+1),hash(i+1,j,k+1),u),mix(hash(i,j+1,k+1),hash(i+1,j+1,k+1),u),v),w)};
const fbm=(x,y,z,o)=>{let a=.5,s=0,t=0;for(let i=0;i<o;i++){s+=a*n3(x,y,z);t+=a;x=x*2.03+7.1;y=y*2.03+3.7;z=z*2.03+5.3;a*=.52}return s/t};
export const ang=(a,b)=>acos(cl(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1)),dir=(lat,lon)=>[cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon)];
export const ageOf=k=>{let e=0;while(e<5&&k>=AGE[e+1])e++;return e};
export const count=n=>n<1e6?Math.round(n).toLocaleString('en'):n<1e9?(n/1e6).toFixed(n<1e7?1:0)+' million':(n/1e9).toFixed(n<1e10?2:1)+' billion';

export function makePlanet(id,seed,race,rnd=Math.random){
const o=seed*13.7,pick=a=>a[floor(rnd()*a.length)],me={id,seed,cities:[],at:0,next:0,year:1,log:[],news:null,tint:c=>TINT[c.p%6]};
// ---- the ground: height above 0 is land ----
me.high=d=>{const w=fbm(d[0]*1.3+o+9,d[1]*1.3,d[2]*1.3,2)-.5,x=d[0]*1.75+o+w*1.5,y=d[1]*1.75+w,z=d[2]*1.75-w;return(fbm(x,y,z,6)-.515)*3.2-sm(.86,1,abs(d[1]))*.05};
me.good=d=>{const h=me.high(d);if(h<.03||h>.62||abs(d[1])>.9)return 0;return cl(1.15-abs(abs(d[1])-.42)*.9-h*.9,.3,1.1)*mix(.75,1.3,n3(d[0]*4+o,d[1]*4,d[2]*4))};
const near=(d,skip)=>{let b=null,bd=9;for(const c of me.cities){if(c==skip||!c.pop)continue;const a=ang(c.d,d);if(a<bd){bd=a;b=c}}return[bd,b]};me.near=near;
const gap=.17;let sites=null;const spots=()=>{if(sites)return sites;sites=[];for(let i=0;i<2600&&sites.length<110;i++){const y=1-2*(i*.61803+hash(i,seed,1)*.3)%1*2,f=i*2.399963+seed,r=sqrt(max(0,1-y*y)),d=[r*cos(f),y,r*sin(f)];if(abs(y)>1)continue;const g=me.good(d);if(g>.35&&sites.every(s=>ang(s.d,d)>gap))sites.push({d,g})}return sites};me.spots=spots;
const SET=race?FAR[race]:null,names=p=>{const s=SET||PEOPLE[p%6],A=s[1].split(' '),B=s[2].split(' ');for(let i=0;i<60;i++){const n=pick(A)+pick(B);if(!me.cities.some(c=>c.n==n))return n}return'New '+pick(me.cities).n};
me.folk=c=>SET?SET[0]:c.p==0?'':PEOPLE[c.p%6][0];
const add=(d,p,pop,know,o={})=>{const c={id:me.next++,n:o.n||names(p),d,p,pop,know,good:me.good(d)||.6,hap:.7,food:.75,focus:o.focus||'homes',born:me.year,from:o.from??-1,gift:.78+rnd()*.24,seed:1+floor(rnd()*900),was:0};me.cities.push(c);return c};
me.city=i=>me.cities.find(c=>c.id==i);me.here=()=>me.city(me.at);me.total=()=>me.cities.reduce((a,c)=>a+c.pop,0);me.live=()=>me.cities.filter(c=>c.pop>0);me.lead=()=>me.cities.reduce((a,c)=>max(a,c.know),0);
const tell=(t,c)=>{me.log.unshift(t);if(me.log.length>24)me.log.pop();me.news?.(t,c)};
// ---- one step. here = {know,hit,n} is the city you stand in, counted from its real people ----
let f=0;me.cap=c=>{const e=ageOf(c.know),a=AGE[e],b=AGE[e+1]||AGE[5]*2.2,u=cl((c.know-a)/(b-a)),lo=CAP[e],hi=CAP[e+1]||CAP[5]*1.35;return exp(mix(log(lo),log(hi),u*.75))*c.good*(c.focus=='food'?1.22:1)*mix(.55,1.05,c.food)};
me.tick=(dt,here)=>{const top=me.lead();for(const c of me.cities){if(c.id==me.at&&here){c.know=here.know;c.hap=here.hap;c.seed=here.seed;if(here.hit>0)c.pop*=max(0,1-here.hit);if(!here.n){c.pop=0;continue}if(ageOf(c.know)==0)c.pop=here.n;else c.pop=max(c.pop,here.n)}if(!c.pop)continue;
  const e=ageOf(c.know),K=me.cap(c);if(!(c.id==me.at&&here)){const step=((AGE[e+1]||AGE[5]*2)-AGE[e])/SPAN[e];c.know+=dt*step*c.gift*(.5+c.hap*.72)*(c.focus=='learn'?1.4:1)+dt*max(0,top-c.know)*.0011;c.hap+=(cl(.42+c.food*.45)-c.hap)*min(1,dt*.02)}
  const want=cl(.5+c.good*.28+(c.focus=='food'?.2:0));c.food+=(want-c.food)*min(1,dt*.012);if(!(e==0&&c.id==me.at&&here))c.pop=max(here&&c.id==me.at?here.n:2,c.pop+c.pop*(c.pop>K?.02:.062*(.4+c.hap)*(c.focus=='homes'?1.35:1))*(1-min(3,c.pop/K))*dt);
  if(e>c.was){c.was=e;if(c.id!=me.at)tell(`${c.n} enters ${['','the village age','the age of kingdoms','the bright city age','the sky age','the star age'][e]}`,c)}}
 me.year+=dt/20;if((f+=dt)>4){const q=f;f=0;const n=me.live().length,e=ageOf(top);if(n<MOST[e])for(const c of me.live()){const k=ageOf(c.know);if(k<1||c.pop<me.cap(c)*.4||rnd()>q*.0042*(c.focus=='roam'?3.5:1))continue;const s=spots().filter(s=>ang(s.d,c.d)<REACH[k]&&near(s.d)[0]>gap).sort((a,b)=>ang(a.d,c.d)-a.g*.2-ang(b.d,c.d)+b.g*.2);if(s.length){settle(s[min(s.length-1,floor(rnd()*3))].d,c);break}}}};
const settle=(d,c)=>{const old=me.cities.find(k=>!k.pop&&ang(k.d,d)<.06&&k.id!=me.at),n=max(8,min(c.pop*.03,4e6));c.pop=max(2,c.pop-n);let k;if(old){k=old;Object.assign(k,{pop:n,p:c.p,know:c.know*.92,from:c.id,was:ageOf(c.know*.92),fresh:1})}else{k=add(d,c.p,n,c.know*.92,{from:c.id});k.was=ageOf(k.know)}tell(old?`People from ${c.n} light the fires of ${k.n} again`:`People from ${c.n} found a new city: ${k.n}`,k);return k};
// ---- what a god can do from up here ----
me.settle=d=>{const e=ageOf(me.lead());if(me.good(d)<=0)return'Nobody can live there. Choose green land';const[a,b]=near(d);if(!b)return'There is nobody left to send';if(a<.09)return`Too close to ${b.n}`;if(me.live().length>=LIMIT)return'This planet has no room for more cities';const c=me.live().filter(c=>ageOf(c.know)>=1).sort((x,y)=>ang(x.d,d)-ang(y.d,d))[0];if(!c)return'They cannot travel yet. It opens in the village age';if(ang(c.d,d)>REACH[ageOf(c.know)]*1.15)return`Too far for the people of ${c.n}. Try closer, or wait for better ships`;return settle(d,c)};
me.rain=d=>{const o=me.live().filter(c=>ang(c.d,d)<.34);for(const c of o){c.food=min(1.25,c.food+.35);if(c.id!=me.at)c.hap=min(1,c.hap+.06)}return o};
me.meteor=d=>{const o=[];for(const c of me.live()){const a=ang(c.d,d);if(a>.26)continue;o.push(c);if(c.id==me.at)continue;const k=a<.1?.85:.3;c.pop=floor(c.pop*(1-k));c.hap=max(.05,c.hap-k*.6);c.food=max(.1,c.food-k*.5);c.hurt=max(c.hurt||0,k);if(c.pop<6){c.pop=0;tell(`${c.n} is gone`,c)}}return o};
me.idea=c=>{const e=ageOf(c.know),v=((AGE[e+1]||AGE[5]*2)-AGE[e])*.12;c.know+=v;return v};me.bless=c=>{c.hap=min(1,c.hap+.2);c.food=min(1.2,c.food+.1)};
// ---- begin, keep, bring back ----
me.start=(n0,pop=10,know=0)=>{const S=[...spots()].sort((a,b)=>b.g-a.g),h=S[0]||{d:dir(.4,1)};const c=add(h.d,0,pop,know,{n:n0});c.was=ageOf(know);me.at=c.id;const used=[h.d];for(let p=1;p<6;p++){const s=S.filter(s=>used.every(u=>ang(u,s.d)>.55))[0]||S.filter(s=>used.every(u=>ang(u,s.d)>gap))[0];if(!s)break;used.push(s.d);add(s.d,p,8+floor(rnd()*8),0)}return c};
// a world from before the planet existed: let the others live through the same time
me.catchUp=k=>{let t=0;for(let e=0;e<6;e++){const a=AGE[e],b=AGE[e+1]||AGE[5]*2;t+=SPAN[e]*cl((k-a)/(b-a))}const h=me.here(),y=me.year,n=me.news;me.news=null;h.know=0;for(let i=0;i<t;i++){me.tick(1);h.know=min(h.know,k)}h.know=k;h.was=ageOf(k);me.year=y;me.news=n;me.log=[]};
me.save=()=>JSON.stringify({v:1,id,seed,at:me.at,next:me.next,year:+me.year.toFixed(2),c:me.cities.map(c=>({...c,d:c.d.map(v=>+v.toFixed(4)),pop:Math.round(c.pop),know:+c.know.toFixed(2),good:+c.good.toFixed(3),hap:+c.hap.toFixed(3),food:+c.food.toFixed(3),gift:+c.gift.toFixed(3)}))});
me.load=t=>{const s=typeof t=='string'?JSON.parse(t):t;if(s.v!=1||!Array.isArray(s.c)||!s.c.length||s.c.some(c=>!Array.isArray(c.d)||!isFinite(c.pop)||!isFinite(c.know)))throw Error('planet save');me.cities=s.c.map(c=>({...c,n:String(c.n)}));me.at=s.at;me.next=s.next;me.year=s.year||1;if(!me.here())me.at=me.cities[0].id;return me};
return me}
