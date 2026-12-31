import {art,steps,cab} from './rooms.js?v=66e8cd7b';
const W=108,H=66,A=24,B1=27,B2=36,S=42,$=i=>document.getElementById(i),NS='http://www.w3.org/2000/svg',f=v=>+v.toFixed(2),rect=(x,y,w,h,c)=>`<rect class="${c}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/>`;
const D={er:['응급부','#ffb3a0','#ffd9cf'],im:['영상의학과','#b4c4f5','#dbe3fb'],lab:['진단검사의학과','#d3c3ec','#e9dff6'],en:['내시경부','#c3b4e6','#e2d8f4'],opd1:['외래진료부 1','#a5dece','#d2efe6'],opd2:['외래진료부 2','#93d3c0','#c8ebe0'],ph:['약제부','#f5d792','#fbecc8']};
const SET=[
 ['외래를 앞에','외래를 정문 쪽에 두고, 응급과 영상, 검사를 뒤쪽에 나란히 모읍니다.',[['er',28],['im',34],['en',22],['lab',24]],[['opd1',33],0,['opd2',33],['ph',24]],null,[33,18],36,18.5],
 ['중앙진료를 앞에','응급과 영상, 검사를 앞으로 옮기고, 외래는 조용한 뒤쪽에 모읍니다.',[['opd1',33],['opd2',33],['ph',20],['en',22]],[['er',28],['im',34],0,['lab',28]],null,[62,18],65,47.5],
 ['외래를 옆 동으로','외래를 오른쪽 한 동으로 떼고, 중앙진료는 왼쪽에 모아 가운데 길로 잇습니다.',[['er',34],['im',38]],[['lab',26],['en',24],['ph',22]],[['opd1',33],['opd2',33]],[72,12],49,18.5]];
const place=k=>{const[,,b,fr,sd,lb]=SET[k],o={};let x=0;for(const[d,w]of b){o[d]={x,y:0,w,h:A,flip:1};x+=w}x=0;for(const q of fr){if(!q){x+=lb[1];continue}o[q[0]]={x,y:S,w:q[1],h:H-S,flip:0};x+=q[1]}if(sd){let y=0;for(const[d,w]of sd){o[d]={x:84,y,w:24,h:w,turn:1};y+=w}}return o};
const svg=$('bid');
if(svg){
 const still=matchMedia('(prefers-reduced-motion:reduce)');let slim,cur=0,busy=0,timer=0,raf=0,auto=true,seen=false,G={},pos={};
 const floor=k=>{const[,,,,sd,lb,lx]=SET[k],R=sd?72:W,o=[rect(0,0,W,H,'bg'),rect(0,A,R,S-A,'st'),sd?rect(72,0,12,H,'st'):rect(lb[0],S,lb[1],H-S,'st')];
  const core=[[1,B1,5.4,8.2],[13,B1,3,4],[13,B1+4.2,3,4],[16.200,B1,3,4],[16.200,B1+4.200,3,4],[R-6.4,B1,5.4,8.2]];for(const a of[lx,lx+8.4])for(let i=0;i<3;i++)core.push([a,B1+i*2.8,3.6,2.6]);
  let gone=[[0,7.4],[12,20.2],[lx-1,lx+13],[R-7.4,R]].sort((a,b)=>a[0]-b[0]);for(let i=0;i<gone.length-1;i++){const a=gone[i][1]+2.4,b=gone[i+1][0]-2.4;if(b-a>6){o.push(rect(a,B1+.2,b-a,8,'gv'));for(let x=a+2.4;x<b-1.6;x+=5)o.push(`<circle class="tr" cx="${f(x)}" cy="${f(B1+(x%2>1?2.8:5.6))}" r="1.3"/>`)}}
  o.push(...core.map(q=>rect(...q,'co')+(q[2]>5?steps:cab)(...q)));
  const cx=lb[0]+lb[1]/2;o.push(rect(cx-2.6,sd?46:49,5.2,1.1,'fx'));if(sd)for(let y=6;y<40;y+=9)o.push(rect(77.6,y,.8,2.8,'fx'));else for(const s of[-1,1])for(let i=0;i<3;i++)o.push(rect(cx+s*6-1.3,54+i*2.4,2.6,.8,'fx'));for(let x=8;x<R-6;x+=9)o.push(rect(x,38.6,2.6,.7,'fx'));
  return o.join('')};
 const cols=k=>{const sd=SET[k][4],o=[],c=(x,y)=>o.push(rect(Math.min(W-.8,Math.max(0,x-.4)),Math.min(H-.8,Math.max(0,y-.4)),.8,.8,'cl'));for(let x=0;x<=(sd?72:W);x+=9)for(const y of[0,13,A,B2,S,53,H])c(x,y);if(sd)for(let y=0;y<=H;y+=8.25)for(const x of[84,95,108])c(x,y);return o.join('')};
 const gate=(x,y,t,c,side,z)=>{const w=t.length*z*.95+3;return side?`<g class="gt ${c}"><path d="M${x-5.4} ${y}h3.4"/><path class="ah" d="M${x-.9} ${y}l-2.6-1.7v3.4z"/><rect x="${x-5.4-w}" y="${y-z*.85}" width="${w}" height="${z*1.7}" rx="${z*.85}"/><text x="${x-5.4-w/2}" y="${y}" style="font-size:${z}px">${t}</text></g>`:`<g class="gt ${c}"><path d="M${x} ${y+5}v-2.6"/><path class="ah" d="M${x} ${y+.9}l-1.7 2.6h3.4z"/><rect x="${x-w/2}" y="${y+5}" width="${w}" height="${z*1.7}" rx="${z*.85}"/><text x="${x}" y="${y+5+z*.85}" style="font-size:${z}px">${t}</text></g>`};
 const put=(id,x,y,w,h,lift=0)=>{pos[id]=[x,y,w,h];const g=G[id];for(const e of[g.b,g.fr]){e.setAttribute('x',f(x));e.setAttribute('y',f(y));e.setAttribute('width',f(w));e.setAttribute('height',f(h))}g.g.classList.toggle('up',lift>.03);
  const n=D[id][0],z=Math.min(slim?4.6:2.6,(w-1.4)/(n.length*.93+.7)),pw=n.length*z*.93+z*.75,ph=z*1.68,cx=x+w/2,cy=y+h/2,[r,t]=g.t.children;r.setAttribute('x',f(cx-pw/2));r.setAttribute('y',f(cy-ph/2));r.setAttribute('width',f(pw));r.setAttribute('height',f(ph));t.setAttribute('x',f(cx));t.setAttribute('y',f(cy));t.style.fontSize=f(z)+'px'};
 const KEY=/^(MRI|CT|X선|소생실|진료구역|조제실|검사실|세척실)$/;
 const fill=k=>{const P=place(k);for(const id in P){const q=P[id],g=G[id],a=q.turn?art(id.slice(0,3)==='opd'?'opd':id,0,0,q.h,q.w,0,KEY):art(id.slice(0,3)==='opd'?'opd':id,q.x,q.y,q.w,q.h,q.flip,KEY),lab=[q.x+q.w/2,q.y+q.h/2],n=D[id][0].length*1.3+1.6;
   g.r.innerHTML=(q.turn?`<g transform="matrix(0 1 1 0 ${q.x} ${q.y})">${a.svg}</g>`:a.svg)+(slim?'':a.names.map(([x,y,t])=>q.turn?[q.x+y,q.y+x,t]:[x,y,t]).filter(([x,y,t])=>Math.abs(y-lab[1])>3||Math.abs(x-lab[0])>n+t.length*.7).map(([x,y,t])=>`<text class="nm" x="${f(x)}" y="${f(y)}">${t}</text>`).join(''))}};
 const say=k=>{$('bidSay').textContent=SET[k][1];[...$('bidTab').children].forEach((b,i)=>i<SET.length&&b.setAttribute('aria-pressed',i===k))};
 const ground=k=>{const lb=SET[k][5],z=slim?4.4:3;$('bidF').innerHTML=floor(k);$('bidC').innerHTML=cols(k)+rect(0,0,W,H,'ow')+`<path class="op" d="M${lb[0]+lb[1]/2-3} ${H}h6M0 ${SET[k][7]-2}v4"/>`+gate(lb[0]+lb[1]/2,H,'주출입구','bl',0,z)+gate(0,SET[k][7],'응급','rd',1,z)};
 const settle=k=>{const P=place(k);for(const i in P){$('bidT').append(G[i].t);put(i,P[i].x,P[i].y,P[i].w,P[i].h)}ground(k);fill(k);svg.classList.add('in');cur=k;say(k)};
 const draw=()=>{slim=innerWidth<821;svg.setAttribute('viewBox',slim?'-25 -2 135 84':'-20 -1 130 80');
  svg.innerHTML=`<g id="bidF"></g><g id="bidD"></g><g id="bidC"></g><g id="bidT"></g>`;G={};
  for(const id in D){const g=document.createElementNS(NS,'g'),t=document.createElementNS(NS,'g');g.setAttribute('class','dp');t.setAttribute('class','lb');g.style.setProperty('--a',D[id][1]);g.style.setProperty('--b',D[id][2]);g.innerHTML='<rect class="bx"/><g class="rs"></g><rect class="fr"/>';t.innerHTML=`<rect rx=".8"/><text>${D[id][0]}</text>`;$('bidD').append(g);$('bidT').append(t);G[id]={g,t,b:g.children[0],r:g.children[1],fr:g.children[2]}}settle(cur)};
 const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
 const go=k=>{if(k===cur&&!busy)return;cancelAnimationFrame(raf);clearTimeout(timer);cur=k;say(k);if(still.matches){busy=0;settle(k);return}
  busy=1;svg.classList.remove('in');const Z=place(k),ids=Object.keys(D),now={...pos},t0=performance.now()+260,du=820,gap=70;let half=false;ids.slice().reverse().forEach(i=>{$('bidD').append(G[i].g);G[i].g.append(G[i].t)});
  const end=t0+du+gap*ids.length,step=t=>{if(!half&&t>t0+300){half=true;ground(k)}ids.forEach((i,n)=>{const a=now[i],q=Z[i],z=[q.x,q.y,q.w,q.h],u=Math.min(1,Math.max(0,(t-t0-n*gap)/du)),e=ease(u),l=Math.sin(Math.PI*u),v=a.map((m,j)=>m+(z[j]-m)*e),g=l*1.2;put(i,v[0]-g,v[1]-g-l*4,v[2]+g*2,v[3]+g*2,l)});
   if(t<end)raf=requestAnimationFrame(step);else{busy=0;settle(k);next()}};raf=requestAnimationFrame(step)};
 const next=()=>{clearTimeout(timer);if(auto&&seen&&!busy&&!still.matches)timer=setTimeout(()=>go((cur+1)%SET.length),2700)};
 $('bidTab').innerHTML=SET.map(s=>`<button type="button">${s[0]}</button>`).join('')+'<button type="button" class="ap">멈춤</button>';
 const ap=$('bidTab').lastChild,play=v=>{auto=v;ap.textContent=v?'멈춤':'이어서 재생';v?next():clearTimeout(timer)};
 [...$('bidTab').children].forEach((b,i)=>b.onclick=b===ap?()=>play(!auto):()=>{play(false);go(i)});ap.hidden=still.matches;still.addEventListener('change',()=>{ap.hidden=still.matches;next()});
 draw();addEventListener('resize',()=>{if(slim!==innerWidth<821){cancelAnimationFrame(raf);busy=0;draw();next()}});
 new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;seen&&!busy?next():clearTimeout(timer)},{threshold:.3}).observe(svg);
 window.__bid={set:k=>{play(false);cancelAnimationFrame(raf);busy=0;settle(k)},go,place,SET};
}
