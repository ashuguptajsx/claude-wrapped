// Part two: your own commits. Every number comes from D.git (git_stats.json). Uses the helpers in app.js.
{const G=D.git,cn=k=>n(k)+(k==1?' time':' times'),gp=G.hours.indexOf(Math.max(...G.hours)),mv=Object.values(G.months),top=mv.indexOf(Math.max(...mv)),lang=Object.entries(G.languages),lt=sum(lang.map(x=>x[1])),pr=Object.entries(G.projects),cp=Object.keys(D.project_groups)[0];
const cap=(c,e)=>`<path d="M-100 -300C-100 -400 60 -410 88 -300Z" fill="${c}"/>`+R(60,-318,90,22,c,10)+O(-6,-376,12,e);
S.push(['personal',C.orange,()=>
 anim('pop',.1,T(80,300,'Part two',96,{f:C.ink}))+anim('pop',.3,T(80,480,D.name+'’s',170,{f:C.butter}))+anim('pop',.5,T(75,680,'Personal',215,{f:C.paper,w:930}))+anim('pop',.7,T(75,870,'Wrapped',215,{f:C.paper,w:930}))
 +anim('rise',.9,P(80,980,`Enough about Claude. This half is your own git commits, ${day(G.covers[0])} to ${day(G.covers[1])}.`,50))
 +anim('rise',1,R(-3000,1740,7080,3000,C.ink)+cur(700,1740,1.5,{front:cap(C.red,C.butter),arms:['M-85 -190L-160 -300','M85 -190L150 -120'],look:[-1,-.5]}))]);
S.push(['personal-commits',C.lilac,()=>
 T(80,270,'You made',84)+anim('pop',.2,T(70,600,n(G.commits),330,{w:940}))+anim('rise',.4,T(80,740,'commits',120,{f:C.blue}))
 +anim('rise',.6,P(80,870,`On ${n(G.active_days)} different days, up to ${n(G.busiest_day)} in one day. Your best streak was ${G.streak.days} days, ${day(G.streak.start)} to ${day(G.streak.end)}.`,54))
 +anim('rise',.8,P(80,1140,`${n(G.added)} lines added, ${n(G.removed)} deleted.`,54))
 +anim('rise',1,L('M-3000 1640L4080 1640',C.ink,14)+[0,1,2,3].map(i=>O(500+i*160,1640,44,C.ink)+O(500+i*160,1640,26,[C.red,C.butter,C.mint,C.orange][i])).join('')+cur(240,1632,1,{front:cap(C.red,C.butter),look:[1,.6],arms:['M-85 -190L-150 -120','M85 -190L180 -130']}))]);
S.push(['personal-months',C.butter,()=>{const mx=Math.max(...mv),a=sum(mv.slice(0,5)),b=sum(mv.slice(5));return T(80,270,'Your biggest month was',68)+anim('pop',.2,T(70,530,['January','February','March','April','May','June','July','August','September','October','November','December'][top],230,{w:940,f:C.red}))
 +anim('rise',.5,P(80,650,`${n(mv[top])} commits. January to May added up to ${n(a)}. June onwards: ${n(b)}.`,54))
 +mv.map((v,i)=>{const x=80+i*77,H=v/mx*520;return`<g class="grow" style="animation-delay:${.4+i*.05}s">${R(x,1420-H,67,Math.max(4,H),i==top?C.red:C.ink,6)}</g>`+T(x+33,1405-H,v,32,{b:1,a:'middle',w:80})+T(x+33,1470,MON[i],32,{b:1,a:'middle',w:80})}).join('')
 +anim('rise',1,cur(820,1870,.95,{front:cap(C.red,C.paper),look:[-1,-1],arms:['M-85 -190L-140 -300','M85 -190L140 -300']}))}]);
S.push(['personal-hours',C.ink,()=>{const mx=Math.max(...G.hours),diff=peak-gp;return T(80,270,'You commit at',84,{f:C.paper})+anim('pop',.2,T(70,570,hr(gp),270,{f:C.mint,w:940}))
 +anim('rise',.5,P(80,690,(diff?`Your Claude rush hour is ${hr(peak)}. `:'Same as your Claude rush hour. ')+`Weekends got ${n(G.weekdays[5]+G.weekdays[6])} commits all year.`,54,{f:C.paper}))
 +G.hours.map((v,i)=>`<g class="grow" style="animation-delay:${.4+i*.03}s"><title>${hr(i)}: ${v} commits</title>${R(80+i*38.4,1450-v/mx*480,34,v?Math.max(4,v/mx*480):0,i==gp?C.mint:'#7468d8',4)}</g>`).join('')
 +[0,6,12,18].map(i=>T(80+i*38.4,1505,hr(i),34,{b:1,f:C.paper})).join('')+anim('fade',1.2,T(97+gp*38.4,945,n(G.hours[gp]),38,{b:1,a:'middle',f:C.paper}))
 +anim('rise',1,cur(800,1870,.9,{c:C.mint,e:C.ink,front:cap(C.red,C.butter),look:[-1,-.5]})+(G.latest_night?P(80,1700,`Latest commit: ${+G.latest_night.slice(0,2)||12}:${G.latest_night.slice(3)} AM`,46,{f:C.paper,w:560}):''))}]);
S.push(['personal-messages',C.pink,()=>{const Q=Object.entries(G.quotes).slice(0,3);return T(80,270,'Your commit messages',74)+anim('pop',.2,T(75,450,'were poetry',150,{f:C.paper,w:930}))
 +anim('rise',.5,P(80,570,`${n(G.short_messages)} of them were two words or fewer. A few classics:`,54))
 +Q.map(([k,v],i)=>anim('pop',.6+i*.25,`<g transform="rotate(${[-2,1.5,-1][i]} 540 ${840+i*230})">${R(80+i*40,750+i*230,760,180,i%2?C.butter:C.paper,16)}${T(125+i*40,865+i*230,k,88,{w:420})}${T(800+i*40,858+i*230,cn(v),46,{b:1,a:'end',w:240})}</g>`)).join('')
 +anim('rise',1.2,cur(540,1870,1.05,{front:cap(C.blue,C.butter),look:[0,-1],arms:['M-85 -190L-160 -250','M85 -190L160 -250'],mouth:'M-22 -160l44 0'}))}]);
S.push(['personal-projects',C.mint,()=>{const m=pr[0];return T(80,270,'You committed most to',72)+anim('pop',.2,T(75,480,m[0],190,{f:C.blue,w:930}))
 +anim('rise',.5,P(80,600,m[0]==cp?`Same place you sent the most prompts. ${n(m[1])} commits.`:`Awkward. You sent Claude the most prompts about ${cp}, but ${m[0]} got more of your commits.`,54))
 +pr.map(([k,v],i)=>{const y=860+i*125;return T(80,y,k,42,{b:1})+`<g class="growx" style="animation-delay:${.5+i*.1}s">${R(80,y+16,v/m[1]*720,48,i?C.ink:C.blue,6)}</g>`+T(80+v/m[1]*720+18,y+55,n(v),42,{b:1})}).join('')
 +anim('rise',1,cur(820,1880,.9,{front:cap(C.red,C.butter),look:[-1,-1],mouth:'M-16 -150q16 -14 32 0'}))}]);
S.push(['personal-languages',C.blue,()=>T(80,270,'You speak fluent',84,{f:C.paper})+anim('pop',.2,T(75,480,lang[0][0],190,{f:C.butter,w:930}))
 +anim('rise',.5,P(80,600,`${pct(lang[0][1],lt)}% of the code lines you added.`,54,{f:C.paper}))
 +lang.slice(0,5).map(([k,v],i)=>{const y=800+i*135;return T(80,y,k,42,{b:1,f:C.paper})+`<g class="growx" style="animation-delay:${.5+i*.1}s">${R(80,y+16,Math.max(5,v/lang[0][1]*660),50,i?C.paper:C.butter,6)}</g>`+T(80+Math.max(5,v/lang[0][1]*660)+18,y+56,n(v),42,{b:1,f:C.paper})}).join('')
 +anim('fade',1,T(80,1465,'Lines added, without lockfiles or build output',34,{b:1,f:C.paper}))
 +anim('rise',1,cur(300,1880,.88,{c:C.paper,e:C.ink,front:cap(C.red,C.butter),look:[1,-.5],arms:['M-85 -190L-150 -120','M85 -190L150 -260']})+R(470,1560,420,110,C.butter,30)+`<path d="M520 1660L470 1720L590 1660Z" fill="${C.butter}"/>`+T(680,1632,'as any',56,{a:'middle',w:340}))]);
S.push(['personal-summary',C.red,()=>{const card=(x,y,w,H,c,v,l,f=C.ink,z=130)=>anim('pop',.1+y/4000,R(x,y,w,H,c,20)+T(x+36,y+H-(z>150?104:88),v,z,{f,w:w-72})+T(x+38,y+H-34,l,38,{b:1,f,w:w-72}));
 return cur(540,400,.9,{c:C.ink,front:cap(C.butter,C.red),arms:['M-85 -190L-150 -300','M85 -190L150 -300']})+T(50,520,`${D.name}’s Personal Wrapped`,60,{f:C.paper,w:760})+T(1030,520,D.year,60,{f:C.butter,a:'end',w:240})
 +card(50,560,620,290,C.paper,n(G.commits),'commits',C.ink,190)+card(690,560,340,290,C.mint,n(G.active_days),'days with a commit')
 +card(50,870,340,260,C.pink,G.streak.days,'day streak')+card(410,870,620,260,C.ink,n(G.added),'lines added',C.paper,170)
 +card(50,1150,480,200,C.butter,MON[top],`biggest month, ${n(mv[top])} commits`,C.ink,100)+card(550,1150,480,200,C.lilac,hr(gp),'busiest commit hour',C.ink,100)
 +T(540,1430,G.personality,52,{a:'middle',f:C.paper,w:980})+anim('rise',.6,P(540,1590,`Counted from the git repos on this laptop, ${day(G.covers[0])} to ${day(G.covers[1])}.`,38,{a:'middle',f:C.paper,w:760}))}]);
}
