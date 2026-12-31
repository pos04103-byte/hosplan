import {plan,PRE,BAY} from './plan.js?v=e257fd55';
import {floorplan,flows,FLOWS,tone,label,cores,cleanAt,N,S} from './floorplan.js?v=e257fd55';
const $=i=>document.getElementById(i),slim=innerWidth<821,U=slim?3.3:2.2;
const box=(x,y,w,h,c)=>`<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const steps=(root,go)=>{const b=[...root.querySelectorAll('[data-s]')];const set=k=>{b.forEach((e,q)=>e.setAttribute('aria-pressed',q===k));go(k)};b.forEach((e,k)=>e.onclick=()=>set(k));return set};

const keys=el=>{const k=el.querySelector('.keys');k.innerHTML=[['all','모두'],...FLOWS].map(([i,n,c])=>`<button type="button" data-f="${i}"${c?` style="--c:${c}"`:''}>${n}</button>`).join('');const set=i=>{el.dataset.w=i;[...k.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===i))};k.onclick=e=>{const b=e.target.closest('button');if(b)set(b.dataset.f===el.dataset.w?'all':b.dataset.f)};set('all')};
{const P=plan(new Set(PRE[0][1]),PRE[0][2]),L=P.L,W=L*BAY,F=P.floors[0],x0=-26,x1=W+30,vy=-49;
 const Z=(x,z,w)=>{let s='';for(let i=-w/2+.6;i<w/2;i+=1.15)s+=box(x+i-.3,z-2.4,.6,4.8,'zb');return s},X=(x,z,d)=>{let s='';for(let i=-d/2+.6;i<d/2;i+=1.15)s+=box(x-2.4,z+i-.3,4.8,.6,'zb');return s};
 const site=`${box(x0,vy,x1-x0,128,'lawn')}${box(x0,63.5,x1-x0,14,'road')}${box(x0,55.5,x1-x0,8,'walk')}
  ${box(-20.9,-48.1,7.4,111.7,'road')}${box(-20.9,-48.1,W+47.3,7,'road')}${box(W+19,-48.1,7.4,111.7,'road')}${box(-4.2,40.7,W+30,6.6,'road')}${box(-4.2,40.7,6.8,23,'road')}
  ${box(-4.2,31,W+23.2,9.7,'walk')}${box(-4.6,-13,4.6,44,'walk')}${box(W,-35,4.4,66,'walk')}${box(W+4,4.3,15,4.6,'walk')}${box(52.8,47.3,7,8.4,'walk')}
  ${box(-13.6,-27.500,13.6,13,'road')}${box(-12.8,-26.5,12.8,11,'erb')}<path class="bay" d="M6 40.900L11.500 36.800H46.500L52 40.900z"/>${[0,1,2,3,4,5].map(k=>box(11.8+k*6.8,37,.16,3.6,'zb')).join('')}
  ${F.b.filter(r=>r.d.type==='log').map(r=>box((r.x0+r.n/2)*BAY-5.5,-41.2,11,10.2,'road')).join('')}
  ${X(56.3,44,6.6)}${X(56.3,70.5,13)}${Z(-.8,59.5,6.8)}${Z(-17.2,59.5,7.4)}${Z(W+22.7,59.5,7.4)}${Z(W+22.7,6.6,7.4)}<path class="lane" d="M${x0} 70.500H52M61 70.500H${x1}"/>`;
 const zones=[...F.b.map(r=>[r,N]),...F.f.map(r=>[r,S-20])].map(([r,y])=>`<g style="--i:${tone(r.d.kind)[1]}">${box(r.x0*BAY,y,r.n*BAY,20,'zn').replace('class',`style="fill:${tone(r.d.kind)[0]}" class`)}${label(r.d.name,(r.x0+r.n/2)*BAY,y+10,r.n*BAY,U)}</g>`).join('');
 const mid=`${box(0,2.2,W,8.8,'stz')}<text class="snz" x="${W*.62}" y="6.8" style="font-size:${U}px">하스피털 스트리트</text>${cores(L).map(q=>box(q.x*BAY,-8.2,q.n*BAY,10.4,'cz')).join('')}${cores(L).map(q=>`<text class="czt" x="${(q.x+q.n/2)*BAY}" y="-3" style="font-size:${U*.9}px">코어</text>`).join('')}`;
 const tx=(x,y,t,c='')=>`<text class="at ${c}" x="${x}" y="${y}" style="font-size:${U*1.05}px">${t}</text>`;
 $('svgA').setAttribute('viewBox',`${x0} ${vy} ${x1-x0} ${slim?122:117}`);
 $('svgA').innerHTML=`<g class="site">${site}</g><g class="ga">${box(0,N,W,62,'mass')}<text class="mt" x="${W/2}" y="0" style="font-size:${U*1.9}px">건물 위치</text></g><g class="gb">${box(0,N,W,62,'mass')}${zones}${mid}</g><g class="gc fpw">${floorplan(L,F,{u:U,quiet:1,over:`<g class="gd">${flows(L,F)}</g>`})}</g>
 <g class="arrows"><path class="ar car" d="M${x1} 67H${W+24.4}V42.400H-2.400V67H${x0}"/><path class="ar er" d="M-15.500 67V-23.500H-1.500"/>${box(-.5,31,1,0,'')}${tx(29,34.2,'정문 하차')}${tx(-7,-10.5,'응급','e')}${tx(W+22.7,-20,'주차')}</g>`;
 const el=$('modeA');keys(el);steps(el,k=>el.dataset.k=k)(4)}

{const L=12,CX=cleanAt(plan(new Set(PRE[0][1]),PRE[0][2]).floors[0]),D={lab:['진단검사의학과','test','lab'],en:['내시경부','care','endo'],sup:['행정부','help','office'],gym:['재활치료부','care','gym'],vo:['로비 위 홀','help','void'],opd:['외래진료부','care','exam'],hd:['인공신장부','care','chair'],hc:['건강검진부','care','exam'],cv:['직원식당','help','cafe']};
 const NOW=[[['lab',4],['en',4],['sup',4]],[['gym',3],['vo',3],['opd',4],['cv',2]]];
 const ASK=[['인공신장부 넣기','행정부를 직원식당 자리로 옮기고, 침대 승강기와 가까운 뒤쪽에 인공신장부를 넣습니다. 투석받는 환자가 누워서도 오갈 수 있습니다.',[[['lab',4],['en',4],['hd',4]],[['gym',3],['vo',3],['opd',4],['sup',2]]]],
  ['외래진료부 넓히기','직원식당 자리까지 외래진료부를 넓혀 진료실을 늘립니다.',[NOW[0],[['gym',3],['vo',3],['opd',6]]]],
  ['건강검진부 넣기','행정부 자리에 건강검진부를 넣어 내시경부와 나란히 둡니다. 행정부는 직원식당 자리로 옮깁니다.',[[['lab',4],['en',4],['hc',4]],[['gym',3],['vo',3],['opd',4],['sup',2]]]]];
 const floor=Q=>{const[b,f]=Q.map(r=>{let x=0;return r.map(([i,n])=>{const q={d:{id:i,name:D[i][0],kind:D[i][1],type:D[i][2],extra:['sup','cv','vo'].includes(i)},n,x0:x};x+=n;return q})});return{b,f}};
 const at=Q=>Object.fromEntries(Q.flatMap((r,k)=>{let x=0;return r.map(([i,n])=>{const v=[i,`${k}-${x}-${n}`];x+=n;return v})}));
 const was=at(NOW);let a=0,k=2;const el=$('modeB'),svg=$('svgB');svg.setAttribute('viewBox',`-2 -33 ${L*BAY+4} 66`);
 $('askB').innerHTML=ASK.map(q=>`<button type="button">${q[0]}</button>`).join('');const bs=[...$('askB').children];
 const draw=()=>{const to=at(ASK[a][2]),F=floor(k===2?ASK[a][2]:NOW);el.classList.toggle('gray',k===1);el.dataset.k=k;
  svg.innerHTML=floorplan(L,F,{u:U,up:1,quiet:1,clean:CX,cls:k===1?d=>to[d.id]!==was[d.id]?'hit':'keep':null,over:k===1?'':flows(L,F,{up:1,clean:CX})});
  bs.forEach((b,i)=>b.setAttribute('aria-pressed',i===a));$('sayB').textContent=k===2?ASK[a][1]:k?'그대로 둘 부서는 회색, 바꿀 부서는 파란색입니다.':'지금 쓰는 2층입니다. 바꾸고 싶은 것을 골라 보세요.'};
 keys(el);const set=steps(el,n=>{k=n;draw()});bs.forEach((b,i)=>b.onclick=()=>{a=i;set(2)});set(2)}
if(slim)document.querySelectorAll('.modes').forEach(e=>e.classList.add('slim'));
