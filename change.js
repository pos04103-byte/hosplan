const W=90,H=54,F=12,S1=15.5,C1=27,B=30,LB=[28,46],$=i=>document.getElementById(i),NS='http://www.w3.org/2000/svg';
const D={er:['응급부','응급부','e',5],im:['영상의학과','영상\n의학과','m',6],lab:['진단검사의학과','진단검사\n의학과','p',5.4],en:['내시경부','내시경부','p',4],hd:['인공신장부','인공\n신장부','p',6],re:['재활치료부','재활\n치료부','p',7],hc:['건강검진부','건강\n검진부','o',3.6],
 im1:['내과','내과','o',3.4],os:['정형외과','정형\n외과','o',3.6],ey:['안과','안과','o',3.2],en1:['이비인후과','이비인\n후과','o',3.2],sk:['피부과','피부과','o',3.2],ph:['약제부','약제부','s',5],cs:['중앙공급부','중앙\n공급부','s',6.5],of:['원무','원무','a',4],mr:['의무기록실','의무\n기록실','a',6]};
const HUE={e:['#ffb3a0','#ffd9cf'],m:['#b4c4f5','#dbe3fb'],p:['#d3c3ec','#e9dff6'],o:['#a5dece','#d2efe6'],s:['#f5d792','#fbecc8'],a:['#cfd6dd','#e6eaee']};
const SET=[
 ['지금','지금 쓰는 1층과 2층입니다.',[[['ph',16],['of',12]],[['im1',22],['os',22]],[['cs',14],['lab',22],['im',28],['er',26]],[['ey',14],['en1',14]],[['sk',14],['hc',30]],[['mr',20],['re',26],['en',20],['hd',24]]]],
 ['변경안 1','건강검진부와 재활치료부를 1층으로 내리고, 내과와 진단검사의학과를 2층으로 올립니다.',[[['hc',28]],[['of',14],['ph',14],['os',16]],[['re',36],['im',28],['er',26]],[['ey',14],['en1',14]],[['sk',14],['im1',30]],[['mr',14],['cs',14],['lab',22],['en',20],['hd',20]]]],
 ['변경안 2','건강검진부를 2층 내시경부 옆에 두고, 내과를 1층 로비 옆으로 옮깁니다.',[[['im1',28]],[['of',14],['ph',14],['os',16]],[['cs',14],['lab',22],['im',28],['er',26]],[['ey',14],['en1',14]],[['sk',14],['re',18],['mr',12]],[['hc',36],['en',24],['hd',30]]]],
 ['변경안 3','재활치료부와 정형외과를 1층 앞쪽에 모으고, 내과를 2층으로 옮깁니다.',[[['re',28]],[['of',14],['os',16],['ph',14]],[['cs',14],['lab',22],['im',28],['er',26]],[['ey',14],['en1',14]],[['sk',14],['im1',30]],[['mr',20],['hc',26],['en',20],['hd',24]]]],
];
const ROW=[[0,0,0],[0,46,0],[0,0,1],[1,0,0],[1,46,0],[1,0,1]];
const place=k=>{const o={};SET[k][2].forEach((r,i)=>{let x=ROW[i][1];for(const[d,w]of r){o[d]={f:ROW[i][0],x,y:ROW[i][2]?B:0,w,h:ROW[i][2]?H-B:F};x+=w}});return o};
const f=v=>+v.toFixed(2),rect=(x,y,w,h,c)=>`<rect class="${c}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/>`;
const DEEP={er:[.2,.3,.22,.28],im:[.24,.36,0,.4],lab:[.2,.45,0,.35],en:[.24,.26,.26,.24],hd:[.22,.46,0,.32],re:[.2,.42,0,.38],hc:[.23,.25,.25,.27],cs:[.2,.44,0,.36],mr:[.24,.4,0,.36]};
let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;

function rooms(id,q){
 seed=[...id].reduce((a,c)=>a*31+c.charCodeAt(0),7)%99991+q.w*13+q.f*7;const u=D[id][3],o=[],dr=[],c=2.2,back=q.y>0,mx=q.x+q.w*(.36+rnd()*.28)-c/2;
 const band=(y,h,door,k=1,cut=true)=>{for(const[a,b]of cut?[[q.x,mx],[mx+c,q.x+q.w]]:[[q.x,q.x+q.w]]){const n=Math.max(1,Math.round((b-a)/(u*k))),ws=Array.from({length:n},()=>.82+rnd()*.36),s=ws.reduce((x,y)=>x+y,0);let x=a;for(const v of ws){const w=v/s*(b-a);o.push(rect(x,y,w,h,'r'));const t=x+w*(.3+rnd()*.4)-.6,yy=door>0?y+h:y;dr.push(`M${f(t)} ${f(yy)}h1.2`);x+=w}}};
 if(back){const[a,b,d,e]=DEEP[id]||[.25,.25,.25,.25],t=q.h-c*2;let y=q.y;band(y,t*a,1);y+=t*a+c;band(y,t*b,-1,1.1);y+=t*b;if(d)band(y,t*d,1,1.1);y+=t*d+c;band(y,t*e,-1,1.35,false)}
 else{const h=(q.h-c)/2;band(0,h,1,1,false);band(h+c,h,-1)}
 const en=back?q.y:q.y+q.h;return o.join('')+`<path class="d" d="${dr.join('')}"/><path class="en" d="M${f(mx+.1)} ${en}h${c-.2}"/>`}

function base(fl){const o=[rect(0,0,W,H,'bg'),rect(0,F,W,S1-F,'st'),rect(LB[0],0,LB[1]-LB[0],S1,'st'),rect(LB[0],S1,LB[1]-LB[0],C1-S1,'st')];
 if(fl)o.push(rect(LB[0]+1.6,1.6,LB[1]-LB[0]-3.2,F-2.4,'vo'),`<path class="vx" d="M${LB[0]+1.6} 1.6L${LB[1]-1.6} ${F-.8}M${LB[1]-1.6} 1.6L${LB[0]+1.6} ${F-.8}"/>`);
 o.push(rect(9,S1+.8,8.5,C1-S1-1.6,'gd'),rect(56,S1+.8,8.5,C1-S1-1.6,'gd'),rect(72.500,S1+.8,8.5,C1-S1-1.6,'gd'));
 for(const[x,y,w,h]of[[1,S1+1,6.4,4],[1,S1+6.2,6.4,4.3],[19,S1+1,3.6,9.5],[23.200,S1+1,3.600,4.500],[23.200,S1+6,3.600,4.500],[33,S1+2.2,3.700,3.200],[37.300,S1+2.2,3.700,3.200],[33,S1+5.700,3.700,3.200],[37.300,S1+5.700,3.700,3.200],[47.500,S1+1,3.6,9.5],[51.700,S1+1,2.8,9.5],[66.200,S1+1,4.6,4.500],[66.200,S1+6,4.600,4.500],[82.600,S1+1,6.4,4],[82.600,S1+6.2,6.4,4.3]])o.push(rect(x,y,w,h,'co'));
 return o.join('')}
const cols=()=>{let s='';for(let i=0;i<=10;i++)for(const y of[0,F,B,42,H])s+=rect(Math.min(W-.9,Math.max(0,i*9-.45)),Math.min(H-.9,Math.max(0,y-.45)),.9,.9,'cl');return s};
const MY=-7.6;
const gate=(x,y,t,c,side,z=3.1)=>{const w=t.length*z*.95+3;return side?`<g class="gt ${c}"><path d="M${x+5.4} ${y}h-3.4"/><path class="ah" d="M${x+.9} ${y}l2.6-1.7v3.4z"/><rect x="${x+5.4}" y="${y-2.6}" width="${w}" height="5.2" rx="2.6"/><text x="${x+5.4+w/2}" y="${y}" style="font-size:${z}px">${t}</text></g>`:`<g class="gt ${c}"><path d="M${x} ${MY+2.5}V-3"/><path class="ah" d="M${x} -.9l-1.700-2.600h3.400z"/><rect x="${x-w/2}" y="${MY-2.7}" width="${w}" height="5.200" rx="2.600"/><text x="${x}" y="${MY}" style="font-size:${z}px">${t}</text></g>`};

const svg=$('chg'),root=$('modeB');
if(svg){
 const still=matchMedia('(prefers-reduced-motion:reduce)');let off,tall,cur=0,to=0,busy=0,timer=0,auto=true,seen=false,raf=0,G={},base0=0,pos={};
 const put=(id,x,y,w,h,lift=0)=>{pos[id]=[x,y,w,h];const g=G[id],t=g.t;g.b.setAttribute('x',f(x));g.b.setAttribute('y',f(y));g.b.setAttribute('width',f(w));g.b.setAttribute('height',f(h));g.g.classList.toggle('up',lift>.03);
  const max=tall?4.2:3,one=D[id][0].length,two=D[id][1].split('\n'),s1=Math.min(max,(w-2.2)/(one*.93+.7)),L=s1<max*.92&&two.length>1?two:[D[id][0]],n=Math.max(...L.map(v=>v.length)),z=Math.min(max,(w-1.6)/(n*.93+.6)),pw=n*z*.93+z*.75,ph=L.length*z*1.18+z*.5;
  if(g.k!==L.length){g.k=L.length;t.innerHTML='<rect rx=".8"/>'+L.map(v=>`<text>${v}</text>`).join('')}
  const cx=x+w/2,cy=y+h/2,[r,...tx]=t.children;r.setAttribute('x',f(cx-pw/2));r.setAttribute('y',f(cy-ph/2));r.setAttribute('width',f(pw));r.setAttribute('height',f(ph));tx.forEach((e,i)=>{e.setAttribute('x',f(cx));e.setAttribute('y',f(cy+(i-(L.length-1)/2)*z*1.18));e.style.fontSize=f(z)+'px'})};
 const abs=q=>[q.x+off[q.f][0],q.y+off[q.f][1],q.w,q.h];
 const fill=(k,from)=>{const P=place(k),O=from===undefined?null:place(from);for(const id in P){const q=P[id],g=G[id],[x,y]=off[q.f],o=O&&O[id];g.r.innerHTML=rooms(id,q);g.r.setAttribute('transform',`translate(${x} ${y})`);const mv=o&&(o.f!==q.f||Math.abs(o.x+o.w/2-q.x-q.w/2)>3);g.g.classList.toggle('new',!!mv);if(mv)$('chgD').append(g.g)}};
 const say=k=>{$('chgSay').textContent=SET[k][1];[...$('chgTab').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===k))};
 const draw=()=>{tall=innerWidth<821;off=tall?[[0,72],[0,0]]:[[0,0],[W+17,0]];svg.setAttribute('viewBox',tall?'-1.5 -13 107 142':`-1 -13 ${W*2+19} 69`);
  const fl=n=>`<g transform="translate(${off[n]})">${base(n)}<g class="ti"><text x="0" y="${MY}">${n+1}층</text></g>${n?'':gate(40.5,0,'주출입구','bl',0,tall?4:3.1)}${n?'':gate(W,B+6,'응급','rd',1,tall?3.8:3.1)}</g>`;
  const top=n=>`<g transform="translate(${off[n]})">${cols()}${rect(0,0,W,H,'ow')}${n?'':`<path class="op" d="M37.6 0h5.8M${W} ${B+4}v4"/>`}</g>`;
  svg.innerHTML=fl(0)+fl(1)+'<g id="chgD"></g>'+top(0)+top(1)+'<g id="chgT"></g>';G={};
  for(const id in D){const g=document.createElementNS(NS,'g'),t=document.createElementNS(NS,'g');g.setAttribute('class','dp');t.setAttribute('class','lb');g.style.setProperty('--a',HUE[D[id][2]][0]);g.style.setProperty('--b',HUE[D[id][2]][1]);g.innerHTML='<rect class="bx"/><g class="rs"></g><rect class="fr"/>';$('chgD').append(g);$('chgT').append(t);G[id]={g,t,b:g.children[0],r:g.children[1],fr:g.children[2]}}
  settle(cur)};
 const frame=(id,q)=>{const[x,y,w,h]=abs(q),r=G[id].fr;[['x',x],['y',y],['width',w],['height',h]].forEach(([k,v])=>r.setAttribute(k,f(v)))};
 const settle=(k,from)=>{const P=place(k);for(const i in G)$('chgT').append(G[i].t);for(const id in P){put(id,...abs(P[id]));frame(id,P[id])}fill(k,from);svg.classList.add('in');cur=base0=k;say(k)};
 const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
 const go=k=>{if(k===cur&&!busy)return;cancelAnimationFrame(raf);clearTimeout(timer);const from=base0,A=place(cur),Z=place(k),now={...pos};cur=k;say(k);
  if(still.matches){busy=0;settle(k,from);return}
  busy=1;svg.classList.remove('in');for(const id in G)G[id].g.classList.remove('new');
  const ids=Object.keys(D),df=i=>Math.hypot(...abs(Z[i]).map((v,n)=>v-now[i][n]))>.1,mv=ids.filter(i=>A[i].f!==Z[i].f).concat(ids.filter(i=>A[i].f===Z[i].f&&df(i))),t0=performance.now()+260,du=720,gap=55;
  mv.slice().reverse().forEach(i=>{$('chgD').append(G[i].g)});for(const i of ids)G[i].g.append(G[i].t);
  const st=Object.fromEntries(ids.map(i=>[i,mv.includes(i)?mv.indexOf(i)*gap:0])),end=t0+du+gap*mv.length;
  const step=t=>{for(const i of ids){const a=now[i],z=abs(Z[i]),u=Math.min(1,Math.max(0,(t-t0-st[i])/du)),e=ease(u),far=A[i].f!==Z[i].f,l=Math.sin(Math.PI*u)*(far?1:.35),v=a.map((q,n)=>q+(z[n]-q)*e);
    if(far){if(tall)v[0]+=l*(i.length%2?7:-7);else v[1]-=l*13*(Z[i].y||A[i].y?1:.6)}const g=l*1.1;put(i,v[0]-g,v[1]-g,v[2]+g*2,v[3]+g*2,l)}
   if(t<end)raf=requestAnimationFrame(step);else{busy=0;settle(k,from);next()}};raf=requestAnimationFrame(step)};
 const next=()=>{clearTimeout(timer);if(auto&&seen&&!busy&&!still.matches)timer=setTimeout(()=>go((cur+1)%SET.length),cur?2300:1900)};
 $('chgTab').innerHTML=SET.map(s=>`<button type="button">${s[0]}</button>`).join('')+'<button type="button" class="ap" aria-pressed="false">멈춤</button>';
 const ap=$('chgTab').lastChild,play=v=>{auto=v;ap.textContent=v?'멈춤':'이어서 재생';v?next():clearTimeout(timer)};
 [...$('chgTab').children].forEach((b,i)=>b.onclick=b===ap?()=>play(!auto):()=>{play(false);go(i)});ap.hidden=still.matches;still.addEventListener('change',()=>{ap.hidden=still.matches;next()});
 draw();addEventListener('resize',()=>{if(tall!==innerWidth<821){cancelAnimationFrame(raf);busy=0;draw();next()}});
 new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;seen&&!busy?next():clearTimeout(timer)},{threshold:.3}).observe(svg);
 window.__chg={set:k=>{play(false);cancelAnimationFrame(raf);busy=0;settle(k,cur)},go,SET,D,place};
}
