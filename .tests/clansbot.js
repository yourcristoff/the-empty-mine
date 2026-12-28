const R=require('../clans/sim.js');
const every=+process.env.EV||2,seeds=+process.env.N||6,log=process.env.LOG;
const chs=(process.argv[2]||'0,1,2,3,4,5,6,7').split(',').map(Number);
for(const ch of chs){const res=[];let T=0;for(let s=0;s<seeds;s++){
 const P=R.player();P.clan=process.env.CLAN||'fox';P.won=ch;let k=0;while(k<ch){const o=R.offer(P);P.boon[o[k%o.length]]=(P.boon[o[k%o.length]]||0)+1;k++;P.n.win++}
 const W=R.chapter(P,ch);let at=0,said='',st={},max=0;const t0=Date.now();
 while(!W.over&&W.t<1500){R.step(W,1/30);W.news=null;W.snd=null;if(W.t>at){at=W.t+every;const a=R.advice(W);if(log&&a.t.replace(/\d+/g,'')!==said){said=a.t.replace(/\d+/g,'');console.log((W.t|0)+'s',a.t,a.wait!==undefined?'(wait)':'','en',W.S[0].en|0,'pop',R.pop(W,0)+'/'+R.cap(W,0),'F',R.army(W).length,'pw',R.power(W,0)|0,W.S.map((q,i)=>i&&!q.wild?R.power(W,i)|0:'').join(' '))}R.doIt(W,a);max=Math.max(max,R.army(W).length)}}
 if(!W.over)console.log(JSON.stringify({st:W.S[0].st,adv:R.advice(W).t,foe:W.B.filter(b=>b.s).map(b=>[b.k,b.x,b.y,b.hp|0]),F:R.army(W).slice(0,8).map(u=>[u.k,u.x|0,u.y|0,u.mar,u.o,u.tg])}));res.push((W.over||'time')+' '+(W.t/60).toFixed(1)+'m a'+max+' '+((Date.now()-t0)/(W.t*30)).toFixed(2)+'ms');}
 console.log('ch',ch+1,R.ROAD[ch].n,res.filter(r=>r.startsWith('won')).length+'/'+seeds,res.join(' | '))}
