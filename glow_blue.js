"use strict";
(()=>{
 const vs="#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}";
 const fs=`#version 300 es
 precision highp float;out vec4 o;uniform vec2 R;uniform float T,M,L;uniform vec2 P;
 float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
 float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
 float H(vec2 p){float a=box(p-vec2(-.33,0),vec2(.13,.52),.05),b=box(p-vec2(.33,0),vec2(.13,.52),.05),m=box(p,vec2(.34,.1),.03);return smin(smin(a,m,.09),smin(b,m,.09),.02);}
 float W(vec2 p){float r=abs(box(p,vec2(.62,.27),.13))-.07;return r;}
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 vec3 ramp(float x){x=clamp(x,0.,1.);
  vec3 a=vec3(.010,.016,.040),b=vec3(.012,.085,.36),c1=vec3(.05,.40,1.),d=vec3(.32,.74,1.),e=vec3(.86,.97,1.);
  vec3 r=mix(a,b,smoothstep(0.,.28,x));r=mix(r,c1,smoothstep(.2,.56,x));r=mix(r,d,smoothstep(.5,.8,x));return mix(r,e,smoothstep(.82,1.,x));}
 vec3 rampL(float x){x=clamp(x,0.,1.);
  vec3 a=vec3(.925,.962,.998),b=vec3(.72,.87,1.),c1=vec3(.33,.66,1.),d=vec3(.05,.40,.92);
  vec3 r=mix(a,b,smoothstep(.05,.4,x));r=mix(r,c1,smoothstep(.35,.7,x));return mix(r,d,smoothstep(.7,1.,x));}
 void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;
  vec2 p=uv-(R.x<R.y?vec2(.04,.10):vec2(.22*min(R.x/R.y/1.78,1.),.04))-P*.03;
  p/=1.-.34*p.y;
  float a=-.46;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;p.y*=1.16;p/=R.x<R.y?1.12*R.x/R.y:.80;
  float d=mix(H(p),W(p),M);
  float S=.155,k=d/S-T*.035,i=floor(k),f=k-i,w=fwidth(k);
  vec2 l1=vec2(.55*cos(T*.13),.42*sin(T*.17)),l2=vec2(-.75+.3*sin(T*.11),-.35+.3*cos(T*.09)),l3=vec2(.6+.25*sin(T*.07),.62);
  float g=.95*exp(-dot(p-l1,p-l1)*2.3)+.62*exp(-dot(p-l2,p-l2)*2.1)+.48*exp(-dot(p-l3,p-l3)*2.6);
  float far=exp(-max(d,0.)*1.15);
  float band=mix(1.,.30,smoothstep(0.,1.,f));
  float x=g*band*(.45+.75*far)*(.86+.14*sin(i*2.1+T*.2));
  float line=1.-smoothstep(0.,1.5,min(f,1.-f)/w);
  float halo=exp(-min(f,1.-f)*15.);
  vec3 col;
  if(L<.5){x=x/(1.+.42*x);col=ramp(x*1.02+halo*.08*g);col+=line*mix(vec3(.14,.42,.95),vec3(.86,.97,1.),clamp(g*1.15,0.,1.))*(.12+.85*g)*far;}
  else{col=rampL(x*.98);col=mix(col,vec3(1.),line*clamp(.25+g,0.,1.)*.95);col=mix(col,vec3(.10,.40,.80),(1.-smoothstep(1.,2.6,min(f,1.-f)/w))*.16*far);}
  col+=(hash(gl_FragCoord.xy+fract(T)*61.)-.5)*(L<.5?.022:.012);
  o=vec4(col,1);
 }`;
 const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
 for(const c of document.querySelectorAll("canvas[data-glow]")){
  const gl=c.getContext("webgl2",{antialias:false,alpha:false,powerPreference:"low-power"});if(!gl){c.remove();continue}
  const mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x},p=gl.createProgram();
  gl.attachShader(p,mk(gl.VERTEX_SHADER,vs));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){c.remove();continue}
  gl.useProgram(p);const U=Object.fromEntries("RTMLP".split("").map(k=>[k,gl.getUniformLocation(p,k)]));
  let on=false,last=0,t=c.dataset.glow==="ward"?31:9;
  const draw=()=>{const k=Math.min(devicePixelRatio||1,1.25),w=Math.round(c.clientWidth*k),h=Math.round(c.clientHeight*k);if(!w||!h)return;
   if(c.width!==w||c.height!==h){c.width=w;c.height=h;gl.viewport(0,0,w,h)}
   gl.uniform2f(U.R,w,h);gl.uniform1f(U.T,t);gl.uniform1f(U.M,c.dataset.glow==="ward"?1:0);gl.uniform1f(U.L,1);gl.uniform2f(U.P,0,0);gl.drawArrays(gl.TRIANGLES,0,3)};
  const tick=n=>{if(!on)return;requestAnimationFrame(tick);if(n-last<32)return;t+=Math.min((n-last)/1000,.1);last=n;draw()};
  new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting&&!calm;if(e.isIntersecting)draw();if(on&&!was)requestAnimationFrame(tick)}).observe(c);
 }
 const top=document.querySelector(".top"),see=()=>top.classList.toggle("solid",scrollY>innerHeight*.6);addEventListener("scroll",see,{passive:true});see();
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12});
 document.querySelectorAll(".rise").forEach(e=>io.observe(e));
})();
