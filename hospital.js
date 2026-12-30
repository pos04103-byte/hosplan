import * as T from 'three';
import {RoomEnvironment} from './lib/RoomEnvironment.js';
import {plan,DEPTS,BAY,PRE} from './plan.js?v=439312b9';
import {cores,courts as yards} from './floorplan.js?v=439312b9';
export {DEPTS};
export const HUE={care:'#4ea3fe',test:'#1f7fd6',op:'#324679',help:'#a9cdf3',ward:'#ffffff',lobby:'#ffffff'};
const X0=-52.8,D=20,ZR=21,H=5,WH=4,W='#ffffff',GAP=21;
const ease=t=>1-Math.pow(1-t,4),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;

export function createHospital(canvas,{small=false,still=false}={}){
 const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
 R.setPixelRatio(Math.min(devicePixelRatio||1,small?1.6:1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1;
 const S=new T.Scene(),cam=new T.PerspectiveCamera(9,1,200,3200);S.fog=new T.Fog('#e6f1fc',900,1100);
 const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.5;
 const sun=new T.DirectionalLight('#fffaf2',2.5);sun.position.set(-105,170,95);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?2048:4096);
 Object.assign(sun.shadow.camera,{left:-150,right:150,top:135,bottom:-125,near:20,far:520});sun.shadow.bias=-.0004;sun.shadow.normalBias=.14;sun.shadow.radius=4;S.add(sun);
 S.add(new T.HemisphereLight('#d9ebff','#dfe8f2',.7));
 const box=new T.BoxGeometry(1,1,1),ring=new T.TorusGeometry(1,.34,10,26),blob=new T.IcosahedronGeometry(1,2);
 const mat=(o={})=>new T.MeshStandardMaterial({roughness:.78,metalness:0,...o});
 const white=mat(),glass=mat({color:'#ffffff',roughness:.08,metalness:.4,envMapIntensity:1.5}),leaf=mat({roughness:.95});
 const m4=new T.Matrix4(),q0=new T.Quaternion(),q1=new T.Quaternion(),up=new T.Vector3(0,1,0),v=new T.Vector3(),s3=new T.Vector3(),col=new T.Color();
 class Bag{constructor(){this.a=[]}
  w(x,y,z,w,h,d,c,g){return this.b(x,y,z,w,h,d,c,g).b(x,h,z,w+.04,.07,d+.04,'#23324d',g)}
  b(x,y,z,w,h,d,c,g=0){this.a.push([x,y+h/2,z,w,h,d,c,g]);return this}
  mesh(geo=box,material=white,shadow=true){const n=this.a.length,k=new T.InstancedMesh(geo,material,Math.max(1,n));k.count=n;this.a.forEach((e,i)=>{k.setMatrixAt(i,m4.compose(v.set(e[0],e[1],e[2]),q0,s3.set(e[3],e[4],e[5])));k.setColorAt(i,col.set(e[6]))});k.castShadow=shadow;k.receiveShadow=true;k.frustumCulled=false;return k}}
 const tint=(h,l)=>'#'+col.set(h).lerp(new T.Color('#ffffff'),l).getHexString();

 const SOFT='#e6edf5',DARK='#4a5b73';
 const fit={
  bed(B,x,z,c,g){B.b(x,.25,z,1.05,.45,2.1,W,g).b(x,.7,z+.25,1,.16,1.5,c,g).b(x,.7,z-.78,.7,.2,.4,W,g).b(x,.25,z-1.12,1.1,1,.1,SOFT,g)},
  desk(B,x,z,c,g){B.b(x,0,z,1.7,.75,.75,W,g).b(x-.3,.75,z,.6,.45,.08,DARK,g).b(x,0,z+.95,.6,.5,.6,c,g)},
  room(B,O,t,x,z,w,d,c,g){const u=(k,n)=>x-w/2+w*(k+.5)/n;
   if(t==='er')fit.bed(B,x,z,c,g);
   else if(t==='op'){B.b(x,0,z,.6,.8,.6,DARK,g).b(x,.8,z,.9,.2,2.2,c,g).b(x+1.7,0,z-.6,.8,1.1,1.3,W,g).b(x-1.7,0,z+.5,.7,.9,1.1,W,g).b(x,2.35,z,1.3,.14,1.3,SOFT,g)}
   else if(t==='scan'){O.a.push([x,1.35,z-.5,1.25,1.25,1.6,W,g]);B.b(x,.75,z+1,.8,.2,2.9,c,g).b(x,0,z+1.7,.6,.75,.8,SOFT,g)}
   else if(t==='office')fit.desk(B,x,z-.4,c,g);
   else if(t==='exam'){fit.desk(B,x-w*.12,z-.6,c,g);if(d>5)fit.bed(B,x+w*.16,z+1.7,c,g)}
   else if(t==='lab'){for(let i=0;i<2;i++)B.b(u(i,2),0,z,1,.9,d*.62,W,g).b(u(i,2),.9,z-.7,.6,.5,.8,c,g).b(u(i,2),.9,z+.9,.5,.35,.6,DARK,g)}
   else if(t==='shelf'){const n=Math.max(2,Math.round(w/1.9));for(let i=0;i<n;i++)B.b(u(i,n),0,z,.7,1.9,d*.6,i%3?W:c,g)}
   else if(t==='chair'){const n=Math.max(1,Math.round(w/2.6));for(let i=0;i<n;i++)B.b(u(i,n),.2,z,1,.5,1.7,c,g).b(u(i,n),.5,z-.8,1,.9,.3,c,g).b(u(i,n)+.85,0,z-.7,.45,1.3,.5,W,g)}
   else if(t==='gym'){B.b(x,0,z-1,w*.5,.3,1.8,c,g).b(x-w*.2,.9,z+1.3,w*.45,.09,.09,DARK,g).b(x-w*.2,.9,z+2,w*.45,.09,.09,DARK,g)}
   else if(t==='wait'){for(let i=0;i<Math.max(1,Math.floor(w/2));i++)B.b(u(i,Math.max(1,Math.floor(w/2))),.1,z,1.5,.42,.7,c,g).b(u(i,Math.max(1,Math.floor(w/2))),.45,z-.3,1.5,.5,.14,c,g)}
  }};
 const BIG={office:3.3,er:3.3,op:6.6,scan:6.6,exam:3.3,lab:6.6,shelf:6.6,chair:6.6,gym:6.6,bed4:6.6,wait:6.6};
 function interior(w,type,hue,f){
  type={trauma:'er',iso:'er',log:'shelf',it:'shelf',cafe:'wait',food:'wait'}[type]||type;const B=new Bag,O=new Bag,c=W,fl=tint(hue,.12),co=tint(hue,.72),t=.17,h=1.7;let g=1;const Z=z=>z*f;
  B.b(0,-.35,0,w,.35,D,SOFT);B.b(0,0,0,w-.1,.04,D-.1,co);
  if(type==='lobby'){B.b(0,.04,Z(3),w-1,.03,12,tint(hue,.66));B.b(0,0,Z(-3),5,1.05,1,W,1);for(let i=0;i<4;i++)B.b(-w/2+2.6+i*(w-5.2)/3,0,Z(4),1.9,.5,1.9,c,2).b(-w/2+2.6+i*(w-5.2)/3,0,Z(7.6),1.2,.9,1.2,'#5fb37a',2);return{B,O}}
  const band=(z0,z1,rw,kind,door)=>{const d=Math.abs(z1-z0),zc=(z0+z1)/2,n=Math.max(1,Math.round(w/rw)),u=w/n;
   for(let i=0;i<n;i++,g++){const x=-w/2+u*(i+.5);B.b(x,.04,Z(zc),u-.12,.035,d-.12,fl,g);
    B.w(x-u/2,0,Z(zc),t,h,d,W,g);if(i===n-1)B.w(x+u/2,0,Z(zc),t,h,d,W,g);
    for(const dz of door){const gap=1.3,l=u-gap;B.w(x-gap/2,0,Z(dz),l,h,t,W,g)}
    for(const dz of [z0,z1])if(!door.includes(dz)&&Math.abs(dz)<9.9)B.w(x,0,Z(dz),u,h,t,W,g);
    fit.room(B,O,kind,x,Z(zc),u,d,c,g)}};
  
  const r=BIG[type];band(3.8,9.95,r<4?4.4:r,type,[3.8]);band(-3.4,1.4,type==='er'||type==='exam'?6.6:type==='scan'?3.3:r,({er:'shelf',exam:'wait',op:'shelf',scan:'office'})[type]||type,[1.4]);band(-9.95,-5.4,type==='gym'?6.6:3.3,type==='gym'?'wait':'exam',[-5.4]);
  return{B,O}}
 function wardFloor(w,gapB){const B=new Bag,O=new Bag,y='#4ea3fe',c=W,fl=tint(y,.06),t=.17,h=1.7;let g=1;B.b(0,-.3,0,w,.3,D,SOFT);B.b(0,0,0,w-.1,.04,D-.1,tint(y,.72));
  for(const f of[1,-1])for(let i=0;i<Math.round(w/BAY);i++,g++){const x=-w/2+BAY*(i+.5);if(f>0&&gapB.has(i))continue;B.b(x,.04,f*6.9,BAY-.12,.035,6,fl,g);B.w(x-BAY/2,0,f*6.9,t,h,6.1,W,g);if(i===Math.round(w/BAY)-1)B.w(x+BAY/2,0,f*6.9,t,h,6.1,W,g);B.w(x-.75,0,f*3.85,BAY-1.5,h,t,W,g);B.b(x-BAY/2+1.1,0,f*4.9,2,h,1.9,W,g);
   for(const a of[-1,1])for(const k of[0,1]){B.b(x+a*2,.25,f*(6.6+k*1.9),2,.45,1,W,g).b(x+a*1.75,.7,f*(6.6+k*1.9),1.35,.16,.95,c,g)}}
  for(const o of w>60?[-w/4,w/4]:[0]){for(const x of[-19,-11,11,19]){B.b(o+x,0,0,6,.05,3.4,tint(y,.4),g).w(o+x,0,1.7,6,h,t,W,g).w(o+x,0,-1.7,6,h,t,W,g).w(o+x-3,0,0,t,h,3.4,W,g).w(o+x+3,0,0,t,h,3.4,W,g);g++}
  B.b(o,0,0,9,.95,3,W,g).b(o,.95,0,7.4,.06,1.7,c,g)}return{B,O}}


 const GL='#2f6fb5';
 function shell(w,h,faces,hue,kind,dep=D){const F=new Bag,G=new Bag,ht=h;
  const face=(len,put)=>{put(0,0,len,.5,.55,W);put(0,ht-.75,len,.75,.62,kind<4?hue:W);put(0,.5,len,ht-1.25,.18,GL,1);
   if(kind===0){const n=Math.max(2,Math.round(len/1.1));for(let i=0;i<=n;i++)put(-len/2+.12+(len-.24)*i/n,.5,.24,ht-1.25,.62,hue)}
   else if(kind===1){const n=Math.max(2,Math.round(len/3.3)),u=len/n;for(let i=0;i<n;i++)put(-len/2+u*(i+.5)+(i%2?.5:-.5),.5,u*.42,ht-1.25,.5,hue)}
   else if(kind===2){put(0,.5,len,1.1,.5,hue);const n=Math.max(2,Math.round(len/1.65));for(let i=0;i<=n;i++)put(-len/2+.06+(len-.12)*i/n,1.6,.1,ht-2.35,.4,W)}
   else if(kind===3){const n=Math.max(2,Math.round(len/2.2)),u=len/n;for(let i=0;i<=n;i++)put(-len/2+Math.min(len-.3,Math.max(.3,u*i)),.5,.6,ht-1.25,.55,hue)}
   else{const n=Math.max(2,Math.round(len/3.3));for(let i=0;i<=n;i++)put(-len/2+.07+(len-.14)*i/n,.5,.12,ht-1.25,.5,W)}};
  for(const f of faces){if(f==='N'||f==='S'){const z=(f==='S'?1:-1)*(dep/2-.3);face(w,(x,y,l,k,th,c,g)=>(g?G:F).b(x,y,z,l,k,th,c))}else{const x=(f==='E'?1:-1)*(w/2-.3);face(dep,(z,y,l,k,th,c,g)=>(g?G:F).b(x,y,z,th,k,l,c))}}
  const o=new T.Group;o.add(F.mesh(),G.mesh(box,glass));return o}

 const root=new T.Group;S.add(root);
 const ROAD='#a7b5c6',WALK='#f6f9fc',LAWN='#93c4a0',LINE='#ffffff';
 const trees=[],Y=-.3;
 const flat=(pts,c,y)=>{const sh=new T.Shape(pts.map(p=>new T.Vector2(p[0],-p[1]))),m=new T.Mesh(new T.ShapeGeometry(sh),mat({color:c}));m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;root.add(m);return m};
 {const B=new Bag,C=new Bag;const g=(x,z,w,d,c,y=0,h=.06)=>B.b(x,Y+y,z,w,h,d,c);
  g(0,0,620,520,'#e3ebf4',-.12);
  g(0,71,620,15,ROAD,-.02);g(-90,-10,11,520,ROAD,-.025);g(0,-68,620,10,ROAD,-.025);g(118,-10,11,520,ROAD,-.025);
  for(let x=-300;x<300;x+=8)if(Math.abs(x+90)>9&&Math.abs(x-118)>9)g(x,71,4,.22,LINE,.05,.02);for(const z of[64.1,77.9])g(0,z,620,.16,LINE,.05,.02);
  for(let z=-240;z<240;z+=8)if(Math.abs(z-71)>10&&Math.abs(z+68)>8)for(const x of[-90,118])g(x,z,.2,4,LINE,.05,.02);
  g(14,-1,190,124,LAWN,.02);g(14,59,197,8.6,WALK,.04);g(14,-61.5,197,4,WALK,.04);g(-82.2,0,4.6,126,WALK,.04);g(110.2,0,4.6,126,WALK,.04);g(14,82,620,7,WALK,-.01);
  g(7.5,35.9,129,9.7,WALK,.05);g(3.5,51,8,7.6,WALK,.05);
  const lane=(x,z,w,d)=>g(x,z,w,d,ROAD,.09);lane(11.2,44,137,6.6);lane(-53.6,54,6.8,21);
  for(let x=-46;x<70;x+=7)if(Math.abs(x-3.5)>5)g(x,44,3,.16,LINE,.16,.02);
  flat([[-47,40.9],[-41.5,36.8],[-6.5,36.8],[-1,40.9]],'#b9c7d8',Y+.165);for(let k=0;k<=5;k++)g(-41+k*6.8,38.8,.16,3.6,LINE,.175,.02);g(-24,40.75,35,.14,LINE,.175,.02);
  lane(-70,8,7.4,113);lane(3,-44.6,153.4,7);lane(76,8,7.4,113);lane(-59.55,-21,13.5,13);g(-58.6,-21,11.2,11.2,'#ffd5d0',.17,.02);
  for(let z=-40;z<54;z+=7)if(z<-28||z>-14){g(-70,z,.16,3,LINE,.16,.02);if(Math.abs(z-44)>5&&Math.abs(z-6.6)>4)g(76,z,.16,3,LINE,.16,.02)}
  g(-55.2,9.5,4.6,43,WALK,.05);
  lane(93,-6,27,62);for(const x of[84.6,101.4])for(let z=-34;z<=22;z+=2.7)g(x,z,5.2,.12,LINE,.17,.02);
  g(80.9,-24,2,26,WALK,.15);g(80.9,12,2,26,WALK,.15);
  const zx=(x,z,d)=>{for(let i=-d/2+.6;i<d/2;i+=1.15)g(x,z+i,5,.6,LINE,.18,.02)},zz=(x,z,w)=>{for(let i=-w/2+.6;i<w/2;i+=1.15)g(x+i,z,.6,5,LINE,.18,.02)};
  zx(3.5,44,6.6);zx(3.5,71,14);zz(-53.6,59,6.8);zz(-70,59,7.4);zz(76,59,7.4);zz(76,6.6,7.4);zz(-90,59,11);zz(118,59,11);
  const T1=(x,z,s=1)=>trees.push([x,z,s]);
  for(let x=-44;x<=68;x+=9.4)if(Math.abs(x-3.5)>6)T1(x,51.5,1);for(let x=-80;x<=108;x+=12)T1(x,-55,1.05);for(let z=-46;z<=44;z+=11)T1(-79,z,1);for(let z=-46;z<=48;z+=11)T1(108.6,z,.95);
  for(let x=-200;x<240;x+=13)if(Math.abs(x+90)>8&&Math.abs(x-118)>8&&Math.abs(x-3.5)>6)T1(x,83,1);
  let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
  const block=(x0,x1,z0,z1)=>{for(let x=x0;x<x1;x+=25)for(let z=z0;z<z1;z+=24){if(rnd()<.14)continue;const w=13+rnd()*7,d=12+rnd()*7,h=5+rnd()*rnd()*24;C.b(x+12,Y,z+12,w,h,d,'#f1f5fa');if(rnd()>.55)C.b(x+12+(rnd()-.5)*4,Y+h,z+12,w*.4,2,d*.4,'#f1f5fa')}};
  block(-290,-100,-235,-78);block(-82,110,-235,-78);block(128,300,-235,-78);block(-290,-100,-60,60);block(128,300,-60,60);block(-290,300,90,215);
  root.add(B.mesh(),C.mesh())}
 const crown=new T.InstancedMesh(blob,leaf,trees.length),trunk=new T.InstancedMesh(box,white,trees.length);crown.castShadow=trunk.castShadow=true;crown.receiveShadow=true;crown.frustumCulled=trunk.frustumCulled=false;const GREEN=['#5fa877','#76b98a','#4f9a6a','#86c496'];
 trees.forEach((t,i)=>{crown.setColorAt(i,col.set(GREEN[(i*7)%4]));trunk.setColorAt(i,col.set('#9a8f86'))});root.add(crown,trunk);
 const treeNow=trees.map(()=>-1);let treeAt=0;
 const setTree=(i,k)=>{if(Math.abs(treeNow[i]-k)<.002)return;treeNow[i]=k;const[x,z,s]=trees[i],u=Math.max(.001,s*k);crown.setMatrixAt(i,m4.compose(v.set(x,Y+3.5*u,z),q0,s3.set(1.75*u,1.95*u,1.75*u)));trunk.setMatrixAt(i,m4.compose(v.set(x,Y+1*u,z),q0,s3.set(.25*u,2.2*u,.25*u)));crown.instanceMatrix.needsUpdate=trunk.instanceMatrix.needsUpdate=true};
 const path=(pts,r=5)=>{const c=new T.CurvePath;let a=new T.Vector3(pts[0][0],0,pts[0][1]);for(let i=1;i<pts.length;i++){const p=new T.Vector3(pts[i][0],0,pts[i][1]);if(i<pts.length-1){const n=new T.Vector3(pts[i+1][0],0,pts[i+1][1]),d1=p.clone().sub(a).setLength(r),d2=n.clone().sub(p).setLength(r),e=p.clone().sub(d1),f=p.clone().add(d2);c.add(new T.LineCurve3(a,e));c.add(new T.QuadraticBezierCurve3(e,p,f));a=f}else c.add(new T.LineCurve3(a,p))}c.len=c.getLength();return c};
 const near=path([[300,67.4],[-300,67.4]]),far=path([[-300,74.6],[300,74.6]]),drop=path([[300,67.4],[77.8,67.4],[77.8,42.4],[-55.2,42.4],[-55.2,67.4],[-300,67.4]]),
  amb=path([[300,67.4],[-68.2,67.4],[-68.2,-42.9],[74.2,-42.9],[74.2,67.4],[-300,67.4]]),side=path([[-92.6,-230],[-92.6,240]]),side2=path([[115.4,-230],[115.4,240]]);
 const CARS=[[near,.05,9,'#ffffff'],[near,.36,9,'#324679'],[near,.72,9,'#dfe7f0'],[far,.12,9.5,'#ffffff'],[far,.42,9.5,'#4ea3fe'],[far,.63,9.5,'#ffffff'],[far,.86,9.5,'#5b6b84'],[drop,.36,6,'#ffffff'],[drop,.54,6,'#4ea3fe'],[drop,.8,6,'#dfe7f0'],[side,.3,8,'#ffffff'],[side,.7,8,'#324679'],[side2,.5,8,'#ffffff'],[amb,.44,8,'#ffffff',1]];
 const PARK=[];for(let i=0;i<21;i++)for(const x of[84.6,101.4])if((i*5+(x>90?2:0))%7<4)PARK.push([x,-32.6+i*2.7,['#ffffff','#dfe7f0','#324679','#ffffff','#7fb4ea'][(i*3+(x>90?1:0))%5]]);
 const carB=new T.InstancedMesh(box,white,CARS.length*3+PARK.length*2+6);carB.castShadow=true;carB.frustumCulled=false;root.add(carB);
 const car=(k,x,z,a,c,big)=>{q1.setFromAxisAngle(up,a);const l=big?5.6:4.5,h=big?1.7:.85;carB.setMatrixAt(k,m4.compose(v.set(x,.15+h/2,z),q1,s3.set(l,h,1.9)));carB.setColorAt(k,col.set(c));carB.setMatrixAt(k+1,m4.compose(v.set(x,(big?1.85:1)+.3,z),q1,s3.set(big?1.1:2.5,big?.3:.62,big?1.5:1.65)));carB.setColorAt(k+1,col.set(big?'#ff4b3e':'#2b3a55'))};
 {let k=CARS.length*3;for(const[x,z,c]of PARK){car(k,x,z,0,c);k+=2}car(k,-57.4,-23.5,0,'#ffffff',1);k+=2;for(const[x,c]of[[-37.6,'#ffffff'],[-24,'#4ea3fe']]){car(k,x,38.7,0,c);k+=2}}
 const WALKS=[path([[-85,60.6],[108,60.6]]),path([[108,58],[-85,58]]),path([[3.5,88],[3.5,36],[-23,34.5],[-23,31.5]],2),path([[68,34],[-46,34]]),path([[-82,54],[-82,-56]]),path([[92,6.6],[54,6.6]]),path([[110,-56],[110,54]]),path([[-30,33],[-55.2,33],[-55.2,-12.6]],2)],
  MEN=[];WALKS.forEach((p,i)=>{for(let k=0;k<[9,8,8,7,4,5,4,4][i];k++)MEN.push([p,(k+.37*(i+1)%1)/[9,8,8,7,4,5,4,4][i],1.2+((k*7+i)%5)*.12])});
 const men=new T.InstancedMesh(box,white,MEN.length*2);men.castShadow=true;men.frustumCulled=false;MEN.forEach((m,i)=>{men.setColorAt(i*2,col.set(['#324679','#4ea3fe','#5b6b84','#ffffff','#2b3a55'][i%5]));men.setColorAt(i*2+1,col.set('#e9c9ae'))});root.add(men);
 const PT=new T.Vector3,TG=new T.Vector3;
 const move=t=>{CARS.forEach(([p,o,sp,c,big],i)=>{const u=(o+t*sp/p.len)%1;p.getPointAt(u,PT);p.getTangentAt(u,TG);car(i*3,PT.x,PT.z,Math.atan2(-TG.z,TG.x),c,big)});carB.instanceMatrix.needsUpdate=true;
  MEN.forEach(([p,o,sp],i)=>{const u=(o+t*sp/p.len)%1;p.getPointAt(u,PT);const y=-.1;men.setMatrixAt(i*2,m4.compose(v.set(PT.x,y+.72,PT.z),q0,s3.set(.46,1.44,.34)));men.setMatrixAt(i*2+1,m4.compose(v.set(PT.x,y+1.62,PT.z),q0,s3.set(.3,.34,.3)))});men.instanceMatrix.needsUpdate=true};

 const lv=[0,1,2,3,4].map(()=>{const g=new T.Group;root.add(g);return g});
 let parts=[],clock=0,first=true,info={},P=null,L=16;const state={on:new Set(PRE[1][1]),beds:PRE[1][2],open:0,loose:0,only:0,hover:-1};
 const add=(o,level,at,e={})=>{const p={o,level,at,x:0,z:0,...e};lv[level].add(o);parts.push(p);return p};
 const X=b=>X0+b*BAY,topMat=()=>mat({transparent:true});
 function street(no,half,roofed){const len=L*BAY,cx=X(L/2),g=new T.Group,B=new Bag,A=new Bag,Gl=new Bag,y=-.35,c='#f4f8fd',C=cores(L),pieces=[[cx,-9.6,len,2.8]];
  const strip=(x0,x1)=>pieces.push([X0+(x0+x1)/2,-3,x1-x0,10.4]);
  if(half)for(const q of C)strip(q.x*BAY,(q.x+q.n)*BAY);else{pieces.push([cx,6.6,len,8.8]);let e=0;for(const[a,b]of yards(L)){strip(e,a);e=b;if(no<2)B.b(X0+(a+b)/2,y+.02,-3,b-a,.1,10.2,LAWN)}strip(e,len)}
  for(const[x,z,w,d]of pieces){B.b(x,y,z,w,.35,d,'#dfe8f2').b(x,0,z,w-.04,.05,d-.04,z===6.6?'#d9ebff':c);if(roofed)A.b(x,H-.5,z,w,.5,d,W)}
  for(const q of C){const x=X(q.x),w=q.n*BAY,wl=(a,b,p,d)=>B.w(a,0,b,p,1.7,d,W),k='#9db4d3',lf=(a,b,p,d)=>B.b(a,0,b,p,1.7,d,k).b(a,1.7,b,p,.06,d,'#5f7fae');
   wl(x+.2,-3,.4,10.4);wl(x+w-.2,-3,.4,10.4);
   if(q.t==='er'){for(let i=0;i<2;i++)lf(x+1.6,-6.1+i*4.2,2.5,4);wl(x+w/2,2,w,.4)}else if(q.t==='visit'){wl(x+w/2,-8,w,.4);for(let i=0;i<3;i++)for(const a of[4.5,11.7])lf(x+a,-6.3+i*2.75,2.5,2.6);lf(x+1.8,-4.4,2.6,6);wl(x+16.4,-1.8,.3,8);wl(x+3.2,2,6,.4);wl(x+13.4,2,6,.4);if(q.dt)lf(x+18,-6.9,2.8,2)}
   else{const M=u=>q.m?x+w-u:x+u;for(let i=0;i<2;i++)for(const a of[4.55,11.85])lf(M(a),-5.1+i*4.2,2.5,4);lf(M(1.8),-2.4,2.6,5.4);if(q.dt)lf(M(1.7),-6.9,2.6,2);wl(M(3),2,5.6,.4);wl(M(11.9),2,2.6,.4)}}
  const floor=B.mesh();g.add(floor);const sh=new T.Group;for(const f of[-1,1]){const e=shell(half?2.8:22,H,['S'],W,4,1);e.rotation.y=f*Math.PI/2;e.position.set(f<0?X(0)+.35:X(L)-.35,0,half?-9.6:0);sh.add(e)}
  if(half){const e=shell(len,H,['S'],W,4,1);e.position.set(cx,0,-8.6);sh.add(e);const k=new Bag;for(const q of C)k.b(X(q.x+q.n/2),.1,-3,q.n*BAY-.2,H-.6,10.2,W);sh.add(k.mesh())}
  else{const F=new Bag,G=new Bag;for(const[a,b]of yards(L)){const len=b-a,mx=X0+(a+b)/2,z0=-8.2,z1=2.2,n=Math.max(1,Math.round(len/3.3)),m=3;
   for(const z of[z0,z1]){const s=z===z0?-1:1,q=z+s*.12;F.b(mx,0,q,len,.4,.24,W).b(mx,H-.75,q,len,.75,.24,W);G.b(mx,.4,q+s*.02,len,H-1.15,.12,GL);for(let i=0;i<=n;i++)F.b(X0+a+.06+(len-.12)*i/n,.4,q,.12,H-1.15,.24,W)}
   for(const x of[a,b]){const s=x===a?-1:1,q=X0+x+s*.12;F.b(q,0,-3,.24,.4,10.4,W).b(q,H-.75,-3,.24,.75,10.4,W);G.b(q+s*.02,.4,-3,.12,H-1.15,10.4,GL);for(let i=0;i<=m;i++)F.b(q,.4,z0+.06+(z1-z0-.12)*i/m,.24,H-1.15,.12,W)}}sh.add(F.mesh(),G.mesh(box,glass))}g.add(sh);
  const roof=new T.Group;if(roofed){if(!half){Gl.b(cx,H,6.6,len-6,.5,4.6,'#7fb4ea');for(let i=1;i<L*2-1;i++)A.b(X(i/2),H,6.6,.22,.62,4.9,W)}roof.add(A.mesh(box,topMat()),Gl.mesh(box,mat({transparent:true,roughness:.15,metalness:.2})))}g.add(roof);return{o:g,shell:sh,roof,inst:[floor]}}
 const gd=new T.Group;root.add(gd);
 function ground(){gd.traverse(m=>{if(m.isInstancedMesh)m.dispose()});gd.clear();const B=new Bag,e=X(L),g=(x,z,w,d,c,y=0,h=.06)=>B.b(x,Y+y,z,w,h,d,c);
  g((X0+e)/2,-33.2,e-X0+4,4.4,WALK,.05);g(e+2.2,1,4.4,68,WALK,.05);g((e+72.3)/2,6.6,72.3-e,4.6,WALK,.055);
  for(const r of P.floors[0].b){const x=X(r.x0+r.n/2);if(r.d.type==='log'){g(x,-36.2,11,10,ROAD,.09);for(const k of[-3.6,0,3.6])g(x+k,-36,.16,8,LINE,.17,.02);B.b(x-1.8,Y+.5,-36.6,2.4,2.5,6.2,W).b(x-1.8,Y+.4,-40.6,2.3,2,1.5,'#4ea3fe').b(x,4.2,-32.6,11,.4,3.6,W)}
   if(r.d.type==='iso'){g(x,-36.2,6,10,ROAD,.09);g(x,-34.6,5,5.6,'#ffd5d0',.17,.02);B.b(x,4,-33,6.4,.4,4.6,W)}}
  gd.add(B.mesh())}
 function build(){
  const old=new Map(parts.filter(p=>p.key!==undefined).map(p=>[p.key,p]));for(const p of parts){p.o.parent.remove(p.o);p.o.traverse(m=>{if(m.isInstancedMesh)m.dispose()})}parts=[];
  P=plan(state.on,state.beds);L=P.L;const floors=[...(P.base?[P.base]:[]),...P.floors];
  for(const q of floors){const no=q.no,over=P.floors[no],t=first?.3+no*1.1:-99;
   if(q!==P.base||1){const s=street(no,q.half,no>0&&(!over||over.half));add(s.o,no,first?t:old.has('s'+no)?-99:clock,{key:'s'+no,shell:s.shell,roof:s.roof,inst:s.inst,street:true,low:!no})}
   for(const[key,f]of[['b',-1],['f',1]])(q[key]||[]).forEach((r,i,row)=>{const w=r.n*BAY,x=X(r.x0+r.n/2),g=new T.Group,hue=HUE[r.d.kind],lob=r.d.id==='lobby',ex=r.d.extra&&!lob,{B,O}=interior(w-.06,lob?'lobby':r.d.type,ex?'#cfe0f2':lob?'#4ea3fe':hue,f),bm=B.mesh();g.add(bm);let om;if(O.a.length){om=O.mesh(ring);g.add(om)}
     const faces=[f>0?'S':'N'];if(!i)faces.push('W');if(i===row.length-1)faces.push('E');
     const kind=lob?4:ex?4:(r.d.id*3+no)%4,sh=no?shell(w-.06,H,faces,ex?W:hue,kind):new T.Group;if(no){for(const s of['W','E'])if(!faces.includes(s)){const n=new Bag().b((s==='E'?1:-1)*(w/2-.2),.1,0,.2,H-.6,D-1,tint(ex?W:hue,.1));sh.add(n.mesh())}sh.add(new Bag().b(0,.1,-f*(D/2-.2),w-.5,H-.6,.2,tint(ex?W:hue,.1)).mesh())}
     g.add(sh);const roof=new T.Group,G=new Bag;if(no){G.b(0,H-.5,0,w,.5,D,ex?W:lob?'#eaf4ff':hue);const open=!over||(over.half&&f>0),under=!over&&f<0&&(x>X(P.ward.x0)-w/2&&x<X(P.ward.x0+P.ward.len)+w/2);
      if(!over&&!under){G.b(0,H,0,w-1.6,.12,D-1.6,f>0?LAWN:'#e7eff8');if(f<0){const n=Math.max(1,Math.round((w-3)/3.3));for(let k=0;k<n;k++)for(const z of[-5,0,5])G.b(-w/2+1.5+(w-3)*(k+.5)/n,H+.2,z,2.6,.22,3.6,'#3f6fb0')}}
      if(open&&over)G.b(0,H,0,w-.06,.12,D-1.2,LAWN);roof.add(G.mesh(box,topMat()))}
     g.add(roof);const pk='d'+r.d.id+'-'+no,o=old.get(pk);const p=add(g,no,first?t+.35+i*.14+(f>0?.35:0):o?-99:clock,{key:pk,dept:r.d,x,z:f*ZR,w,shell:sh,roof,inst:[bm,om].filter(Boolean),low:!no});if(o&&(Math.abs(o.x-x)>.1||Math.abs(o.w-w)>.1)){p.fx=o.x-x;p.fs=o.w/w;p.ft=clock}})}
  const TW=P.ward.len*BAY,tx=X(P.ward.x0+P.ward.len/2),CW=[],tpl=wardFloor(TW-.06,new Set(CW.flatMap(q=>Array.from({length:q.n},(_,k)=>q.x+k-P.ward.x0))));
  for(let i=0;i<P.ward.n;i++){const g=new T.Group,bm=tpl.B.mesh(),sh=shell(TW,WH,['N','S','E','W'],'#4ea3fe',5),roof=new T.Group,top=i===P.ward.n-1,G=new Bag;
   {const F=new Bag;for(const s of[-1,1]){const n=P.ward.len*2;for(let k=0;k<=n;k++)F.b(Math.max(-TW/2+.5,Math.min(TW/2-.5,-TW/2+TW*k/n)),.5,s*(D/2-.32),1,WH-1.25,.5,W)}for(const s of[-1,1])for(let k=0;k<=6;k++)F.b(s*(TW/2-.32),.5,Math.max(-D/2+.5,Math.min(D/2-.5,-D/2+D*k/6)),.5,WH-1.25,1,W);for(const q of CW){const x=X(q.x+q.n/2)-tx,w=q.n*BAY-.6;F.b(x,0,16.4,w,WH,13,W);for(const k of[-1,1])F.b(x+k*w*.3,.5,22.96,1.5,WH-1.2,.1,GL);if(top)F.b(x,WH,16.4,w,2.2,13,W)}sh.add(F.mesh())}
   G.b(0,WH-.5,0,TW,.5,D,W);if(top){G.b(0,WH,0,TW,.9,.3,W).b(0,WH,D/2-.15,TW,.9,.3,W).b(0,WH,-D/2+.15,TW,.9,.3,W).b(TW/2-.15,WH,0,.3,.9,D,W).b(-TW/2+.15,WH,0,.3,.9,D,W).b(0,WH,0,16,3.4,9,W).b(0,WH+1,4.55,14,1.4,.1,GL);for(const s of[-1,1])for(let k=0;k<4;k++)for(const z of[-5,1])G.b(s*(13+k*3.2),WH+.2,z+2,2.6,.2,4.6,'#3f6fb0')}
   roof.add(G.mesh(box,topMat()));g.add(bm,sh,roof);const pk='w'+(P.ward.two?2:1)+i,o=old.get(pk);add(g,4,first?.9+P.pod*1.1+i*.22:o?-99:clock+i*.05,{key:pk,ward:true,shell:sh,roof,inst:[bm],i,n:P.ward.n,x:tx,z:-ZR,base:i*WH})}
  {const B=new Bag;B.b(-23.1,4.6,36.2,26,.5,10.4,W);for(const x of[-34,-23,-12])B.b(x,Y,35.9,.35,4.9,.35,'#5b6b84');add(B.mesh(),1,first?3.4:-99,{canopy:true})}
  {const B=new Bag;B.b(-58.6,4.6,-21,11.6,.5,12.4,W).b(-58.6,4.2,-14.7,11.6,1.3,.25,'#ff4b3e').b(-64.5,4.2,-21,.25,1.3,12.4,'#ff4b3e');for(const z of[-26.6,-15.4])B.b(-64,Y,z,.3,4.9,.3,'#5b6b84');add(B.mesh(),1,first?1.9:-99,{key:'er',canopy:true})}
  ground();
  info={beds:P.beds,floors:P.up,pod:P.pod,wards:P.ward.n,area:P.area,L};first=false;return info}

 const view={az:.62,el:.44,dist:760,tx:0,ty:10,tz:0,ox:0,oy:0},pos=new T.Vector3();
 const yOf=k=>{const e=state.open,c=k===4?P.pod*H:(k-1)*H,o=(k===4?P.pod+1:k)*GAP+(P.base?0:-GAP)+.4;return mix(c,o,e)};
 function place(){const e=state.open,t=clock,lo=state.loose,on=state.only;let moving=!still;
  lv.forEach((g,k)=>{g.position.y=yOf(k)+(k>1?on*on*150:0);g.visible=k===0?e>.02&&!!P.base:k===1||on<.86});
  for(const p of parts){const b=p.at<-50?1:cl((t-p.at)/.9),a=ease(b);p.a=b;if(b<1)moving=true;let y=(1-a)*46;
   if(p.ward)y+=p.base+e*(p.i===p.n-1&&p.n>1?13:0)+lo*(150+p.i*14);
   let x=p.x,z=p.z;
   if(p.dept&&lo){const k=p.level-1;x=p.x+(p.x)*.34*lo;z=p.z+Math.sign(p.z)*lo*(6-k*2);y+=lo*(4+k*21)}
   if(p.street||p.garden||p.canopy){const s=1-sm(0,.35,lo);p.o.visible=b>0&&s>.01&&(p.street?1:e<.35&&on<.3);p.o.scale.y=Math.max(.001,s)}else p.o.visible=b>0&&!(p.ward&&lo>.96);
   if(p.dept&&p.dept.id===state.hover)y+=1.5;
   if(p.fx!==undefined){const k=ease(cl((t-p.ft)/.8));x+=p.fx*(1-k);p.o.scale.x=mix(p.fs,1,k);if(k<1)moving=true}
   p.o.position.set(x,y,z);
   const k=p.low?1:p.ward?(p.i===p.n-1?e:0):Math.max(e,p.level===1?on:0);
   if(p.shell){const s=1-sm(0,.7,k);p.shell.visible=s>.004;p.shell.scale.y=Math.max(.001,s);for(const m of p.inst)m.visible=k>.001||p.street||lo>.01}
   if(p.roof){const o=1-sm(.05,.5,k);p.roof.visible=o>.01;p.roof.position.y=k*10;p.roof.traverse(m=>{if(m.material){m.material.opacity=o;m.castShadow=o>.6;m.material.depthWrite=o>.5}})}}
  if(treeNow[0]<0)trees.forEach((q,i)=>setTree(i,1));
  if(!still||treeNow.moved===undefined){move(still?3:t);treeNow.moved=1}return moving}
 function camera(){const{az,el,dist,tx,ty,tz}=view;cam.position.set(tx+Math.sin(az)*Math.cos(el)*dist,ty+Math.sin(el)*dist,tz+Math.cos(az)*Math.cos(el)*dist);cam.lookAt(tx,ty,tz);S.fog.near=dist+45;S.fog.far=dist+(el>1?420:215);const w=canvas.clientWidth,h=canvas.clientHeight;cam.setViewOffset(w,h,-view.ox*w,-view.oy*h,w,h);cam.updateMatrixWorld()}
 function resize(){const w=canvas.clientWidth||1,h=canvas.clientHeight||1;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 function render(){const mv=place();camera();R.render(S,cam);return mv}
 function at(p,u=4){pos.set(p.o.position.x,lv[p.level].position.y+p.o.position.y+u,p.o.position.z).project(cam);return[(pos.x*.5+.5)*canvas.clientWidth,(-pos.y*.5+.5)*canvas.clientHeight]}
 const ray=new T.Raycaster,pt=new T.Vector2,bx=new T.Box3,hit=new T.Vector3;
 const proj=(x,z,y=0)=>{pos.set(x,y,z).project(cam);return[(pos.x*.5+.5)*canvas.clientWidth,(-pos.y*.5+.5)*canvas.clientHeight]};
 function pick(x,y){pt.set(x/canvas.clientWidth*2-1,-y/canvas.clientHeight*2+1);ray.setFromCamera(pt,cam);let best=1e9,r=-1;for(const p of parts)if(p.dept&&typeof p.dept.id==='number'&&lv[p.level].visible){const Yy=lv[p.level].position.y+p.o.position.y,q=p.o.position;bx.min.set(q.x-p.w/2,Yy,q.z-D/2);bx.max.set(q.x+p.w/2,Yy+4,q.z+D/2);if(ray.ray.intersectBox(bx,hit)){const d=hit.distanceTo(cam.position);if(d<best){best=d;r=p.dept.id}}}return r}
 build();resize();
 return{state,view,build,render,resize,at,proj,pick,parts:()=>parts,plan:()=>P,info:()=>info,step:dt=>{clock+=dt},skip:()=>{clock+=20},renderer:R,cam}}
