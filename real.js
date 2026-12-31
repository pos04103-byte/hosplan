import * as T from 'three';
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1+7.)*.27+vn(p*4.3+3.)*.15+vn(p*9.1)*.08;}
float ln(float x,float st,float w){float d=abs(fract(x/st+.5)-.5)*st,a=max(fwidth(x),.0001);return clamp((w*.5+a*.5-d)/a,0.,1.)*min(1.,w/a);}
`;
const VP=`varying vec3 vLP;varying vec3 vLN;varying vec3 vWP;varying vec3 vCL;varying vec3 vBX;varying vec3 vSZ;
`,VB=`#include <begin_vertex>
 vec4 lp4=vec4(transformed,1.);vSZ=vec3(1.);
 #ifdef USE_INSTANCING
 lp4=instanceMatrix*lp4;vSZ=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
 #endif
 vLP=lp4.xyz;vLN=normal;vWP=(modelMatrix*lp4).xyz;vBX=position*vSZ;vCL=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;`;
const patch=(m,key,o)=>{m.customProgramCacheKey=()=>key;m.onBeforeCompile=s=>{Object.assign(s.uniforms,o.u||{});s.vertexShader=VP+s.vertexShader.replace('#include <begin_vertex>',VB);
 let f=VP+NOISE+(o.head||'')+s.fragmentShader;for(const[k,v]of Object.entries(o.f))f=f.replace(`#include <${k}>`,`#include <${k}>\n${v}`);s.fragmentShader=f};return m};
export const surf=(o={})=>patch(new T.MeshStandardMaterial({roughness:.72,metalness:0,...o}),'surf',{f:{color_fragment:`
 float up=step(.5,vLN.y),n1=fbm(vWP.xz*.11),n2=fbm(vWP.xz*1.7);
 float gr=smoothstep(.05,.13,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
 vec3 lawn=mix(vec3(.13,.235,.06),vec3(.30,.42,.13),n1*.55+n2*.45)*(.72+.5*vn(vWP.xz*7.));
 float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1));
 float road=up*(1.-smoothstep(.20,.30,lum))*(1.-gr)*step(vWP.y,.6);
 diffuseColor.rgb*=mix(1.,.80+.34*n1+.14*n2,up*.75);
 diffuseColor.rgb*=1.-road*.18*smoothstep(.45,.7,n1);
 float pav=up*(1.-gr)*(1.-road)*step(vWP.y,.6);
 diffuseColor.rgb*=1.-pav*.22*max(ln(vWP.x,1.8,.05),ln(vWP.z,1.8,.05));
 vec2 wq=abs(vLN.z)>.5?vec2(vLP.x,vLP.y):vec2(vLP.z,vLP.y);
 float wall=1.-step(.5,abs(vLN.y));
 diffuseColor.rgb*=1.-wall*.30*max(ln(wq.x,1.65,.035),ln(wq.y+.05,1.25,.03));
 diffuseColor.rgb*=1.-wall*.07*vn(wq*vec2(1.3,.25));
 diffuseColor.rgb=mix(diffuseColor.rgb,lawn,gr*up);
`,roughnessmap_fragment:`roughnessFactor=mix(roughnessFactor,.42+.2*vn(wq*.6),wall*.8);roughnessFactor=mix(roughnessFactor,.95,gr*up);`}});
export const glass=(ceil,o={})=>patch(new T.MeshStandardMaterial({roughness:.05,metalness:.55,envMapIntensity:1.25,...o}),'glass'+ceil,{f:{color_fragment:`
 float sd=floor(diffuseColor.r*400.+.5);vec3 nn=vLN;bool zf=abs(nn.z)>.5;vec2 q=zf?vec2(vLP.x,vLP.y):vec2(vLP.z,vLP.y);
 vec3 rd=normalize(vLP-vCL);vec3 dr=vec3(zf?rd.x:rd.z,rd.y,max(.02,-dot(rd,nn)));
 float RW=3.3,CE=${ceil.toFixed(2)},id=floor(q.x/RW),cx=q.x-id*RW,rn=h21(vec2(id+sd,mod(sd,17.)*1.7+(zf?0.:3.))),r2=h21(vec2(id*3.1+sd,9.+nn.x+nn.z*2.));
 float tx=dr.x>0.?(RW-cx)/dr.x:cx/max(.0001,-dr.x),ty=dr.y>0.?(CE-q.y)/dr.y:(q.y-.05)/max(.0001,-dr.y),tz=5.6/dr.z,tt=min(tx,min(ty,tz));
 vec3 hp=vec3(cx,q.y,0.)+dr*tt;vec3 ic;
 if(tt==tz){ic=vec3(.66,.63,.58);if(abs(hp.x-RW*.72)<.5&&hp.y<2.2)ic=vec3(.30,.24,.18);if(hp.y<1.&&hp.x<RW*.5)ic=mix(vec3(.22,.38,.60),vec3(.8),step(.72,hp.y));}
 else if(tt==tx)ic=mix(vec3(.70,.68,.65),vec3(.46,.58,.72),step(.78,r2));
 else if(dr.y>0.){float lt=step(abs(hp.x-RW*.5),.35)*step(.35,fract(hp.z*.42));ic=vec3(.72)+lt*vec3(3.4,3.1,2.6);}
 else ic=vec3(.34,.33,.31);
 float lit=rn>.34?1.:.3;ic*=lit*mix(1.,.35,clamp(hp.z/5.6,0.,1.)*(1.-lit*.5));
 float dp=r2>.45?(r2-.45)*1.1*CE:0.;if(q.y>CE-dp)ic=vec3(.74,.75,.74)*(.82+.18*sin(cx*26.));
 float fr=pow(1.-abs(dot(rd,nn)),5.);vec3 inside=ic*vec3(.74,.90,1.)*(1.-fr)*.62;
 diffuseColor.rgb=vec3(.34,.47,.60);
`,emissivemap_fragment:`totalEmissiveRadiance+=inside;`}});
export const city=()=>patch(new T.MeshStandardMaterial({roughness:.85,envMapIntensity:.9}),'city',{f:{color_fragment:`
 vec3 SZ=floor(vSZ*16.+.5)/16.;float ww=1.-step(.5,abs(vLN.y)),lx=abs(vLN.z)>.5?vBX.x:vBX.z,wd=abs(vLN.z)>.5?SZ.x:SZ.z,sh=h21(vec2(SZ.x,SZ.z));
 float cols=max(2.,floor(wd/mix(2.6,3.6,sh))),fl=max(1.,floor(SZ.y/3.5)),u=(lx/wd+.5)*cols,vv=(vBX.y/vSZ.y+.5)*fl;vec2 c=fract(vec2(u,vv));
 vec2 aa=vec2(fwidth(u),fwidth(vv))+.001;float band=step(.55,sh);vec2 mrg=vec2(mix(.2,.03,band),.24);
 float win=ww*step(4.,vSZ.y)*smoothstep(mrg.x-aa.x,mrg.x+aa.x,c.x)*smoothstep(mrg.x-aa.x,mrg.x+aa.x,1.-c.x)*smoothstep(mrg.y-aa.y,mrg.y+aa.y,c.y)*smoothstep(.12-aa.y,.12+aa.y,1.-c.y);
 float hh=h21(floor(vec2(u,vv))+floor(sh*91.));
 diffuseColor.rgb*=mix(1.,.86+.2*fbm(vWP.xz*.4),1.-ww);diffuseColor.rgb*=1.-ww*.12*ln(vBX.y+vSZ.y*.5,3.5,.12);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.25,.34,.43),vec3(.55,.61,.65),step(.7,hh)),win);
`,roughnessmap_fragment:`roughnessFactor=mix(roughnessFactor,.12,win);`,metalnessmap_fragment:`metalnessFactor=win*.45;`}});
export const solar=(o={})=>patch(new T.MeshStandardMaterial({roughness:.16,metalness:.35,envMapIntensity:1.5,...o}),'solar',{f:{color_fragment:`
 vec2 su=vBX.xz;float ed=max(step(vSZ.x*.5-.06,abs(su.x)),step(vSZ.z*.5-.06,abs(su.y)));float gl=max(ln(su.x,.55,.03),ln(su.y,.55,.03));
 vec3 pv=mix(vec3(.012,.035,.105),vec3(.10,.16,.27),gl);diffuseColor.rgb=mix(pv,vec3(.62,.66,.70),max(ed,step(vLN.y,.3)));
`}});
export function sky(R){const s=new T.Scene,m=new T.Mesh(new T.SphereGeometry(50,48,32),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:NOISE+`varying vec3 d;void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(vec3(.80,.90,1.02),vec3(.17,.38,.78),pow(clamp(y,0.,1.),.55));
 vec2 q=n.xz/(max(y,.04)+.18);float cl=smoothstep(.50,.78,fbm(q*1.5+3.))*smoothstep(.02,.22,y);c=mix(c,vec3(1.35,1.35,1.32),cl*.85);
 vec3 su=normalize(vec3(-105.,120.,95.));float k=max(0.,dot(n,su));c+=vec3(1.,.93,.8)*(pow(k,420.)*26.+pow(k,14.)*.55);
 vec3 g=vec3(.40,.42,.42);c=mix(g,c,smoothstep(-.05,.02,y));gl_FragColor=vec4(c,1.);}`}));s.add(m);const p=new T.PMREMGenerator(R),e=p.fromScene(s,.012).texture;p.dispose();return e}
const merge=list=>{let n=0;const P=[],N=[],C=[];for(let[g,c]of list){g=g.index?g.toNonIndexed():g;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);const k=new T.Color(c);for(let i=0;i<g.attributes.position.count;i++)g.attributes.color?C.push(...[0,1,2].map(j=>g.attributes.color.array[i*3+j])):C.push(k.r,k.g,k.b);n+=g.attributes.position.count}
 const o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('color',new T.Float32BufferAttribute(C,3));return o};
let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
export function treeGeo(n=520){const P=[],N=[],C=[],lobes=[[0,.42,0,.62]];for(let i=0;i<8;i++){const a=i/8*6.283+rn()*.5,h=i%2?.15:-.28;lobes.push([Math.cos(a)*.52,h,Math.sin(a)*.52,.44+rn()*.12])}
 const v=new T.Vector3,t=new T.Vector3,b=new T.Vector3,c=new T.Vector3,r=new T.Vector3;
 for(let i=0;i<n;i++){const L=lobes[i%lobes.length];v.set(rn()*2-1,rn()*2-1,rn()*2-1).normalize();const k=.78+rn()*.3;c.set(L[0]+v.x*L[3]*k,L[1]+v.y*L[3]*k,L[2]+v.z*L[3]*k);r.set(rn()*2-1,rn()*2-1,rn()*2-1).normalize();t.crossVectors(v,r).normalize().lerp(r,.35).normalize();b.crossVectors(v,t).normalize();
  const s=.13+rn()*.12,q=[[-s,-s],[s,-s],[s*.7,s],[-s,-s],[s*.7,s],[-s*.7,s]],nn=v.clone().multiplyScalar(.7).add(c.clone().multiplyScalar(.6)).add(new T.Vector3(0,.25,0)).normalize(),sh=(.45+.55*Math.min(1,c.length()/1.05))*(.72+.28*(c.y+1)/2+.2*rn());
  for(const[x,y]of q){P.push(c.x+t.x*x+b.x*y,c.y+t.y*x+b.y*y,c.z+t.z*x+b.z*y);N.push(nn.x,nn.y,nn.z);C.push(sh*(1+rn()*.06),sh,sh*.9)}}
 const o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('color',new T.Float32BufferAttribute(C,3));return o}
const prof=(p,w,b=.07)=>{const s=new T.Shape(p.map(q=>new T.Vector2(...q))),g=new T.ExtrudeGeometry(s,{depth:w-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-(w-2*b)/2);return g};
const wheels=(xs,w,r=.33)=>xs.flatMap(x=>[-1,1].flatMap(s=>{const a=new T.CylinderGeometry(r,r,.24,18);a.rotateX(Math.PI/2);a.translate(x,r,s*(w/2-.1));const b=new T.CylinderGeometry(r*.55,r*.55,.26,12);b.rotateX(Math.PI/2);b.translate(x,r,s*(w/2-.1));return[[a,'#141619'],[b,'#8d949b']]}));
const bx=(x,y,z,w,h,d,c)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);return[g,c]};
export const carGeo=()=>merge([[prof([[-2.15,.38],[2.12,.38],[2.2,.72],[1.95,.9],[1,1],[-1.75,1.02],[-2.2,.92]],1.78),'#ffffff'],[prof([[-1.62,1],[1.02,.98],[.35,1.42],[-1.1,1.43]],1.52,.05),'#10161d'],[prof([[-1.02,1.42],[.3,1.41],[.22,1.47],[-.95,1.48]],1.42,.04),'#ffffff'],...wheels([-1.32,1.32],1.8),
 ...[-.62,.62].flatMap(z=>[bx(2.18,.72,z,.1,.13,.36,'#ffffff'),bx(-2.2,.8,z,.1,.13,.36,'#c01818')])]);
export const vanGeo=()=>merge([[prof([[-2.7,.42],[2.7,.42],[2.75,1.05],[2.3,1.3],[1.75,2.25],[-2.65,2.3]],1.96),'#ffffff'],[prof([[1.42,1.3],[2.33,1.28],[1.78,2.05],[1.42,2.05]],2.0,.03),'#10161d'],bx(-.6,1.1,0,3.7,.28,2.04,'#d8261c'),bx(1.2,2.42,0,.35,.18,1.4,'#2a62ff'),...wheels([-1.7,1.7],2,.38)]);
export function manGeo(){const g=new T.LatheGeometry([[0,-.5],[.2,-.5],[.24,-.1],[.36,.05],[.42,.32],[.3,.46],[0,.5]].map(p=>new T.Vector2(...p)),10),c=[],a=g.attributes.position;for(let i=0;i<a.count;i++){const k=a.getY(i)<-.02?.16:1;c.push(k,k,k)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g}
export function crane(h=52,j=44){const g=new T.Group,mt=new T.MeshStandardMaterial({color:'#f2b21c',roughness:.5}),dk=new T.MeshStandardMaterial({color:'#3a424c',roughness:.6}),U=new T.BoxGeometry(1,1,1),M=[],J=[];const a=new T.Vector3,b=new T.Vector3,q=new T.Quaternion,x=new T.Vector3(1,0,0);
 const bar=(L,p,r,w=.16)=>{a.set(...p);b.set(...r);const d=b.clone().sub(a);q.setFromUnitVectors(x,d.clone().normalize());L.push(new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),q,new T.Vector3(d.length(),w,w)))};
 const c=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let y=0;y<h;y+=3)for(let i=0;i<4;i++){const[p,r]=c[i],[s,t]=c[(i+1)%4];bar(M,[p,y,r],[p,y+3,r],.22);bar(M,[p,y,r],[s,y+3,t],.11);bar(M,[p,y,r],[s,y,t],.11)}
 const beam=(x0,x1)=>{const n=Math.round(Math.abs(x1-x0)/2.5),s=(x1-x0)/n;for(let i=0;i<n;i++){const u=x0+s*i,w=u+s;bar(J,[u,0,-.7],[w,0,-.7]);bar(J,[u,0,.7],[w,0,.7]);bar(J,[u,1.4,0],[w,1.4,0]);bar(J,[u,0,-.7],[w,1.4,0],.09);bar(J,[u,0,.7],[w,1.4,0],.09);bar(J,[u,0,-.7],[u,0,.7],.09)}};beam(0,j);beam(0,-14);bar(J,[0,0,0],[0,8,0],.5);bar(J,[0,8,0],[j*.7,1.4,0],.09);bar(J,[0,8,0],[-13,1.4,0],.09);
 const im=(L)=>{const m=new T.InstancedMesh(U,mt,L.length);L.forEach((k,i)=>m.setMatrixAt(i,k));m.castShadow=true;m.frustumCulled=false;return m};g.add(im(M));const top=new T.Group;top.position.y=h;top.add(im(J));const cw=new T.Mesh(U,dk);cw.scale.set(3,2.4,1.6);cw.position.set(-12.5,-1,0);cw.castShadow=true;top.add(cw);const cab=new T.Mesh(U,dk);cab.scale.set(1.8,2,1.6);cab.position.set(1.6,-1.2,1.3);top.add(cab);
 const hook=new T.Group,rope=new T.Mesh(U,dk),load=new T.Mesh(U,surf({color:'#e9edf0'}));rope.scale.set(.1,20,.1);rope.position.y=-10;load.scale.set(6.4,.35,3);load.position.y=-20.2;load.castShadow=true;hook.add(rope,load);hook.position.x=j*.6;top.add(hook);g.add(top);return{g,top,hook}}
export function post(R,small){
 const V='varying vec2 uv0;void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',tri=new T.BufferGeometry;tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const S=new T.Scene,C=new T.Camera,Q=new T.Mesh(tri);Q.frustumCulled=false;S.add(Q);
 const mk=(f,u)=>new T.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 uv0;\n'+f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});
 const o={type:T.HalfFloatType,depthBuffer:false},main=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});main.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);
 const ao=new T.WebGLRenderTarget(4,4,{depthBuffer:false}),ao2=ao.clone(),b1=new T.WebGLRenderTarget(4,4,o),b2=b1.clone();
 const D=`uniform sampler2D dT;uniform mat4 iP;vec3 vp(vec2 u){vec4 c=iP*vec4(u*2.-1.,texture2D(dT,u).r*2.-1.,1.);return c.xyz/c.w;}`,uD={dT:{value:main.depthTexture},iP:{value:new T.Matrix4}};
 const mA=mk(D+`uniform vec2 px;uniform float pr;void main(){vec3 p=vp(uv0),r=vp(uv0+vec2(px.x,0.)),l=vp(uv0-vec2(px.x,0.)),t=vp(uv0+vec2(0.,px.y)),b=vp(uv0-vec2(0.,px.y));
  vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(b.z-p.z)?t-p:p-b,n=normalize(cross(dx,dy));
  float a0=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,o=0.;const int N=14;
  for(int i=0;i<N;i++){float k=(float(i)+.5)/float(N),a=a0+float(i)*2.4,R=k*k*6.+.25;vec2 u=uv0+vec2(cos(a),sin(a))*R*pr/-p.z*vec2(px.x/px.y,1.);vec3 d=vp(u)-p;float L=length(d);o+=max(0.,dot(d,n)/max(L,.001)-.08)*smoothstep(9.,2.,L);}
  gl_FragColor=vec4(vec3(clamp(1.-o/float(N)*2.1,0.,1.)),1.);}`,{...uD,px:{value:new T.Vector2},pr:{value:1}});
 const mB=mk(D+`uniform sampler2D a;uniform vec2 px;void main(){float z=vp(uv0).z,s=0.,w=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 u=uv0+vec2(x,y)*px;float k=1./(1.+abs(vp(u).z-z)*1.5);s+=texture2D(a,u).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`,{...uD,a:{value:ao.texture},px:{value:new T.Vector2}});
 const mG=mk(`uniform sampler2D a;uniform vec2 d;uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/14.);vec3 c=min(texture2D(a,uv0+d*float(i)).rgb,vec3(12.));if(th>0.)c*=smoothstep(th,th+1.2,max(c.r,max(c.g,c.b)));s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`,{a:{value:null},d:{value:new T.Vector2},th:{value:0}});
 const mF=mk(D+`uniform sampler2D a,g,e;uniform float foc,rng,aoK,dof;uniform vec2 px;uniform vec3 fogc;
  float coc(vec2 u){float z=-vp(u).z,d=z-foc;return clamp((abs(d)-rng*(d>0.?1.:.55))/(rng*1.6),0.,1.)*dof;}
  void main(){float c0=coc(uv0);vec3 c=texture2D(a,uv0).rgb;float w=1.;if(c0>.02){float a1=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<22;i++){float r=sqrt((float(i)+.5)/22.),t=a1+float(i)*2.4;vec2 u=uv0+vec2(cos(t),sin(t))*r*c0*4.5*px;float k=smoothstep(0.,.25,coc(u))+.02;c+=min(texture2D(a,u).rgb,vec3(6.))*k;w+=k;}}c/=w;
  float ak=mix(1.,texture2D(g,uv0).r,aoK);c*=mix(vec3(.30,.38,.52),vec3(1.),ak)*.0+vec3(ak)*1.0+(1.-ak)*vec3(.10,.14,.21);
  c+=texture2D(e,uv0).rgb*.10;vec2 q=uv0-.5;c*=1.-dot(q,q)*.22;gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*gl_FragColor.rgb*(3.-2.*gl_FragColor.rgb),.22);
  gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)*.012;}`,{...uD,a:{value:main.texture},g:{value:ao2.texture},e:{value:b1.texture},foc:{value:300},rng:{value:120},aoK:{value:1},dof:{value:1},px:{value:new T.Vector2}});mF.toneMapped=true;
 const go=(m,t)=>{Q.material=m;R.setRenderTarget(t);R.render(S,C)},sz=new T.Vector2;
 return{size(){R.getDrawingBufferSize(sz);const w=Math.max(4,sz.x),h=Math.max(4,sz.y),hw=w>>1,hh=h>>1,qw=w>>2,qh=h>>2;main.setSize(w,h);ao.setSize(hw,hh);ao2.setSize(hw,hh);b1.setSize(qw,qh);b2.setSize(qw,qh);mA.uniforms.px.value.set(1/w,1/h);mB.uniforms.px.value.set(1/hw,1/hh);mF.uniforms.px.value.set(1/w,1/h).multiplyScalar(Math.max(1,h/900));this.q=[1/qw,1/qh]},
  draw(S0,cam,foc,rng,dof){R.setRenderTarget(main);R.render(S0,cam);uD.iP.value.copy(cam.projectionMatrixInverse);mA.uniforms.pr.value=cam.projectionMatrix.elements[5]*.5;if(!small){go(mA,ao);go(mB,ao2)}else mF.uniforms.aoK.value=0;
   const G=mG.uniforms;G.a.value=main.texture;G.th.value=1.1;G.d.value.set(this.q[0],0);go(mG,b2);G.a.value=b2.texture;G.th.value=0;G.d.value.set(0,this.q[1]);go(mG,b1);
   Object.assign(mF.uniforms.foc,{value:foc});mF.uniforms.rng.value=rng;mF.uniforms.dof.value=small?0:dof;go(mF,null)}}}
