// More Claude Code activity. These slides go in right before the personality reveal. Uses the helpers in app.js.
{const A=[],DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],bars=(rows,y0,step,f,hi,o={})=>rows.map(([k,v],i)=>{const y=y0+i*step,w=Math.max(5,v/Math.max(...rows.map(r=>r[1]))*(o.max||700));return T(80,y,k,42,{b:1,f})+`<g class="growx" style="animation-delay:${.5+i*.1}s">${R(80,y+16,w,50,i==(o.top??0)?hi:f,6)}</g>`+T(80+w+18,y+56,n(v),42,{b:1,f})}).join('');
A.push(['time',C.butter,()=>{const ms=Object.entries(D.active_hours_by_month).map(([m,v])=>[+m,Math.round(v)]).filter(x=>x[1]>0),mx=Math.max(...ms.map(x=>x[1])),w=920/ms.length;return T(80,270,'You two spent',84)+anim('pop',.2,T(70,570,n(D.active_hours)+' hours',210,{w:940,f:C.blue}))
 +anim('rise',.5,P(80,690,`together. That’s ${Math.floor(D.active_hours/24)} full days and nights, not counting breaks over 10 minutes.`,54))
 +ms.map(([m,v],i)=>{const H=v/mx*430,x=80+i*w;return`<g class="grow" style="animation-delay:${.4+i*.07}s">${R(x,1400-H,w-14,H,v==mx?C.blue:C.ink,6)}</g>`+T(x+(w-14)/2,1385-H,v+'h',38,{b:1,a:'middle',w:w})+T(x+(w-14)/2,1450,MON[m-1],38,{b:1,a:'middle',w:w})}).join('')
 +anim('rise',1,O(760,1690,130,C.paper,`stroke="${C.ink}" stroke-width="16"`)+L('M760 1690L760 1610',C.ink,14)+L('M760 1690L815 1715',C.ink,14)+cur(330,1870,1,{look:[1,-.2],arms:['M-85 -190L-150 -120','M85 -190L200 -200']}))}]);
A.push(['weekdays',C.pink,()=>{const t=D.weekdays.indexOf(Math.max(...D.weekdays));return T(80,270,'Claude day is',84)+anim('pop',.2,T(75,500,DAYS[t],200,{f:C.paper,w:930}))
 +anim('rise',.5,P(80,620,`Your single busiest day was ${day(D.busiest_day.day)}, with ${n(D.busiest_day.prompts)} prompts. On ${day(D.most_chats_in_a_day.day)} you had ${D.most_chats_in_a_day.chats} chats going.`,54))
 +bars(DAYS.map((d,i)=>[d,D.weekdays[i]]),880,118,C.ink,C.paper,{top:t})
 +anim('rise',1,cur(880,1870,.75,{look:[-1,-1],arms:['M-85 -190L-140 -300','M85 -190L140 -300']}))}]);
A.push(['marathon',C.blue,()=>{const m=D.marathon;return T(80,270,'Your longest chat had',74,{f:C.paper})+anim('pop',.2,T(70,600,n(m.prompts),330,{f:C.butter}))+anim('rise',.4,T(80,730,'prompts',110,{f:C.paper}))
 +anim('rise',.6,P(80,850,`One conversation, ${m.days} working days, ${day(m.start)} to ${day(m.end)}. Starting a new chat is free, you know.`,54,{f:C.paper}))
 +anim('rise',.8,P(80,1130,`Claude ran out of room and had to summarise ${n(D.compactions)} times this year.`,54,{f:C.mint}))
 +anim('rise',1,R(-3000,1740,7080,3000,C.red)+[0,1,2].map(i=>R(-3000,1790+i*50,7080,8,C.paper)).join('')+L('M820 1740L820 1420',C.paper,14)+L('M1020 1740L1020 1420',C.paper,14)+R(800,1400,240,90,C.paper,8)+T(920,1462,'FINISH',44,{a:'middle',w:210})+cur(430,1740,1.1,{c:C.butter,e:C.ink,front:R(-96,-300,192,34,C.red,8)+R(-48,-140,96,56,C.paper,6)+T(0,-98,m.prompts,40,{a:'middle',w:86}),arms:['M-85 -190L-160 -230','M85 -190L150 -130'],look:[1,0]}))}]);
A.push(['replies',C.mint,()=>{const q=Object.entries(D.replies_typed).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,5);return T(80,270,'Why type more than',78)+anim('pop',.2,T(75,490,'“'+q[0][0]+'”?',200,{f:C.blue}))
 +anim('rise',.5,P(80,625,`${n(D.short_prompts)} prompts were five words or fewer. Whole messages you kept sending:`,54))
 +q.map(([k,v],i)=>{const w=300+k.length*34,x=i%2?1000-w-150:80;return anim('pop',.6+i*.18,R(x,790+i*145,w,112,i%2?C.paper:C.ink,40)+T(x+w/2,868+i*145,k,60,{a:'middle',f:i%2?C.ink:C.paper,w:w-50})+T(x+w+24,862+i*145,'× '+v,48,{b:1}))}).join('')
 +anim('rise',1.4,cur(800,1880,.9,{look:[-1,-1]}))}]);
A.push(['images',C.orange,()=>T(80,270,'You showed Claude',80)+anim('pop',.2,T(70,600,n(D.images_sent),310,{w:940,f:C.paper}))+anim('rise',.4,T(80,740,'images',120))
 +anim('rise',.6,P(80,860,`About one for every ${Math.round(D.prompts/D.images_sent)} prompts. Claude also went to look for itself, with ${n(D.browser_actions)} clicks, page loads and checks in a browser.`,54))
 +anim('rise',.9,[[620,1290,-7,C.lilac],[690,1390,5,C.butter],[590,1490,-3,C.mint]].map(([x,y,r,c])=>`<g transform="rotate(${r} ${x+160} ${y+130})">${R(x,y,340,280,C.paper,8,`stroke="${C.ink}" stroke-width="8"`)}${R(x+24,y+24,292,190,c)}<path d="M${x+24} ${y+214}L${x+120} ${y+110}L${x+185} ${y+170}L${x+235} ${y+130}L${x+316} ${y+214}Z" fill="${C.ink}"/>${O(x+260,y+70,22,C.red)}</g>`).join('')+cur(300,1860,1.15,{look:[1,-.8],arms:['M-85 -190L-150 -120','M85 -190L230 -220']}))]);
A.push(['programs',C.ink,()=>{const q=Object.entries(D.programs).slice(0,6);return T(80,270,'Claude’s comfort command',64,{f:C.paper})+anim('pop',.2,T(70,540,q[0][0],290,{f:C.mint}))
 +anim('rise',.5,P(80,670,`${n(q[0][1])} of its ${n(D.tools.Bash)} terminal calls used ${q[0][0]}. That’s ${pct(q[0][1],D.tools.Bash)}%. It was always looking for something.`,54,{f:C.paper}))
 +bars(q,920,122,C.paper,C.mint)
 +anim('rise',1,L('M898 1732L960 1840',C.butter,24)+O(850,1665,78,C.ink,`stroke="${C.butter}" stroke-width="22"`)+cur(650,1880,.85,{c:C.mint,e:C.ink,look:[1,-.2],arms:['M-85 -190L-150 -120','M85 -190L330 -70']}))}]);
A.push(['files',C.lilac,()=>{const q=Object.entries(D.hot_files);return T(80,270,'The file that never rests',64)+anim('pop',.2,T(75,460,q[0][0],180,{f:C.red,w:930}))
 +anim('rise',.5,P(80,580,`Claude edited it ${n(q[0][1])} times. Across everything, it typed ${n(D.lines_written)} lines into your files.`,54))
 +bars(q,850,130,C.ink,C.red)
 +anim('rise',1,cur(780,1880,.95,{look:[-1,-1],mouth:'M-22 -155q11 -14 22 0q11 14 22 0',front:R(60,-330,60,26,C.butter,4,'transform="rotate(20 90 -317)"')}))}]);
S.splice(S.findIndex(s=>s[0]=='personality'),0,...A)}
