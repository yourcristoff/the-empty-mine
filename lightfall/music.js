// The score, played live: every planet has its own song, and it gets fuller as the colony grows.
// Chords are semitones above A. key shifts the whole song, and the tap sounds follow it.
export const SONGS=[
 {key:0,bpm:84,A:[[0,7,12,15],[-4,3,8,12],[3,7,10,15],[-2,5,10,14]],B:[[5,8,12,17],[0,7,12,15],[-4,3,8,12],[-2,5,10,14]],arp:[0,2,1,3,2,1,3,2]},
 {key:3,bpm:76,A:[[-4,3,8,12],[-2,5,10,14],[0,7,12,15],[3,7,10,15]],B:[[-4,3,8,15],[3,7,10,14],[-2,5,10,14],[0,7,12,15]],arp:[0,1,2,3,2,1,2,1]},
 {key:-3,bpm:94,A:[[0,7,12,15],[3,7,10,15],[5,8,12,17],[-4,3,8,12]],B:[[-4,3,8,12],[-2,5,10,14],[0,7,12,15],[0,7,12,17]],arp:[0,3,1,3,2,3,1,2]},
 {key:2,bpm:88,A:[[3,7,10,15],[-2,5,10,14],[-4,3,8,12],[5,8,12,17]],B:[[0,7,12,15],[-2,5,10,14],[-4,3,8,12],[-2,5,10,14]],arp:[3,2,1,0,1,2,3,1]},
 {key:5,bpm:80,A:[[3,7,10,14],[-2,5,10,14],[-4,3,7,12],[-2,2,5,10]],B:[[0,7,10,15],[3,7,10,14],[-4,3,8,12],[-2,5,9,14]],arp:[0,1,2,3,1,2,3,2]},
 {key:-5,bpm:100,A:[[0,7,12,15],[1,5,8,13],[0,7,12,15],[-2,5,10,13]],B:[[5,8,12,17],[1,5,8,13],[-4,3,8,12],[-5,2,7,11]],arp:[0,0,2,1,3,1,2,0]},
 {key:7,bpm:72,A:[[-4,3,7,12],[3,7,10,14],[-2,5,10,15],[0,7,10,15]],B:[[5,8,12,15],[-4,3,7,12],[3,7,10,14],[-2,5,10,14]],arp:[3,1,2,0,3,2,1,2]},
 {key:-2,bpm:104,A:[[0,7,12,15],[0,7,12,15],[-4,3,8,12],[-5,2,7,11]],B:[[-2,5,10,14],[-4,3,8,12],[5,8,12,17],[-5,2,7,11]],arp:[0,2,0,3,0,2,1,3]}];
const PENT=[0,3,5,7,10],hz=n=>220*2**(n/12);
// which parts play in each 8-bar section: a = plucks, b = bass, d = drums, m = tune
const FORM=['ab','abm','abd','abdm','am','abdm'];
export const makeMusic=(ac,dest)=>{
 const out=ac.createGain(),lp=ac.createBiquadFilter(),comp=ac.createDynamicsCompressor();out.gain.value=0;lp.type='lowpass';lp.frequency.value=9000;out.connect(lp);lp.connect(comp);comp.connect(dest);
 const rv=ac.createConvolver(),len=ac.sampleRate*2.4|0,ir=ac.createBuffer(2,len,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len)**3}rv.buffer=ir;const rg=ac.createGain();rg.gain.value=.5;rv.connect(rg);rg.connect(out);
 const ns=ac.createBuffer(1,ac.sampleRate*.3|0,ac.sampleRate);{const d=ns.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const pf=ac.createBiquadFilter();pf.type='lowpass';pf.frequency.value=900;pf.connect(out);pf.connect(rv);
 const M={song:SONGS[0],full:1,storm:false,fight:false,bar:0,next:0,on:false};let tune=[];
 const tone=(ty,n,t,d,v,to,a=.01,det=0)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.value=hz(n+M.song.key);o.detune.value=det;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setTargetAtTime(0,t+Math.max(a,d*.55),d*.18);o.connect(g);for(const x of to)g.connect(x);o.start(t);o.stop(t+d*1.6+a)};
 const hiss=(t,v,f,d)=>{const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ns;q.type='highpass';q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q);q.connect(g);g.connect(out);s.start(t);s.stop(t+d+.02)};
 const kick=(t,v)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.32);o.connect(g);g.connect(out);o.start(t);o.stop(t+.35)};
 // a two-bar tune that comes back changed, so it sounds written and not random
 const compose=()=>{let p=5+Math.random()*3|0;tune=[];for(const st of[0,3,6,8,12,16,19,22,24])if(st==0||Math.random()<.75){p=Math.max(3,Math.min(10,p+(Math.random()*5|0)-2));tune.push([st,p])}};
 M.playBar=t=>{const s=M.song,b=M.bar++,sec=b>>3,parts=FORM[sec%FORM.length],ch=(sec%4>1?s.B:s.A)[(b>>1)%4],st=60/s.bpm/4,L=st*16,has=c=>parts.includes(c);
  if(b%8==0&&(sec%2==0||!tune.length))compose();
  if(b%2==0)for(const n of ch){tone('sawtooth',n,t,L*2,.05,[pf],1.1,-6);tone('sawtooth',n,t,L*2,.05,[pf],1.1,7)}
  if(has('a'))for(let i=0;i<16;i+=M.full>2?1:2){const n=ch[s.arp[(i>>(M.full>2?0:1))%8]]+12;tone('triangle',n+(i%8==6?12:0),t+i*st,.28,.075*(i%4?.7:1),[out,rv])}
  if(has('b'))for(const i of M.full>1?[0,6,8,14]:[0,8])tone(i?'triangle':'sine',ch[0]-(ch[0]>2?24:12),t+i*st,st*4.5,.2,[out],.02);
  if(M.storm||has('d')&&M.full>1){for(const i of M.storm?[0,4,8,10,12]:[0,8,...(b%4==3?[14]:[])])kick(t+i*st,.42);for(let i=2;i<16;i+=M.full>2?2:4)hiss(t+i*st,i%4==2?.05:.025,7000,.06);if(M.full>2)for(const i of[4,12])hiss(t+i*st,.1,1800,.16)}
  if(M.fight){for(let i=0;i<16;i+=2)tone('sawtooth',ch[0]-(ch[0]>2?24:12)+(i%8==6?1:0),t+i*st,st*1.5,.075,[pf],.01);if(b%2)tone('sawtooth',ch[2]-12,t+8*st,L*.5,.05,[pf,rv],.4)}
  if(has('m')&&!M.fight)for(const[i,p]of tune)if((i>>4)==b%2){const up=b%8>5?1:0,q=p+up,n=PENT[q%5]+12*(q/5|0);tone('sine',n,t+(i%16)*st,.9,.13,[out,rv],.02);tone('triangle',n+12,t+(i%16)*st,.35,.03,[rv])}
  pf.frequency.setTargetAtTime(M.fight?1700:M.storm?620:700+250*M.full+300*Math.sin(b*.4),t,1.5);return L};
 M.tick=()=>{if(!M.on||ac.state!='running')return;if(M.next<ac.currentTime)M.next=ac.currentTime+.06;while(M.next<ac.currentTime+.7)M.next+=M.playBar(M.next)};
 M.set=v=>{M.on=v;out.gain.setTargetAtTime(v?.8:0,ac.currentTime,.4)};
 M.setSong=p=>{const n=SONGS[p%SONGS.length];if(n!=M.song){M.song=n;M.bar=0}};
 return M};
