// Tests the page in a private headless Chrome and exports PNGs. Usage: [PART=slides|controls|play] [SIZE=1440x900] node check.mjs [export folder]
// slides: exports and headline layout. controls: keys, swipes, buttons, sound. play: uses every slide with real clicks and drags.
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const H=path.dirname(fileURLToPath(import.meta.url)),page=pathToFileURL(H+'/claude-wrapped.html').href,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cw-')),part=process.env.PART||'all',has=p=>part=='all'||part==p;
const bin=process.env.CHROME||['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>fs.existsSync(p));if(!bin)throw Error('Set CHROME to a Chrome binary');
const ch=spawn(bin,['--headless=new','--remote-debugging-port=0','--user-data-dir='+tmp,'--hide-scrollbars','--mute-audio','--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});
const done=c=>{ch.once('exit',()=>process.exit(c));ch.kill()};setTimeout(()=>{console.log('FAIL timed out');done(1)},180000);
try{
const url=await new Promise(r=>{let b='';ch.stderr.on('data',d=>{const m=(b+=d).match(/ws:\/\/\S+/);if(m)r(m[0])})}),ws=new WebSocket(url);await new Promise(r=>ws.onopen=r);
let id=0,sid,bad=0;const w={},errs=[],net=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){w[d.id](d);delete w[d.id]}else if(d.method=='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description);else if(d.method=='Network.requestWillBeSent'&&/^(http|ws)/.test(d.params.request.url))net.push(d.params.request.url)};
const send=(method,params={})=>new Promise((r,j)=>{w[++id]=d=>d.error?j(Error(method+' '+d.error.message)):r(d.result);ws.send(JSON.stringify({id,method,params,...(sid?{sessionId:sid}:{})}))});
const {targetId}=await send('Target.createTarget',{url:'about:blank'});sid=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId;for(const x of['Page','Runtime','Network'])await send(x+'.enable');
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description+' in '+e.slice(0,80));return r.result.value},sleep=t=>new Promise(r=>setTimeout(r,t));
const size=(a,b,s=1)=>send('Emulation.setDeviceMetricsOverride',{width:a,height:b,deviceScaleFactor:s,mobile:false}),open=async u=>{await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:page+u});for(let i=0;i<100&&!await ev('window.__ready||0').catch(()=>0);i++)await sleep(30)};
const reduce=on=>send('Emulation.setEmulatedMedia',{features:on?[{name:'prefers-reduced-motion',value:'reduce'}]:[]});
const shot=async f=>fs.writeFileSync(f,Buffer.from((await send('Page.captureScreenshot',{format:'png'})).data,'base64')),ok=(t,c)=>{console.log(c?'ok  ':'FAIL',t);if(!c)bad++};
const mouse=(type,x,y,o={})=>send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1,...o}),key=async k=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key:k});await send('Input.dispatchKeyEvent',{type:'keyUp',key:k})};
const drag=async(x,y,a,b)=>{await mouse('mousePressed',x,y);for(let i=1;i<5;i++)await mouse('mouseMoved',x+(a-x)*i/4,y+(b-y)*i/4,{buttons:1});await mouse('mouseReleased',a,b)},mid=q=>ev(`(()=>{const r=document.querySelector('${q}').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()`);
const out=process.argv[2]||H+'/export';fs.mkdirSync(out,{recursive:true});
await size(540,960,2);await open('?still');const names=await ev('__names'),N=names.length;

if(has('slides')){
 const said=[];for(let i=0;i<N;i++){await ev(`go(${i})`);said.push(await ev("document.getElementById('say').textContent"));await shot(`${out}/${String(i+1).padStart(2,'0')}-${names[i]}.png`)}
 fs.writeFileSync(out+'/said.json',JSON.stringify(said,null,1));
 await size(540,540,2);for(const[k,f]of[['summary','summary-square'],['personal-summary','personal-square']]){const i=names.indexOf(k);if(i>=0){await open('?still&square#'+(i+1));await shot(`${out}/${f}.png`)}}
 // headlines must stay on screen and clear of scene labels and the sound button; moving signs are left out
 const LAY=`(()=>{const o=[],B=e=>{const b=e.getBoundingClientRect(),p=b.height*.2;return{t:e.textContent.slice(0,26),l:b.left,r:b.right,u:b.top+p,d:b.bottom-p,w:b.width}},hit=(a,b)=>a.l<b.r&&b.l<a.r&&a.u<b.d&&b.u<a.d,seen=e=>{for(;e&&e!=document.body;e=e.parentElement){const c=getComputedStyle(e);if(c.opacity==0||c.display=='none')return 0}return 1};
 for(let i=0;i<S.length;i++){go(i);const q=now.el,H=[...q.querySelectorAll('.ln,.head p')].map(B),X=[...q.querySelectorAll('.main text')].filter(e=>e.textContent&&!e.closest('.fan,.near,.planet,[clip-path]')&&seen(e)).map(B).filter(b=>b.w&&b.r>0&&b.l<innerWidth),m=[...document.querySelectorAll('#mute')].map(B);
 H.forEach((a,j)=>{if(a.l<0||a.r>innerWidth+1||a.u<0||a.d>innerHeight)o.push(i+1+' off '+a.t);[...H.slice(j+1),...X,...m].forEach(b=>{if(hit(a,b))o.push(i+1+' '+a.t+' / '+b.t)})});const V=[...document.querySelectorAll('#nav button,#hint')].map(B);X.forEach(a=>V.forEach(b=>{if(hit(a,b))o.push(i+1+' '+a.t+' under controls')}))}return o})()`;
 await reduce(1);for(const[a,b]of[[360,640],[375,667],[390,844],[430,932],[768,1024],[1024,768],[1440,900],[1920,1080]]){await size(a,b);await open('');const o=await ev(LAY);ok(`headlines clear at ${a}x${b} ${o.slice(0,5).join(' | ')}`,!o.length)}await reduce(0)}

if(has('controls')){const at=()=>ev('__at');await size(1440,900);await open('');
 await key('ArrowRight');ok('right key',await at()==1);await key('ArrowLeft');ok('left key',await at()==0);await drag(500,60,200,60);ok('swipe on',await at()==1);await drag(200,60,500,60);ok('swipe back',await at()==0);
 await drag(300,60,300,60);ok('tapping the page plays, it does not skip ahead',await at()==0);const nb=await mid('#next');await drag(...nb,...nb);ok('next button moves once',await at()==1);
 await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:300,y:100,deltaX:0,deltaY:120});await sleep(150);ok('scrolling moves one slide',await at()==2);const bb=await mid('#bars');await drag(...bb,...bb);const j=await at();ok('progress bar jumps',j>10&&j<16);
 for(let i=0;i<40;i++)await key('ArrowRight');ok('stops at the end',await at()==N-1);await sleep(1100);ok('old slides are cleaned up',await ev("document.querySelectorAll('.slide').length")==1);await key('Home');
 const snd=()=>ev('__sound()'),listen=async ms=>{let p=0;for(let i=0;i<ms/40;i++){p=Math.max(p,(await snd()).peak||0);await sleep(40)}return p},press=async()=>{const m=await mid('#mute');await drag(...m,...m);await sleep(250)};
 await open('');ok('silent before the first tap',(await snd()).state=='none');await key('ArrowRight');let loud=await listen(2500);await ev("for(const k of['crash','win','boing','burst','buzz'])SFX(k,200)");loud=Math.max(loud,await listen(1500));ok(`sound plays, peak ${loud.toFixed(2)}, no clipping`,(await snd()).state=='running'&&loud>.05&&loud<1);
 const where=await at();await press();ok('mute button stops it and stays on the slide',(await snd()).state=='suspended'&&await at()==where);await key('ArrowRight');ok('stays muted on the next slide',(await snd()).state=='suspended');await open('');ok('mute is remembered',(await snd()).muted);await key('m');ok('M turns it back on',!(await snd()).muted&&await listen(1200)>.05);
 await reduce(1);await open('');await key('ArrowRight');ok('reduced motion respected',await ev('document.getAnimations().length')==0);await reduce(0)}

if(has('play')){const[W,HH]=(process.env.SIZE||'1440x900').split('x').map(Number);await size(W,HH);
 // with motion off nothing drifts on its own, so any change after play() is the slide reacting
 await reduce(1);await open('');const sig="now.main.innerHTML+(now.world?now.world.b.map(b=>Math.round(b.x)+','+Math.round(b.y)).join():'')+(now.md||'')",dull=[];
 for(let i=0;i<N;i++){await ev(`go(${i})`);await sleep(120);const a=await ev(sig);await ev('play()');await sleep(260);if(await ev(sig)==a)dull.push(names[i])}ok('every slide reacts to its main action '+dull,!dull.length);await reduce(0);await open('');
 for(let i=0;i<N;i++){const e0=errs.length;await ev(`go(${i},{force:1})`);await sleep(700);await ev('play()');
  const spots=await ev(`[...now.el.querySelectorAll('[data-hit]')].map(e=>{const r=e.getBoundingClientRect();return[Math.min(${W}-120,Math.max(30,r.x+r.width/2)),Math.min(${HH}-100,Math.max(80,r.y+r.height/2))]}).slice(0,8)`);
  for(const[x,y]of[...spots,[W*.6,HH*.4]]){if(await ev('__at')!=i)await ev(`go(${i},{force:1})`);await drag(x,y,x+70,y-50)}
  const back=await ev('__at');const fps=await ev("new Promise(r=>{let n=0,t0=performance.now();const f=t=>{n++;t-t0>500?r(Math.round(n*1000/(t-t0))):requestAnimationFrame(f)};requestAnimationFrame(f)})");
  ok(`played ${i+1} ${names[i]}: ${spots.length} things to touch, ${fps} fps ${errs.slice(e0,e0+1)}`,errs.length==e0&&fps>=30)}}
ok('no script errors '+errs.slice(0,3),!errs.length);ok('no network requests '+net,!net.length);done(bad?1:0)
}catch(e){console.log('FAIL',e);done(1)}
