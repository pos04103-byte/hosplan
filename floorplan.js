import {fit,stairs,SW,SL} from './rooms.js?v=fad507e0';
export const BAY=6.6,ST=[2.2,11],CO=[-8.2,2.2],BACK=-11,N=-31,S=31;
const ER={x:1,n:1,t:'er'};export const cores=L=>L>=16?[ER,{x:3,n:3,t:'visit'},{x:7,n:2,t:'bed'},{x:11,n:3,t:'visit',dt:1}]:[ER,{x:3,n:3,t:'visit'},{x:7,n:2,t:'bed',dt:1,m:1}];
const CL=7.6;export const cleanAt=floor=>floor.b.find(r=>r.d.type==='log')?.x0;
export const cleans=(floor,cx,up)=>{if(cx===undefined)return[];const s=!up&&floor.b.some(r=>r.d.type==='log')&&floor.b.find(r=>r.d.type==='scan');return s?[cx,s.x0]:[cx]};
export const courts=L=>{const e=[[0,SW],...cores(L).map(q=>[q.x*BAY,(q.x+q.n)*BAY]),[L*BAY-SW,L*BAY]],o=[];for(let i=0;i<e.length-1;i++){const a=e[i][1]+2.6,b=e[i+1][0]-.3;if(b-a>3)o.push([a,b])}return o};
const f=v=>+v.toFixed(2);
const box=(x,y,w,h,c)=>`<rect class="${c}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/>`;
const T={care:['#bfe0ff','#0b57c4'],test:['#a9cbf0','#0f4a96'],op:['#c3cde6','#324679'],help:['#e3eef9','#3d5f8f'],lobby:['#f2f8ff','#3d5f8f']};
export const tone=k=>T[k]||T.help;

const KIND=(k,n='')=>/^(소생실|외상 소생실)$/.test(n)?'resus':/^MRI/.test(n)?'mri':/혈관조영/.test(n)?'angio':/내시경실/.test(n)?'endo':/분만실/.test(n)?'birth':/초음파/.test(n)?'us':({or:'or',ct:'ct',xray:'xr',iso:'iso',bed:'treat',bay:'bay',exam:'exam',desk:'desk',shelf:'store',ctl:'ctl',wc:'wc',lab:'lab',cook:'cook',ns:'ns',wait:'wait',open:'wait',gap:'gap'})[k]||'exam';
function dept(d,x0,w,side,opt={}){const U=opt.u||2.05;
 const said=new Set;const Y=(t,h=0)=>side<0?N+t:S-t-h,g=[],fx=[],dr=[];
 const room=(x,t,rw,h,door,kind,label,face)=>{const y=Y(t,h);g.push(box(x0+x,y,rw,h,kind==='open'?'op1':kind==='wait'?'wt':'rm'));
  if(door){const big=rw>5.4||kind==='bed'||kind==='iso',dw=big?1.4:.95;let wall=door,at=label?.02:.5;
   if(wall==='i'||wall==='o'){const ty=wall==='i'?t+h:t,yy=side<0?N+ty:S-ty,into=(wall==='i'?-1:1)*(side<0?1:-1),a=x0+x+Math.min(rw-dw-.25,Math.max(.25,rw*at-dw/2));dr.push(`<path class="gap" d="M${f(a)} ${f(yy)}h${dw}"/><path class="dr" d="M${f(a)} ${f(yy)}v${f(into*dw)}A${dw} ${dw} 0 0 ${into>0?0:1} ${f(a+dw)} ${f(yy)}"/>`)}}
  const way=(face||'i')[0]==='i'?(side<0?1:-1):(side<0?-1:1),cut=label?2:0;furn(x0+x,way>0?y:y+cut,rw,h-cut,kind,way);
  if(label)g.push(`<text class="rt" x="${f(x0+x+rw/2)}" y="${f(way>0?y+h-1.25:y+1.25)}">${label}</text>`)};
 function furn(x,y,w,h,k,way){const cx=x+w/2,far=v=>way>0?y+v:y+h-v,bed=(a,b,v=1)=>v?box(a-.5,b-1.05,1,2.1,'fx')+box(a-.5,(way>0?b-1.05:b+.55),1,.5,'fx'):box(a-1.05,b-.5,2.1,1,'fx')+box(a-1.05,b-.5,.5,1,'fx'),p=[];
  if(k==='exam'){p.push(box(cx-.8,far(1.5)-.35,1.6,.7,'fx'),`<circle class="fx" cx="${f(cx)}" cy="${f(far(.75))}" r=".28"/>`,`<circle class="fx" cx="${f(cx-.45)}" cy="${f(far(2.4))}" r=".25"/>`);if(h>5)p.push(bed(x+w-1,far(4)-.2))}
  else if(k==='bed')p.push(bed(cx,far(1.5)));
  else if(k==='iso')p.push(bed(cx,far(1.5)),`<path class="fl" d="M${f(x)} ${f(far(h-1.7))}h${f(w-1.2)}"/>`);
  else if(k==='bay'){const n=Math.max(1,Math.round(w/3));for(let i=0;i<n;i++){p.push(bed(x+w*(i+.5)/n,far(1.35)));if(i)p.push(`<path class="cu" d="M${f(x+w*i/n)} ${f(far(0))}V${f(far(2.8))}"/>`)}}
  else if(k==='resus'){for(const q of[.3,.7])p.push(bed(x+w*q,far(2.5)));p.push(box(x+.3,far(.5)-.3,w-.6,.6,'fx'))}
  else if(k==='or'){p.push(bed(cx,y+h/2),`<circle class="fl" cx="${f(cx)}" cy="${f(y+h/2)}" r="1.6"/>`,box(x+.4,y+.4,.8,2.2,'fx'))}
  else if(k==='ct')p.push(`<circle class="fx" cx="${f(cx)}" cy="${f(far(2.1))}" r="1.15"/><circle class="fx" cx="${f(cx)}" cy="${f(far(2.1))}" r=".55"/>`,box(cx-.4,Math.min(far(1.7),far(4.9)),.8,3.2,'fx'));
  else if(k==='xray')p.push(box(cx-1.1,far(2.6)-.4,2.2,.8,'fx'),box(cx-.35,far(1)-.35,.7,.7,'fx'));
  else if(k==='ctl'){{const L=Math.min(3,h-1.6);p.push(box(x+.25,Math.min(far(1)-.6,y+h-L-.4),.6,L,'fx'))};p.push(`<circle class="fx" cx="${f(x+1.4)}" cy="${f(far(1.6))}" r=".28"/>`)}
  else if(k==='ns'){p.push(`<path class="ct" d="M${f(x+.6)} ${f(y+.5)}h${f(w-1.2)}v${f(h-1)}h${f(1.2-w)}z"/>`);for(let i=0;i<Math.floor(w/2);i++)p.push(`<circle class="fx" cx="${f(x+1.5+i*2)}" cy="${f(y+h/2)}" r=".28"/>`)}
  else if(k==='wait'||k==='open'&&h>2.6){const n=Math.floor((w-1)/.85),m=Math.max(1,Math.floor((h-.6)/1.9));for(let j=0;j<m;j++)for(let i=0;i<n;i++)if(n<7||i!==Math.floor(n/2))p.push(box(x+(w-n*.85)/2+i*.85+.12,y+(h-m*1.9)/2+j*1.9+.65,.6,.6,'fx'))}
  else if(k==='desk'){const n=Math.max(1,Math.floor(w/2.4));for(let i=0;i<n;i++){const a=x+w*(i+.5)/n;p.push(box(a-.7,far(1.3)-.35,1.4,.7,'fx'),`<circle class="fx" cx="${f(a)}" cy="${f(far(2.1))}" r=".26"/>`)}}
  else if(k==='lab')for(let i=0,n=Math.max(1,Math.round(w/3.3));i<n;i++)p.push(box(x+w*(i+.5)/n-.6,y+.9,1.2,h-1.8,'fx'));
  else if(k==='shelf')for(let i=0,n=Math.max(2,Math.floor(w/1.7));i<n;i++)p.push(box(x+w*(i+.5)/n-.3,y+.6,.6,h-1.5,'fx'));
  else if(k==='cook')p.push(box(x+.4,far(.6)-.35,w-.8,.7,'fx'),box(cx-w*.3,far(2.6)-.45,w*.6,.9,'fx'));
  else if(k==='wc'){const n=Math.max(2,Math.floor(w/1.1));for(let i=0;i<n;i++)p.push(box(x+w*(i+.5)/n-.2,far(.6)-.35,.4,.7,'fx'),i?`<path class="fl" d="M${f(x+w*i/n)} ${f(far(0))}V${f(far(1.5))}"/>`:'')}
  fx.push(...p)}
 const band=(t,h,door,list,more,cut=t>0)=>{const as=a=>a.filter(q=>!cut||q[1]!=='gap').map(q=>[KIND(q[1],q[2]),q]),pool=as(list),fl=as(more);
  let sg=cut?[[0,w/2-1.2],[w/2+1.2,w/2-1.2]]:[[0,w]];if(!t&&opt.hole!==undefined){const a=opt.hole,b=a+6.6;sg=sg.flatMap(([p,q])=>[[p,Math.min(p+q,a)-p],[Math.max(p,b),p+q-Math.max(p,b)]]).filter(q=>q[1]>.3)}
  for(const[sx,sw]of sg){const r=fit(sw,h,pool,fl);if(!r){g.push(box(x0+sx,Y(t,h),sw,h,'sh'));continue}let x=sx;for(const{k,n,w:q}of r){const at=pool.findIndex(v=>v[1]===n);if(at>=0)pool.splice(at,1);const[,kd,lb]=n;opt.log?.push({k,w:q,h,n:lb||'',d:d.name});if(kd!=='gap'){const nm=lb&&q>lb.length*1.15+.5&&(!said.has(lb)||/대기|CT|X선/.test(lb))?lb:'',free=kd==='wait'||kd==='ns';if(nm)said.add(nm);room(x,t,q,h,free?'':door,kd,nm,door);if(kd==='wait')for(const v of[t,t+h])v>.1&&v<19.9&&dr.push(`<path class="gap" d="M${f(x0+x+.1)} ${f(side<0?N+v:S-v)}h${f(q-.2)}"/>`);else if(free){const e=v=>{const yy=side<0?N+v:S-v;dr.push(`<path class="gap" d="M${f(x0+x+.7)} ${f(yy)}h${f(q-1.4)}"/>`)};if(door==='i')e(t+h);else e(t)}}x+=q}}};
 const t=({'중환자부':'icu','혈관조영·중재시술부':'angio','분만·신생아부':'birth','방사선종양학과':'rt','핵의학과':'nuc','중앙공급부':'css','세탁실':'wash','직원 탈의실':'lock','창고':'keep','혈액은행':'blood','급식부':'cook'})[d.name]||(/^(기계실|전기실|저수조|공조실)$/.test(d.name)?'util':/식당|강당|도서/.test(d.name)&&d.type!=='food'?'hall':d.type),R={
  op:()=>{band(0,6.8,'i',[[7,'or','수술실'],[7,'or','수술실'],[7,'or','수술실']],[[7,'or','수술실']]);band(9.4,4,'i',[[4,'shelf','멸균 물품'],[4,'shelf','기구']],[[4,'shelf','기구'],[4,'shelf','장비'],[3.3,'desk']]);band(15.6,4.4,'o',[[9,'bay','회복실'],[5,'ns','간호 스테이션']],[[3.3,'exam','준비실'],[4,'shelf']])},
  icu:()=>{band(0,6.2,'i',[[4,'iso','격리'],[9,'bay','중환자 병상']],[[9,'bay','중환자 병상']]);band(8.8,4.6,'i',[[8.6,'ns','간호 스테이션'],[4,'shelf','약품']],[[4,'shelf','장비'],[4,'exam','처치실']]);band(15.6,4.4,'o',[[7,'wait','보호자 대기'],[3.4,'desk','상담']],[[4,'desk'],[4,'shelf']])},
  angio:()=>{band(0,7,'i',[[7.2,'ct','혈관조영실']],[[3.4,'ctl','조종실'],[7.2,'ct','혈관조영실']]);band(9.6,4,'i',[[4,'shelf','기구']],[[4,'shelf','기구'],[3.3,'desk']]);band(15.6,4.4,'o',[[8,'bay','회복실']],[[7,'wait','대기'],[3.3,'exam','준비실']])},
  birth:()=>{band(0,6.2,'i',[[4.4,'iso','분만실'],[4.4,'iso','분만실']],[[4.4,'iso','분만실']]);band(8.8,4.6,'i',[[7,'ns','간호 스테이션'],[7,'bay','신생아실']],[[4,'exam','처치실'],[4,'shelf']]);band(15.6,4.4,'o',[[7,'wait','대기'],[3.4,'exam','진료실']],[[3.4,'exam','진료실']])},
  rt:()=>{band(0,7.4,'i',[[8,'ct','치료실'],[3.6,'ctl','조종실']],[[8,'ct','치료실'],[3.6,'ctl','조종실']]);band(10,3.6,'i',[[4,'desk','치료계획']],[[4,'desk'],[3.3,'exam']]);band(15.6,4.4,'o',[[7,'wait','대기'],[3.4,'exam']],[[3.4,'exam']])},
  nuc:()=>{band(0,6.6,'i',[[6.4,'ct','감마카메라'],[3.4,'ctl','조종실']],[[6.4,'ct','감마카메라'],[3.6,'iso','안정실']]);band(9.2,4.2,'i',[[4,'shelf','동위원소']],[[4,'shelf'],[4,'desk','판독실']]);band(15.6,4.4,'o',[[7,'wait','대기'],[3.4,'exam']],[[3.4,'exam']])},
  css:()=>{band(0,6,'i',[[7,'lab','세척실']],[[7,'lab','세척실']]);band(8.6,5.4,'i',[[7,'lab','조립·포장']],[[7,'lab','조립·포장']]);band(16,4,'o',[[4,'shelf','멸균 보관'],[3.3,'desk','불출']],[[4,'shelf','보관']])},
  util:()=>{band(0,8.4,'i',[],[[8,'cook',d.name]]);band(11,9,'o',[],[[8,'cook',d.name]])},
  wash:()=>{band(0,8.4,'i',[],[[8,'cook','세탁']]);band(11,9,'o',[],[[8,'cook','건조·정리']])},
  keep:()=>{band(0,6,'i',[],[[4,'shelf','창고']]);band(8.6,4.2,'i',[],[[4,'shelf','창고']]);band(15.4,4.6,'o',[],[[4,'shelf','창고']])},
  lock:()=>{band(0,6,'i',[],[[4,'shelf','탈의실']]);band(8.6,4.2,'i',[],[[4,'wc','샤워·화장실']]);band(15.4,4.6,'o',[],[[4,'shelf','탈의실']])},
  blood:()=>{band(0,6.4,'i',[[7,'lab','검사실']],[[4,'shelf','혈액 보관']]);band(9,4.4,'i',[],[[4,'shelf','보관'],[4,'desk']]);band(16,4,'o',[],[[3.3,'desk','불출'],[4,'shelf']])},
  hall:()=>{band(0,10,'i',[],[[10,'wait',d.name]]);band(12.6,7.4,'o',[],[[8,'wait',d.name],[4,'shelf']])},
  er:()=>{band(0,6.2,'i',[[7,'resus','소생실'],[13.2,'bay','중증 진료구역'],[3.6,'iso'],[3.6,'iso']],[[3.3,'bed'],[9,'bay','진료구역']]);band(8.8,4.6,'i',[[4,'exam'],[8.6,'ns','간호 스테이션'],[2.6,'gap'],[5,'shelf','약품']],[[4,'exam'],[4,'exam'],[2.6,'gap']]);band(15.6,4.4,'o',[[6,'wait','응급 대기'],[3.3,'desk'],[8,'wait','보호자 대기'],[3.4,'exam']],[[3.3,'exam'],[4,'wc']])},
  trauma:()=>{band(0,6.2,'i',[[7.2,'resus','외상 소생실'],[6.6,'or','수술실']],[[3.6,'iso'],[6.6,'bay','진료구역']]);band(8.8,4.6,'i',[[6.6,'ns','간호 스테이션'],[2.6,'gap'],[4,'shelf']],[[4,'exam']]);band(15.6,4.4,'o',[[6,'wait','대기'],[3.4,'exam']],[[3.4,'exam']])},
  iso:()=>{const a=2.6,b=2.2,m=Math.max(1,Math.round((w-a-b)/3.9)),q=(w-a-b)/m;for(let i=0;i<m;i++)room(a+q*i,0,q,6.2,'i','iso',i?'':'격리','i');for(const v of[a,w-b])dr.push(`<path class="dw" d="M${f(x0+v)} ${f(Y(0))}V${f(Y(6.2))}"/>`);
   band(8.8,5.4,'o',[[6.4,'ns','간호 스테이션'],[4,'exam','처치실'],[4,'shelf','약품']],[[4,'exam'],[4,'shelf']],false);band(16.6,3.4,'o',[],[[5,'shelf']],false);
   dr.push(`<path class="dw" d="M${f(x0)} ${f(Y(14.2))}h${f(w)}M${f(x0)} ${f(Y(16.6))}h${f(w)}"/>`,...Array.from({length:Math.max(1,Math.round(w/5))},(_,i,n=Math.max(1,Math.round(w/5)))=>`<path class="gap2" d="M${f(x0+w*(i+.5)/n-.7)} ${f(Y(16.6))}h1.4"/>`))},
  scan:()=>{band(0,6.6,'i',[[6.4,'ct','CT'],[2.6,'ctl'],[6.8,'ct','MRI'],[2.6,'ctl'],[5.4,'xray','X선']],[[5.4,'xray','X선'],[2.6,'ctl'],[6.4,'ct','CT']]);band(9.2,4.2,'i',[[7,'desk','판독실'],[3,'wc'],[2.6,'gap']],[[6.6,'shelf','장비'],[3.3,'exam'],[2.6,'gap']]);band(15.6,4.4,'o',[[3.3,'desk'],[8,'wait','대기'],[3.3,'exam']],[[3.3,'exam'],[3.3,'exam'],[6.6,'wait','대기']])},
  exam:()=>{band(0,6,'i',[],[[3.3,'exam']]);band(8.6,4.2,'i',[[6.6,'wait','대기'],[3.3,'exam'],[3.3,'exam'],[2.4,'gap']],[[6.6,'wait','대기'],[3.3,'exam'],[2.4,'gap']]);band(14.8,5.2,'o',[[3.3,'desk'],[3.3,'exam'],[3.3,'exam'],[6.6,'wait','접수·대기']],[[3.3,'exam'],[3.3,'exam'],[3.3,'exam'],[6.6,'wait','대기']])},
  lab:()=>{band(0,6.6,'i',[[9.9,'lab','검사실']],[[6.6,'lab','검사실']]);band(9.2,4.4,'i',[[5,'shelf','검체'],[2.4,'gap']],[[4,'desk'],[4,'shelf']]);band(15.6,4.4,'o',[[6.6,'wait','채혈 대기'],[4,'desk']],[[3.3,'exam']])},
  chair:()=>{band(0,6.2,'i',[[13.2,'bay','투석실'],[3.6,'iso','격리 투석']],[[9.9,'bay','투석실']]);band(8.8,4.4,'i',[[6.6,'ns','간호 스테이션'],[4,'shelf','정수·준비']],[[4,'exam'],[4,'shelf']]);band(15.6,4.4,'o',[[6.6,'wait','대기'],[3.3,'exam']],[[3.3,'exam'],[3.3,'desk']])},
  endo:()=>{band(0,6.4,'i',[[5,'or','내시경실'],[5,'or','내시경실'],[3.6,'shelf','세척실']],[[5,'or','내시경실']]);band(9,4.2,'i',[[9,'bay','회복실'],[3.3,'exam']],[[4,'exam'],[4,'shelf']]);band(15.6,4.4,'o',[[6.6,'wait','대기'],[3.3,'desk']],[[3.3,'exam'],[3.3,'exam']])},
  void:()=>{const a=x0+2.6,b=w-5.2;g.push(box(a,Y(2.6,10.6),b,10.6,'vd'));dr.push(`<path class="fl" d="M${f(a)} ${f(Y(2.6))}L${f(a+b)} ${f(Y(13.2))}M${f(a+b)} ${f(Y(2.6))}L${f(a)} ${f(Y(13.2))}"/>`);for(const k of[0,1])fx.push(box(x0+w/2-2.2+k*2.3,Y(13.2,4.6),2.1,4.6,'fx'),...Array.from({length:9},(_,i)=>`<path class="fl" d="M${f(x0+w/2-2.2+k*2.3)} ${f(Y(13.6+i*.48))}h2.1"/>`))},
  gym:()=>{band(0,8.6,'i',[[13,'lab','운동치료실']],[[6.6,'lab','작업치료실']]);band(11.2,8.8,'o',[[3.3,'exam'],[6.6,'wait','대기']],[[3.3,'exam']])},
  shelf:()=>{band(0,5.4,'i',[[6.6,'shelf','약품 창고'],[3.6,'desk']],[[4,'shelf'],[3.6,'desk']]);band(7.6,6.4,'i',[[9,'lab','조제실']],[[5,'lab','무균 조제']]);band(14,6,'',[[7,'wait','투약 대기']],[[6,'wait','대기']])},
  cook:()=>{band(0,6,'i',[[6.6,'shelf','검수·창고']],[[6.6,'shelf','창고']],true);band(8.6,6,'i',[[9,'cook','주방']],[[5,'cook','세정']]);band(16.8,3.2,'o',[[4,'desk']],[[4,'shelf']])},
  log:()=>{g.push(box(x0+6.6,Y(0,6.2),w-6.6,6.2,'rm'),box(x0,Y(6.4,2.6),w,2.6,'hl'),box(x0,Y(9,7.6),2.6,7.6,'hl'),`<text class="rt" x="${f(x0+6.6+(w-6.6)/2)}" y="${f(Y(4.6))}">하역장</text>`,`<text class="rt" x="${f(x0+w*.62)}" y="${f(Y(7.7))}">물류 복도</text>`);
   for(let i=0,n=Math.floor((w-8)/2.2);i<n;i++)fx.push(box(x0+7.4+i*2.2,Y(1.9,1.2),1.2,1.2,'fx'));dr.push(`<path class="gap2" d="M${f(x0+w*.72)} ${f(Y(6.3))}h2.2"/>`);
   const q=(w-2.6)/2;for(const i of[0,1])room(2.6+q*i,9,q,7.6,'i','shelf',i?'물품 보관':'검수실','i');band(16.6,3.4,'o',[[4,'desk']],[[4,'desk'],[4,'shelf']],false);dr.push(`<path class="dw" d="M${f(x0)} ${f(Y(16.6))}h${f(w)}M${f(x0+2.6)} ${f(Y(9))}V${f(Y(16.6))}"/>`)},
  office:()=>{band(0,6,'i',[],[[6.6,'desk','사무실'],[3.3,'desk']]);band(8.6,4.2,'i',[[5,'shelf','의무기록'],[2.4,'gap']],[[5,'desk','회의실'],[4,'shelf']]);band(14.8,5.2,'o',[[6.6,'wait','접수·수납']],[[3.3,'desk'],[5,'desk','상담']])},
  it:()=>{band(0,6.2,'i',[[9,'shelf','서버실'],[3.6,'desk']],[[5,'shelf','장비']]);band(8.8,4.4,'i',[[6,'desk','운영실'],[2.4,'gap']],[[4,'shelf']]);band(15.6,4.4,'o',[[5,'desk','상담']],[[4,'desk']])},
  cafe:()=>{band(0,7,'i',[[8,'wait','식당']],[[6.6,'wait','편의점']]);band(9.6,10.4,'o',[[6.6,'wait','카페']],[[5,'shelf','매점']])},
  food:()=>{const kw=5.4,cw=w<15?5.4:8,tb=(cx,cy)=>{fx.push(box(x0+cx-.65,Y(cy)-.65,1.3,1.3,'fx'));for(const[a,b]of[[-1.05,0],[1.05,0],[0,-1.05],[0,1.05]])fx.push(`<circle class="fx" cx="${f(x0+cx+a)}" cy="${f(Y(cy)+b)}" r=".27"/>`)},tx=(n,cx,cy)=>g.push(`<text class="rt" x="${f(x0+cx)}" y="${f(Y(cy))}">${n}</text>`);
   g.push(box(x0+kw,Y(0,11.6),w-kw,11.6,'wt'),box(x0+cw,Y(14,6),w-cw,6,'wt'));room(0,0,kw,11.6,'','shelf','은행','i');dr.push(`<path class="gap" d="M${f(x0+kw)} ${f(Y(7.4,3))}v3"/>`);
   for(const cy of[1.9,6.6,9.9])for(let i=0,n=Math.floor((w-kw-.8)/3.1);i<n;i++){const a=kw+.4+(w-kw-.8)*(i+.5)/n;if(cy<9||a>w/2+label('편의시설',0,0,w,U).match(/width="([\d.]+)/)[1]/2+1.4)tb(a,cy)}tx('휴게 라운지',kw+(w-kw)/2,4.25);
   room(0,14,cw,6,'','shelf','편의점','i');for(const t of[14,20])dr.push(`<path class="gap" d="M${f(x0+cw-3.2)} ${f(Y(t))}h2.4"/>`);
   fx.push(box(x0+cw+.8,Y(15.2,3.6),.8,3.6,'fx'));for(let a=cw+3.6;a<=w-(w<15?3.2:1.4);a+=2.8)tb(a,18.2);tx('카페',(cw+1.6+w)/2,15.6)},
  adm:()=>{dr.push(`<path class="dw" d="M${f(x0+w)} ${f(Y(6))}V${f(Y(0))}h${f(-w)}V${f(Y(20))}h${f(w)}V${f(Y(14.2))}M${f(x0)} ${f(Y(5.6))}h${f(w)}M${f(x0)} ${f(Y(14.6))}h${f(w)}"/>`);room(0,0,w,5.6,'i','desk','사무실','i');room(0,14.6,w,5.4,'i','desk','상담','i');g.push(box(x0,Y(5.6,9),w,9,'op1'));
   fx.push(box(x0+w-.75,Y(6.2,7.8),.7,7.8,'fx'));for(const t of[7,8.7,10.4,12.1,13.4].slice(0,4)){fx.push(`<circle class="fx" cx="${f(x0+w-1.85)}" cy="${f(Y(t+.55))}" r=".27"/>`)}fx.push(box(x0+.3,Y(6.6,6.8),.6,6.8,'fx'));},
  lobby:()=>{const mid=w/2;fx.push(`<path class="ct" d="M${f(x0+mid-2.6)} ${f(Y(13.2))}h5.2"/><path class="ct" d="M${f(x0+mid-2.6)} ${f(Y(13.9))}h5.2"/>`);for(const s of[-1,1]){furn(x0+mid+s*w*.3-2,Y(6,4.2),4,4.2,'wait',1);fx.push(`<circle class="tr" cx="${f(x0+mid+s*w*.42)}" cy="${f(Y(16))}" r=".95"/>`)}
   g.push(box(x0+mid-3.4,Y(0,3.4),6.8,3.4,'op1'));dr.push(`<path class="gap2" d="M${f(x0+mid-2.4)} ${f(Y(3.4))}h4.8"/><path class="ent" d="M${f(x0+mid-2.4)} ${f(Y(3.4))}h4.8"/>`);
   g.push(`<text class="rt big" x="${f(x0+mid)}" y="${f(Y(11.4))}">로비</text>`)}
 };(R[t]||R.office)();
 if(!['lobby','food','void','adm'].includes(t))dr.push(`<path class="dw" d="M${f(x0)} ${side<0?N:S-20}h${f(w)}v20h${f(-w)}z"/>`);
 const slim=U>3&&(t==='adm'||t==='food');
 const c=tone(d.kind),nm=t==='lobby'?'':label(d.name,slim&&t==='food'?Math.max(x0+w/2,d.name.length*U*.46+.9):x0+w/2,Y(slim?t==='adm'?4.6:14.6:10),w,U);
 const pb=nm&&nm.match(/x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)"/).slice(1).map(Number);if(pb)for(let i=0;i<g.length;i++){const m=g[i].match(/^<text class="rt" x="([-\d.]+)" y="([-\d.]+)">(.*)</);if(m&&Math.abs(m[2]-pb[1]-pb[3]/2)<pb[3]/2+.7&&Math.abs(m[1]-pb[0]-pb[2]/2)<pb[2]/2+m[3].length*.6)g[i]=''}
 return`<g class="dp ${opt.cls||''}" data-d="${d.id??''}" style="--f:${c[0]};--i:${c[1]}">${box(x0,side<0?N:S-20,w,20,'df')}${g.join('')}${fx.join('')}${dr.join('')}</g><g class="nmg ${opt.cls||''}" data-d="${d.id??''}" style="--i:${c[1]}">${nm}</g>`}
export function label(n,x,y,w,u=2.05){const lh=u*1.22,wide=n.length*u*.92+1.6,two=wide>w-.6&&n.length>4,cut=n.includes(' ')?n.indexOf(' '):n.includes('·')?n.indexOf('·')+1:Math.ceil(n.length/2),l=two?[n.slice(0,cut),n.slice(cut).trim()]:[n],ww=Math.max(...l.map(s=>s.length))*u*.92+1.4,hh=l.length*lh+u*.34;
 return`<rect class="nb" x="${f(x-ww/2)}" y="${f(y-hh/2)}" width="${f(ww)}" height="${f(hh)}" rx=".5"/>`+l.map((s,i)=>`<text class="nt" x="${f(x)}" y="${f(y+(i-(l.length-1)/2)*lh)}" style="font-size:${u}px">${s}</text>`).join('')}

const lift=(x,y,w,h)=>box(x,y,w,h,'cw')+`<path class="lx" d="M${f(x+.3)} ${f(y+.3)}L${f(x+w-.3)} ${f(y+h-.3)}M${f(x+w-.3)} ${f(y+.3)}L${f(x+.3)} ${f(y+h-.3)}"/>`;
const gap=(x,y,w,v)=>`<path class="gap" d="M${f(x)} ${f(y)}${v?'v':'h'}${w}"/>`;
function core(q){const x=q.x*BAY,w=q.n*BAY,[a,b]=CO,h=b-a;let s=box(x,a,w,h,'cb');
 if(q.t==='er'){
  for(let i=0;i<2;i++)s+=lift(x,a+i*4.2,2.7,4.2);s+=box(x,a+8.4,2.7,h-8.4,'sh')+box(x+2.7,a,w-2.7,h,'hl')+gap(x+3,a,w-3.3);for(let i=0;i<2;i++)s+=`<path class="ld" d="M${f(x+2.7)} ${f(a+1.2+i*4.2)}v1.8"/>`;
  s+=`<text class="ct1 k-er" x="${f(x+4.65)}" y="${f(b-2.6)}">응급</text><text class="ct1 k-er" x="${f(x+4.65)}" y="${f(b-1.2)}">승강기</text>`}
 else if(q.t==='visit'){
  s+=box(x,a,SW,h-SL,'sh')+stairs(x,b-SL);
  for(const[lx,lw]of[[x+SW,2.8],[x+10.4,2.6]])for(let i=0;i<3;i++)s+=lift(lx,a+.5+i*2.75,lw,2.75);
  s+=box(x+SW,a+8.75,2.8,h-8.75,'sh')+box(x+10.4,a+8.75,2.6,h-8.75,'sh');
  s+=box(x+5.8,a,4.6,h,'hl')+gap(x+6.1,b,4);for(const lx of[x+5.8,x+10.4])for(let i=0;i<3;i++)s+=`<path class="ld" d="M${f(lx)} ${f(a+1.2+i*2.75)}v1.35"/>`;
  s+=(q.dt?box(x+13,a,3.4,2.4,'rm')+`<text class="ct1 k-dt" x="${f(x+14.7)}" y="${f(a+1.2)}">오염</text>`+lift(x+16.4,a,3.4,2.4)+`<path class="ld" d="M${f(x+17.3)} ${a}h1.6"/>`:box(x+13,a,6.8,2.4,'sh'))+box(x+13,a+2.4,3.4,h-2.4,'rm')+box(x+16.4,a+2.4,3.4,h-2.4,'rm')+gap(x+14.2,b,1)+gap(x+17.6,b,1);
  for(const k of[0,1])for(let i=0;i<3;i++)s+=box(x+(k?18.9:13.2),a+3+i*1.35,.7,.45,'fx');
  s+=`<text class="ct1" x="${f(x+8.1)}" y="${f(a+h/2)}">승강기홀</text>`}
 else{
  const M=(u,v)=>q.m?x+w-u-v:x+u,sx=M(0,SW),hx=M(5.9,4.6),lx2=[[M(SW,2.9),2.9],[M(10.5,2.7),2.7]];
  s+=(q.dt?lift(sx,a,SW,h-SL)+`<path class="ld" d="M${f(sx+.8)} ${a}h1.6"/>`:box(sx,a,SW,h-SL,'sh'))+stairs(sx,b-SL);
  for(const[lx,lw]of lx2)for(let i=0;i<2;i++)s+=lift(lx,a+1+i*4.2,lw,4.2);
  for(const[lx,lw]of lx2)s+=box(lx,a,lw,1,'sh')+box(lx,a+9.4,lw,h-9.4,'sh');
  s+=box(hx,a,4.6,h,'hl')+gap(hx+.3,b,4)+gap(hx+.3,a,4);for(const lx of[hx,hx+4.6])for(let i=0;i<2;i++)s+=`<path class="ld" d="M${f(lx)} ${f(a+2.2+i*4.2)}v1.8"/>`;
  s+=`<text class="ct1" x="${f(hx+2.3)}" y="${f(a+h/2-.75)}">침대</text><text class="ct1" x="${f(hx+2.3)}" y="${f(a+h/2+.75)}">승강기홀</text>`}
 return`<g class="co">${s}${box(x,a,w,h,'cw2')}</g>`}

function shell(L){const W=L*BAY,s=[];s.push(`<path class="ow" d="M0 ${N}H${W}V${S}H0z"/>`);let g='';for(let i=0;i<L*2;i++){const x=i*3.3+.55;g+=`M${f(x)} ${N}h2.2M${f(x)} ${S}h2.2`}for(const x of[0,W])for(let y=N+1;y<S-2;y+=3.3)if(y+2.2<BACK-8||y>11&&y<S-3||y<N+4)g+=`M${x} ${f(y)}v2`;s.push(`<path class="wi0" d="${g}"/><path class="wi" d="${g}"/>`);return s.join('')}
const cols=L=>{let s='';for(let i=0;i<=L;i++)for(const z of[N,-24.4,-17.8,BACK,ST[1],17.8,24.4,S])s+=box(i*BAY-.4+(i?i===L?-.2:0:.2),z-.4+(z===N?.2:z===S?-.2:0),.8,.8,'cl');return s};

export const lanes=floor=>floor.b.some(r=>r.d.type==='iso')?{pt:N+7.6,cl:N+15}:{pt:N+14.5,cl:N+CL};
export function floorplan(L,floor,opt={}){
 const W=L*BAY,o=[],C=cores(L),K=opt.cls||(()=>''),cx=opt.clean??cleanAt(floor),cs=cleans(floor,cx,opt.up);
 o.push(box(0,N,W,S-N,'bg'));
 o.push(box(0,BACK,W,CO[0]-BACK,'bc'),box(0,CO[0],W,CO[1]-CO[0],'bc'),box(0,ST[0],W,ST[1]-ST[0],'st'));
 for(const[a,b]of courts(L)){o.push(`<g class="yd">${box(a,CO[0]+.3,b-a,CO[1]-CO[0]-.6,'yard')}`);const n=Math.max(1,Math.floor((b-a)/4.2));for(let i=0;i<n;i++)o.push(`<circle class="tr" cx="${f(a+(b-a)*(i+.5)/n)}" cy="${i%2?-4.6:-1.4}" r="1.25"/>`);o.push('</g>')}
 for(const[k,side]of[['b',-1],['f',1]])for(const r of floor[k])o.push(dept(r.d,r.x0*BAY,r.n*BAY,side,{cls:K(r.d),u:opt.u,log:opt.log,hole:side<0?(c=>c===undefined?c:(c-r.x0)*BAY)(cs.find(c=>c>=r.x0&&c<r.x0+r.n)):undefined}));
 const lk=lanes(floor),pair=floor.b.slice(1).map((r,i)=>[r.x0*BAY,floor.b[i].d.type,r.d.type]),hot=t=>['er','trauma','scan','iso'].includes(t),vd=(x,y,h)=>`<path class="gap2" d="M${f(x)} ${f(y-h/2)}v${h}"/><path class="dr" d="M${f(x)} ${f(y-h/2)}h${h/2}A${h/2} ${h/2} 0 0 1 ${f(x)} ${f(y)}M${f(x)} ${f(y+h/2)}h${h/2}A${h/2} ${h/2} 0 0 0 ${f(x)} ${f(y)}"/>`;
 for(const[x,a,b]of pair){if(opt.up?cx!==undefined:b!=='log'||a==='iso')o.push(vd(x,opt.up||b==='log'?lk.cl:N+CL,1.4));if(!opt.up&&hot(a)&&hot(b))o.push(vd(x,lk.pt,1.8))}
 for(const cx of cs)o.push(`<g class="co">${lift(cx*BAY,N,3.3,3.4)}${box(cx*BAY,N+3.4,3.3,3,'hl')}${box(cx*BAY+3.3,N,3.3,6.4,'rm')}${[.7,1.9].map(v=>box(cx*BAY+3.3+v,N+.6,.6,2.4,'fx')).join('')}<path class="ld" d="M${f(cx*BAY+.8)} ${f(N+3.4)}h1.7"/>${gap(cx*BAY+.7,N+6.4,1.9)}${gap(cx*BAY+3.3,N+4,1.4,1)}${gap(cx*BAY+4.2,N+6.4,1.4)}<text class="ct1 k-cl" x="${f(cx*BAY+4.95)}" y="${f(N+4)}">청결</text><text class="ct1 k-cl" x="${f(cx*BAY+4.95)}" y="${f(N+5.3)}">물품</text>${box(cx*BAY,N,6.6,6.4,'cw2')}</g>`);
 let en='',lf='';const two=(a,y,w,v)=>{const q=w/2,z=v>0?0:1;lf+=`M${f(a)} ${f(y)}v${f(v*q)}A${q} ${q} 0 0 ${z} ${f(a+q)} ${f(y)}M${f(a+w)} ${f(y)}v${f(v*q)}A${q} ${q} 0 0 ${1-z} ${f(a+q)} ${f(y)}`};for(const r of floor.b){if(r.d.type==='iso')continue;const c=(r.x0+r.n/2)*BAY;en+=`M${f(c-1)} ${BACK}h2`;two(c-1,BACK,2,-1)}for(const r of floor.f)if(r.d.type==='food'){const a=r.x0*BAY,b=a+r.n*BAY;en+=`M${f(a+(b-a<15?6.2:9))} ${ST[1]}H${f(b-.4)}`}else if(r.d.type==='adm')continue;else if(r.d.type!=='lobby'){const c=(r.x0+r.n/2)*BAY;en+=`M${f(c-1.2)} ${ST[1]}h2.4`;r.d.type!=='void'&&two(c-1.2,ST[1],2.4,1)}else en+=`M${f(r.x0*BAY+.6)} ${ST[1]}h${f(r.n*BAY-1.2)}`;o.push(`<path class="gap2" d="${en}"/><path class="dr" d="${lf}"/>`);
 o.push(...C.map(core));
 for(const x of[0,W-SW])o.push(`<g class="co">${box(x,CO[0],SW,CO[1]-CO[0]-SL,'sh')}${stairs(x,ST[0]-SL)}</g>`);
 o.push(shell(L),cols(L));
 const dw=(x,y,v,c)=>`<path class="gap2" d="M${f(x)} ${f(y)}${v}"/><path class="ent ${c||''}" d="M${f(x)} ${f(y)}${v}"/>`;
 if(!opt.up){o.push(dw(W,4.6,'v4'),dw(0,4.6,'v4'),dw(0,BACK+.4,'v2'),dw(W,BACK+.4,'v2'));for(const r of floor.f)if(r.d.type==='lobby')o.push(dw((r.x0+r.n/2)*BAY-2.4,S,'h4.8'));
 for(const r of floor.b){if(r.d.type==='er')o.push(dw(0,N+6.3,'v2.4','red'),dw(0,BACK-2.8,'v2'));if(r.d.type==='log')o.push(dw((r.x0+r.n/2)*BAY-2.2,N,'h4.4'));if(r.d.type==='iso')o.push(dw(r.x0*BAY+.3,N,'h2','red'),dw((r.x0+r.n)*BAY-1.9,N,'h1.6','dt'))}}
 let se='';for(let x=4;x<W-4;x+=6.6)if(!(x>18&&x<41))se+=box(x,5.9,2.4,.55,'fx')+`<circle class="tr" cx="${f(x+3.4)}" cy="6.2" r=".6"/>`;o.push(se);
 if(!opt.quiet)o.push(`<text class="sn" x="${f(W/2)}" y="${f(ST[1]-1.9)}">하스피털 스트리트</text>`);
 if(!opt.over)return`<g class="fp">${o.join('')}</g>`;const nm=[],h=o.join('').replace(/<g class="nmg.*?<\/g>/g,m=>(nm.push(m),''));return`<g class="fp">${h}</g>${opt.over}<g class="fp">${nm.join('')}</g>`}

export const FLOWS=[['er','응급','#e8453a'],['pt','환자·방문객','#1f7fd6'],['st','의료진','#12936a'],['cl','물류·청결','#7a55d1'],['dt','오염','#a5631c']];
export function flows(L,floor,{up=false,clean=cleanAt(floor)}={}){
 const W=L*BAY,V=cores(L).find(q=>q.t==='visit'),B=cores(L).find(q=>q.t==='bed'),mid=r=>(r.x0+r.n/2)*BAY,G=Object.fromEntries(FLOWS.map(q=>[q[0],[]]));
 const lk=lanes(floor),lane={er:-10.6,pt:-10.1,st:-9.6,cl:-9.1,dt:-8.6},dx={er:-.9,pt:-.45,st:0,cl:.45,dt:.9},vis=V.x*BAY+8.1,bed=B.x*BAY+(B.m?5:8.2),em=cores(L).find(q=>q.t==='er').x*BAY+4.6,yc=N+CL,DT=cores(L).find(q=>q.dt),dirty=(DT.x+DT.n)*BAY-(DT.m?1.6:1.7),yb=N+13.6,yf=ST[1]+3.4,Q=4.3;
 const gaps=[4.7,...cores(L).map(q=>(q.x+q.n)*BAY+1.3)],near=x=>gaps.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);
 const go=(k,p,end=1)=>{p=p.filter((q,i)=>!i||q[0]!==p[i-1][0]||q[1]!==p[i-1][1]);G[k].push([p,end])},back=floor.b.filter(r=>r.d.type!=='log'),type=t=>floor.b.find(r=>r.d.type===t),care=r=>!r.d.extra&&['scan','exam','lab','chair','endo','gym'].includes(r.d.type);
 const into=(k,from,list)=>list.forEach(r=>{const x=mid(r)+dx[k];go(k,[...from,[x,lane[k]],[x,yb]])});
 const er=type('er'),im=type('scan');if(er){const x=mid(er)+dx.er,y=N+7.5;go('er',[[-.5,y],[6.3,y],[6.3,N+4.4]]);go('er',[[6.3,y],[x,y],[x,lane.er],[em,lane.er],[em,-3.4]]);if(im)go('er',[[x,y],[x,lk.pt],[mid(im)-3,lk.pt]]);const iz=type('iso');if(iz&&im){const a=iz.x0*BAY+1.3;go('er',[[a,N-4],[a,lk.pt],[mid(im)+3,lk.pt]])}}
 else if(up)into('er',[[em,-3.4],[em,lane.er]],back.filter(r=>['endo','scan','chair'].includes(r.d.type)));
 const lb=floor.f.find(r=>r.d.type==='lobby');let st=[[vis,-1.6],[vis,Q]];if(lb){const c=mid(lb);st=[[c,S+4],[c,S-7],[c+4.2,S-7],[c+4.2,Q]];go('pt',[...st,[vis,Q],[vis,-1.6]])}
 for(const r of floor.f)if(r.d.type==='food'){const c=mid(lb);go('pt',[...st,[(r.x0+r.n)*BAY-1.6,Q],[(r.x0+r.n)*BAY-1.6,yf-1]])}else if(r.d.type==='adm'){const c=mid(lb);go('pt',[[c,S-7],[c-4.2,S-7],[c-4.2,S-12.8],[(r.x0+r.n)*BAY+.9,S-12.8]])}else if(!['lobby','void'].includes(r.d.type)&&!(r.d.extra&&r.d.type==='office'))go('pt',[...st,[mid(r)+dx.pt,Q],[mid(r)+dx.pt,yf]]);
 for(const r of back.filter(care)){const x=mid(r)+dx.pt,p=near(x)+.5;go('pt',[...st,[p,Q],[p,lane.pt],[x,lane.pt],[x,yb]])}
 const s0=up?[[bed+.8,-4.6],[bed+.8,lane.st]]:[[-3,lane.st]];into('st',s0,back.filter(r=>r.d.type!=='iso'));{const z=type('iso'),m=type('scan');if(z&&m)go('st',[...s0,[mid(m),lane.st],[mid(m),lk.pt+.5],[mid(z),lk.pt+.5]])}
 for(const r of floor.f)if(!['lobby','void','cafe','food'].includes(r.d.type)){const x=mid(r)+dx.st+.6,p=near(x)-.5;go('st',[...s0,[p,lane.st],[p,2.9],[x,2.9],[x,yf]])}
 const lg=type('log'),lx=clean*BAY+1.65;if(lg&&!up){const e=lg.x0*BAY,sx=mid(lg),iz=type('iso'),im=type('scan'),er=type('er'),tr=type('trauma');go('cl',[[sx,N-5],[sx,N+3.4],[(lg.x0+lg.n*.72)*BAY+1.1,N+3.4],[(lg.x0+lg.n*.72)*BAY+1.1,yc],[lx,yc],[lx,N+4.6]]);
  if(iz)go('cl',[[lx,yc],[e+1.3,yc],[e+1.3,N+15],[mid(iz),N+15],[mid(iz),N+18]]);
  if(im){const c=im.x0*BAY+1.65;go('cl',[[c,N+4.6],[c,yc],[c+7.5,yc]]);const l=tr||er;if(l)go('cl',[[c,yc],[im.x0*BAY-5,yc]]);if(tr&&er)go('cl',[[im.x0*BAY-5,yc],[tr.x0*BAY-5,yc]])}}
 else if(clean!==undefined)for(const r of floor.b){const a=r.x0*BAY,b=a+r.n*BAY,m=mid(r),x=Math.abs(m-lx)<2.5?(lx-a>b-lx?a+3:b-3):m;go('cl',[[lx,N+4.6],[lx,yc],[x,yc]])}
 for(const r of back.filter(r=>!r.d.extra)){if(r.d.type==='iso'){const a=(r.x0+r.n)*BAY-1.1;go('dt',[[a,N+7.6],[a,N-4]]);continue}const x=mid(r)+dx.dt;go('dt',[[x,yb],[x,lane.dt],[dirty,lane.dt],[dirty,-7]])}
 if(!up)go('dt',[[dirty,-7],[dirty,lane.dt],[W+3.2,lane.dt],[W+3.2,-24]]);
 const draw=([p,end])=>{const d='M'+p.map(q=>f(q[0])+' '+f(q[1])).join('L'),[a,b]=p.slice(-2),A=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;return[d,end?`<path class="hd" transform="translate(${f(b[0])} ${f(b[1])}) rotate(${f(A)})" d="M1 0L-.7 -.85V.85z"/>`:'']};
 return`<g class="fw">${FLOWS.map(([k,,c])=>{const D=G[k].map(draw);return`<g class="w-${k}" style="--c:${c}"><path class="wh" d="${D.map(q=>q[0]).join('')}"/><path class="wl" d="${D.map(q=>q[0]).join('')}"/>${D.map(q=>q[1]).join('')}</g>`}).join('')}</g>`}
