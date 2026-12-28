// Plays Lightfall's rules without a picture, to see how long things take. node .tests/lightfall-bot.js [minutes] [runs]
import('../lightfall/sim.js').then(G=>{const M=+process.argv[2]||40,runs=+process.argv[3]||2;
for(let run=0;run<runs;run++){let s=G.fresh(),t=0,c=0,Q=null,next=45,gt=6,tap=0,act=0,log=[],hop=[],lava=0,fxT=0,last=0,gap=0,wait=[];const rnd=Math.random;s.fx={};
const buy=()=>{// a normal player: does the goal if it can, else the best value for money it can pay soon
 const g=G.goalAt(s),tip=g[4];let best=null;const tryIt=(v,p,f)=>{if(p<=0)return;const x=v/p;if(!best||x>best.x)best={x,p,f}};const R=G.rate(s)||.5;
 if(tip=='slam')return;if(tip=='land'&&s.R<6&&s.e>=G.landPrice(s)){s.e-=G.landPrice(s);s.R++;return 1}
 if(G.TYPES[tip]&&G.unlocked(s,tip)&&s.e>=G.price(s,tip)&&G.canCrew(s,tip)){const o=G.openTiles(s);if(o.length){const f=tip=='gun'?k=>G.cover(s,k):k=>G.value(s,k,tip);o.sort((a,b)=>f(b)-f(a));s.e-=G.price(s,tip);s.b[o[0]]=[tip,1];return 1}}
 if(tip=='mix'){for(const m of G.MIXES)for(const k of G.openTiles(s))for(const y of m.t){if(!G.unlocked(s,y)||!G.canCrew(s,y)||s.e<G.price(s,y))continue;if(G.mixesAt(s,k,y).some(q=>q==m)&&!G.mixTris(s).some(z=>z[0]==m)){s.e-=G.price(s,y);s.b[k]=[y,1];return 1}}}
 const op=G.openTiles(s),cr=G.crew(s);
 for(const y in G.TYPES){if(!G.unlocked(s,y)||y=='gun')continue;const p=G.price(s,y);if(!G.canCrew(s,y)&&y!='hab')continue;let bv=0,bk=null;for(let i=0;i<Math.min(op.length,10);i++){const k=op[rnd()*op.length|0],v=G.value(s,k,y);if(v>bv){bv=v;bk=k}}if(y=='hab'&&cr.have-cr.used<3)bv+=R*.25;if(bk)tryIt(bv,p,()=>{s.b[bk]=[y,1]})}
 for(const k in s.b){const[y,l]=s.b[k];if(l<9&&y!='gun')tryIt(G.rate1(s,k)||.1,G.upPrice(s,y,l),()=>{s.b[k][1]++})}
 tryIt(R*.45,G.corePrice(s),()=>{s.core++});if(op.length<3&&s.R<6)tryIt(R,G.landPrice(s),()=>{s.R++});
 if(G.unlocked(s,'gun')&&G.count(s,'gun')<1+G.count(s)/12&&op.length&&G.canCrew(s,'gun'))tryIt(R*.3,G.price(s,'gun'),()=>{s.b[op.sort((a,b)=>G.cover(s,b)-G.cover(s,a))[0]]=['gun',1]});
 if(best&&s.e>=best.p){s.e-=best.p;best.f();return 1}};
for(;t<M*60;t+=.25){G.add(s,G.rate(s)*.25);c=Math.min(3,c+.25/G.slamTime(s));
 if(c>=1&&(s.slams<1||(Q&&Q.F.length>4)||c>=(s.planet==5?1:2)+rnd())){if(s.slams||G.goalAt(s)[4]=='slam'){const l=c|0;G.add(s,G.slamGain(s,l));if(Q)for(const f of[...Q.F])G.hurt(s,Q,f,G.slamHit(s,l,0),[]);c=0;s.slams++;if(s.planet==5)G.lavaEdge(s)}}
 if((act+=.25)>=3&&t>gt){act=0;if(buy()){gap=Math.max(gap,t-last);wait.push(t-last);last=t}for(const k in s.b)if(s.b[k][2]&&rnd()<.4)s.b[k].length=2}
 if(Q){if((tap+=.25)>=(+process.env.TAP||.5)){tap=0;const f=Q.F.filter(f=>Math.hypot(f.x,f.z)<60).sort((a,b)=>a.hp-b.hp)[0];if(f&&rnd()<.8)G.hurt(s,Q,f,G.tapHit(s)*(f.k=='boss'&&rnd()<.6?3:1),[])}const ev=G.raidStep(s,Q,.25);for(const e of ev)if(e[0]=='end'){log.push(`      raid ${s.raids} ${Q.boss?'BOSS ':''}${e[1]?'won':'LOST'} in ${Q.t|0}s n${Q.n} at ${(t/60).toFixed(1)}`);Q=null;next=t+70;break}}
 else if(t>next&&s.goal>=(s.planet?1:6)){Q=G.newRaid(s)}
 if(s.planet==5&&(lava+=.25)>9){lava=0;G.lavaStep(s)}if(s.planet==4)s.tide=t%60>38?1:0;if(s.planet==3&&(fxT+=.25)>4){fxT=0;const k=Object.keys(s.b)[rnd()*G.count(s)|0];if(k){const ok=G.near(k).some(n=>s.b[n]?.[0]=='spire')||s.b[k][0]=='spire';if(ok)s.hits++;else s.b[k][2]=5}}
 if(t%150<.25)s.storms++;
 let g=G.goalAt(s);if(g[1](s)){G.add(s,g[2]);s.goal++;s.st++;log.push(`${(t/60).toFixed(1).padStart(5)}m ${G.world(s).n} ${s.st}* ${g[0]}  rate ${G.fmt(G.rate(s))} n${G.count(s)} core${s.core}`);if(s.goal%2==0){const p=G.picks(s);G.take(s,p[0]);gt=t+4}gt=Math.max(gt,t+3)}
 // hop to the next world when this list is done, or it opened and we are stuck
 if(s.goal>=G.listLen(s)){const w=G.ORDER.find(w=>G.isOpen(s,w)&&!(s.o[w]||w==s.planet));if(w!=null&&!Q){log.push(`${(t/60).toFixed(1).padStart(5)}m ---> ${G.WORLDS[w].n}`);G.enter(s,w)}}
}
console.log(`RUN ${run}: ${s.st} stars, longest wait ${gap|0}s, average ${(wait.reduce((a,b)=>a+b,0)/wait.length).toFixed(1)}s`);if(!run||process.argv[4])console.log(log.join('\n'))}});
