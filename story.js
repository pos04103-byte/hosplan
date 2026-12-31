import {createHospital,DEPTS,HUE} from './hospital.js?v=6293ae53';
import {BAY} from './plan.js?v=6293ae53';
import {floorplan,flows} from './floorplan.js?v=6293ae53';
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
const box=$('hero'),stage=$('stage'),says=[...document.querySelectorAll('.say')];
let h;try{h=createHospital(stage,{small:innerWidth<821,still})}catch(e){console.warn(e);stage.remove()}
if(h){
 const slim=()=>innerWidth<821;
 const V={dept:[.62,.5,980,0,30,2,.09,-.05],home:[.62,.42,840,0,10,4,.07,-.05],plan:[0,1.5702,735,0,0,8,.035,-.045]},
  VM={dept:[.62,.52,2050,0,26,0,0,-.12],home:[.62,.5,1900,0,14,4,0,-.1],plan:[0,1.5702,1700,0,0,0,0,-.12]};
 const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
 const sheet=$('sheet');let sheetKey='',s=0,turn=0,mode='',hover=-1,run=false,last=0,vis=true;
 const END=.7,prog=()=>END*(still?1:cl(-box.getBoundingClientRect().top/(box.offsetHeight-innerHeight)));
 const sheetTo=o=>{sheet.style.opacity=o;if(o<.004)return;const P=h.plan(),k=P.key+[...h.state.on].join();if(k!==sheetKey){sheetKey=k;sheet.setAttribute('viewBox',`-1 -32 ${P.L*BAY+2} 64`);sheet.innerHTML=floorplan(P.L,P.floors[0],{u:slim()?4.6:2.05,quiet:1,over:flows(P.L,P.floors[0])});sheet.classList.toggle('slim',slim())}
  const[a,b]=h.proj(-53.8,-32),[c,d]=h.proj(-52.8+P.L*BAY+1,32);Object.assign(sheet.style,{left:a+'px',top:b+'px',width:c-a+'px',height:d-b+'px'})};
 const scene=()=>{const K=slim()?VM:V,a=sm(.14,.32,s),b=sm(.5,.62,s);let v=lerp(K.dept,K.home,a);v=lerp(v,K.plan,b);
  const free=b>0?0:1;Object.assign(h.view,{az:v[0]+turn*free,el:v[1],dist:v[2],tx:v[3],ty:v[4],tz:v[5],ox:v[6],oy:v[7]});
  h.state.loose=1-sm(.13,.29,s);h.state.clad=sm(.24,.42,s);h.state.site=sm(.1,.18,s)*(1-sm(.42,.47,s));h.state.only=sm(.47,.6,s);
  const on=s<.13?0:s>.27&&s<.46?1:s>.58&&s<.75?2:-1;says.forEach((e,i)=>e.classList.toggle('on',i===on));sheetTo(sm(.6,.645,s));mode=s<.33?'loose':s>.61?'plan':''};
 const names=$('names');names.innerHTML=DEPTS.map(d=>`<span style="--c:${HUE[d.kind]}">${d.name}</span>`).join('');const tags=[...names.children];
 const keep=tags.map(()=>null);
 const NUDGE=[];for(let a=-120;a<=120;a+=20)for(let b=-60;b<=60;b+=15)NUDGE.push([a,b]);NUDGE.sort((p,q)=>Math.hypot(p[0],p[1]*1.6)-Math.hypot(q[0],q[1]*1.6));
 const label=()=>{const all=mode==='loose',used=[],W=stage.clientWidth;const gone=mode==='loose'?1-sm(.2,.29,s):1,live=new Set;tags.forEach(t=>t.hidden=true);if(!all&&hover<0){keep.fill(null);return}
  const L=h.parts().filter(p=>p.dept&&typeof p.dept.id==='number'&&(all||p.dept.id===hover)&&(p.level>0||h.state.open>.8)&&(mode!=='plan'||p.level===1)).sort((a,b)=>(b.dept.id===hover)-(a.dept.id===hover)||b.dept.w-a.dept.w);
  for(const p of L){const t=tags[p.dept.id];t.hidden=false;const[x,y]=h.at(p,3),w=t.offsetWidth,id=p.dept.id,k=keep[id],free=([a,b])=>{const q=[x-w/2+a,y-13+b,x+w/2+a,y+13+b];return q[0]>=6&&q[2]<=W&&!used.some(u=>q[0]<u[2]+4&&q[2]>u[0]-4&&q[1]<u[3]+3&&q[3]>u[1]-3)},n=k&&free(k.to)?k.to:NUDGE.find(free),vis=(p.dept.id===hover&&!all?1:gone)*sm(.12,.6,p.a??1);if(!n||vis<.01){t.hidden=true;continue}live.add(id);
   const o=k||(keep[id]={at:[...n],to:n});o.to=n;o.at=o.at.map((v,i)=>still||Math.abs(n[i]-v)<.4?n[i]:v+(n[i]-v)*.16);used.push([x-w/2+n[0],y-13+n[1],x+w/2+n[0],y+13+n[1]]);t.style.opacity=vis;t.style.transform=`translate(${x-w/2+o.at[0]}px,${y-13+o.at[1]}px)`}
  keep.forEach((k,i)=>{if(k&&!live.has(i))keep[i]=null})};
 let done=false,want=true,slow=0,cnt=0,ratio=1;const base=h.renderer.getPixelRatio();
 const tick=t=>{const dt=cl((t-last)/1000,0,.1);last=t;h.step(dt);
  scene();h.state.hover=hover;const mv=h.render();label();
  slow+=dt>.03?1:0;if(++cnt===40){if(slow>20&&ratio>.55){ratio*=.8;h.renderer.setPixelRatio(base*ratio);h.resize()}cnt=slow=0}
  run=vis&&(mv||want);want=false;if(run)requestAnimationFrame(tick)};
 const wake=()=>{want=true;if(!run&&vis){run=true;last=performance.now();requestAnimationFrame(tick)}};
 addEventListener('scroll',()=>{const n=prog();if(n!==s){s=n;hover=-1;if(s>.02&&!done){done=true;h.skip()}wake()}},{passive:true});
 new ResizeObserver(()=>{h.resize();s=prog();wake()}).observe(stage);new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)wake()}).observe(box);
 let px=null;stage.addEventListener('pointerdown',e=>{px=e.clientX;stage.setPointerCapture(e.pointerId)});stage.addEventListener('pointerup',()=>px=null);stage.addEventListener('pointercancel',()=>px=null);
 stage.addEventListener('pointermove',e=>{if(px!==null){turn-=(e.clientX-px)*.005;px=e.clientX;wake();return}if(e.pointerType==='mouse'&&(mode||s<.46)){const r=stage.getBoundingClientRect(),n=h.pick(e.clientX-r.left,e.clientY-r.top);if(n!==hover){hover=n;wake()}}});stage.addEventListener('pointerleave',()=>{if(hover>=0){hover=-1;wake()}});
 s=prog();if(still||s>.02)h.skip();wake();window.__h=h;
}
