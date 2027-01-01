import * as T from 'three';
import * as Z from './real.js?v=dec66378';
import {plan,DEPTS,BAY,PRE} from './plan.js?v=dec66378';
import {cores,courts as yards} from './floorplan.js?v=dec66378';
import {letters} from './sign.js?v=dec66378';
export {DEPTS};
export const HUE={care:'#4ea3fe',test:'#1f7fd6',op:'#324679',help:'#a9cdf3',ward:'#ffffff',lobby:'#ffffff'};
const X0=-52.8,D=20,ZR=21,H=5,WH=4,W='#ffffff',GAP=21,WD=27.6,WZ=-3;
const ease=t=>1-Math.pow(1-t,4),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;

export function createHospital(canvas,{small=false,still=false}={}){
 const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
 R.setPixelRatio(Math.min(devicePixelRatio||1,small?1.6:1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1;
 const S=new T.Scene(),cam=new T.PerspectiveCamera(24,1,40,2000);S.fog=new T.Fog('#dbe8f3',900,1100);S.background=new T.Color('#dbe8f3');
 S.environment=Z.sky(R);S.environmentIntensity=.62;const PO=Z.post(R,small);
 const sun=new T.DirectionalLight('#fff0da',3.3);sun.position.set(-150,150,110);sun.castShadow=true;sun.shadow.mapSize.setScalar(small?2048:4096);
 Object.assign(sun.shadow.camera,{left:-150,right:150,top:135,bottom:-125,near:20,far:520});sun.shadow.bias=-.0004;sun.shadow.normalBias=.14;sun.shadow.radius=2.5;S.add(sun);
 
 const box=new T.BoxGeometry(1,1,1),ring=new T.TorusGeometry(1,.34,10,26),blob=Z.treeGeo(small?260:520);
 const mat=(o={})=>new T.MeshStandardMaterial({roughness:.78,metalness:0,...o});
 const white=Z.surf(),plain=mat({vertexColors:true,roughness:.35,metalness:.1}),glass=Z.glass(4.25),glassW=Z.glass(3.25),leaf=mat({roughness:.8,vertexColors:true,side:T.DoubleSide});let seed=5;const rnd1=()=>(seed=(seed*16807)%2147483647)/2147483647,SEED=()=>'#'+new T.Color(rnd1(),.3,.4).getHexString();
 const m4=new T.Matrix4(),q0=new T.Quaternion(),q1=new T.Quaternion(),up=new T.Vector3(0,1,0),v=new T.Vector3(),s3=new T.Vector3(),col=new T.Color();
 class Bag{constructor(){this.a=[]}
  w(x,y,z,w,h,d,c,g){return this.b(x,y,z,w,h,d,c,g).b(x,h,z,w+.04,.07,d+.04,'#23324d',g)}
  b(x,y,z,w,h,d,c,g=0){this.a.push([x,y+h/2,z,w,h,d,c,g]);return this}
  mesh(geo=box,material=white,shadow=true){const n=this.a.length,k=new T.InstancedMesh(geo,material,Math.max(1,n));k.count=n;this.a.forEach((e,i)=>{k.setMatrixAt(i,m4.compose(v.set(e[0],e[1],e[2]),q0,s3.set(e[3],e[4],e[5])));k.setColorAt(i,col.set(e[6]))});k.castShadow=shadow;k.receiveShadow=true;k.frustumCulled=false;k.userData.a=this.a;return k}}
 const fly=(k,c,up=0)=>{if(k.userData.c===c)return;k.userData.c=c;const a=k.userData.a;for(let i=0;i<a.length;i++){const e=a[i],q=((i*73+17)%101)/101,d=q*.42+cl(e[1]/6)*.28,u=ease(cl((c-d*.9)/.36)),o=(1-u)*13,sx=up?0:Math.abs(e[0])*(e[5]>e[3]?1:0)>0?Math.sign(e[0]):0,sz=up||sx?0:Math.sign(e[2]);k.setMatrixAt(i,m4.compose(v.set(e[0]+sx*o,e[1]+(1-u)*(up?9:4),e[2]+sz*o),q0,s3.set(e[3]*Math.max(.001,u),e[4]*Math.max(.001,u),e[5]*Math.max(.001,u))))}k.instanceMatrix.needsUpdate=true};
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
  type={trauma:'er',iso:'er',log:'shelf',cook:'shelf',it:'shelf',cafe:'wait',food:'wait',adm:'office'}[type]||type;const B=new Bag,O=new Bag,c=W,fl=tint(hue,.12),co=tint(hue,.72),t=.17,h=1.7;let g=1;const Z=z=>z*f;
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
 const solid=(w,vo)=>{const o=[];let e=-w/2;for(const[a,b]of vo){o.push([e,a]);e=b}o.push([e,w/2]);return o};
 function wardFloor(w,vo,co){const B=new Bag,O=new Bag,y='#4ea3fe',c=W,fl=tint(y,.06),t=.17,h=1.7,n=Math.round(w/BAY);let g=1;
  for(const f of[1,-1])B.b(0,-.3,f*9.5,w,.3,8.6,SOFT).b(0,0,f*9.5,w-.1,.04,8.5,tint(y,.72));for(const[a,b]of solid(w,vo))B.b((a+b)/2,-.3,0,b-a,.3,10.4,SOFT).b((a+b)/2,0,0,b-a-.05,.04,10.4,tint(y,.72));
  const ns=new Set(co.filter(q=>q.t==='visit').map(q=>Math.floor(((q.a+q.b)/2+w/2)/BAY)));
  for(const f of[1,-1])for(let i=0;i<n;i++,g++){const x=-w/2+BAY*(i+.5);if(f>0&&ns.has(i)){B.b(x,0,8.6,5.6,.95,.8,W,g).b(x,.95,8.6,5.7,.06,.95,c,g).b(x,0,11.6,5,.75,.8,W,g);continue}
   B.b(x,.04,f*10.8,BAY-.12,.035,5.8,fl,g);B.w(x-BAY/2,0,f*10.8,t,h,5.8,W,g);if(i===n-1)B.w(x+BAY/2,0,f*10.8,t,h,5.8,W,g);B.w(x-.75,0,f*7.8,BAY-1.5,h,t,W,g);B.b(x-BAY/2+1.1,0,f*8.85,2,h,1.9,W,g);
   for(const a of[-1,1])for(const k of[0,1])B.b(x+a*2,.25,f*(10.4+k*2),2,.45,1,W,g).b(x+a*1.75,.7,f*(10.4+k*2),1.35,.16,.95,c,g)}
  for(const q of co){const m=(q.a+q.b)/2,u=q.b-q.a;B.w(q.a+.2,0,0,.4,h,10.2,W,g).w(q.b-.2,0,0,.4,h,10.2,W,g).w(m,0,-5,u,h,.3,W,g);for(const a of[-1,1])for(let k=0;k<(q.t==='visit'?3:2);k++)B.b(m+a*u*.24,0,-3+k*2.8,2.4,h,2.4,'#9db4d3',g)}
  return{B,O}}

 const GL='#2f6fb5';
 function shell(w,h,faces,hue,kind,dep=D){const F=new Bag,G=new Bag,ht=h,ft=tint(hue,.45),AL='#cfd6dc',DK='#3d4751';
  const face=(len,put)=>{const g0=.5,gh=ht-1.25,sd=SEED();put(0,0,len,.5,.5,'#d4d9dc');put(0,ht-.75,len,.75,.62,W);put(0,ht-.8,len,.07,.72,AL);put(0,.5,len,gh,.14,sd,1);
   const n=Math.max(2,Math.round(len/1.65));for(let i=0;i<=n;i++)put(-len/2+.05+(len-.1)*i/n,g0,.07,gh,.3,DK);put(0,g0+gh*.72,len,.06,.28,DK);put(0,g0+.02,len,.08,.34,AL);
   if(kind===0){const m=Math.max(2,Math.round(len/.825));for(let i=0;i<=m;i++)put(-len/2+.12+(len-.24)*i/m,.35,.1,gh+.3,.95,i%2?W:ft)}
   else if(kind===1){const m=Math.max(2,Math.round(len/3.3)),u=len/m;for(let i=0;i<m;i++)put(-len/2+u*(i+.5)+(i%2?.5:-.5),g0,u*.38,gh,.5,i%3?W:ft)}
   else if(kind===2){for(let k=0;k<5;k++)put(0,g0+.35+k*gh/5.2,len,.07,.9,k%2?W:ft)}
   else if(kind===3){const m=Math.max(2,Math.round(len/2.2)),u=len/m;for(let i=0;i<=m;i++)put(-len/2+Math.min(len-.25,Math.max(.25,u*i)),g0,.42,gh,.62,W)}
   else if(kind===5){const m=Math.max(1,Math.round(len/3.3)),u=len/m;for(let i=0;i<=m;i++)put(-len/2+Math.min(len-.35,Math.max(.35,u*i)),g0,.95,gh,.5,W);for(let i=0;i<m;i++)put(-len/2+u*(i+.5),g0,u,.55,.44,W)}};
  for(const f of faces){if(f==='N'||f==='S'){const z=(f==='S'?1:-1)*(dep/2-.3);face(w,(x,y,l,k,th,c,g)=>(g?G:F).b(x,y,z,l,k,th,c))}else{const x=(f==='E'?1:-1)*(w/2-.3);face(dep,(z,y,l,k,th,c,g)=>(g?G:F).b(x,y,z,th,k,l,c))}}
  const o=new T.Group;o.add(F.mesh(),G.mesh(box,ht<4.5?glassW:glass));return o}
 const frame=(w,h,d=D)=>{const zs=d>D?[-(d/2-.6),-5,5,d/2-.6]:[-9.4,-3.4,3.4,9.4];const B=new Bag,n=Math.max(1,Math.round(w/BAY)),c='#b9bdbf';for(let i=0;i<=n;i++){const x=Math.max(-w/2+.4,Math.min(w/2-.4,-w/2+w*i/n));for(const z of zs)B.b(x,0,z,.6,h-.5,.6,c);B.b(x,h-1,0,.4,.5,d-1,c)}for(const z of zs)B.b(0,h-1,z,w-.4,.5,.4,c);return B.mesh()};
 const TILT=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.2),tilt=new T.BoxGeometry(1,1,1);
 const pv=(list)=>{const g=new T.Group,k=new T.InstancedMesh(tilt,Z.solar({transparent:true}),list.length),B=new Bag;list.forEach(([x,y,z,w,d],i)=>{k.setMatrixAt(i,m4.compose(v.set(x,y+.62,z),TILT,s3.set(w,.07,d)));B.b(x-w*.35,y,z-d*.3,.08,.8,.08,'#8e979f').b(x+w*.35,y,z-d*.3,.08,.8,.08,'#8e979f').b(x-w*.35,y,z+d*.3,.08,.35,.08,'#8e979f').b(x+w*.35,y,z+d*.3,.08,.35,.08,'#8e979f')});k.castShadow=k.receiveShadow=true;k.frustumCulled=false;g.add(k,B.mesh(box,topMat()));return g};
 const plant=(G,x,y,z)=>{G.b(x,y,z,3.4,.25,2.4,'#9aa3aa').b(x,y+.25,z,3,1.5,2,'#dfe3e6').b(x-.7,y+1.75,z,1.1,.14,1.1,'#59636c').b(x+.7,y+1.75,z,1.1,.14,1.1,'#59636c')};

 const board=(w,h,draw)=>{const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);draw(c.getContext('2d'),c.width,c.height);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tx,transparent:true,roughness:.6}));m.castShadow=false;return m};
 const FONT=k=>'800 '+k+'px Pretendard,"Malgun Gothic",sans-serif';
 const sign=(txt,w,h,bg,fg,cross)=>board(w,h,(g,a,b)=>{g.fillStyle=bg;g.fillRect(0,0,a,b);g.fillStyle=fg;let x=a/2;if(cross){const r=b*.3,q=b*.72;g.fillStyle=cross;g.fillRect(q-r,b/2-r*.36,2*r,r*.72);g.fillRect(q-r*.36,b/2-r,r*.72,2*r);g.fillStyle=fg;x=(a+q+r)/2}g.font=FONT(b*.62);g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,b*.54)});
 const nameRoof=TW=>{const S=3,g=new T.Group,{geo,w}=letters('OO종합병원',S,.42),z=WD/2-.35,y0=WH+1.5,x=TW/2-w/2-2.6,x0=x-w/2-2.9,x1=x+w/2+.3,B=new Bag,K=new Bag;
  B.b((x0+x1)/2,y0-.16,z,x1-x0,.16,.3,'#7d8890').b((x0+x1)/2,y0+S*.62,z-.32,x1-x0,.12,.12,'#7d8890');for(let i=0;i<=6;i++){const p=x0+.2+(x1-x0-.4)*i/6;B.b(p,WH,z-.32,.14,y0-WH+S*.7,.14,'#7d8890')}g.add(B.mesh());
  const m=new T.Mesh(geo,mat({color:'#1c4f9c',roughness:.42}));m.position.set(x,y0+S/2,z);m.castShadow=true;g.add(m);const c=x-w/2-1.55,h=y0+S/2;K.b(c,h-1.05,z+.1,.7,2.1,.42,'#1f9d63').b(c,h-.35,z+.1,2.1,.7,.42,'#1f9d63');g.add(K.mesh(box,mat({roughness:.45})));g.userData.fin=1;g.userData.x0=x0;return g};
 const pad=u=>board(u,u,(g,a)=>{g.fillStyle='#59636c';g.fillRect(0,0,a,a);g.strokeStyle='#ffffff';g.lineWidth=a*.022;g.strokeRect(a*.04,a*.04,a*.92,a*.92);g.strokeStyle='#ffd23e';g.beginPath();g.arc(a/2,a/2,a*.36,0,7);g.stroke();g.fillStyle='#ffffff';g.fillRect(a*.36,a*.31,a*.07,a*.38);g.fillRect(a*.57,a*.31,a*.07,a*.38);g.fillRect(a*.4,a*.465,a*.2,a*.07)});

 const RIM=u=>1.6+9.6*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.3)),.62),TOP=(u,v)=>4.75+.95*Math.exp(-Math.pow(u*2.1,2))*v+.55*Math.pow(Math.abs(u),2)*(1-v)-.35*Math.sin(Math.abs(u)*Math.PI)*v,THK=(u,v)=>.62-.4*v;
 function entrance(cx){const g=new T.Group,HW=19,N=48,M=14,at=(u,v,b)=>[cx+u*HW,TOP(u,v)-(b?THK(u,v):0),30.9+RIM(u)*v];
  const skin=(b,c)=>{const p=[],ix=[];for(let i=0;i<=N;i++)for(let j=0;j<=M;j++)p.push(...at(i/N*2-1,j/M,b));for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,d=a+M+1;b?ix.push(a,d,a+1,d,d+1,a+1):ix.push(a,a+1,d,d,a+1,d+1)}const o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setIndex(ix);o.computeVertexNormals();const m=new T.Mesh(o,mat({color:c,roughness:.5,side:T.DoubleSide}));m.castShadow=!b;m.receiveShadow=true;return m};
  const e=[];for(let j=0;j<=M;j++)e.push([-1,j/M]);for(let i=1;i<=N;i++)e.push([i/N*2-1,1]);for(let j=M-1;j>=0;j--)e.push([1,j/M]);const p=[],ix=[];e.forEach(([u,v],i)=>{p.push(...at(u,v,0),...at(u,v,1));if(i)ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)});const eo=new T.BufferGeometry;eo.setAttribute('position',new T.Float32BufferAttribute(p,3));eo.setIndex(ix);eo.computeVertexNormals();const em=new T.Mesh(eo,mat({color:'#ffffff',roughness:.4,side:T.DoubleSide}));em.castShadow=true;
  g.add(skin(0,'#fbfcfd'),skin(1,'#c9a37a'),em);
  const col1=mat({color:'#f4f6f8',roughness:.45});for(const u of[-.72,-.3,.3,.72]){const v=.62,[x,,z]=at(u,v,1),y=TOP(u,v)-THK(u,v)-Y,k=new T.Mesh(new T.LatheGeometry([[.2,0],[.2,y*.62],[.3,y*.85],[.75,y]].map(q=>new T.Vector2(...q)),20),col1);k.position.set(x,Y,z);k.castShadow=true;g.add(k)}
  const gl=mat({color:'#a9cdec',roughness:.06,metalness:.35,transparent:true,opacity:.62,side:T.DoubleSide}),R0=7.6,R1=3.4,pt=a=>[cx+Math.cos(a)*R0,31+Math.sin(a)*R1],q=[],qi=[];for(let i=0;i<=28;i++){const[x,z]=pt(i/28*Math.PI);q.push(x,Y,z,x,4.1,z);if(i)qi.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)}const go=new T.BufferGeometry;go.setAttribute('position',new T.Float32BufferAttribute(q,3));go.setIndex(qi);go.computeVertexNormals();g.add(new T.Mesh(go,gl));
  const F=new Bag;for(let i=0;i<=14;i++){const[x,z]=pt(i/14*Math.PI);F.b(x,Y,z,.12,4.4,.12,'#3d4751')}F.b(cx,2.5,31+R1+.05,3.6,.16,.2,'#3d4751');for(const a of[-1.8,1.8])F.b(cx+a,Y,31+R1+.05,.14,2.8,.2,'#3d4751');F.b(cx,Y+.09,31+R1+1,5,.03,1.6,'#6a727a');g.add(F.mesh());return g}
 const root=new T.Group;S.add(root);
 const ROAD='#757d85',WALK='#e2e5e6',LAWN='#93c4a0',LINE='#eef0ee';
 const trees=[],Y=-.3;
 const flat=(pts,c,y)=>{const sh=new T.Shape(pts.map(p=>new T.Vector2(p[0],-p[1]))),m=new T.Mesh(new T.ShapeGeometry(sh),mat({color:c}));m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;root.add(m);return m};
 {const B=new Bag,C=new Bag;const g=(x,z,w,d,c,y=0,h=.06)=>B.b(x,Y+y,z,w,h,d,c);
  g(0,0,1500,1300,'#d5dde2',-.12);g(14,150,900,128,'#b9d3b4',-.05);
  g(0,71,1500,15,ROAD,-.02);g(-90,-10,11,1200,ROAD,-.025);g(0,-68,1500,10,ROAD,-.025);g(118,-10,11,1200,ROAD,-.025);
  for(let x=-300;x<300;x+=8)if(Math.abs(x+90)>9&&Math.abs(x-118)>9)g(x,71,4,.22,LINE,.05,.02);for(const z of[64.1,77.9])g(0,z,620,.16,LINE,.05,.02);
  for(let z=-240;z<240;z+=8)if(Math.abs(z-71)>10&&Math.abs(z+68)>8)for(const x of[-90,118])g(x,z,.2,4,LINE,.05,.02);
  g(14,-1,190,124,LAWN,.02);g(14,59,197,8.6,WALK,.04);g(14,-61.5,197,4,WALK,.04);g(-82.2,0,4.6,126,WALK,.04);g(110.2,0,4.6,126,WALK,.04);g(14,82,620,7,WALK,-.01);
  g(7.5,35.9,129,9.7,WALK,.05);g(3.5,51,8,7.6,WALK,.05);
  const lane=(x,z,w,d)=>g(x,z,w,d,ROAD,.09);lane(11.2,44,137,6.6);lane(-53.6,54,6.8,21);
  for(let x=-46;x<70;x+=7)if(Math.abs(x-3.5)>5)g(x,44,3,.16,LINE,.16,.02);
  flat([[-47,40.9],[-41.5,36.8],[-6.5,36.8],[-1,40.9]],'#6a727a',Y+.165);for(let k=0;k<=5;k++)g(-41+k*6.8,38.8,.16,3.6,LINE,.175,.02);g(-24,40.75,35,.14,LINE,.175,.02);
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
  const block=(x0,x1,z0,z1)=>{for(let x=x0;x<x1;x+=27)for(let z=z0;z<z1;z+=26){if(rnd()<.24){for(let q=0;q<4;q++)trees.push([x+6+q%2*10,z+6+(q>>1)*10,.85]);continue}C.b(x+12,Y,z+12,12+rnd()*6,3.5+rnd()*5,11+rnd()*6,['#e4eaef','#e9eef2','#dfe6ec'][Math.floor(rnd()*3)])}};
  block(-420,-104,-330,-84);block(-78,104,-330,-84);block(130,420,-330,-84);block(-420,-108,-60,56);block(134,420,-60,56);
  for(let x=-260;x<290;x+=17)for(let z=99;z<190;z+=19)if(rnd()<.6)trees.push([x+rnd()*8,z+rnd()*8,.75+rnd()*.3]);
  root.add(B.mesh(),C.mesh(box,mat({roughness:.95})))}
 const crown=new T.InstancedMesh(blob,leaf,trees.length),trunk=new T.InstancedMesh(new T.CylinderGeometry(.35,.55,1,7),mat({color:'#ffffff'}),trees.length);crown.castShadow=trunk.castShadow=true;crown.receiveShadow=true;crown.frustumCulled=trunk.frustumCulled=false;const GREEN=['#7d9c4c','#8fae58','#6b8d42','#9ab565'];
 trees.forEach((t,i)=>{crown.setColorAt(i,col.set(GREEN[(i*7)%4]));trunk.setColorAt(i,col.set('#6e5c4c'))});root.add(crown,trunk);
 const treeNow=trees.map(()=>-1);let treeAt=0;
 const setTree=(i,k)=>{if(Math.abs(treeNow[i]-k)<.002)return;treeNow[i]=k;const[x,z,s]=trees[i],u=Math.max(.001,s*k);crown.setMatrixAt(i,m4.compose(v.set(x,Y+4.6*u,z),q1.setFromAxisAngle(up,i*2.4),s3.set(2.35*u,2.5*u,2.35*u)));trunk.setMatrixAt(i,m4.compose(v.set(x,Y+2*u,z),q0,s3.set(.3*u,4.2*u,.3*u)));crown.instanceMatrix.needsUpdate=trunk.instanceMatrix.needsUpdate=true};
 const path=(pts,r=5)=>{const c=new T.CurvePath;let a=new T.Vector3(pts[0][0],0,pts[0][1]);for(let i=1;i<pts.length;i++){const p=new T.Vector3(pts[i][0],0,pts[i][1]);if(i<pts.length-1){const n=new T.Vector3(pts[i+1][0],0,pts[i+1][1]),d1=p.clone().sub(a).setLength(r),d2=n.clone().sub(p).setLength(r),e=p.clone().sub(d1),f=p.clone().add(d2);c.add(new T.LineCurve3(a,e));c.add(new T.QuadraticBezierCurve3(e,p,f));a=f}else c.add(new T.LineCurve3(a,p))}c.len=c.getLength();return c};
 const near=path([[300,67.4],[-300,67.4]]),far=path([[-300,74.6],[300,74.6]]),drop=path([[300,67.4],[77.8,67.4],[77.8,42.4],[-55.2,42.4],[-55.2,67.4],[-300,67.4]]),
  amb=path([[300,67.4],[-68.2,67.4],[-68.2,-42.9],[74.2,-42.9],[74.2,67.4],[-300,67.4]]),side=path([[-92.6,-230],[-92.6,240]]),side2=path([[115.4,-230],[115.4,240]]);
 const CARS=[[near,.05,9,'#ffffff'],[near,.36,9,'#324679'],[near,.72,9,'#dfe7f0'],[far,.12,9.5,'#ffffff'],[far,.42,9.5,'#4ea3fe'],[far,.63,9.5,'#ffffff'],[far,.86,9.5,'#5b6b84'],[drop,.36,6,'#ffffff'],[drop,.54,6,'#4ea3fe'],[drop,.8,6,'#dfe7f0'],[side,.3,8,'#ffffff'],[side,.7,8,'#324679'],[side2,.5,8,'#ffffff'],[amb,.44,8,'#ffffff',1]];
 const PARK=[];for(let i=0;i<21;i++)for(const x of[84.6,101.4])if((i*5+(x>90?2:0))%7<4)PARK.push([x,-32.6+i*2.7,['#ffffff','#dfe7f0','#324679','#ffffff','#7fb4ea'][(i*3+(x>90?1:0))%5]]);
 const NC=CARS.length+PARK.length+4,carB=new T.InstancedMesh(Z.carGeo(),plain,NC),vanB=new T.InstancedMesh(Z.vanGeo(),plain,3);for(const m of[carB,vanB]){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;root.add(m)}vanB.count=2;for(let i=0;i<3;i++)vanB.setColorAt(i,col.set('#ffffff'));for(let i=0;i<NC;i++){carB.setMatrixAt(i,m4.makeScale(0,0,0));carB.setColorAt(i,col.set('#fff'))}
 const car=(k,x,z,a,c,big)=>{q1.setFromAxisAngle(up,a);m4.compose(v.set(x,.0,z),q1,s3.set(1,1,1));if(big)vanB.setMatrixAt(big-1,m4);else{carB.setMatrixAt(k,m4);if(c)carB.setColorAt(k,col.set(c))}};
 {let k=CARS.length;for(const[x,z,c]of PARK)car(k++,x,z,k%3?0:Math.PI,c);car(0,-57.4,-23.5,0,'',2);for(const[x,c]of[[-37.6,'#e9ecee'],[-24,'#2f5f9e']])car(k++,x,38.7,0,c)}
 const WALKS=[path([[-85,60.6],[108,60.6]]),path([[108,58],[-85,58]]),path([[3.5,88],[3.5,36.2],[-23.1,36.2],[-23.1,32]],2),path([[68,35.8],[-46,35.8]]),path([[-82,54],[-82,-56]]),path([[92,6.6],[54,6.6]]),path([[110,-56],[110,54]]),path([[-30,33],[-55.2,33],[-55.2,-12.6]],2)],
  MEN=[];WALKS.forEach((p,i)=>{for(let k=0;k<[9,8,8,7,4,5,4,4][i];k++)MEN.push([p,(k+.37*(i+1)%1)/[9,8,8,7,4,5,4,4][i],1.2+((k*7+i)%5)*.12])});
 const men=new T.InstancedMesh(Z.manGeo(),mat({vertexColors:true}),MEN.length*2),head=new T.InstancedMesh(new T.SphereGeometry(.5,12,9),mat(),MEN.length);men.castShadow=true;men.frustumCulled=false;MEN.forEach((m,i)=>{men.setColorAt(i*2,col.set(['#324679','#4ea3fe','#5b6b84','#ffffff','#2b3a55'][i%5]));men.setColorAt(i*2+1,col.set('#e9c9ae'))});head.frustumCulled=false;head.castShadow=true;MEN.forEach((m,i)=>head.setColorAt(i,col.set(i%3?'#3a2c22':'#caa58a')));root.add(men,head);
 const PT=new T.Vector3,TG=new T.Vector3;
 const move=t=>{CARS.forEach(([p,o,sp,c,big],i)=>{const u=(o+t*sp/p.len)%1;p.getPointAt(u,PT);p.getTangentAt(u,TG);car(i,PT.x,PT.z,Math.atan2(-TG.z,TG.x),c,big)});vanB.instanceMatrix.needsUpdate=true;carB.instanceMatrix.needsUpdate=true;
  MEN.forEach(([p,o,sp],i)=>{const u=(o+t*sp/p.len)%1;p.getPointAt(u,PT);const y=-.1;men.setMatrixAt(i*2,m4.compose(v.set(PT.x,y+.72,PT.z),q0,s3.set(.62,1.5,.5)));men.setMatrixAt(i*2+1,m4.makeScale(0,0,0));head.setMatrixAt(i,m4.compose(v.set(PT.x,y+1.6,PT.z),q0,s3.set(.26,.3,.27)))});head.instanceMatrix.needsUpdate=true;men.instanceMatrix.needsUpdate=true};

 const lv=[0,1,2,3,4].map(()=>{const g=new T.Group;root.add(g);return g});
 let parts=[],clock=0,first=true,info={},P=null,L=16;const state={on:new Set(PRE[2][1]),beds:PRE[2][2],open:0,loose:0,only:0,hover:-1,clad:1,site:0};
 const add=(o,level,at,e={})=>{const p={o,level,at,x:0,z:0,...e};lv[level].add(o);parts.push(p);return p};
 const X=b=>X0+b*BAY,topMat=()=>Z.surf({transparent:true});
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
  const roof=new T.Group;if(roofed){if(!half){const w0=no===P.pod?P.ward.x0:0,w1=no===P.pod?P.ward.x0+P.ward.len:0;for(const[a,b]of w1?[[.4,w0-.2],[w1+.2,L-.4]]:[[.4,L-.4]])if(b-a>1){Gl.b(X((a+b)/2),H,6.6,(b-a)*BAY,.5,4.6,'#7fb4ea');for(let i=Math.ceil(a*2);i<=b*2;i++)A.b(X(i/2),H,6.6,.22,.62,4.9,W)}}roof.add(A.mesh(box,topMat()),Gl.mesh(box,mat({transparent:true,roughness:.15,metalness:.2})))}g.add(roof);return{o:g,shell:sh,roof,inst:[floor]}}
 const gd=new T.Group;root.add(gd);
 function ground(){gd.traverse(m=>{if(m.isInstancedMesh)m.dispose()});gd.clear();const B=new Bag,e=X(L),g=(x,z,w,d,c,y=0,h=.06)=>B.b(x,Y+y,z,w,h,d,c);
  g((X0+e)/2,-33.2,e-X0+4,4.4,WALK,.05);g(e+2.2,1,4.4,68,WALK,.05);g((e+72.3)/2,6.6,72.3-e,4.6,WALK,.055);
  for(const r of P.floors[0].b){const x=X(r.x0+r.n/2);if(r.d.type==='log'){g(x,-36.2,11,10,ROAD,.09);for(const k of[-3.6,0,3.6])g(x+k,-36,.16,8,LINE,.17,.02);B.b(x-1.8,Y+.5,-36.6,2.4,2.5,6.2,W).b(x-1.8,Y+.4,-40.6,2.3,2,1.5,'#4ea3fe').b(x,4.2,-32.6,11,.4,3.6,W)}
   if(r.d.type==='iso'){const a=X(r.x0)+1.3;g(a,-36.2,6,10,ROAD,.09);g(a,-34.6,5,5.6,'#ffd5d0',.17,.02);B.b(a,4,-33,6.4,.4,4.6,W);g(X(r.x0+r.n)-1.1,-36.2,3,10,ROAD,.09)}}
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
      const FN=new Bag;if(!over){FN.b(0,H,0,w-.02,.12,D-.02,'#d5dadc');for(const a of under?[-1]:[-1,1])FN.b(0,H,a*(D/2-.2),w,.9,.3,W);if(!i)FN.b(-w/2+.2,H,0,.3,.9,D,W);if(i===row.length-1)FN.b(w/2-.2,H,0,.3,.9,D,W);if(f>0){FN.b(0,H+.1,3.2,w-3.4,.22,9.4,LAWN).b(0,H+.1,-5.2,w-2.6,.12,4.2,'#b9a68c');for(let k=0;k<Math.floor(w/7);k++)FN.b(-w/2+4+k*7,H+.2,-5.2,2.6,.45,.7,'#8a6f55')}else{const n=Math.max(1,Math.floor((w-3)/2.3)),P0=[];for(let k=0;k<n;k++)for(const z of under?[-6.6,-2.2]:[-6,-1.6,2.8])P0.push([-w/2+1.5+(w-3)*(k+.5)/n,H+.15,z,(w-3)/n-.06,3.2]);const s=pv(P0);s.userData.fin=1;roof.add(s)}}if(FN.a.length){const m=FN.mesh(box,topMat());m.userData.fin=1;roof.add(m)}
      roof.add(G.mesh(box,topMat()))}
     g.add(roof);const fr=no?frame(w-.06,H):null;if(fr)g.add(fr);const pk='d'+r.d.id+'-'+no,o=old.get(pk);const p=add(g,no,first?t+.35+i*.14+(f>0?.35:0):o?-99:clock,{key:pk,dept:r.d,x,z:f*ZR,w,shell:sh,roof,frame:fr,inst:[bm,om].filter(Boolean),low:!no});if(o&&(Math.abs(o.x-x)>.1||Math.abs(o.w-w)>.1)){p.fx=o.x-x;p.fs=o.w/w;p.ft=clock}})}
  const TW=P.ward.len*BAY,tx=X(P.ward.x0+P.ward.len/2),UPC=cores(L).filter(q=>q.x>=P.ward.x0&&q.x+q.n<=P.ward.x0+P.ward.len),lx=q=>X0+q-tx,
   VO=yards(L).map(([a,b])=>[lx(a),lx(b)]).filter(([a,b])=>a>-TW/2+1&&b<TW/2-1),CR0=UPC.map(q=>({...q,a:lx(q.x*BAY),b:lx((q.x+q.n)*BAY)})),tpl=wardFloor(TW-.06,VO,CR0),heli=state.on.has(18)||P.beds>=400,HP=heli?CR0[CR0.length-1]:null,HU=21;
  const wells=(F,G2)=>{for(const[a,b]of VO){const l=b-a,m=(a+b)/2,n=Math.max(1,Math.round(l/3.3));for(const z of[-1,1]){const q=z*5.32;F.b(m,0,q,l,.4,.24,W).b(m,WH-.75,q,l,.75,.24,W);G2.b(m,.4,q,l,WH-1.15,.12,GL);for(let i=0;i<=n;i++)F.b(a+.06+(l-.12)*i/n,.4,q,.12,WH-1.15,.26,W)}
   for(const x of[a-.12,b+.12]){F.b(x,0,0,.24,.4,10.4,W).b(x,WH-.75,0,.24,.75,10.4,W);G2.b(x,.4,0,.12,WH-1.15,10.4,GL);for(let i=0;i<4;i++)F.b(x,.4,-5.1+i*3.4,.26,WH-1.15,.12,W)}}};
  for(let i=0;i<P.ward.n;i++){const g=new T.Group,bm=tpl.B.mesh(),sh=shell(TW,WH,['N','S','E','W'],'#4ea3fe',5,WD),roof=new T.Group,top=i===P.ward.n-1,G=new Bag;
   if(VO.length){const F=new Bag,G2=new Bag;wells(F,G2);sh.add(F.mesh(),G2.mesh(box,glassW))}
   for(const f of[-1,1])G.b(0,WH-.5,f*9.5,TW,.5,8.6,W);for(const[a,b]of solid(TW,VO))G.b((a+b)/2,WH-.5,0,b-a,.5,10.4,W);
   if(top){const NM=nameRoof(TW),FN=new Bag,P0=[],n=Math.floor((TW-4)/2.3);
     for(const f of[-1,1])FN.b(0,WH,f*9.4,TW-.6,.12,8.2,'#c3c8ca').b(0,WH,f*(WD/2-.15),TW,1.1,.3,W).b(f*(TW/2-.15),WH,0,.3,1.1,WD,W);for(const[a,b]of solid(TW,VO))FN.b((a+b)/2,WH,0,b-a,.12,10.6,'#c3c8ca');
     for(const[a,b]of VO){for(const z of[-5.35,5.35])FN.b((a+b)/2,WH,z,b-a+.6,1,.3,W);for(const x of[a-.15,b+.15])FN.b(x,WH,0,.3,1,10.7,W)}
     for(const q of CR0){const w=q.b-q.a,m=(q.a+q.b)/2,lw=w*.6,sw=w*.3,x1=m+w*.17,x2=m-w*.32;FN.b(x1,WH,0,lw,3.6,8.4,W).b(x1,WH+3.6,0,lw+.3,.25,8.7,'#aab2b8').b(x2,WH,-.6,sw,2.9,6.6,'#e6e9ea').b(x2,WH+2.9,-.6,sw+.3,.22,6.9,'#aab2b8').b(x2,WH+.1,2.76,1.2,2.2,.1,'#55606b').b(x1,WH+1.5,4.24,lw*.6,1.2,.1,'#7f8a94').b(x1,WH+3.85,-1.4,1.8,.8,1.8,'#c9ced2')}
     for(let k=0;k<n;k++){const x=-TW/2+2+(TW-4)*(k+.5)/n;if(HP&&Math.abs(x-(HP.a+HP.b)/2)<HU/2+1.5)continue;for(const z of[-11.4,-7.7,7.5,11.1]){if(z<-11&&k%12>8||z>0&&x>NM.userData.x0-1.5)continue;P0.push([x,WH+.15,z,(TW-4)/n-.06,3.3])}}
     for(let k=0;k<n;k+=12){const x=-TW/2+2+(TW-4)*(k+10.5)/n;if(x<TW/2-3&&!(HP&&Math.abs(x-(HP.a+HP.b)/2)<HU/2+3))plant(FN,x,WH+.1,-11.2)}
     if(HP){const x=(HP.a+HP.b)/2,y=WH+4.9;for(const a of[-1,1])for(const b of[-1,1])FN.b(x+a*(HU/2-1.2),WH,b*(HU/2-1.2),.5,4.9,.5,'#7d8890');FN.b(x,y,0,HU,.5,HU,'#8c969e').b(x,y-.1,0,HU+2.4,.12,HU+2.4,'#c3cbd1');const m=pad(HU-.6);m.rotation.x=-Math.PI/2;m.position.set(x,y+.53,0);const k=new T.Group;k.add(m);k.userData.fin=1;roof.add(k)}
     const m=FN.mesh(box,topMat()),v=pv(P0);m.userData.fin=v.userData.fin=1;roof.add(m,v,NM);}
   roof.add(G.mesh(box,topMat()));g.add(bm,sh,roof);const fr=frame(TW-.06,WH,WD);g.add(fr);const pk='w'+(P.ward.two?2:1)+i,o=old.get(pk);add(g,4,first?.9+P.pod*1.1+i*.22:o?-99:clock+i*.05,{key:pk,ward:true,shell:sh,roof,frame:fr,inst:[bm],i,n:P.ward.n,x:tx,z:WZ,base:i*WH})}
  add(entrance(-23.1),1,first?3.4:-99,{canopy:true});
  {const B=new Bag;B.b(-58.6,4.6,-21,11.6,.5,12.4,W).b(-58.6,4.2,-14.7,11.6,1.3,.25,'#ff4b3e').b(-64.5,4.2,-21,.25,1.3,12.4,'#ff4b3e');for(const z of[-26.6,-15.4])B.b(-64,Y,z,.3,4.9,.3,'#5b6b84');const eg=new T.Group,es=sign('응급의료센터',11.4,1.7,'#e5392f','#ffffff');es.position.set(-58.6,5.5,-14.5);eg.add(B.mesh(),es);add(eg,1,first?1.9:-99,{key:'er',canopy:true})}
  {const B=new Bag;for(const q of cores(L)){if(UPC.includes(q))continue;const x=X(q.x+q.n/2),w=q.n*BAY-.5;B.b(x,0,-3,w,3.6,9.8,'#e3e6e7').b(x,3.6,-3,w+.3,.28,10.1,'#aab2b8').b(x,.1,1.96,1.4,2.2,.1,'#55606b').b(x,1.4,-7.95,w*.5,1.3,.1,'#7f8a94')}if(B.a.length)add(B.mesh(),4,-99,{key:'cap',cap:true})}
  ground();
  info={beds:P.beds,floors:P.up,pod:P.pod,wards:P.ward.n,area:P.area,L};first=false;return info}

 const view={az:.62,el:.44,dist:760,tx:0,ty:10,tz:0,ox:0,oy:0},pos=new T.Vector3();
 const yOf=k=>{const e=state.open,c=k===4?P.pod*H:(k-1)*H,o=(k===4?P.pod+1:k)*GAP+(P.base?0:-GAP)+.4;return mix(c,o,e)};
 function place(){const e=state.open,t=clock,lo=state.loose,on=state.only;let moving=!still;
  lv.forEach((g,k)=>{g.position.y=yOf(k)+(k>1?on*on*150:0);g.visible=k===0?e>.02&&!!P.base:k===1||on<.86});
  for(const p of parts){const b=p.at<-50?1:cl((t-p.at)/.9),a=ease(b);p.a=b;if(b<1)moving=true;let y=(1-a)*46;
   if(p.cap){const q=cl(state.clad*4-3)*(1-sm(0,.2,e))*(1-on);p.o.visible=q>.01;p.o.scale.y=Math.max(.001,q);p.o.position.set(0,0,0);continue}
   if(p.ward)y+=p.base+e*(p.i===p.n-1&&p.n>1?13:0)+lo*(150+p.i*14);
   let x=p.x,z=p.z;
   if(p.dept&&lo){const k=p.level-1;x=p.x+(p.x)*.34*lo;z=p.z+Math.sign(p.z)*lo*(6-k*2);y+=lo*(4+k*21)}
   if(p.street||p.garden||p.canopy){const s=1-sm(0,.35,lo);p.o.visible=b>0&&s>.01&&(p.street?1:e<.35&&on<.3);p.o.scale.y=Math.max(.001,s)}else p.o.visible=b>0&&!(p.ward&&lo>.96);
   if(p.dept&&p.dept.id===state.hover)y+=1.5;
   if(p.fx!==undefined){const k=ease(cl((t-p.ft)/.8));x+=p.fx*(1-k);p.o.scale.x=mix(p.fs,1,k);if(k<1)moving=true}
   p.o.position.set(x,y,z);
   const ord=p.ward?.34+p.i/p.n*.3:(p.level-1)*.16+(p.dept?.05*Math.abs(p.x)/50:0),cd=p.low?1:Math.min(cl(state.clad*1.75-ord),b<1||t-p.at<2.2&&p.at>0?cl((t-p.at-.7)/1.5):1);
   if(p.at>0&&t-p.at<2.4)moving=true;if(p.frame)p.frame.visible=cd<.999&&e<.02&&on<.02;
   if(p.shell&&!p.low)for(const m of p.shell.children)if(m.userData.a)fly(m,cd);else for(const n of m.children||[])if(n.userData.a)fly(n,cd);
   if(p.roof)for(const m of p.roof.children)if(m.userData.fin){const q=ease(cl((cd-.72)/.28));m.visible=q>.01;m.position.y=(1-q)*14}
   const k=p.low?1:p.ward?(p.i===p.n-1?e:0):Math.max(e,p.level===1?on:0);
   if(p.shell){const s=1-sm(0,.7,k);p.shell.visible=s>.004;p.shell.scale.y=Math.max(.001,s);for(const m of p.inst)m.visible=k>.001||p.street||lo>.01||cd<.999}
   if(p.roof){const o=1-sm(.05,.5,k);p.roof.visible=o>.01;p.roof.position.y=k*10;p.roof.traverse(m=>{if(m.material&&m.material.opacity!==o){m.material.opacity=o;m.castShadow=o>.6;m.material.depthWrite=o>.5}})}}
  if(treeNow[0]<0)trees.forEach((q,i)=>setTree(i,1));
  if(!still||treeNow.moved===undefined){move(still?3:t);treeNow.moved=1}return moving}
 const CR=[[X0-9,-34],[X0+118,-36]].map(([x,z],i)=>{const c=Z.crane(i?58:50,i?46:40);c.g.position.set(x,Y,z);c.g.visible=false;root.add(c.g);return c});
 let DD=300;
 function camera(){const{az,el,dist,tx,ty,tz}=view,k=sm(.75,1.35,el),fv=mix(26,9,k);DD=dist*Math.tan(4.5*Math.PI/180)/Math.tan(fv*Math.PI/360);cam.fov=fv;cam.near=Math.max(5,DD*.12);cam.far=DD+1100;cam.updateProjectionMatrix();
  cam.position.set(tx+Math.sin(az)*Math.cos(el)*DD,ty+Math.sin(el)*DD,tz+Math.cos(az)*Math.cos(el)*DD);cam.lookAt(tx,ty,tz);S.fog.near=DD+mix(45,60,k);S.fog.far=DD+mix(330,430,k);const w=canvas.clientWidth,h=canvas.clientHeight;cam.setViewOffset(w,h,-view.ox*w,-view.oy*h,w,h);cam.updateMatrixWorld()}
 function resize(){const w=canvas.clientWidth||1,h=canvas.clientHeight||1;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();PO.size()}
 function render(){let mv=place();const q=state.site;CR.forEach((c,i)=>{c.g.visible=q>.01&&state.open<.01;c.g.position.x=i?X(L)+9:X0-8.5;c.g.scale.setScalar(Math.max(.001,q));c.top.rotation.y=(i?2.6:.5)+Math.sin(clock*.16+i*2)*.75;c.hook.position.x=22+Math.sin(clock*.23+i)*9});if(q>.01&&!still)mv=true;camera();PO.draw(S,cam,DD,mix(105,400,sm(.75,1.2,view.el)),1);return mv}
 function at(p,u=4){pos.set(p.o.position.x,lv[p.level].position.y+p.o.position.y+u,p.o.position.z).project(cam);return[(pos.x*.5+.5)*canvas.clientWidth,(-pos.y*.5+.5)*canvas.clientHeight]}
 const ray=new T.Raycaster,pt=new T.Vector2,bx=new T.Box3,hit=new T.Vector3;
 const proj=(x,z,y=0)=>{pos.set(x,y,z).project(cam);return[(pos.x*.5+.5)*canvas.clientWidth,(-pos.y*.5+.5)*canvas.clientHeight]};
 function pick(x,y){pt.set(x/canvas.clientWidth*2-1,-y/canvas.clientHeight*2+1);ray.setFromCamera(pt,cam);let best=1e9,r=-1;for(const p of parts)if(p.dept&&typeof p.dept.id==='number'&&lv[p.level].visible){const Yy=lv[p.level].position.y+p.o.position.y,q=p.o.position;bx.min.set(q.x-p.w/2,Yy,q.z-D/2);bx.max.set(q.x+p.w/2,Yy+4,q.z+D/2);if(ray.ray.intersectBox(bx,hit)){const d=hit.distanceTo(cam.position);if(d<best){best=d;r=p.dept.id}}}return r}
 build();resize();
 return{state,view,build,render,resize,at,proj,pick,parts:()=>parts,plan:()=>P,info:()=>info,step:dt=>{clock+=dt},skip:()=>{clock+=20},renderer:R,cam}}
