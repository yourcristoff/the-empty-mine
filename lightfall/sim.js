// Game rules only: no drawing in here, so pacing can be tested on its own.
export const TYPES={
 vent:{n:'Vent',cost:15,rate:1,crew:-1,at:0,d:'Taps the ground. +50% per crystal beside it.'},
 hab:{n:'Homes',cost:40,rate:.4,crew:4,at:2,d:'Brings crew. +2 crew per garden beside it.'},
 forge:{n:'Forge',cost:260,rate:9,crew:-2,at:4,d:'Strong output. +40% per vent beside it.'},
 dome:{n:'Garden',cost:1600,rate:14,crew:0,at:7,d:'Everything beside it makes 30% more.'},
 spire:{n:'Spire',cost:26000,rate:90,crew:-3,at:10,d:'Everything beside it makes 80% more.'},
 port:{n:'Skyport',cost:420000,rate:2600,crew:-5,at:13,d:'Huge output. +40% per homes beside it.'}};
export const RMAX=6,EXPAND={3:900,4:45000,5:3e6,6:2.5e8},WAKE=2e10,MAXL=9;
export const DIRS=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
export const dist=(q,r)=>(Math.abs(q)+Math.abs(r)+Math.abs(q+r))/2,key=(q,r)=>q+','+r,parse=k=>k.split(',').map(Number);
export const fresh=(p={})=>({v:1,e:60,tot:0,b:{},core:1,R:2,goal:0,planet:0,sh:0,slam:1,slams:0,storms:0,rocks:0,t:Date.now(),...p});
export const crystal=(q,r,p)=>{if(q==2&&r==-1)return true;if(dist(q,r)<2)return false;const s=Math.sin(q*127.1+r*311.7+p*74.7)*43758.5453;return s-Math.floor(s)<.14};
export const near=k=>{const[q,r]=parse(k);return DIRS.map(d=>key(q+d[0],r+d[1]))};
export const count=(s,t)=>Object.values(s.b).filter(b=>!t||b[0]==t).length;
export const price=(s,t)=>Math.ceil(TYPES[t].cost*1.19**count(s,t));
export const upPrice=(t,l)=>Math.ceil(TYPES[t].cost*3*2.9**(l-1));
export const corePrice=s=>Math.ceil(150*6.2**(s.core-1));
export const planetMul=s=>1+s.sh*.75;
export const globalMul=s=>1.45**(s.core-1)*planetMul(s);
// bonus breakdown for type t standing on tile k
export const bonus=(s,k,t)=>{let m=0;for(const n of near(k)){const b=s.b[n],[q,r]=parse(n);
 if(t=='vent'&&dist(q,r)<=RMAX&&crystal(q,r,s.planet))m+=.5;if(!b)continue;
 if(t=='forge'&&b[0]=='vent')m+=.4;if(t=='port'&&b[0]=='hab')m+=.4;if(b[0]=='dome')m+=.3;if(b[0]=='spire')m+=.8}return m};
export const rate1=(s,k)=>{const[t,l]=s.b[k];return TYPES[t].rate*2**(l-1)*(1+bonus(s,k,t))*globalMul(s)};
export const rate=s=>Object.keys(s.b).reduce((a,k)=>a+rate1(s,k),0);
export const crew=s=>{let have=3,used=0;for(const k in s.b){const[t,l]=s.b[k];if(t=='hab')have+=4+(l-1)*3+2*near(k).filter(n=>s.b[n]?.[0]=='dome').length;else used-=TYPES[t].crew}return{have,used}};
export const open=(s,k)=>{const[q,r]=parse(k),d=dist(q,r);return d>0&&d<=s.R&&!s.b[k]&&!crystal(q,r,s.planet)};
// gain in total output if t is placed on k (counts what it does for its neighbours)
export const value=(s,k,t)=>{const a=rate(s);s.b[k]=[t,1];const v=rate(s)-a;delete s.b[k];return v};
export const canCrew=(s,t)=>{const c=crew(s);return TYPES[t].crew>=0||c.used-TYPES[t].crew<=c.have};
export const unlocked=(s,t)=>s.goal>=TYPES[t].at||s.sh>0;
const any=(s,f)=>Object.keys(s.b).some(k=>f(k,...s.b[k]));
const top=s=>Object.values(s.b).reduce((a,b)=>Math.max(a,b[1]),0);
// title, test, reward, how to do it, what to tap, progress
export const GOALS=[
 ['Build 2 vents',s=>count(s,'vent')>=2,25,'Tap Vent below, then tap a glowing tile.','vent',s=>[count(s,'vent'),2]],
 ['Put a vent beside a blue crystal',s=>any(s,(k,t)=>t=='vent'&&bonus(s,k,t)>=.5),40,'Tap Vent, then the brightest tile next to a blue crystal.','vent',0],
 ['Build homes for more crew',s=>count(s,'hab')>=1,60,'Machines need crew to run. Homes bring crew.','hab',0],
 ['Slam the ground 2 times',s=>s.slams>=2,120,'Press the big round Slam button. It refills by itself.','slam',s=>[s.slams,2]],
 ['Build a forge beside a vent',s=>any(s,(k,t)=>t=='forge'&&bonus(s,k,t)>=.4),200,'Tap Forge, then a tile that touches a vent.','forge',0],
 ['Expand your land',s=>s.R>=3,500,'Tap Expand, near the end of the row below.','land',0],
 ['Raise the core to level 3',s=>s.core>=3,900,'Tap Core in the row below. It boosts everything.','core',s=>[s.core,3]],
 ['Build a garden',s=>count(s,'dome')>=1,1500,'Place it in the middle. Its neighbours make more.','dome',0],
 ['Get any building to level 3',s=>any(s,(k,t,l)=>l>=3),4000,'Tap a building, then press Level up.','up',s=>[top(s),3]],
 ['Have 14 buildings',s=>count(s)>=14,9000,'Fill the empty tiles with anything you like.','vent',s=>[count(s),14]],
 ['Build a spire',s=>count(s,'spire')>=1,20000,'Place it in a crowd. Its neighbours make 80% more.','spire',0],
 ['Turn a storm into power',s=>s.storms>=1,40000,'A storm is coming. When it hits, press Slam.','slam',0],
 ['Expand your land to 4 rings',s=>s.R>=4,90000,'Tap Expand, near the end of the row below.','land',s=>[s.R,4]],
 ['Build a skyport',s=>count(s,'port')>=1,3e5,'Place it beside homes. It makes a lot.','port',0],
 ['Get any building to level 6',s=>any(s,(k,t,l)=>l>=6),1e6,'Tap a building, then press Level up.','up',s=>[top(s),6]],
 ['Make 100K energy a second',s=>rate(s)>=1e5,3e6,'Raise the core and level up your best buildings.','core',s=>[rate(s),1e5]],
 ['Raise the core to level 9',s=>s.core>=9,2e7,'Tap Core in the row below. It boosts everything.','core',s=>[s.core,9]],
 ['Expand your land to 5 rings',s=>s.R>=5,5e7,'Tap Expand, near the end of the row below.','land',s=>[s.R,5]],
 ['Have 45 buildings',s=>count(s)>=45,2e8,'Fill the empty tiles with anything you like.','vent',s=>[count(s),45]],
 ['Wake a new planet',()=>false,0,'Make 20B energy in all. Then tap New planet in the row below.','wake',s=>[s.tot,WAKE]]];
export const shards=s=>s.tot<WAKE?0:Math.max(1,Math.floor((s.tot/WAKE)**.35*2));
export const wake=s=>fresh({planet:s.planet+1,sh:s.sh+shards(s),e:400,R:3});
export const add=(s,v)=>{s.e+=v;s.tot+=v};
export const slamGain=s=>Math.max(12,rate(s)*18);
export const fmt=v=>{if(v<1000)return v<10&&v%1?v.toFixed(1):Math.floor(v)+'';const u=['K','M','B','T','Qa','Qi','Sx','Sp'];let i=-1;while(v>=1000&&i<7){v/=1000;i++}return(v<10?v.toFixed(2):v<100?v.toFixed(1):Math.floor(v))+u[i]};
