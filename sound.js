// Music and slide sounds, made with Web Audio (no audio files). Browsers only allow sound after the first tap or key press.
{let ctx,out,tap,noise,timer,step=0,next=0,muted=false;try{muted=localStorage.getItem('wrapped-muted')=='1'}catch{}
const btn=document.getElementById('mute'),LEVEL=.55,BPM=106,hz=m=>440*2**((m-69)/12);
// one bar per chord: bass note, then the notes the melody picks from. Part two gets its own tune.
const ONE=[[45,[69,72,76,79]],[41,[69,72,77,81]],[48,[67,72,76,79]],[43,[67,71,74,79]]],TWO=[[41,[69,72,76,81]],[43,[71,74,79,83]],[45,[72,76,79,84]],[48,[72,76,79,83]]],RIFF=[0,null,2,null,1,3,null,2,0,null,3,1,null,2,1,null];
function note(f,t,len,vol,type='triangle',cut=2400){const o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createBiquadFilter();o.type=type;o.frequency.value=f;l.frequency.value=cut;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(l).connect(g).connect(out);o.start(t);o.stop(t+len+.02);return o}
function hiss(t,len,vol,from,to=from){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f).connect(g).connect(out);s.start(t,Math.random()*.4,len+.02)}
function beat(i,t){const two=at>=S.findIndex(s=>s[0]=='personal')&&D.git,[b,c]=(two?TWO:ONE)[(i>>4)%4],k=i%16,r=RIFF[k];
 if(k%8==0||k==10)note(120,t,.2,.5,'sine').frequency.exponentialRampToValueAtTime(42,t+.12);   // kick
 if(k%8==4)hiss(t,.13,.22,1900);if(k%2==0)hiss(t,.04,k%4==2?.12:.06,8500);                       // clap, hats
 if([0,3,6,10,14].includes(k))note(hz(b),t,.26,.3,'triangle',700);
 if(r!=null)note(hz(c[r]),t,.3,.085,'square',1500);if(k==0)c.slice(0,3).forEach(m=>note(hz(m-12),t,1.9,.045,'sawtooth',800))}
function loop(){while(next<ctx.currentTime+.25){beat(step++,next);next+=60/BPM/4}}
function start(){if(muted||document.hidden)return;if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ctx=new A();out=ctx.createGain();out.gain.value=LEVEL;const c=ctx.createDynamicsCompressor();tap=ctx.createAnalyser();out.connect(c).connect(tap).connect(ctx.destination);noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 ctx.resume();if(!timer){next=Math.max(next,ctx.currentTime+.05);timer=setInterval(loop,60)}}
function stop(){clearInterval(timer);timer=null;ctx?.suspend()}
function slide(fwd){if(!ctx||muted)return;const t=ctx.currentTime+.01,k=S[at][0],up=[72,76,79,84];hiss(t,.28,.3,fwd?500:3000,fwd?3000:500);
 if(k.endsWith('summary')||k=='personality'||k=='personal')up.forEach((m,i)=>note(hz(m),t+.12+i*.08,.5,.16,'triangle',4000));   // little fanfare
 else if(k=='stop')note(180,t+.2,.45,.22,'sawtooth',900).frequency.exponentialRampToValueAtTime(70,t+.6);                     // record scratch-ish
 else note(420,t+.2,.14,.24,'sine').frequency.exponentialRampToValueAtTime(880,t+.28)}                                         // pop
const show=()=>{btn.textContent=muted?'♪ off':'♪ on';btn.setAttribute('aria-pressed',!muted)};
const flip=()=>{muted=!muted;try{localStorage.setItem('wrapped-muted',muted?'1':'0')}catch{}show();muted?stop():start()};
btn.onclick=flip;show();
for(const e of['pointerup','keydown'])addEventListener(e,x=>{if(btn.contains(x.target)||(x.key||'').toLowerCase()=='m')return;start()},true);
addEventListener('keydown',e=>{if(e.key.toLowerCase()=='m'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.repeat)flip()});
document.addEventListener('visibilitychange',()=>document.hidden?stop():ctx&&start());
const plain=go;go=i=>{const was=at;plain(i);if(at!=was)slide(at>was)};
window.__sound=()=>{if(!ctx)return{state:'none',muted};const b=new Float32Array(tap.fftSize);tap.getFloatTimeDomainData(b);return{state:ctx.state,muted,peak:Math.max(...b.map(Math.abs))}}}
