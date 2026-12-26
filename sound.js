'use strict'
/* 음악은 music 폴더의 음원, 효과음은 sfx.js에 담긴 음원을 쓴다 */
const{sin,cos,abs,min,max,PI,atan2,hypot,floor,ceil,round,sign,sqrt}=Math,TAU=PI*2,rnd=(a,b)=>a+Math.random()*(b-a)
const Snd=(()=>{
 let ac,bus,V=[.6,.8],cur=null,duck=1,last={};const buf={},HEAVY=/^(heavy|fire|bolt|sun|brk|splash|crit|shatter)$/
 function init(){if(ac){ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();bus=ac.createGain();bus.gain.value=V[1];const k=ac.createDynamicsCompressor();k.threshold.value=-9;k.ratio.value=5;k.attack.value=.002;k.release.value=.12;const low=ac.createBiquadFilter();low.type='lowshelf';low.frequency.value=110;low.gain.value=3;bus.connect(low);low.connect(k);k.connect(ac.destination)
  loadInst();for(const n in SFX)SFX[n].forEach((s,i)=>{const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));ac.decodeAudioData(b.buffer).then(a=>(buf[n]??=[])[i]=a).catch(()=>{})})}
 // 두 플레이어를 겹쳐 끊김 없이 되풀이한다
 function track(n){const T={n,g:0,to:1,a:[0,1].map(()=>{const e=new Audio('music/'+n+'.mp3');e.preload='auto';return e}),i:0};T.a[0].play().catch(()=>T.wait=1);return T}
 let old=[];function play(n){if(cur&&cur.n===n)return;if(cur){cur.to=0;old.push(cur)}cur=track(n)}
 setInterval(()=>{duck+=(1-duck)*.09;for(const T of[...old,cur])if(T){T.g+=(T.to-T.g)*.07;for(const e of T.a)e.volume=min(1,max(0,T.g*V[0]*duck*(hush?.06:1)));const e=T.a[T.i];if(T.wait&&ac&&ac.state==='running'){T.wait=0;e.play().catch(()=>T.wait=1)}if(e.currentTime>=LOOP[T.n]-.02&&T.to){T.i^=1;const f=T.a[T.i];f.currentTime=0;f.play().catch(()=>{})}}old=old.filter(T=>{if(T.g>.02)return true;T.a.forEach(e=>e.pause())})},50)
 function fx(n,g=1){if(!ac||ac.state!=='running')return;const L=buf[n];if(!L||!L.length)return;const t=ac.currentTime;if(t-(last[n]||0)<.032)return;last[n]=t;const s=ac.createBufferSource(),v=ac.createGain();s.buffer=L[floor(Math.random()*L.length)]||L[0];if(!s.buffer)return;s.playbackRate.value=/^(lv|quest|heal|ward|item|just)$/.test(n)?1:rnd(.94,1.06);v.gain.value=g*rnd(.88,1);s.connect(v);v.connect(bus);s.start();if(HEAVY.test(n))duck=min(duck,n==='crit'?.72:.45)}
 // 악기
 const ib={};let hush=0;function loadInst(){for(const n in INST){ib[n]={};for(const k in INST[n]){const b=Uint8Array.from(atob(INST[n][k]),c=>c.charCodeAt(0));ac.decodeAudioData(b.buffer).then(a=>ib[n][k]=a).catch(()=>{})}}}
 function note(i,n,at,d,v=1){if(!ac)return;const k=clamp(round(n/4)*4,48,84),b=ib[i]&&ib[i][k];if(!b)return;const s=ac.createBufferSource(),g=ac.createGain(),T=max(ac.currentTime,at||0),R=i==='flute'||i==='violin'?.09:.5;s.buffer=b;s.playbackRate.value=2**((n-k)/12);g.gain.setValueAtTime(v*.75,T);g.gain.setValueAtTime(v*.75,T+max(.05,d));g.gain.exponentialRampToValueAtTime(.001,T+max(.05,d)+R);s.connect(g);g.connect(bus);s.start(T);s.stop(T+d+R+.1)}
 return{note,now:()=>ac?ac.currentTime:0,hush(v){hush=v},init,play,fx,vol(m,s){V=[m,s];if(bus)bus.gain.value=s},state:()=>({n:Object.keys(buf).length,cur:cur&&cur.n,t:cur&&cur.a[cur.i].currentTime,ac:ac&&ac.state})}
})()
