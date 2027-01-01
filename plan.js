const RAW=[
 ['방사선종양학과','care',-1,'b',4,'scan'],['핵의학과','test',-1,'b',3,'scan'],['중앙공급부','help',-1,'f',4,'shelf',1],
 ['응급부','care',0,'b',5,'er',1],['영상의학과','test',0,'b',5,'scan',1],['약제부','help',0,'f',3,'shelf',1],['외래진료부','care',0,'f',7,'exam',1],
 ['건강검진부','care',1,'b',4,'exam'],['내시경부','care',1,'b',3,'exam'],['진단검사의학과','test',1,'b',4,'lab',1],['재활치료부','care',1,'f',4,'gym'],['인공신장부','care',1,'f',4,'chair'],
 ['수술부','op',2,'b',6,'op',1],['중환자부','op',2,'b',5,'er',1],['혈관조영·중재시술부','op',2,'f',3,'scan'],['분만·신생아부','op',2,'f',4,'exam'],['병리과','test',2,'f',3,'lab'],['혈액은행','test',2,'f',2,'shelf'],
 ['외상센터','op',0,'b',3,'trauma'],['감염병센터','care',0,'b',3,'iso'],['급식부','help',-1,'f',3,'cook',1],['하역·물류','help',0,'b',3,'log',1]];
export const DEPTS=RAW.map((d,i)=>({id:i,name:d[0],kind:d[1],lv:d[2],row:d[3],w:d[4],type:d[5],must:!!d[6]}));
export const MUST=new Set(DEPTS.filter(d=>d.must).map(d=>d.id));
export const BEDS=[160,200,240,320,400,480],LENS=[10,12,14,16],BAY=6.6;
const extra=(id,name,w,type)=>({id,name,kind:id==='lobby'?'lobby':'help',w,type,extra:true});
const sum=a=>a.reduce((s,d)=>s+d.w,0);
function fill(list,L,spare,x0=0){
 const s=sum(list)||1,k=Math.min(1.45,L/s);let w=list.map(d=>Math.max(2,Math.round(d.w*k))),t=w.reduce((a,b)=>a+b,0);
 while(t>L){const i=w.indexOf(Math.max(...w));w[i]--;t--}
 const out=list.map((d,i)=>({d,n:w[i]}));let left=L-t;
 while(left>0&&list.length&&(left<2||!spare)){out.reduce((a,b)=>b.n/b.d.w<a.n/a.d.w?b:a).n++;left--}
 if(left>0){const m=Math.min(spare.length,Math.ceil(left/5)),v=Array.from({length:m},(_,k)=>{const n=Math.floor(left/m)+(k<left%m?1:0);return{d:extra('x'+spare[k][0],spare[k][0],n,spare[k][1]),n}}),i=out.findIndex(r=>r.d.type==='log');i>0?out.splice(i,0,...v):out.push(...v)}
 let x=x0;return out.map(r=>{const q={...r,x0:x};x+=r.n;return q})}
export function plan(on,beds){
 on=new Set([...on,...MUST]);const two=beds>240,wf=beds/(two?80:40),pick=l=>DEPTS.filter(d=>d.lv===l&&on.has(d.id)),LOBBY=extra('lobby','로비',3,'lobby');
 const back=[3,18,4,19,21].filter(i=>on.has(i)).map(i=>DEPTS[i]);
 const F=[{lv:0,b:back,f:[]}];
 for(const l of[1,2]){const a=pick(l);F.push({lv:l,b:a.filter(d=>d.row==='b'),f:a.filter(d=>d.row==='f'),all:a})}
 const need=Math.max(two?16:10,sum(back)*.9,6+DEPTS[6].w*.55,...F.slice(1).map(q=>Math.max(sum(q.b),sum(q.f))*.9));
 const L=LENS.find(n=>n>=need)||16;
 const SP=[[['의료지원실','office'],['의무기록실','office']],[['교육·회의실','office'],['전산실','it'],['상담실','office'],['행정부','office'],['직원식당','cafe'],['보험심사부','office'],['강당','cafe']],[['의국','office'],['당직실','office'],['연구실','office'],['의학도서실','office']]];
 const floors=F.map((q,i)=>{const no=i+1;
  if(!i){const m=L>12?3:2;return{no,half:false,b:fill(q.b,L,SP[0]),f:[{d:extra('food','편의시설',2,'food'),n:2,x0:0},{d:extra('adm','원무부',1,'adm'),n:1,x0:2},{d:LOBBY,n:3,x0:3},{d:DEPTS[5],n:m,x0:6},{d:DEPTS[6],n:L-6-m,x0:6+m}]}}
  const h=i===1?3:0;return{no,half:false,b:fill(q.b,L,SP[i].slice(0,h)),f:fill(q.f,L,SP[i].slice(h))}});
 const under=pick(-1),ub=under.filter(d=>d.row==='b'),uf=under.filter(d=>d.row==='f'),base={no:0,b:fill(ub,L,[['기계실','shelf'],['전기실','shelf'],['저수조','shelf'],['공조실','shelf']]),f:fill(uf,L,[['세탁실','shelf'],['창고','shelf'],['직원 탈의실','shelf']])};
 const ward={two,n:wf,x0:two?0:2,len:two?16:8};
 const area=Math.round(((floors.reduce((s,q)=>s+(q.half?33:62),0)+62)*L*BAY+ward.len*BAY*20*wf)/100)*100;
 return{L,floors,base,ward,area,beds,pod:3,up:3+wf,key:[L,floors.map(q=>q.half?'h':'F').join(''),two?2:1,wf].join('-')}}

export const PRE=[['기본 종합병원',[7,8,10],200],['300병상 이상',[1,7,8,10,11,14,15,16,17],400],['감염병센터 포함',[7,8,11,14,16,19],320],['외상센터 포함',[0,1,7,8,10,11,14,15,16,17,18],480]];
