// Game rules only: no drawing in here, so pacing can be tested on its own (see .tests/lightfall-bot.js).
export const TYPES={
 vent:{n:'Vent',cost:15,rate:1,crew:-1,at:0,d:'Taps the ground. +50% per crystal beside it.'},
 hab:{n:'Homes',cost:40,rate:.4,crew:4,at:2,d:'Brings crew. +2 crew per garden beside it.'},
 forge:{n:'Forge',cost:260,rate:9,crew:-2,at:4,d:'Strong output. +40% per vent beside it.'},
 dome:{n:'Garden',cost:1600,rate:14,crew:0,at:8,d:'Everything beside it makes 30% more.'},
 spire:{n:'Spire',cost:26000,rate:90,crew:-3,at:11,d:'Everything beside it makes 80% more.'},
 port:{n:'Skyport',cost:420000,rate:2600,crew:-5,at:14,d:'Huge output. +40% per homes beside it.'},
 gun:{n:'Light tower',cost:120,rate:0,crew:-1,at:5,d:'Shoots shades by itself. Put it near what you want to protect.'}};
export const RMAX=6,EXPAND={3:900,4:60000,5:5e6,6:4e8},MAXL=9;
export const DIRS=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
export const HS=4.1,pos=(q,r)=>[HS*1.732*(q+r/2),HS*1.5*r];
export const dist=(q,r)=>(Math.abs(q)+Math.abs(r)+Math.abs(q+r))/2,key=(q,r)=>q+','+r;
const PK={},NR={},N2={};
export const parse=k=>PK[k]||(PK[k]=k.split(',').map(Number));
export const near=k=>NR[k]||(NR[k]=DIRS.map(d=>{const[q,r]=parse(k);return key(q+d[0],r+d[1])}));
export const near2=k=>{if(N2[k])return N2[k];const[q,r]=parse(k),o=[];for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(dist(a,b)==2)o.push(key(q+a,r+b));return N2[k]=o};
const hash=(q,r,p)=>{const s=Math.sin(q*127.1+r*311.7+p*74.7)*43758.5453;return s-Math.floor(s)};

// ---- worlds: every one has its own rule for where to build ----
// at = stars needed (one star per finished goal, all worlds together)
export const WORLDS=[
 {n:'Ember',at:0,rule:'Crystals feed vents',how:'A vent beside a blue crystal makes 50% more.',storm:'Dust storm',boss:'The Manta',kind:'manta',lv:0},
 {n:'Frost',at:9,rule:'Keep it warm',how:'Buildings freeze and make 60% less, unless they touch a forge or the core.',storm:'Blizzard',boss:'The Ice Worm',kind:'worm',lv:1},
 {n:'Verdant',at:21,rule:'Leave room for the forest',how:'Every empty tile beside a building grows wild and gives it 30% more.',storm:'Monsoon',boss:'The Moth King',kind:'manta',lv:3},
 {n:'Amethyst',at:36,rule:'Catch the lightning',how:'Lightning hits your city all the time. Beside a spire it gives 5 times the energy. Without one, it knocks the building out.',storm:'Thunderstorm',boss:'The Storm Eye',kind:'eye',lv:5},
 {n:'Cobalt',at:14,rule:'Mind the tide',how:'Low tiles make 3 times as much, but stop when the sea comes in. Skyports and towers float.',storm:'Hurricane',boss:'The Sea Worm',kind:'worm',lv:2},
 {n:'Cinder',at:28,rule:'Build beside the lava',how:'Lava creeps in. Each lava tile beside a building gives 60% more, but 4 of them break it. A Slam pushes the lava back.',storm:'Eruption',boss:'The Magma Eye',kind:'eye',lv:4},
 {n:'Drift',at:44,rule:'Reach further',how:'Islands in the sky. Neighbour bonuses reach 2 tiles away, at half strength.',storm:'Sky storm',boss:'The Sky Worm',kind:'worm',lv:6},
 {n:'Eclipse',at:53,rule:'Mix everything',how:'Each different kind beside a building gives 40% more. The same kind beside it takes 35% away.',storm:'Blackout',boss:'The Last Shade',kind:'eye',lv:7}];
export const ORDER=[0,1,4,2,5,3,6,7];
export const world=s=>WORLDS[s.planet]||WORLDS[0];
export const stars=s=>s.st;
export const isOpen=(s,w)=>s.st>=WORLDS[w].at||!!(s.seen>>w&1);
const CITY=()=>({e:60,tot:0,b:{},core:1,R:2,goal:0,seed:0,slams:0,storms:0,raids:0,wins:0,boss:0,hits:0,pk:{},lava:[],t:Date.now()});
export const fresh=(p={})=>({v:2,...CITY(),planet:0,sh:0,st:0,seen:1,slam:0,rocks:0,kills:0,o:{},...p});
const CK=Object.keys(CITY());
export const enter=(s,w)=>{if(w==s.planet)return s;s.t=Date.now();const c={};for(const k of CK)c[k]=s[k];s.o[s.planet]=c;const n=s.o[w]||{...CITY(),seed:w,R:3,e:250+s.st*40};delete s.o[w];Object.assign(s,n);s.planet=w;s.seen|=1<<w;s.fx={};if(w==5&&!s.lava.length)lavaEdge(s);return s};
// what a tile is
export const crystal=(q,r,p)=>{if(q==2&&r==-1)return true;if(dist(q,r)<2)return false;return hash(q,r,p)<.14};
export const isCr=(s,q,r)=>crystal(q,r,s.seed);
export const low=(s,q,r)=>s.planet==4&&dist(q,r)>1&&hash(q*3+1,r*5+2,s.seed+9)<.4&&!isCr(s,q,r);
export const hole=(s,q,r)=>s.planet==6&&dist(q,r)>1&&hash(q*7+3,r*2+5,s.seed+4)<.17&&!isCr(s,q,r);
export const isLava=(s,k)=>s.planet==5&&s.lava.includes(k);
export const count=(s,t)=>{let n=0;for(const k in s.b)if(!t||s.b[k][0]==t)n++;return n};
export const has=(s,p)=>s.pk[p]||0;
export const price=(s,t)=>Math.ceil(TYPES[t].cost*(t=='gun'?1.6:1.21)**count(s,t)*.85**has(s,'cheap'));
export const upPrice=(s,t,l)=>Math.ceil(TYPES[t].cost*(t=='gun'?6:3)*2.9**(l-1)*.8**has(s,'lvl'));
export const corePrice=s=>Math.ceil(150*5.8**(s.core-1)*.85**has(s,'cheap'));
export const landPrice=s=>Math.ceil((EXPAND[s.R+1]||0)*.6**has(s,'land'));
// stars and shards help every city, forever
export const planetMul=s=>(1+s.sh*.75)*(1+s.st*.04);
export const globalMul=s=>(1.45+.04*has(s,'core'))**(s.core-1)*planetMul(s)*(1+.3*has(s,'all'));
// ---- mixes: three different buildings that all touch each other ----
export const MIXES=[
 {id:'works',n:'Works',t:['vent','forge','hab'],m:.6},
 {id:'oasis',n:'Oasis',t:['vent','dome','hab'],m:.6},
 {id:'fort',n:'Fort',t:['gun','forge','hab'],m:.5,d:'The tower also hits twice as hard.'},
 {id:'hub',n:'Sky hub',t:['port','hab','dome'],m:.9},
 {id:'gate',n:'Star gate',t:['spire','port','forge'],m:1.2}];
const TRI=(a,b,c,x)=>x.includes(a)&&x.includes(b)&&x.includes(c);
export const mixesAt=(s,k,t)=>{const N=near(k),o=[];for(let i=0;i<6;i++){const a=s.b[N[i]],b=s.b[N[(i+1)%6]];if(!a||!b||a[0]==b[0]||a[0]==t||b[0]==t)continue;for(const m of MIXES)if(!o.includes(m)&&TRI(t,a[0],b[0],m.t))o.push(m)}return o};
export const mixTris=s=>{const o=[],seen={};for(const k in s.b){const N=near(k);for(let i=0;i<6;i++){const x=N[i],y=N[(i+1)%6],a=s.b[x],b=s.b[y];if(!a||!b)continue;const id=[k,x,y].sort().join(';');if(seen[id])continue;seen[id]=1;const m=MIXES.find(m=>new Set([s.b[k][0],a[0],b[0]]).size==3&&TRI(s.b[k][0],a[0],b[0],m.t));if(m)o.push([m,k,x,y])}}return o};
export const mixes=s=>new Set(mixTris(s).map(m=>m[0].id)).size;
// bonus from neighbours for type t standing on tile k
const link=(s,t,n)=>{let m=0;const b=s.b[n],[q,r]=parse(n);if(t=='vent'&&dist(q,r)<=RMAX&&isCr(s,q,r))m+=.5+.4*has(s,'crys');if(!b||b[2])return m;
 if(t=='forge'&&b[0]=='vent')m+=.4;if(t=='port'&&b[0]=='hab')m+=.4;if(b[0]=='dome')m+=.3+.15*has(s,'dome');if(b[0]=='spire')m+=.8+.4*has(s,'spire');return m};
export const bonus=(s,k,t)=>{let m=0;for(const n of near(k))m+=link(s,t,n);if(s.planet==6)for(const n of near2(k))m+=link(s,t,n)/2;for(const x of mixesAt(s,k,t))m+=x.m*(1+.4*has(s,'mix'));return m};
export const warm=(s,k,t)=>{const[q,r]=parse(k);return t=='forge'||dist(q,r)==1||near(k).some(n=>s.b[n]?.[0]=='forge'&&!s.b[n][2])};
const wild=(s,k)=>near(k).filter(n=>{const[q,r]=parse(n);return dist(q,r)<=s.R&&dist(q,r)>0&&!s.b[n]&&!isCr(s,q,r)}).length;
const kinds=(s,k,t)=>{const o=new Set;let same=0;for(const n of near(k)){const b=s.b[n]?.[0];if(b==t)same++;else if(b)o.add(b)}return[o.size,same]};
// the world's own rule: [multiplier, what to tell the player]
export const rule=(s,k,t)=>{const[q,r]=parse(k);switch(s.planet){
 case 1:return warm(s,k,t)?[1,'Warm']:[.4,'Frozen, 60% less. Put a forge beside it'];
 case 2:{const n=wild(s,k);return[1+.3*n,n?`Forest beside it, +${n*30}%`:'No forest beside it']}
 case 3:return[1,near(k).some(n=>s.b[n]?.[0]=='spire')||t=='spire'?'Safe from lightning':'Lightning can knock it out. Put a spire beside it'];
 case 4:return!low(s,q,r)?[1,'High ground, always dry']:t=='port'||t=='gun'?[3,'Floats, always 3 times']:s.tide?[0,'Under water until the sea goes out']:[3,'Low ground, 3 times until the sea comes in'];
 case 5:{const n=near(k).filter(n=>isLava(s,n)).length;return[1+.6*n,n?`Lava beside it, +${n*60}%`:'No lava beside it']}
 case 7:{const[a,b]=kinds(s,k,t);return[Math.max(.2,1+.4*a-.35*b),`${a} other kinds beside it, ${b} the same`]}}
 return[1,'']};
const TP={vent:'vent',forge:'forge',port:'port',hab:'hab',dome:'dome',spire:'spire'};
export const rate1=(s,k)=>{const[t,l,br]=s.b[k];if(br||t=='gun')return 0;const f=s.fx?.[k];return TYPES[t].rate*2**(l-1)*(1+bonus(s,k,t))*rule(s,k,t)[0]*(t=='hab'?4**has(s,'hab'):t=='vent'||t=='forge'||t=='port'?1+.7*has(s,TP[t]):1)*(f?f[0]:1)*globalMul(s)};
export const rate=s=>{let a=0;for(const k in s.b)a+=rate1(s,k);return a};
export const crew=s=>{let have=3+8*has(s,'crew'),used=0;for(const k in s.b){const[t,l]=s.b[k];if(t=='hab')have+=4+(l-1)*3+2*has(s,'hab')+2*near(k).filter(n=>s.b[n]?.[0]=='dome').length;else used-=TYPES[t].crew}return{have,used}};
export const open=(s,k)=>{const[q,r]=parse(k),d=dist(q,r);return d>0&&d<=s.R&&!s.b[k]&&!isCr(s,q,r)&&!hole(s,q,r)&&!isLava(s,k)};
export const openTiles=s=>{const o=[];for(let q=-s.R;q<=s.R;q++)for(let r=-s.R;r<=s.R;r++){const k=key(q,r);if(open(s,k))o.push(k)}return o};
// gain in total output if t is placed on k (counts what it does for its neighbours)
export const value=(s,k,t,l=1)=>{const near_=new Set([...near(k),...near(k).flatMap(near),...(s.planet==6?near2(k):[])]);near_.delete(k);const sum=()=>{let a=0;for(const n of near_)if(s.b[n])a+=rate1(s,n);return a};const a=sum();const td=s.tide;s.tide=0;s.b[k]=[t,l];const v=sum()+rate1(s,k)-a;delete s.b[k];s.tide=td;return v};
// how well a tower covers the city from tile k: buildings within 3 tiles
export const cover=(s,k)=>{const[q,r]=parse(k);let n=0;for(const j in s.b){const[a,b]=parse(j);if(dist(a-q,b-r)<=3)n+=s.b[j][0]=='gun'?-2:1}return n};
export const canCrew=(s,t)=>{const c=crew(s);return TYPES[t].crew>=0||c.used-TYPES[t].crew<=c.have};
export const unlocked=(s,t)=>s.goal>=TYPES[t].at||s.st>=TYPES[t].at||s.sh>0;

// ---- goals ----
const any=(s,f)=>Object.keys(s.b).some(k=>f(k,...s.b[k])),num=(s,f)=>{let n=0;for(const k in s.b)if(f(k,...s.b[k]))n++;return n};
const top=s=>Object.values(s.b).reduce((a,b)=>Math.max(a,b[1]),0);
export const goodSpots=s=>num(s,(k,t)=>{switch(s.planet){case 1:return warm(s,k,t);case 2:return wild(s,k)>=2;case 4:{const[q,r]=parse(k);return low(s,q,r)}case 5:return near(k).some(n=>isLava(s,n));case 6:return bonus(s,k,t)>=2;case 7:return kinds(s,k,t)[0]>=3}return false});
// title, test, reward, how to do it, what to tap, progress
const cnt=(t,n,w,rw,how)=>[`Have ${n} ${w}`,s=>count(s,t)>=n,rw,how,t,s=>[count(s,t),n]];
const raid=(n,rw)=>[n>1?`Beat ${n} shade raids`:'Beat a shade raid',s=>s.wins>=n,rw,'Tap the shades to shoot them. Tap here to call them now.','raid',n>1?s=>[s.wins,n]:0];
const land=(n,rw)=>[`Expand your land to ${n} rings`,s=>s.R>=n,rw,'Tap Expand, near the end of the row below.','land',s=>[s.R,n]];
const coreG=(n,rw)=>[`Raise the core to level ${n}`,s=>s.core>=n,rw,'Tap Core in the row below. It boosts everything.','core',s=>[s.core,n]];
const makes=(n,rw)=>[`Make ${fmt(n)} energy a second`,s=>rate(s)>=n,rw,'Raise the core and level up your best buildings.','core',s=>[rate(s),n]];
const boss=(n,rw,w)=>[n>1?`Beat ${n} bosses`:`Beat ${WORLDS[w].boss}`,s=>s.boss>=n,rw,'Shoot its bright spots and Slam. Tap here to call it.','boss',n>1?s=>[s.boss,n]:0];
const mix=(n,rw)=>[n>1?`Make ${n} different mixes`:'Make a mix',s=>mixes(s)>=n,rw,'Vent, forge and homes that all touch each other are a mix. See Menu, Mixes.','mix',n>1?s=>[mixes(s),n]:0];
const spot=(n,ti,rw,how)=>[ti.replace('#',n),s=>goodSpots(s)>=n,rw,how,'spot',s=>[goodSpots(s),n]];
export const GOALS=[
 ['Build 2 vents',s=>count(s,'vent')>=2,30,'Tap Vent below, then tap a glowing tile.','vent',s=>[count(s,'vent'),2]],
 ['Put a vent beside a blue crystal',s=>any(s,(k,t)=>t=='vent'&&bonus(s,k,t)>=.5),40,'Tap Vent, then the brightest tile next to a blue crystal.','vent',0],
 ['Build homes for more crew',s=>count(s,'hab')>=1,80,'Machines need crew to run. Homes bring crew.','hab',0],
 ['Slam the ground',s=>s.slams>=1,200,'Press the big round Slam button. It refills by itself.','slam',0],
 ['Build a forge beside a vent',s=>any(s,(k,t)=>t=='forge'&&bonus(s,k,t)>=.4),220,'Tap Forge, then a tile that touches a vent.','forge',0],
 ['Build a light tower',s=>count(s,'gun')>=1,300,'Shades are coming. A light tower shoots them by itself.','gun',0],
 raid(1,350),
 land(3,400),
 coreG(3,900),
 mix(1,1500),
 ['Build a garden',s=>count(s,'dome')>=1,2500,'Place it in the middle. Its neighbours make more.','dome',0],
 ['Get any building to level 3',s=>any(s,(k,t,l)=>l>=3),5000,'Tap a building, then press Level up.','up',s=>[top(s),3]],
 ['Turn a storm into power',s=>s.storms>=1,12000,'A storm is coming. When it hits, press Slam.','storm',0],
 ['Build a spire',s=>count(s,'spire')>=1,22000,'Place it in a crowd. Its neighbours make 80% more.','spire',0],
 boss(1,6e4,0),
 land(4,1e5),
 ['Build a skyport',s=>count(s,'port')>=1,4e5,'Place it beside homes. It makes a lot.','port',0],
 mix(3,1.5e6),
 ['Get any building to level 6',s=>any(s,(k,t,l)=>l>=6),4e6,'Tap a building, then press Level up.','up',s=>[top(s),6]],
 makes(1e5,1e7)];
const W8={
 1:[[4,'Keep # buildings warm','Forges and the core give heat. Build around them.'],[14,'Keep # buildings warm','Put a forge in the middle of every group.']],
 2:[[4,'Have # buildings by the forest','Leave 2 or more empty tiles beside each one.'],[12,'Have # buildings by the forest','Leave 2 or more empty tiles beside each one.']],
 4:[[3,'Build # on low ground','The wet, darker tiles make 3 times as much at low tide.'],[10,'Build # on low ground','Slam while the sea is out. You get much more.']],
 5:[[3,'Have # buildings beside lava','The lava comes in from the edges.'],[9,'Have # buildings beside lava','Slam before 4 lava tiles touch a building.']],
 6:[[2,'Have # buildings with +200%','Gardens and spires reach 2 tiles here.'],[12,'Have # buildings with +200%','Gardens and spires reach 2 tiles here.']],
 7:[[2,'Have # with 3 kinds beside them','Never put the same kind side by side.'],[9,'Have # with 3 kinds beside them','Never put the same kind side by side.']]};
const list=w=>{if(!w)return GOALS;const v=W8[w],g=(i,rw)=>w==3?[`Catch ${i?12:3} lightning bolts`,s=>s.hits>=(i?12:3),rw,'Build a spire. Lightning beside it becomes energy.','spire',s=>[s.hits,i?12:3]]:spot(v[i][0],v[i][1],rw,v[i][2]);
 return[g(0,900),coreG(4,3000),raid(2,8000),land(4,30000),mix(2,60000),boss(1,2e5,w),g(1,8e5),makes(1e6,5e6),boss(2,5e7,w)]};
const LS={};export const goals=w=>LS[w]||(LS[w]=list(w));
// after the list the goals never run out
export const goalAt=(s,i=s.goal)=>{const L=goals(s.planet);if(i<L.length)return L[i];const n=i-L.length,k=n>>2,x=s.planet?1e7:1e6;return[makes(x*30**k,x*30**k*60),raid(8+k*4,x*30**k*90),coreG(11+k*2,x*30**k*120),boss(3+k,x*30**k*300,s.planet)][n%4]};
export const listLen=s=>goals(s.planet).length;

// ---- boosts: after goals you pick one of three ----
export const PICKS={
 vent:['Deep vents','Vents make 70% more',5],forge:['Hot forges','Forges make 70% more',5],hab:['Busy homes','Homes make 4 times as much and bring 2 more crew',3],
 dome:['Big gardens','Gardens help 15% more',3],spire:['Tall spires','Spires help 40% more',3],port:['Night flights','Skyports make 70% more',5],
 core:['Bright core','Every core level counts more',3],all:['Good times','Everything makes 30% more',9],cheap:['Good deals','Buildings and core cost 15% less',4],lvl:['Skilled crew','Level ups cost 20% less',4],
 slam:['Heavy hands','Slam gives 50% more',6],fast:['Quick hands','Slam fills 30% faster',4],zap:['Sharp eyes','Your shots hit 75% harder',5],gun:['Hot barrels','Towers hit 75% harder',5],
 crew:['New arrivals','8 more crew right now',5],mix:['Good neighbours','Mixes give 40% more',3],crys:['Pure crystals','Crystals help vents much more',2],bounty:['Bounty','Shades drop twice the energy',3],
 land:['Surveyors','New land costs 40% less',2],gift:['Gift of light','3 minutes of energy, now',99]};
export const RARE={spire:1,core:1,mix:1,all:1,crys:1};
export const picks=(s,rnd=Math.random,best)=>{const ok=Object.keys(PICKS).filter(p=>has(s,p)<PICKS[p][2]&&!(TYPES[p]&&p!='gun'&&!unlocked(s,p))&&!(p=='gun'&&!unlocked(s,'gun'))&&!(p=='land'&&s.R>=RMAX)&&!(p=='mix'&&s.st<9)&&!(p=='spire'&&s.st<11)&&!(best&&(p=='crew'||p=='gift')));
 const o=[];while(o.length<3&&ok.length){const i=rnd()*ok.length|0,p=ok[i];if(!best&&RARE[p]&&rnd()<.45)continue;o.push(p);ok.splice(i,1)}return o};
export const take=(s,p)=>{if(p=='gift')return add(s,Math.max(150,rate(s)*180));s.pk[p]=has(s,p)+1};

// ---- the Slam: wait longer for a bigger one, and learn new kinds from stars ----
export const SLAMS=[
 {id:'quake',n:'Quake',at:0,d:'Most energy',e:1,hit:3},
 {id:'rain',n:'Star rain',at:6,d:'Hits every shade hard',e:.6,hit:9},
 {id:'bolt',n:'Chain bolt',at:13,d:'5 buildings make 6 times as much for 20 seconds',e:.45,hit:5},
 {id:'sun',n:'Sunburst',at:24,d:'Everything makes double for 15 seconds',e:.35,hit:4},
 {id:'hole',n:'Black hole',at:38,d:'Swallows every shade, then blows up',e:.8,hit:16}];
export const LEVEL=[0,1,2.6,5.2],LNAME=['','Slam','Big Slam','MEGA SLAM'];
export const slamTime=s=>22*.77**has(s,'fast');
export const slamGain=(s,lv=1,k=0)=>Math.max(20*lv,rate(s)*14)*LEVEL[lv]*SLAMS[k].e*(1+.5*has(s,'slam'));
export const slamHit=(s,lv,k)=>SLAMS[k].hit*LEVEL[lv]*(1+.35*has(s,'zap'))*(1+(s.core-1)*.12);

// ---- raids. Positions are in world units, so the picture only has to follow ----
export const tapHit=s=>(1+(s.core-1)*.12)*(1+.75*has(s,'zap'));
export const gunHit=(s,k)=>.55*1.55**(s.b[k][1]-1)*(1+.75*has(s,'gun'))*(mixesAt(s,k,'gun').length?2:1)*(1+(s.core-1)*.06);
export const RANGE=30;
export const isBoss=s=>s.raids%4==3;
const FK={shade:{hp:2.4,v:13,r:1.6},dart:{hp:1,v:24,r:1.1},hulk:{hp:9,v:8,r:2.8},orb:{hp:1,v:9,r:.9}};
const foe=(s,Q,k,o={})=>{const a=o.a??Q.rnd()*6.283,d=95,hard=(1+(s.raids+world(s).lv*2)*.17)*(1+(s.core-1)*.09);const f={id:++Q.id,k,x:Math.cos(a)*d,z:Math.sin(a)*d,y:26+Q.rnd()*16,vx:0,vy:0,vz:0,w:Q.rnd()*9,t:0,drain:0,hit:0,to:null,...FK[k],...o};f.hp=f.max=f.hp*(k=='orb'?1:hard);Q.F.push(f);return f};
export const newRaid=(s,wantBoss=isBoss(s),rnd=Math.random)=>{const Q={F:[],id:0,rnd,t:0,q:[],boss:null,n:0,dead:0,over:0,len:wantBoss?110:60,got:0};const n=s.raids+world(s).lv;
 if(wantBoss){const w=world(s);let guns=0;for(const k in s.b)if(s.b[k][0]=='gun')guns+=gunHit(s,k)/.8;const hp=guns*24+(95+22*s.boss)*(1+w.lv*.075)*(1+(s.core-1)*.12);Q.boss=foe(s,Q,'boss',{hp:1,v:16,r:6,y:34,name:w.boss,kind:w.kind,spots:[1,1,1],shot:5});Q.boss.hp=Q.boss.max=hp}
 else{let c=Math.min(16,3+n);const a=rnd()*6.283;for(let i=0;i<c;i++)Q.q.push([.4+i*(n>5?.7:1.1),n>2&&i%5==4?'hulk':n>1&&i%3==2?'dart':'shade',a+(rnd()-.5)*1.2+(i%2&&n>4?3.14:0)])}
 Q.n=Q.q.length||1;return Q};
const targets=s=>Object.keys(s.b).filter(k=>!s.b[k][2]&&s.b[k][0]!='gun');
export const breakIt=(s,k,Q,ev)=>{if(!s.b[k]||s.b[k][2])return;s.b[k][2]=40;ev?.push(['broke',k])};
export const hurt=(s,Q,f,d,ev)=>{if(f.dead)return;f.hp-=d;f.hit=1;ev.push(['hit',f,d]);if(f.hp>0)return;f.dead=1;if(f.k!='orb')Q.dead++;s.kills++;const g=f.k=='boss'?Math.max(3e3,rate(s)*60):f.k=='orb'?0:Math.max(8,rate(s)*(f.k=='hulk'?4:1.3))*2**has(s,'bounty');if(g){add(s,g);Q.got+=g}ev.push(['kill',f,g])};
// one step of a fight. Returns what happened, for sound and light
export const raidStep=(s,Q,dt,ev=[])=>{Q.t+=dt;while(Q.q.length&&Q.q[0][0]<=Q.t){const[,k,a]=Q.q.shift();foe(s,Q,k,{a})}
 const T=targets(s);
 for(const f of Q.F){if(f.dead)continue;f.t+=dt;f.hit=Math.max(0,f.hit-dt*5);let tx,ty,tz,v=f.v;
  if(f.k=='boss'){const a=f.t*.34+f.w,r=25+6*Math.sin(f.t*.5);tx=Math.cos(a)*r;tz=Math.sin(a)*r;ty=21+5*Math.sin(f.t*.7);if(Q.leave){tx*=5;tz*=5;ty=70}v=f.t<4?26:18;
   if((f.shot-=dt)<=0&&T.length&&!Q.leave){f.shot=Math.max(2.4,5-s.boss*.3);for(let i=0;i<2+(f.hp<f.max/2);i++)foe(s,Q,'orb',{x:f.x,y:f.y-2,z:f.z,to:T[Q.rnd()*T.length|0]});ev.push(['shoot',f])}}
  else if(Q.leave){tx=f.x*3;tz=f.z*3;ty=60}
  else{if(!f.to||!s.b[f.to]||s.b[f.to][2]){f.to=T.length?T[Q.rnd()*T.length|0]:null;f.drain=0}
   if(f.to){const[x,z]=pos(...parse(f.to));const o=f.k=='orb'?0:1;tx=x+Math.cos(f.w+f.t)*2.2*o;tz=z+Math.sin(f.w+f.t)*2.2*o;ty=f.k=='orb'?2:9+(f.w%3)*1.6+Math.sin(f.t*2)*.6;
    if(Math.hypot(f.x-x,f.z-z)<(f.k=='orb'?1.5:4.5)){if(f.k=='orb'){if(f.y<5){f.dead=1;ev.push(['kill',f,0]);breakIt(s,f.to,Q,ev);continue}}else{f.drain+=dt;f.on=1;if(f.drain>(f.k=='hulk'?6:9)){f.drain=0;breakIt(s,f.to,Q,ev)}}}else f.on=0}else{tx=0;tz=0;ty=20}}
  const dx=tx-f.x,dy=ty-f.y,dz=tz-f.z,d=Math.hypot(dx,dy,dz)||1,m=Math.min(v,d*1.6),q=Math.min(1,dt*2.2);f.vx+=(dx/d*m-f.vx)*q;f.vy+=(dy/d*m-f.vy)*q;f.vz+=(dz/d*m-f.vz)*q;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt}
 // towers
 Q.cd||={};for(const k in s.b){if(s.b[k][0]!='gun'||s.b[k][2])continue;if((Q.cd[k]=(Q.cd[k]??.5)-dt)>0)continue;const[x,z]=pos(...parse(k));let b=null,bd=RANGE;for(const f of Q.F){if(f.dead)continue;const d=Math.hypot(f.x-x,f.z-z)-(f.k=='orb'?8:0);if(d<bd){bd=d;b=f}}if(b){Q.cd[k]=.8;ev.push(['gun',k,b]);hurt(s,Q,b,gunHit(s,k),ev)}}
 Q.F=Q.F.filter(f=>!f.dead);
 if(!Q.over){if(!Q.q.length&&!Q.F.some(f=>f.k!='orb')){Q.over=1;const won=!Q.leave;s.raids++;if(won){s.wins++;if(Q.boss){s.boss++;s.sh+=1/3}}ev.push(['end',won])}else if(Q.t>Q.len&&!Q.leave){Q.leave=1;Q.t=Q.len}else if(Q.leave&&Q.t>Q.len+5){Q.over=1;s.raids+=Q.boss?0:1;ev.push(['end',false])}}
 return ev};
export const spotHit=(Q,i)=>{const b=Q.boss;if(!b||!b.spots[i])return 1;b.spots[i]=0;if(!b.spots.some(x=>x))b.spots=[1,1,1];return 3};

// ---- lava on Cinder: creeps in from the edge ----
export const lavaEdge=s=>{s.lava=[];for(let q=-s.R;q<=s.R;q++)for(let r=-s.R;r<=s.R;r++){const k=key(q,r);if(dist(q,r)==s.R&&!s.b[k]&&!isCr(s,q,r)&&hash(q,r,3)<.55)s.lava.push(k)}return s.lava};
export const lavaStep=(s,rnd=Math.random,ev=[])=>{const c=new Set;const src=s.lava.length?s.lava:lavaEdge(s);for(const k of src)for(const n of near(k)){const[q,r]=parse(n),d=dist(q,r);if(d>1&&d<=s.R&&!s.b[n]&&!isCr(s,q,r)&&!s.lava.includes(n))c.add(n)}const a=[...c];if(a.length)s.lava.push(a[rnd()*a.length|0]);
 for(const k in s.b)if(!s.b[k][2]&&near(k).filter(n=>s.lava.includes(n)).length>=4)breakIt(s,k,null,ev);return ev};
export const add=(s,v)=>{s.e+=v;s.tot+=v};
export function fmt(v){if(v<1000)return v<10&&v%1?v.toFixed(1):Math.floor(v)+'';const u=['K','M','B','T','Qa','Qi','Sx','Sp'];let i=-1;while(v>=1000&&i<7){v/=1000;i++}return(v<10?v.toFixed(2):v<100?v.toFixed(1):Math.floor(v)).toString().replace(/\.0+$/,'')+u[i]}

// ---- saves ----
const N=(o,k,d=0,m=1e300)=>typeof o[k]=='number'&&isFinite(o[k])&&o[k]>=0?Math.min(m,o[k]):d;
const city=(o,w)=>{const n=CITY();for(const k of CK)if(typeof n[k]=='number')n[k]=N(o,k,n[k]);n.R=Math.max(2,Math.min(RMAX,n.R|0));n.core=Math.max(1,n.core|0);n.goal|=0;for(const k in o.b||{})if(/^-?\d,-?\d$/.test(k)&&Array.isArray(o.b[k])&&TYPES[o.b[k][0]]&&Object.hasOwn(TYPES,o.b[k][0]))n.b[k]=[o.b[k][0],Math.min(MAXL,Math.max(1,o.b[k][1]|0))];for(const p in o.pk||{})if(Object.hasOwn(PICKS,p))n.pk[p]=Math.min(PICKS[p][2],o.pk[p]|0);if(w==5&&Array.isArray(o.lava))n.lava=o.lava.filter(k=>/^-?\d,-?\d$/.test(k)&&!n.b[k]).slice(0,120);return n};
// old saves (v1) had one planet after another. Now each is a world, and their city stays where it was
export const revive=o=>{if(!o||typeof o.b!='object'||!o.b||!(o.e>=0))throw 0;const v2=o.v>=2,p=N(o,'planet')|0,w=v2?Math.min(7,p):p%4,s=fresh(city(o,w));s.planet=w;s.sh=N(o,'sh');s.rocks=N(o,'rocks');
 if(v2){s.st=N(o,'st')|0;s.seen=N(o,'seen',1)|1<<w|1;s.slam=Math.min(4,N(o,'slam')|0);s.kills=N(o,'kills');for(const k in o.o||{})if(WORLDS[k]&&k!=w&&typeof o.o[k]=='object'&&o.o[k])s.o[k]=city(o.o[k],k)}
 else{s.seed=p;s.st=Math.min(40,Math.min(19,s.goal)+p*19);s.seen=1|1<<w;for(let i=0;i<Math.min(p,8);i++)s.seen|=1<<ORDER[i];s.slam=0;if(w)s.goal=0}
 s.fx={};return s};
