// One function per slide, drawn on a 1080x1920 SVG stage. Every number comes from D (stats.json).
const C={ink:'#1b1740',paper:'#fff8e7',mint:'#8be0bd',orange:'#ff7d3b',lilac:'#c8b5ff',butter:'#ffdf6b',pink:'#ff6fa3',blue:'#3557ff',red:'#f0412e'};
const n=v=>v.toLocaleString('en-US'),pct=(a,b)=>Math.round(100*a/b),short=v=>v>=1e9?(v/1e9).toFixed(1)+' billion':v>=1e6?(v/1e6).toFixed(1)+' million':n(v);
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],day=s=>{const[,m,d]=s.split('-');return+d+' '+MON[m-1]},hr=h=>((h%12)||12)+(h%24<12?' AM':' PM');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),sum=a=>a.reduce((x,y)=>x+y,0);
const anim=(k,d,s)=>`<g class="${k}" style="animation-delay:${d}s">${s}</g>`;
// text: o = {f fill, a anchor, w max width (shrinks to fit), b body font, r rotation}
const T=(x,y,s,z,o={})=>`<text x="${x}" y="${y}" font-size="${z}" fill="${o.f||C.ink}" text-anchor="${o.a||'start'}" class="${o.b?'b':'h'}" data-w="${o.w||(o.a=='middle'?920:1000-x)}"${o.r?` transform="rotate(${o.r} ${x} ${y})"`:''}>${esc(s)}</text>`;
const cv=document.createElement('canvas').getContext('2d');
function P(x,y,s,z,o={}){cv.font=`700 ${z}px Cabin`;const L=[''],w=o.w||920;for(const k of s.split(' ')){const t=(L.at(-1)+' '+k).trim();if(cv.measureText(t).width>w)L.push(k);else L[L.length-1]=t}return L.map((l,i)=>T(x,y+i*z*1.25,l,z,{...o,b:1,w:w+20})).join('')}
const R=(x,y,w,h,f,r=0,e='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${f}" ${e}/>`;
const O=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const L=(d,c,w=16)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// The cursor. Origin is between its feet; it stands about 330 tall.
function cur(x,y,s,o={}){const c=o.c||C.ink,e=o.e||C.paper,[lx,ly]=o.look||[0,0],arm=o.arms||['M-85 -190L-150 -120','M85 -190L150 -120'];
 const eye=q=>o.shut?L(`M${q-20} -222q20 18 40 0`,e,9):`<g class="blink">${O(q,-225,25,e)}${O(q+lx*10,-225+ly*10,11,c)}</g>`;
 return`<g transform="translate(${x} ${y}) scale(${s})"><g class="bob">${L('M-38 -70L-38 0L-60 0',c)}${L('M38 -70L38 0L60 0',c)}${o.back||''}${arm.map(a=>L(a,c)).join('')}${R(-88,-320,176,262,c,14)}${eye(-36)}${eye(36)}${L(o.mouth||'M-18 -160q18 16 36 0',e,8)}${o.front||''}</g></g>`}
const h=D.hours,total=D.prompts,peak=h.indexOf(Math.max(...h)),core=pct(sum(h.slice(11,18)),total),wk=D.weekdays[5]+D.weekdays[6];
const model=m=>{const p=m.replace('claude-','').replace(/-\d{8}$/,'').split('-');return p[0][0].toUpperCase()+p[0].slice(1)+' '+p.slice(1).join('.')};
const S=[];
S.push(['cover',C.blue,()=>
 anim('pop',.1,T(80,330,D.name+'’s',150,{f:C.butter}))+anim('pop',.3,T(80,560,'Claude',250,{f:C.paper}))+anim('pop',.5,T(80,760,'Wrapped',205,{f:C.paper}))
 +anim('rise',.8,`<circle cx="760" cy="1900" r="620" fill="${C.orange}"/>`+cur(740,1350,1.35,{arms:['M-85 -190L-150 -120','M85 -200L150 -320'],look:[-1,-.6]}))
 +anim('rise',1.1,T(80,900,D.year,96,{f:C.mint})+T(80,975,`${day(D.covers[0])} to ${day(D.covers[1])}`,46,{b:1,f:C.paper}))]);
S.push(['prompts',C.butter,()=>
 T(80,280,'You sent Claude',84)+anim('pop',.3,T(70,620,n(total),330,{w:940}))+anim('rise',.6,T(80,795,'prompts',110,{f:C.red}))
 +anim('rise',.9,P(80,920,`${n(D.words_typed)} words, across ${n(D.sessions)} sessions. Half your prompts were ${D.median_prompt_words} words or fewer.`,56))
 +anim('rise',1.1,[0,1,2,3,4,5,6].map(i=>R(560-i*6+(i%2)*14,1700-i*58,400,50,i%2?C.paper:C.orange,6)).join('')+R(-3000,1750,7080,3000,C.ink)+cur(290,1750,1.25,{arms:['M-85 -190L-150 -130','M85 -190L200 -250'],look:[1,-.4]}))]);
S.push(['hey',C.pink,()=>{let w='';for(let r=0;r<9;r++)for(let c=0;c<5;c++){const i=r*5+c,x=60+c*205+(r%2)*-50,y=250+r*92;w+=anim('pop',(i*37%45)*.03,T(x,y,'hey',80,{f:i==22?C.ink:'#ff8fb8',w:300}))}
 return w+R(-3000,1080,7080,3000,C.ink)+anim('rise',1.2,T(80,1270,n(D.openers.hey),190,{f:C.butter,w:640}))+anim('rise',1.4,P(80,1370,`prompts opened with “hey”. That’s ${pct(D.openers.hey,total)}% of them.`,58,{f:C.paper,w:640})+P(80,1620,`“Thanks” came up in ${n(D.phrases.thanks)}. Claude noticed.`,48,{f:C.pink,w:620}))
 +anim('rise',1.2,cur(870,1760,1.15,{c:C.pink,e:C.ink,look:[-1,-1],mouth:'M-16 -150q16 -14 32 0'}))}]);
S.push(['days',C.mint,()=>{const a=new Date(D.covers[0]+'T12:00Z'),z=new Date(D.covers[1]+'T12:00Z'),st=new Date(a);st.setUTCDate(st.getUTCDate()-(st.getUTCDay()+6)%7);
 const mx=Math.max(...Object.values(D.calendar)),ramp=['#5cb894','#37957d','#247a6d','#174f58',C.ink];let g='',lab='',i=0,last=-1;const cols=Math.ceil((z-st)/6048e5+.01),q=Math.min(30,920/cols);
 for(const d=new Date(st);d<=z;d.setUTCDate(d.getUTCDate()+1),i++){if(d<a)continue;const k=d.toISOString().slice(0,10),v=D.calendar[k]||0,x=80+Math.floor(i/7)*q,y=1010+(i%7)*62;
  g+=anim('fade',.3+Math.floor(i/7)*.03,`<g><title>${day(k)}: ${v} prompts</title>${R(x,y,q-4,56,v?ramp[Math.min(4,Math.floor(5*v/(mx+1)*1.6))]:C.paper,4)}</g>`);
  if(d.getUTCDate()==1&&d.getUTCMonth()!=last){last=d.getUTCMonth();lab+=T(x,985,MON[last],32,{b:1})}}
 return T(80,270,'You showed up',84)+anim('pop',.2,T(70,610,D.active_days+' days',240,{w:940}))+anim('rise',.5,P(80,720,`out of ${D.span_days}. Your longest run was ${D.streak.days} days without a break, ${day(D.streak.start)} to ${day(D.streak.end)}.`,54))+lab+g
 +anim('fade',1.2,T(80,1500,'0',32,{b:1})+[C.paper,...ramp].map((c,j)=>R(110+j*44,1472,40,34,c,4)).join('')+T(388,1500,`busiest day: ${mx} prompts`,32,{b:1}))
 +anim('rise',1,cur(800,1880,1,{arms:['M-85 -190L-140 -300','M85 -190L140 -300'],look:[0,-1]}))}]);
S.push(['hours',C.ink,()=>{const mx=Math.max(...h);return T(80,270,'Your rush hour is',84,{f:C.paper})+anim('pop',.2,T(70,570,hr(peak),270,{f:C.butter}))
 +anim('rise',.5,P(80,690,`${core}% of your prompts landed between 11 AM and 6 PM. Weekends still got ${n(wk)}.`,54,{f:C.paper}))
 +h.map((v,i)=>`<g class="grow" style="animation-delay:${.4+i*.03}s"><title>${hr(i)}: ${v} prompts</title>${R(80+i*38.4,1450-v/mx*480,34,Math.max(4,v/mx*480),i==peak?C.butter:'#7468d8',4)}</g>`).join('')
 +[0,6,12,18].map(i=>T(80+i*38.4,1505,hr(i),34,{b:1,f:C.paper})).join('')+anim('fade',1.2,T(97+peak*38.4,945,n(h[peak]),38,{b:1,a:'middle',f:C.paper}))
 +anim('rise',1,O(850,1640,70,C.butter)+cur(290,1850,.9,{c:C.lilac,e:C.ink,shut:1,mouth:'M-10 -160q10 8 20 0'})+(D.latest_night?P(480,1770,`Latest night: ${+D.latest_night.slice(0,2)}:${D.latest_night.slice(3)} AM`,46,{f:C.paper,w:520}):''))}]);
S.push(['stop',C.red,()=>T(80,270,'You cut Claude off',80,{f:C.paper})+anim('pop',.2,T(70,600,n(D.interruptions),310,{f:C.paper,w:940}))
 +anim('rise',.5,P(80,720,`times, mid-sentence or mid-task. That’s about once every ${Math.round(total/D.interruptions)} prompts.`,56,{f:C.paper}))
 +anim('pop',.8,`<g transform="translate(650 1290)">${R(-14,150,28,3000,C.ink)}<path d="M-108 -260L108 -260L260 -108L260 108L108 260L-108 260L-260 108L-260 -108Z" fill="${C.paper}"/><path d="M-98 -236L98 -236L236 -98L236 98L98 236L-98 236L-236 98L-236 -98Z" fill="${C.ink}"/>${T(0,48,'WAIT',140,{a:'middle',f:C.paper,w:400})}</g>`)
 +anim('rise',1,cur(230,1800,1.05,{arms:['M-85 -190L-130 -300','M85 -190L130 -300'],look:[1,-.6],mouth:'M-14 -155a14 14 0 1 0 28 0a14 14 0 1 0 -28 0'}))]);
S.push(['tools',C.lilac,()=>{const t=['Bash','Edit','Read','Write'].map(k=>[{Bash:'Terminal commands',Edit:'File edits',Read:'File reads',Write:'Whole files written'}[k],D.tools[k]||0]),m=Math.max(...t.map(x=>x[1]));
 return T(80,270,'Claude lived in',84)+anim('pop',.2,T(80,470,'the terminal',150))+anim('rise',.5,P(80,590,`${n(D.tool_calls)} tool calls for you, and ${n(D.files_touched)} different files written or edited.`,54))
 +t.map(([k,v],i)=>T(80,850+i*150,k,42,{b:1})+`<g class="growx" style="animation-delay:${.6+i*.12}s">${R(80,868+i*150,v/m*700,56,C.ink,6)}</g>`+T(80+v/m*700+18,910+i*150,n(v),44,{b:1})).join('')
 +anim('rise',1,R(470,1490,530,330,C.ink,18)+R(490,1540,490,260,'#2c2660',8)+T(520,1610,'$ hey, fix this',42,{b:1,f:C.mint})+T(520,1675,'on it',42,{b:1,f:C.paper})+R(520,1705,24,46,C.butter,0,'class="caret"')+cur(260,1820,1,{look:[1,0],arms:['M-85 -190L-150 -120','M85 -190L200 -170']}))}]);
S.push(['models',C.orange,()=>{const ms=Object.entries(D.models_by_month).map(([m,o])=>[+m,sum(Object.values(o)),Object.keys(o)[0]]).filter(x=>x[1]>.005*D.replies),mx=Math.max(...ms.map(x=>x[1])),top=Object.entries(D.models)[0];
 return T(80,270,'You went through',84)+anim('pop',.2,T(70,520,Object.keys(D.models).length+' models',200,{w:940}))+anim('rise',.5,P(80,640,`${model(top[0])} did the most, with ${n(top[1])} of ${n(D.replies)} replies. Your favourite each month:`,52))
 +ms.map(([m,v,k],i)=>{const y=850+i*108;return T(80,y+52,MON[m-1],46,{b:1})+`<g class="growx" style="animation-delay:${.5+i*.1}s"><title>${n(v)} replies</title>${R(190,y,v/mx*560,76,C.ink,6)}</g>`+T(190+v/mx*560+20,y+52,model(k),44,{b:1})}).join('')
 +anim('fade',1.2,T(190,850+ms.length*108+20,'Bar length is replies that month',34,{b:1}))+anim('rise',1,cur(850,1880,.75,{look:[-1,-1]}))}]);
S.push(['tokens',C.paper,()=>T(80,270,'Claude wrote you',84)+anim('pop',.2,T(70,605,(D.tokens.output/1e6).toFixed(1),330,{f:C.blue}))+anim('rise',.4,T(80,745,'million tokens',110,{w:920}))
 +anim('rise',.7,P(80,860,`To get there it re-read ${short(D.tokens.cache_read)} tokens of context. That’s ${n(Math.round(D.tokens.cache_read/D.tokens.output))} read for every one written.`,54))
 +anim('rise',.9,R(-3000,1780,7080,3000,C.mint)+[C.red,C.blue,C.butter,C.pink,C.ink,C.orange,C.lilac,C.blue,C.red].map((c,i)=>R(590-(i*47%60),1720-i*62,370,58,c,5)+R(620-(i*47%60),1738-i*62,70,22,C.paper,3)).join('')+cur(290,1780,1.2,{look:[0,1],front:`<path d="M-120 -120L0 -95L120 -120L120 -20L0 5L-120 -20Z" fill="${C.orange}"/>${L('M0 -95L0 5',C.ink,6)}`,mouth:'M-12 -165l24 0'}))]);
S.push(['projects',C.blue,()=>{const g=Object.entries(D.project_groups),m=g[0];return T(80,270,'Your heart belongs to',72,{f:C.paper})+anim('pop',.2,T(75,510,m[0],210,{f:C.butter}))+anim('rise',.5,P(80,630,`${pct(m[1],total)}% of your prompts went there. The other projects shared the rest.`,54,{f:C.paper}))
 +g.map(([k,v],i)=>{const y=850+i*140;return T(80,y,k,44,{b:1,f:C.paper})+`<g class="growx" style="animation-delay:${.5+i*.1}s">${R(80,y+18,v/m[1]*720,52,i?C.paper:C.butter,6)}</g>`+T(80+v/m[1]*720+18,y+59,n(v),44,{b:1,f:C.paper})}).join('')
 +anim('rise',1,cur(820,1860,.95,{c:C.paper,e:C.ink,look:[-1,-1],front:`<path d="M0 -20C-90 -80 -60 -140 0 -100C60 -140 90 -80 0 -20Z" fill="${C.red}"/>`}))}]);
S.push(['personality',C.mint,()=>{const p=D.personality,tr=[['Keeps it brief',`half your prompts are ${D.median_prompt_words} words or fewer`],['Wants a status update',`${n(D.questions)} prompts ended in a question mark`],['Will abort a landing',`${n(D.interruptions)} interruptions`],['Works the day shift',`${core}% between 11 AM and 6 PM`]];
 return T(80,240,'So you must be',72)+anim('pop',.3,T(75,400,p[0],140,{w:930})+T(75,570,p[1]||'',170,{w:930}))
 +anim('rise',.8,`<path d="M210 1290A330 330 0 0 1 870 1290Z" fill="${C.butter}"/>`+R(-3000,1290,7080,110,C.ink)+[...Array(33).keys()].map(i=>i-14).map(i=>R(60+i*220,1338,120,14,C.paper)).join('')+cur(540,1290,1.35,{arms:['M-85 -190L-170 -290','M85 -190L170 -290'],back:R(-190,-390,34,110,C.red,8)+R(156,-390,34,110,C.red,8),front:L('M-94 -225C-94 -370 94 -370 94 -225',C.red,16)+R(-112,-255,34,66,C.red,12)+R(78,-255,34,66,C.red,12)}))
 +tr.map(([a,b],i)=>anim('rise',1.1+i*.15,T(80,1490+i*108,a,42)+T(80,1534+i*108,b,38,{b:1}))).join('')}]);
S.push(['summary',C.ink,()=>{const card=(x,y,w,H,c,v,l,f=C.ink,z=130)=>anim('pop',.1+y/4000,R(x,y,w,H,c,20)+T(x+36,y+H-(z>150?104:88),v,z,{f,w:w-72})+T(x+38,y+H-34,l,38,{b:1,f,w:w-72}));
 return cur(540,400,.9,{c:C.butter,e:C.ink,arms:['M-85 -190L-150 -300','M85 -190L150 -300']})+T(50,520,`${D.name}’s Claude Wrapped`,60,{f:C.paper,w:760})+T(1030,520,D.year,60,{f:C.butter,a:'end',w:240})
 +card(50,560,620,290,C.butter,n(total),'prompts',C.ink,190)+card(690,560,340,290,C.pink,n(D.openers.hey),'started with “hey”')
 +card(50,870,340,260,C.mint,D.streak.days,'day streak')+card(410,870,620,260,C.red,n(D.interruptions),'times you cut Claude off',C.paper,170)
 +card(50,1150,480,200,C.lilac,n(D.tools.Bash||0),'terminal commands',C.ink,100)+card(550,1150,480,200,C.orange,(D.tokens.output/1e6).toFixed(1)+'M','tokens written',C.ink,100)
 +T(540,1430,D.personality.join(' '),52,{a:'middle',f:C.paper,w:980})+anim('rise',.6,P(540,1590,`Counted from Claude Code chats on this laptop, ${day(D.covers[0])} to ${day(D.covers[1])}.`,38,{a:'middle',f:C.lilac,w:760}))}]);
/*__PERSONAL__*/
const q=new URLSearchParams(location.search),deck=document.getElementById('deck'),bars=document.getElementById('bars');let at=0;
if(q.has('still'))document.documentElement.classList.add('still');
bars.innerHTML=S.map(()=>'<i></i>').join('');
function go(i){at=Math.max(0,Math.min(S.length-1,i));const[k,bg,f]=S[at];document.body.style.background=bg;deck.innerHTML=`<svg viewBox="${q.has('square')?'0 420 1080 1060':'0 0 1080 1920'}" role="img">${f()}</svg>`;
 deck.querySelectorAll('text').forEach(t=>{const w=t.getComputedTextLength(),m=+t.dataset.w;if(w>m)t.setAttribute('font-size',t.getAttribute('font-size')*m/w)});
 const say=[...deck.querySelectorAll('text')].map(t=>t.textContent).join(' ');deck.firstChild.setAttribute('aria-label',say);document.getElementById('say').textContent=k=='hey'?say.replace(/^(hey )+/,''):say;
 [...bars.children].forEach((b,j)=>b.className=j<=at?'d':'');document.getElementById('prev').disabled=!at;document.getElementById('next').disabled=at==S.length-1;history.replaceState(null,'','#'+(at+1));window.__at=at}
let x0=null;deck.onpointerdown=e=>x0=e.clientX;deck.onpointerup=e=>{if(x0==null)return;const d=e.clientX-x0;x0=null;go(at+(Math.abs(d)>40?(d<0?1:-1):e.clientX<innerWidth*.35?-1:1))};deck.onpointercancel=()=>x0=null;
document.getElementById('prev').onclick=()=>go(at-1);document.getElementById('next').onclick=()=>go(at+1);
onkeydown=e=>{if(e.target.tagName=='BUTTON'&&(e.key==' '||e.key=='Enter'))return;const t={ArrowRight:at+1,' ':at+1,ArrowLeft:at-1,Home:0,End:S.length-1}[e.key];if(t!=null){e.preventDefault();go(t)}};
Promise.all([document.fonts.load('40px Bowlby'),document.fonts.load('700 40px Cabin')]).then(()=>{go((parseInt(location.hash.slice(1))||1)-1);window.__names=S.map(s=>s[0]);window.__ready=1});
