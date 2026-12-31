import {art,stairs,cab,SW,SL} from './rooms.js?v=e257fd55';
const VW=144,VH=102,B1=27,B2=36,$=i=>document.getElementById(i),NS='http://www.w3.org/2000/svg',f=v=>+v.toFixed(2),rect=(x,y,w,h,c)=>`<rect class="${c}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/>`;
const D={er:['응급부','#ffb3a0','#ffd9cf'],im:['영상의학과','#b4c4f5','#dbe3fb'],lab:['진단검사의학과','#d3c3ec','#e9dff6'],en:['내시경부','#c3b4e6','#e2d8f4'],opd1:['외래진료부 1','#a5dece','#d2efe6'],opd2:['외래진료부 2','#93d3c0','#c8ebe0'],ph:['약제부','#f5d792','#fbecc8'],ad:['원무부','#cfd6dd','#e6eaee']};
const SET=[
 {n:'가로로 넓은 대지',s:'길을 따라 길게 앉히고, 외래를 앞에, 응급과 영상을 뒤에 둡니다.',W:108,H:66,R:108,
  P:[[0,0],[108,0],[108,66],[80,66],[60,66],[40,66],[20,66],[0,66]],G:[[-9,-8],[117,-8],[117,75],[-9,75]],
  d:{er:[0,0,28,24,1],im:[28,0,34,24,1],en:[62,0,22,24,1],lab:[84,0,24,24,1],opd1:[0,42,33,24],ad:[51,42,12,24,0,1],opd2:[63,42,25,24],ph:[88,42,20,24]},
  st:[[0,24,108,3],[0,36,108,6],[33,42,18,24]],lx:38,bx:9,main:[42,66],er:[0,18.5],lb:[42,49,57],c:[[9,0,108,[0,24,36,42,66]]]},
 {n:'안으로 깊은 대지',s:'앞은 좁고 안이 깊어 네모나게 모읍니다. 정문에서 가운데 길로 곧장 들어갑니다.',W:72,H:82,R:72,
  P:[[0,0],[72,0],[72,82],[55,82],[42,82],[28,82],[14,82],[0,82]],G:[[-12,-7],[82,-7],[82,90],[-12,90]],
  d:{im:[0,0,38,24,1],er:[38,0,34,24,1],lab:[0,42,30,24],en:[42,42,30,24],opd1:[0,69,19,13],ad:[19,69,11,13,1,1],opd2:[42,69,17,13],ph:[59,69,13,13]},
  st:[[0,24,72,3],[0,36,72,6],[30,42,12,40],[0,66,72,3]],lx:30,bx:50,main:[36,82],er:[72,18.5],lb:[36,47,56],c:[[9,0,72,[0,24,36,42,66,82]]]},
 {n:'길모퉁이 대지',s:'두 길을 따라 ㄱ자로 앉힙니다. 외래를 옆 동으로 빼고 안쪽에 마당을 둡니다.',W:104,H:86,R:104,
  P:[[0,0],[104,0],[104,44],[70,44],[70,55],[31,55],[31,86],[0,86]],G:[[-10,-7],[112,-7],[112,93],[-10,93]],
  d:{er:[0,0,28,24,1],im:[28,0,34,24,1],en:[62,0,20,24,1],lab:[82,0,22,24,1],opd1:[0,44,14,42,1,1],ph:[17,44,14,14,0,1],opd2:[17,58,14,28,0,1],ad:[58,44,12,11,0,1]},
  st:[[0,24,104,3],[0,36,104,8],[14,44,3,42],[31,44,27,11]],lx:52,bx:9,sx:[[14,77.8,-1]],main:[44.5,55],er:[0,18.5],lb:[44.5,46,49],c:[[8,0,104,[0,24,36]],[8,0,8,[44]],[8,32,104,[44]],[9,31,70,[55]],[31,0,31,[60.8,69.2,77.6,86]]]},
 {n:'앞마당이 있는 대지',s:'외래를 양쪽 날개로 나누고, 그 사이 앞마당에서 로비로 들어옵니다.',W:96,H:66,R:96,
  P:[[0,0],[96,0],[96,66],[72,66],[72,54],[24,54],[24,66],[0,66]],G:[[-10,-8],[108,-8],[104,76],[-10,76]],
  d:{lab:[0,0,20,24,1],en:[20,0,20,24,1],im:[40,0,30,24,1],er:[70,0,26,24,1],opd1:[0,42,24,24],ph:[24,42,14,12],ad:[60,42,12,12,0,1],opd2:[72,42,24,24]},
  st:[[0,24,96,3],[0,36,96,6],[38,42,22,12]],lx:49,bx:74,main:[49,54],er:[96,18.5],lb:[49,44.5,47.2],c:[[8,0,96,[0,24,36,42]],[8,24,72,[54]],[24,0,24,[66]],[24,72,96,[66]]]}];
const org=k=>[(VW-SET[k].W)/2,(VH-SET[k].H)/2-2];
const place=k=>{const[ox,oy]=org(k),o={};for(const i in SET[k].d){const[x,y,w,h,flip,turn]=SET[k].d[i];o[i]={x:x+ox,y:y+oy,w,h,flip,turn}}return o};
const svg=$('bid');
if(svg){
 const still=matchMedia('(prefers-reduced-motion:reduce)');let slim,cur=0,busy=0,timer=0,raf=0,auto=true,seen=false,G={},pos={};
 const poly=(q,[ox,oy])=>q.map(([x,y])=>[x+ox,y+oy]),line=q=>'M'+q.map(p=>p.map(f).join(' ')).join('L')+'z';
 const floor=k=>{const{R,st:hall,lx,bx,sx=[],lb}=SET[k],o=hall.map(q=>rect(...q,'st'));
  const top=B2-SL,lift=[];for(const a of[lx,lx+6.8])for(let i=0;i<3;i++)lift.push([a,B1+.3+i*2.8,2.6,2.8]);for(const a of[bx+SW,bx+9])for(let i=0;i<2;i++)lift.push([a,B1+.3+i*4.2,2.6,4.2]);
  const gone=[[0,SW],[bx,bx+11.6],[lx-SW,lx+9.4],[R-SW,R]].sort((a,b)=>a[0]-b[0]);for(let i=0;i<gone.length-1;i++){const a=gone[i][1]+2.4,b=gone[i+1][0]-2.4;if(b-a>5){o.push(rect(a,B1+.4,b-a,8.2,'gv'));const n=Math.max(1,Math.floor((b-a)/5));for(let j=0;j<n;j++)o.push(`<circle class="tr" cx="${f(a+(b-a)*(j+.5)/n)}" cy="${f(B1+(j%2?3:6))}" r="1.3"/>`)}}
  o.push(rect(lx+2.6,B1,4.2,9,'ha'),rect(bx+5.6,B1,3.4,9,'ha'),...[lx,lx+6.8,bx+SW,bx+9].map(x=>rect(x,B1,2.6,9,'sh')),...lift.map(q=>rect(...q,'co')+cab(...q)),...[0,lx-SW,bx,R-SW].map(x=>rect(x,B1,SW,top-B1,'sh')+stairs(x,top)),...sx.map(q=>stairs(...q)));
  if(lb){const[cx,a,b]=lb;o.push(rect(cx-2.6,a,5.2,1.1,'fx'));if(b<90)for(const s of[-1,1])for(let i=0;i<3;i++)o.push(rect(cx+s*4.4-1.2,b+i*2.4,2.4,.8,'fx'));else for(const s of[-1,1])for(let i=0;i<2;i++)o.push(rect(cx+s*11-1.3,46+i*2.6,2.6,.8,'fx'))}
  for(let x=8;x<R-6;x+=9)o.push(rect(x,38.6,2.6,.7,'fx'));return o.join('')};
 const cols=k=>{const o=[];for(const[d,a,b,ys]of SET[k].c)for(let x=a;x<=b;x+=d)for(const y of ys){const{lx,bx,st}=SET[k],lb=st.find(q=>q[2]<40&&q[3]>10&&q[1]>=42),clear=lb&&x>lb[0]+.5&&x<lb[0]+lb[2]-.5&&y>=lb[1]&&y<lb[1]+lb[3]||[[lx+2.6,4.2],[bx+5.6,3.4],[0,3],[lx-3,3],[bx,3]].some(([u,w])=>x>u+.5&&x<u+w+.1&&(y===24||y===36));if(clear)continue;const e=v=>Math.min(b-.8,Math.max(a,v-.4));o.push(rect(e(x),Math.min(SET[k].H-.8,Math.max(0,y-.4)),.8,.8,'cl'))}return o.join('')};
 const mass=(p,g)=>{$('bidS').setAttribute('d',line(g));$('bidB').setAttribute('d',line(p));$('bidO').setAttribute('d',line(p));now2=[p,g]};let now2;
 const shape=k=>[poly(SET[k].P,org(k)),poly(SET[k].G,org(k))];
 const gate=(x,y,t,c,side,z)=>{const w=t.length*z*.95+3;return side>1?`<g class="gt ${c}"><path d="M${x+5.4} ${y}h-3.4"/><path class="ah" d="M${x+.9} ${y}l2.6-1.7v3.4z"/><rect x="${x+5.4}" y="${y-z*.85}" width="${w}" height="${z*1.7}" rx="${z*.85}"/><text x="${x+5.4+w/2}" y="${y}" style="font-size:${z}px">${t}</text></g>`:side?`<g class="gt ${c}"><path d="M${x-5.4} ${y}h3.4"/><path class="ah" d="M${x-.9} ${y}l-2.6-1.7v3.4z"/><rect x="${x-5.4-w}" y="${y-z*.85}" width="${w}" height="${z*1.7}" rx="${z*.85}"/><text x="${x-5.4-w/2}" y="${y}" style="font-size:${z}px">${t}</text></g>`:`<g class="gt ${c}"><path d="M${x} ${y+5}v-2.6"/><path class="ah" d="M${x} ${y+.9}l-1.7 2.6h3.4z"/><rect x="${x-w/2}" y="${y+5}" width="${w}" height="${z*1.7}" rx="${z*.85}"/><text x="${x}" y="${y+5+z*.85}" style="font-size:${z}px">${t}</text></g>`};
 const put=(id,x,y,w,h,lift=0)=>{pos[id]=[x,y,w,h];const g=G[id];for(const e of[g.b,g.fr]){e.setAttribute('x',f(x));e.setAttribute('y',f(y));e.setAttribute('width',f(w));e.setAttribute('height',f(h))}g.g.classList.toggle('up',lift>.03);
  const n=D[id][0],mx=slim?4.6:2.6,fz=q=>Math.min(mx,(w-1.4)/(Math.max(...q.map(v=>v.length))*.93+.7)),cut=n.startsWith('외래')?2:4,L=n.length>4&&fz([n])<mx*.72?[n.slice(0,cut),n.slice(cut)]:[n],z=Math.max(slim?3:0,fz(L)),pw=Math.max(...L.map(v=>v.length))*z*.93+z*.75,ph=L.length*z*1.18+z*.5,cx=x+w/2,cy=y+h/2;
  if(g.k!==L.length){g.k=L.length;g.t.innerHTML='<rect rx=".8"/>'+L.map(v=>`<text>${v}</text>`).join('')}const[r,...tx]=g.t.children;r.setAttribute('x',f(cx-pw/2));r.setAttribute('y',f(cy-ph/2));r.setAttribute('width',f(pw));r.setAttribute('height',f(ph));tx.forEach((t,i)=>{t.setAttribute('x',f(cx));t.setAttribute('y',f(cy+(i-(L.length-1)/2)*z*1.18));t.style.fontSize=f(z)+'px'})};
 const KEY=/^(MRI|CT|X선|소생실|진료구역|조제실|검사실|세척실|접수·수납|사무실)$/;
 const fill=k=>{const P=place(k);for(const id in P){const q=P[id],g=G[id],a=q.turn?art(id.slice(0,3)==='opd'?'opd':id,0,0,q.h,q.w,q.flip,KEY):art(id.slice(0,3)==='opd'?'opd':id,q.x,q.y,q.w,q.h,q.flip,KEY),lab=[q.x+q.w/2,q.y+q.h/2],n=D[id][0].length*1.3+1.6;
   g.r.innerHTML=(q.turn?`<g transform="matrix(0 1 1 0 ${q.x} ${q.y})">${a.svg}</g>`:a.svg)+(slim?'':a.names.map(([x,y,t])=>q.turn?[q.x+y,q.y+x,t]:[x,y,t]).filter(([x,y,t])=>Math.abs(y-lab[1])>3||Math.abs(x-lab[0])>n+t.length*.7).map(([x,y,t])=>`<text class="nm" x="${f(x)}" y="${f(y)}">${t}</text>`).join(''))}};
 const say=k=>{$('bidSay').textContent=SET[k].s;[...$('bidTab').children].forEach((b,i)=>i<SET.length&&b.setAttribute('aria-pressed',i===k))};
 const ground=k=>{const{main:m,er:e,W}=SET[k],z=slim?4.2:3,t=`transform="translate(${org(k).map(f)})"`;$('bidF').innerHTML=`<g ${t}>${floor(k)}</g>`;$('bidC').innerHTML=`<g ${t}>${cols(k)}<path class="op" d="M${m[0]-3} ${m[1]}h6M${e[0]} ${e[1]-2}v4"/>${gate(m[0],m[1],'주출입구','bl',0,z)}${gate(e[0],e[1],'응급','rd',e[0]?2:1,z)}</g>`};
 const settle=k=>{const P=place(k);for(const i in P){$('bidT').append(G[i].t);put(i,P[i].x,P[i].y,P[i].w,P[i].h)}mass(...shape(k));ground(k);fill(k);svg.classList.add('in');cur=k;say(k)};
 const draw=()=>{slim=innerWidth<821;svg.setAttribute('viewBox',`0 0 ${VW} ${VH}`);
  svg.innerHTML=`<path id="bidS"/><path id="bidB" class="bg"/><g id="bidF"></g><g id="bidD"></g><path id="bidO" class="ow"/><g id="bidC"></g><g id="bidT"></g>`;G={};
  for(const id in D){const g=document.createElementNS(NS,'g'),t=document.createElementNS(NS,'g');g.setAttribute('class','dp');t.setAttribute('class','lb');g.style.setProperty('--a',D[id][1]);g.style.setProperty('--b',D[id][2]);g.innerHTML='<rect class="bx"/><rect class="fr"/><g class="rs"></g>';t.innerHTML=`<rect rx=".8"/><text>${D[id][0]}</text>`;$('bidD').append(g);$('bidT').append(t);G[id]={g,t,b:g.children[0],r:g.children[2],fr:g.children[1]}}settle(cur)};
 const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
 const go=k=>{if(k===cur&&!busy)return;cancelAnimationFrame(raf);clearTimeout(timer);cur=k;say(k);if(still.matches){busy=0;settle(k);return}
  busy=1;svg.classList.remove('in');const Z=place(k),ids=Object.keys(D),now={...pos},M0=now2,M1=shape(k),t0=performance.now()+260,du=820,gap=70;ids.slice().reverse().forEach(i=>{$('bidD').append(G[i].g);G[i].g.append(G[i].t)});
  const end=t0+du+gap*ids.length,step=t=>{const u0=ease(Math.min(1,Math.max(0,(t-t0)/(du+200))));mass(...M0.map((q,a)=>q.map((p,b)=>p.map((v,c)=>v+(M1[a][b][c]-v)*u0))));ids.forEach((i,n)=>{const a=now[i],q=Z[i],z=[q.x,q.y,q.w,q.h],u=Math.min(1,Math.max(0,(t-t0-n*gap)/du)),e=ease(u),l=Math.sin(Math.PI*u),v=a.map((m,j)=>m+(z[j]-m)*e),g=l*1.2;put(i,v[0]-g,v[1]-g-l*4,v[2]+g*2,v[3]+g*2,l)});
   if(t<end)raf=requestAnimationFrame(step);else{busy=0;settle(k);next()}};raf=requestAnimationFrame(step)};
 const next=()=>{clearTimeout(timer);if(auto&&seen&&!busy&&!still.matches)timer=setTimeout(()=>go((cur+1)%SET.length),2700)};
 $('bidTab').innerHTML=SET.map(s=>`<button type="button">${s.n}</button>`).join('')+'<button type="button" class="ap">멈춤</button>';
 const ap=$('bidTab').lastChild,play=v=>{auto=v;ap.textContent=v?'멈춤':'이어서 재생';v?next():clearTimeout(timer)};
 [...$('bidTab').children].forEach((b,i)=>b.onclick=b===ap?()=>play(!auto):()=>{play(false);go(i)});ap.hidden=still.matches;still.addEventListener('change',()=>{ap.hidden=still.matches;next()});
 draw();addEventListener('resize',()=>{if(slim!==innerWidth<821){cancelAnimationFrame(raf);busy=0;draw();next()}});
 new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;seen&&!busy?next():clearTimeout(timer)},{threshold:.3}).observe(svg);
 window.__bid={set:k=>{play(false);cancelAnimationFrame(raf);busy=0;settle(k)},go,place,SET};
}
