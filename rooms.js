export const SPEC=JSON.parse(atob("eyJvciI6WzUsMS42LDQ0XSwiYW5naW8iOls2LjYsMS4zNSw1MF0sImN0IjpbNS4xLDEuNSwzOF0sIm1yaSI6WzUuOSwxLjYsNDRdLCJ4ciI6WzQuMSwxLjUsMjddLCJjaGVzdCI6WzMuNywxLjUsMThdLCJtYW1tbyI6WzIuOSwxLjUsMTVdLCJibWQiOlsyLjksMS43NSwxNV0sInVzIjpbMi41LDEuNywxNF0sImVuZG8iOlsyLjg1LDEuOSwyNF0sInJlc3VzIjpbMy44NSwxLjUsMzRdLCJ0cmVhdCI6WzIuNzUsMS43NSwxN10sImlzbyI6WzIuODUsMS45LDIyXSwiYmlydGgiOlszLjUsMS45LDI2XSwiZXhhbSI6WzIuNywxLjgsMTZdLCJkZXNrIjpbMi40LDEuOSwxOF0sInN0b3JlIjpbMiwxLjksMTVdLCJjdGwiOlsyLjIsMS45LDE0XSwid2MiOlsyLDEuOSwxNF0sImJheSI6WzMsMi4xLDM2XSwiZGlhbCI6WzQsMi4yLDkwXSwibGFiIjpbMy42LDEuOSw0Nl0sImd5bSI6WzQuNiwyLjIsMTEwXSwiY29vayI6WzMuNiwyLDUwXSwibnMiOlsyLjgsMi40LDMyXSwid2FpdCI6WzIuOCwzLDM0XSwiZ2FwIjpbMi4yLDk5LDBdLCJjbnQiOlsyLjIsOTksNDBdfQ=="));
const T=.2,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
export const range=(k,h)=>{if(k==='gap')return[2.2,2.4,2.6];const[s,r,a]=SPEC[k],d=h-T;if(d<s-1e-6)return null;const lo=Math.max(s,d/r)+T,hi=d*r+T;return[lo,cl(a/h,lo,hi),hi]};
export function fit(L,h,want,more){
 const R=q=>range(q[0],h),ok=want.filter(R),fl=more.filter(R);let best=null;
 const test=(l,miss)=>{if(!l.length)return;const r=l.map(R),[lo,p,hi]=[0,1,2].map(i=>r.reduce((a,b)=>a+b[i],0));if(L<lo-1e-6||L>hi+1e-6)return;const sc=Math.abs(L-p)/L+miss*.22;if(!best||sc<best.sc-1e-9)best={sc,l,w:r.map(q=>L<=p?q[1]-(q[1]-q[0])*(p>lo?(p-L)/(p-lo):0):q[1]+(q[2]-q[1])*(hi>p?(L-p)/(hi-p):0))}};
 for(let n=ok.length;n>=0;n--){const head=ok.slice(0,n);test(head,ok.length-n);if(fl.length)for(let s=0;s<fl.length;s++){const l=[...head];for(let i=0;i<14;i++){l.push(fl[(i+s)%fl.length]);test([...l],ok.length-n)}}}
 return best&&best.l.map((q,i)=>({k:q[0],n:q[1]||'',w:best.w[i]}))}

const f=v=>+v.toFixed(2),box=(x,y,w,h,c='fx')=>`<rect class="${c}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/>`,dot=(x,y,r,c='fx')=>`<circle class="${c}" cx="${f(x)}" cy="${f(y)}" r="${r}"/>`;
export function furn(k,x,y,w,h,way=1){
 const cx=x+w/2,cy=y+h/2,far=v=>way>0?y+v:y+h-v,o=[],slab=(a,v,bw,bh,c)=>box(a-bw/2,way>0?y+v:y+h-v-bh,bw,bh,c),bed=(a,v=.3)=>slab(a,v,1,2.1)+slab(a,v+.08,.8,.45);
 const row=(n,g)=>{for(let i=0;i<n;i++)o.push(g(x+w*(i+.5)/n,i))};
 if(k==='exam'){o.push(slab(x+w*.38,.55,1.5,.7),dot(x+w*.38,far(1.6),.26));if(w>=2.9)o.push(h>=4.6?slab(x+w-.75,h-2.7,.7,1.9):slab(x+w-.6,.4,.7,1.9))}
 else if(k==='treat'||k==='us'||k==='bmd')o.push(bed(cx+(k==='us'?.2:0),.5),k==='treat'?slab(x+.55,.5,.6,1.2):slab(cx-.85,.7,.6,.6));
 else if(k==='iso')o.push(bed(cx,.5),`<path class="fl" d="M${f(x)} ${f(far(h-1.5))}H${f(x+w)}"/>`);
 else if(k==='birth')o.push(bed(cx,h/2-1.05),slab(x+.6,.5,.7,1.2),slab(x+w-.6,.5,.7,.9));
 else if(k==='bay')row(Math.max(1,Math.floor(w/2.7)),(a,i)=>bed(a,.35)+(i?`<path class="cu" d="M${f(a-w/Math.max(1,Math.floor(w/2.7))/2)} ${f(far(0))}V${f(far(2.9))}"/>`:''));
 else if(k==='dial'){const n=Math.max(2,Math.floor(w/2.6)),two=h>7.4;row(n,a=>bed(a,.4)+slab(a+.85,.4,.5,.6)+(two?box(a-.5,way>0?y+h-2.5:y+.4,1,2.1)+box(a+.6,way>0?y+h-1:y+.4,.5,.6):''))}
 else if(k==='resus'){row(w>6.4?2:1,a=>slab(a,h/2-1.05,1,2.1));o.push(slab(cx,.2,w-.8,.5))}
 else if(k==='or')o.push(slab(cx,h/2-1.05,.8,2.1),dot(cx,cy,1.5,'fl'),slab(x+.8,.5,.8,1.8),slab(x+w-.8,h/2-.7,.8,1.4),slab(cx+.4,.3,2,.6));
 else if(k==='angio')o.push(slab(cx,h/2-1.6,.8,3.2),`<path class="ct" d="M${f(cx-1.4)} ${f(cy-.7)}A1.5 1.5 0 1 0 ${f(cx-1.4)} ${f(cy+.7)}"/>`,slab(x+w-.9,h/2-1,.5,2),slab(x+.7,.4,.7,1.8));
 else if(k==='ct')o.push(slab(cx,Math.max(.5,h/2-2.2),2.3,1),slab(cx,Math.max(.9,h/2-1.8),.7,3.1),slab(x+.65,.4,.7,1.6));
 else if(k==='mri')o.push(slab(cx,Math.max(.7,h/2-2.3),2.4,2.1),slab(cx,Math.max(1.1,h/2-1.6),.75,3.4),`<path class="fl" d="M${f(cx-2.3)} ${f(cy-2)}h4.6v4h-4.6z"/>`);
 else if(k==='xr')o.push(slab(cx+.2,h/2-1.05,.9,2.1),slab(cx+.2,.25,1.2,.35),slab(x+.6,h-1.9,.8,1.2));
 else if(k==='chest')o.push(slab(cx,.3,1,.35),slab(cx,2.2,.7,.7));
 else if(k==='mammo')o.push(slab(cx,h/2-.6,1,1.2),slab(x+.6,.4,.6,1));
 else if(k==='endo')o.push(slab(cx,h/2-1.05,.8,2.1),slab(cx+1,h/2-.9,.55,.8),slab(x+.5,.4,.5,1.8));
 else if(k==='desk')row(Math.max(1,Math.floor(w/2.4)),a=>slab(a,.5,1.4,.7)+dot(a,far(1.55),.26)+(h>5?slab(a,h-2.6,1.4,.7)+dot(a,far(h-1.55-.95),.26):''));
 else if(k==='cnt')o.push(box(cx-.8-(w-2.8)/2,way>0?y+h-.95:y+.25,w-2.8,.7),...Array.from({length:Math.max(2,Math.floor((w-2.8)/2))},(_,i,n=Math.max(2,Math.floor((w-2.8)/2)))=>dot(x+.6+(w-2.8)*(i+.5)/n,way>0?y+h-1.5:y+1.5,.27)));
 else if(k==='ctl')o.push(slab(cx,.4,w-.9,.6),dot(cx-.5,far(1.4),.26),dot(cx+.5,far(1.4),.26));
 else if(k==='store')row(Math.max(2,Math.floor(w/1.5)),a=>slab(a,.5,.5,h-1.8));
 else if(k==='lab')row(Math.max(1,Math.round(w/3)),a=>slab(a,.8,1.3,h-2.2));
 else if(k==='gym'){const n=Math.max(1,Math.floor(w/4.2));row(n,(a,i)=>i%2?slab(a,h*.22,.12,h*.5)+slab(a+.8,h*.22,.12,h*.5):slab(a,h*.16,2,1.3)+slab(a,h*.55,2,1.3))}
 else if(k==='cook')o.push(slab(cx,.3,w-.8,.7),slab(cx,h/2-.5,w*.6,1));
 else if(k==='wc')row(Math.max(2,Math.floor(w/1.1)),(a,i)=>slab(a,.25,.42,.7)+(i?`<path class="fl" d="M${f(a-w/Math.max(2,Math.floor(w/1.1))/2)} ${f(far(0))}V${f(far(1.5))}"/>`:''));
 else if(k==='ns')o.push(`<path class="ct" d="M${f(x+.6)} ${f(y+.7)}h${f(w-1.2)}v${f(h-1.4)}h${f(1.2-w)}z"/>`),row(Math.max(1,Math.floor(w/2)),a=>dot(a,cy,.27));
 else if(k==='wait'){const n=Math.floor((w-1)/.85),m=Math.max(1,Math.floor((h-.6)/1.9));for(let j=0;j<m;j++)for(let i=0;i<n;i++)if(n<7||i!==Math.floor(n/2))o.push(box(x+(w-n*.85)/2+i*.85+.12,y+(h-m*1.9)/2+j*1.9+.65,.6,.6))}
 return o.join('')}

const E=n=>['exam',n||'진료실'],W=n=>['wait',n||'대기'],C=2.2;
const PROG={
 er:[[4.4,[W('응급 대기'),['desk','접수'],['treat','환자분류'],W('보호자 대기')],[['treat','처치실'],['wc','화장실']]],'|',[4.4,[['ns','간호 스테이션'],['store','약품']],[['treat','처치실'],['treat','처치실'],['store','물품']]],[4.4,[['bay','진료구역'],['bay','진료구역']],[['bay','진료구역'],['treat','처치실']]],'|',[6.4,[['resus','소생실'],['resus','소생실'],['iso','음압격리'],['xr','X선']],[['iso','격리'],['bay','진료구역']]]],
 im:[[4.4,[W('영상 대기'),['desk','접수'],['wc','탈의']],[W(),['store','탈의']]],'|',[4.4,[['us','초음파'],['mammo','유방촬영'],['bmd','골밀도'],['chest','흉부촬영']],[['us','초음파'],['desk','판독실'],['us','초음파']]],[4.4,[['desk','판독실'],['store','준비']],[['desk','판독실'],['ctl','조종실']]],'|',[6.4,[['mri','MRI'],['ctl','조종실'],['ct','CT'],['xr','X선']],[['xr','X선'],['ctl','조종실'],['ct','CT']]]],
 lab:[[4.4,[W('채혈 대기'),['desk','접수'],['treat','채혈실']],[['treat','채혈실'],['wc','채뇨실']]],'|',[8.8,[['lab','검사실'],['lab','검사실']],[['lab','검사실']]],'|',[6.4,[['lab','미생물'],['store','시약·냉장'],['lab','혈액']],[['desk','판독실'],['store','검체 보관'],['lab','검사실']]]],
 en:[[4.4,[W(),['desk','접수'],['wc','탈의']],[E('상담'),['store','물품']]],'|',[4.4,[['bay','회복실']],[['bay','회복실'],['treat','준비실']]],[4.4,[['store','세척실'],['treat','준비실']],[['store','소독·보관'],['treat','준비실']]],'|',[6.4,[['endo','내시경실'],['endo','내시경실']],[['endo','내시경실']]]],
 hd:[[4.4,[W(),['desk','접수'],E()],[E(),['store','물품']]],'|',[8.8,[['dial','투석실']],[['dial','투석실'],['store','준비']]],'|',[6.4,[['dial','투석실'],['iso','격리 투석'],['store','정수실']],[['iso','격리 투석'],['desk','직원실']]]],
 re:[[4.4,[W(),['desk','접수'],E()],[E(),['treat','치료실']]],'|',[8.8,[['gym','운동치료실']],[['gym','운동치료실'],['gym','작업치료실']]],'|',[6.4,[['gym','작업치료실'],['treat','물리치료']],[['treat','물리치료'],['store','장비']]]],
 hc:[[4.4,[W('접수·대기'),['desk','문진'],['wc','탈의']],[E('상담'),W()]],'|',[4.4,[E('검사'),['us','초음파']],[['us','초음파'],E('검사')]],[4.4,[['chest','흉부촬영'],['bmd','골밀도'],['mammo','유방촬영']],[E('검사'),['treat','채혈']]],'|',[6.4,[['endo','내시경실'],['bay','회복실']],[['endo','내시경실'],['treat','처치실']]]],
 opd:[[4.4,[W('접수·대기'),['desk','접수']],[W(),['wc','화장실'],E('상담')]],'|',[5.2,[],[E()]],[5.2,[E(),['treat','처치실']],[E()]],'|',[4.8,[E(),['us','초음파']],[E(),E(),['treat','처치실']]]],
 cs:[[4.4,[['desk','접수'],['store','불출']],[['store','보관']]],'|',[8.8,[['lab','조립·포장']],[['lab','조립·포장']]],'|',[6.4,[['lab','세척실'],['store','멸균 보관']],[['store','보관'],['lab','세척실']]]],
 mr:[[4.4,[['desk','사무실'],['desk','발급']],[['desk','사무실']]],'|',[8.8,[['store','서고']],[['lab','서고']]],'|',[6.4,[['desk','사무실'],['store','보관']],[['desk','사무실'],['desk','회의실']]]],
 ph:[[4.4,[W('투약 대기'),['desk','접수']],[['desk','상담'],W()]],'|',[8.8,[['lab','조제실']],[['lab','조제실']]],'|',[6.4,[['lab','무균 조제'],['store','약품 창고']],[['store','약품 창고'],['desk','사무실']]]]};
const FAR={im1:[E(),['us','초음파']],os:[E(),['treat','처치실'],['xr','X선']],ey:[E(),['treat','검사실']],en1:[E(),['treat','처치실']],sk:[E(),['treat','치료실']],ph:[['lab','조제실'],['store','약품 창고']],of:[['desk','사무실'],['desk','회의실']],mr:[['store','서고'],['desk','사무실']],hc:[['us','초음파'],E('검사'),['bmd','골밀도'],['chest','흉부촬영']],re:[['gym','작업치료실'],['treat','물리치료']]},
 NEAR={ph:[W('투약 대기'),['desk','접수']],of:[W('접수·수납'),['desk','창구']],mr:[['desk','발급'],['desk','사무실']],re:[W(),['treat','치료실'],E()]};
const RE=k=>({ph:[['desk','상담'],['store','약품']],of:[['desk','사무실']],mr:[['store','서고'],['desk','사무실']],re:[['treat','물리치료'],['gym','운동치료실']]})[k]||[E()];
export function plan(id,w,h,at=.5){
 if(id==='ad'){const a=h*.46,b=h-a-1.5,r=fit(w,b,[['desk','사무실'],['desk','상담']],[['desk','사무실']])||[],rooms=[{x:0,y:0,w,h:a,k:'cnt',n:'접수·수납',way:-1}],doors=[[.4,0,w-2.4]];let x=0;for(const q of r){rooms.push({x,y:h-b,w:q.w,h:b,k:q.k,n:q.n,way:-1});doors.push([x+.4,h-b,1]);x+=q.w}doors.push([w-1.6,a,1.1]);return{rooms,doors,way:[w-1.8,1.5]}}
 const rooms=[],doors=[],deep=h>17,prog=deep?PROG[id]||PROG.opd:[[(h-C)/2,NEAR[id]||[W(),['desk','접수']],NEAR[id]?RE(id):[E(),W()]],'|',[(h-C)/2,FAR[id]||[E()],RE(id)]];
 const nb=prog.filter(q=>q!=='|').length,room=prog.filter(q=>q!=='|').reduce((a,q)=>a+q[0],0),k=(h-C*(prog.length-nb))/room;
 const lay=mx=>{const out=[];let y=0,bad=0;prog.forEach((b,i)=>{if(b==='|'){y+=C;return}const d=b[0]*k,last=i===prog.length-1,cut=!last,down=prog[i+1]==='|'||(prog[i-1]!=='|'&&i>0&&prog[i+1]==='|'),seg=cut?[[0,mx],[mx+C,w-mx-C]]:[[0,w]];
   const way=i===0?1:prog[i-1]==='|'?(i===prog.length-1?-1:-1):1;let pool=[...b[1]];
   const order=seg.map((s,j)=>j).sort((p,q)=>seg[q][1]-seg[p][1]);
   for(const j of order){const[a,L]=seg[j],r=fit(L,d,pool,b[2]);if(!r){bad+=L;out.push({x:a,y,w:L,h:d,k:'sh',n:'',way});continue}for(const q of r){const g=pool.findIndex(p=>p[0]===q.k&&p[1]===q.n);if(g>=0)pool.splice(g,1)}let x=a;for(const q of r){out.push({x,y,w:q.w,h:d,k:q.k,n:q.n,way});x+=q.w}}
   bad+=pool.length*.8;y+=d});return{out,bad}};
 let best=null;for(let i=0;i<=16;i++){const mx=w*(.3+.4*i/16)-C/2;const r=lay(mx),sc=r.bad+Math.abs(.3+.4*i/16-at)*2;if(!best||sc<best.sc)best={...r,sc,mx}}
 for(const r of best.out){rooms.push(r);if(r.k==='sh')continue;const dw=['mri','ct','or','angio','xr','resus','iso','bay','treat','endo','birth','dial'].includes(r.k)?1.4:1,open=r.k==='wait'||r.k==='ns',g=open?r.w-1:dw;doors.push([r.x+(open?.5:Math.min(r.w-g-.3,Math.max(.3,r.w*.24-g/2))),r.way>0?r.y+r.h:r.y,g])}
 return{rooms,doors,way:[best.mx,C]}}
export const SW=3,SL=8.2;
export function stairs(x,y,dn=1){const Y=(v,h=0)=>dn>0?y+v:y+SL-v-h,b=(a,v,w,h,c)=>`<rect class="${c}" x="${f(x+a)}" y="${f(Y(v,h))}" width="${f(w)}" height="${f(h)}"/>`,m=(a,v)=>`${f(x+a)} ${f(Y(v))}`,z=dn>0?1:0;let t='';
 for(let i=0;i<=11;i++){const v=1.5+i*.28;t+=`M${m(.2,v)}h1.2M${m(1.6,v)}h1.2`}
 return`<g class="ks">${b(0,0,SW,6,'a')}${b(0,6,SW,2.2,'v')}${b(0,6,.7,1.1,'s')}${b(0,7.1,.7,1.1,'s')}<path class="t" d="${t}"/>${b(1.4,1.5,.2,3.08,'w')}<path class="u" d="M${m(.8,4.44)}L${m(.8,.85)}L${m(2.2,.85)}L${m(2.2,4.3)}M${m(1.85,3.75)}L${m(2.2,4.3)}L${m(2.55,3.75)}"/><path class="g" d="M${m(1.75,6)}h1M${m(1.4,8.2)}h1.1"/><path class="o" d="M${m(2.75,6)}L${m(2.75,5)}A1 1 0 0 ${1-z} ${m(1.75,6)}M${m(2.5,8.2)}L${m(2.5,7.1)}A1.1 1.1 0 0 ${1-z} ${m(1.4,8.2)}"/></g>`}
export const cab=(x,y,w,h)=>`<path class="sl" d="M${f(x+.4)} ${f(y+.4)}L${f(x+w-.4)} ${f(y+h-.4)}M${f(x+w-.4)} ${f(y+.4)}L${f(x+.4)} ${f(y+h-.4)}"/>`;
export function art(id,x,y,w,h,flip,names){const p=plan(id,w,h),Y=(v,d=0)=>flip?y+h-v-d:y+v,o=[],e=[],t=[];
 for(const r of p.rooms){const q=[x+r.x,Y(r.y,r.h),r.w,r.h];o.push(box(...q,r.k==='sh'?'sh':r.k==='wait'?'wo':'r'));if(r.k!=='sh')e.push(furn(r.k,...q,flip?-r.way:r.way));if(names&&names.test(r.n)&&r.w>=r.n.length*1.15+.6)t.push([q[0]+r.w/2,(flip?-r.way:r.way)>0?q[1]+r.h-.95:q[1]+.95,r.n])}
 return{svg:o.join('')+e.join('')+`<path class="d" d="${p.doors.map(([a,b,c])=>`M${f(x+a)} ${f(Y(b))}h${f(c)}`).join('')}"/><path class="en" d="M${f(x+p.way[0]+.1)} ${f(Y(0))}h${f(p.way[1]-.2)}"/>`,names:t}}
