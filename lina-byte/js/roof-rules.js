// Level 6, twelve metres on the roof: every piece has a day and a night, and both have to fit in the same room.
export const W=3.5,D=3.5,H0=3.62,H1=7.4,HW=6.2,AX0=1.0,AX1=2.1;
export const BATH={x0:2.5,z0:2.1,x1:3.5,z1:3.5},TAP={x:2.28,z:2.65},ZT={x0:2.05,z0:2.30,x1:2.5,z1:3.00},ZIN={x0:AX0,z0:3.05,x1:AX1,z1:D},ZOUT={x0:AX0-.1,z0:H0,x1:AX1+.1,z1:4.25},WIN={x0:.85,x1:2.35},STAIR={x0:4.7,z0:3.62,x1:6.2,z1:5.0},LAND={x0:4.9,z0:5.0,x1:5.7,z1:5.6},BENCH={x0:5.70,z0:5.02,x1:6.2,z1:7.4},BOUG={x0:3.62,z0:3.62,x1:4.06,z1:4.06};
export const KINDS={mur:{w:1.6,d:.45,h:2.12},kit:{w:1.8,d:.60,h:.92},sofa:{w:1.6,d:0.78,h:.80},scr:{w:.52,d:.18,h:1.75},bench:{w:1.4,d:.56,h:.8},low:{w:.70,d:.70,h:.42},wic:{w:.56,d:.56,h:.8}};
const E=.006,FR=[[0,1],[1,0],[0,-1],[-1,0]];
export const half=(p,r=p.r)=>{const k=KINDS[p.kind];return r&1?[k.d/2,k.w/2]:[k.w/2,k.d/2]};
export const box=(p,x=p.x,z=p.z,r=p.r)=>{const[a,b]=half(p,r);return{x0:x-a,z0:z-b,x1:x+a,z1:z+b}};
export const hit=(a,b,e=E)=>a.x0<b.x1-e&&a.x1>b.x0+e&&a.z0<b.z1-e&&a.z1>b.z0+e;
export const front=(p,d,s=0)=>{const[a,b]=FR[p.r&3];return{x:p.x+a*d+b*s,z:p.z+b*d-a*s}};
export const ahead=(p,d0,d1,s0,s1)=>{const a=front(p,d0,s0),b=front(p,d1,s1);return{x0:Math.min(a.x,b.x),z0:Math.min(a.z,b.z),x1:Math.max(a.x,b.x),z1:Math.max(a.z,b.z)}};
export const inRoom=(b,e=.003)=>b.x0>-e&&b.x1<W+e&&b.z0>-e&&b.z1<D+e&&!hit(b,BATH);
export const inHall=(b,e=.003)=>b.x0>-e&&b.x1<HW+e&&b.z0>H0-e&&b.z1<H1+e&&!hit(b,STAIR)&&!hit(b,BENCH)&&!hit(b,BOUG);const hall=z=>z>D+.06;
// what unfolds out of it: n=1 by night, n=0 by day. the wardrobe has a bed for the night and a table for the day
export const open=(p,n)=>p.kind==='mur'?n?ahead(p,.225,2.05-.225,-.72,.72):ahead(p,.225,.98,-.60,.60):p.kind==='sofa'?n?ahead(p,0.39,0.810,-0.750,0.750):null:p.kind==='scr'?n?ahead(p,-.06,.06,-.78,.78):null:null;
export const seats=p=>ahead(p,.98,1.42,-.60,.60);
export function refuse(p,x,z,r,up,all){const b=box(p,x,z,r),k=hall(z);if(!(k?inHall(b):inRoom(b)))return'wall';if(hit(b,ZIN)||hit(b,ZOUT)||hit(b,ZT)||hit(b,LAND))return'door';
  for(const q of all)if(q!==p&&!q.held&&hit(b,box(q)))return'full';return''}
export function snap(p,x,z,r,up,all,pull=.17){
  const[a,b]=half(p,r),k=hall(z),cx=k?[a,HW-a]:[a,W-a],cz=k?[H0+b,H1-b]:[b,D-b];if(!k){if(z+b>BATH.z0-.1)cx.push(BATH.x0-a);if(x+a>BATH.x0-.1)cz.push(BATH.z0-b)}
  // and the line where what is inside it just has room to open
  const F={mur:1.828,sofa:.813}[p.kind];if(F&&!k){const f=r&3;if(f===0)cz.push(D-F);else if(f===2)cz.push(F);else cx.push(f===1?W-F:F)}
  for(const q of all){if(q===p||q.held)continue;const c=box(q);if(z+b>c.z0-.1&&z-b<c.z1+.1)cx.push(c.x0-a,c.x1+a);if(x+a>c.x0-.1&&x-a<c.x1+.1)cz.push(c.z0-b,c.z1+b)}
  const A=cx.filter(v=>Math.abs(v-x)<pull).concat(x),B=cz.filter(v=>Math.abs(v-z)<pull).concat(z);let o=null,od=9;
  for(const X of A)for(const Z of B){if(refuse(p,X,Z,r,up,all))continue;const wall=(X===cx[0]||X===cx[1]?.13:0)+(Z===cz[0]||Z===cz[1]?.13:0),d=Math.hypot(X-x,Z-z)-wall-(X!==x?.05:0)-(Z!==z?.05:0);if(d<od){od=d;o={x:X,z:Z}}}
  return o||{x,z}}
export function near(p,x,z,r,up,all,R=.42){let best=null,bd=9;for(let d=.06;d<=R;d+=.06)for(let i=0;i<16;i++){const a=i/16*6.2832,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(d<bd&&!refuse(p,X,Z,r,up,all)){bd=d;best={x:X,z:Z}}}return best}
// does the piece find the room it needs? what stops it, if not
export function blocked(p,n,all){const o=open(p,n);if(!o)return null;if(hall(p.z))return'out';if(!inRoom(o,.02))return'wall';if(n&&p.kind==='mur'&&hit(o,ZT,.02))return'tap';if(p.kind==='scr'&&hit(o,ZIN,.02))return'door';
  for(const q of all){if(q===p||q.held)continue;if(hit(o,box(q),.015))return q;const s=open(q,n);if(s&&!hall(q.z)&&hit(o,s,.015))return q}return null}
const NX=35,NZ=36,gap=(x,z,b)=>Math.hypot(Math.max(b.x0-x,0,x-b.x1),Math.max(b.z0-z,0,z-b.z1));
// on foot, through the room, by day or by night
export function floor(all,n,r=.17){const g=new Uint8Array(NX*NZ),S=[BATH];for(const p of all){if(p.held||hall(p.z))continue;S.push(box(p));const o=open(p,n);if(o&&!blocked(p,n,all))S.push(o)}for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=i*.1,z=j*.1;if(x<r-.03||x>W-r+.03||z<r-.03||z>D-r+.03||S.some(b=>gap(x,z,b)<r))g[j*NX+i]=1}return g}
export function reach(g,from,to){const k0=Math.round(from.z*10)*NX+Math.round(from.x*10),seen=new Uint8Array(NX*NZ),Q=[];const near_=(p)=>{let b=-1,bd=.34;for(let k=0;k<NX*NZ;k++)if(!g[k]){const d=Math.hypot((k%NX)*.1-p.x,(k/NX|0)*.1-p.z);if(d<bd){bd=d;b=k}}return b};const a=near_(from),t=near_(to);if(a<0||t<0)return false;Q.push(a);seen[a]=1;for(let h=0;h<Q.length;h++){const k=Q[h];if(k===t)return true;for(const d of[1,-1,NX,-NX]){const m=k+d;if(m<0||m>=NX*NZ||seen[m]||g[m])continue;seen[m]=1;Q.push(m)}}return false}
function cross(p,q,b){let t0=0,t1=1;const dx=q.x-p.x,dz=q.z-p.z;for(const[o,d,l,h]of[[p.x,dx,b.x0,b.x1],[p.z,dz,b.z0,b.z1]]){if(Math.abs(d)<1e-6){if(o<l||o>h)return false;continue}let u=(l-o)/d,v=(h-o)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}return true}
export function judge(all){
  const P={};for(const p of all)P[p.id]=p;const{mur:m,kit:k,sofa:s,scr:c,bench:b,low:t,wic1:c1,wic2:c2}=P,why={},inn=p=>p&&!p.held&&!hall(p.z),out=p=>p&&!p.held&&hall(p.z);let plan='own';
  const day=q=>!all.some(p=>inn(p)&&(hit(q,box(p),.02)||p!==q.p&&open(p,0)&&hit(q,open(p,0),.02)));
  // the bride: a kitchen where the water is, with room to stand at it by day
  let a='';if(!inn(k))a='out';else{const x=box(k),g=Math.max(BATH.x0-x.x1,x.x0-BATH.x1,BATH.z0-x.z1,x.z0-BATH.z1);if(g>.12)a='water';else{const f=ahead(k,.30,.84,-.75,.75);if(!inRoom(f,.02)||all.some(p=>p!==k&&inn(p)&&(hit(f,box(p),.02)||open(p,0)&&hit(f,open(p,0),.02))))a='front'}}why.hana=a;
  // the groom: a bed that comes all the way down at night
  a='';let bn=null;if(!inn(m))a='out';else if(hit(box(m),{x0:WIN.x0,x1:WIN.x1,z0:0,z1:.35}))a='win';else{bn=blocked(m,1,all);if(bn)a=bn.kind||bn;else if(![1,-1].some(e=>{const q=ahead(m,.9,1.85,e>0?.72:-1.04,e>0?1.04:-.72);return inRoom(q,.05)&&!all.some(p=>p!==m&&inn(p)&&(hit(q,box(p),.02)||open(p,1)&&hit(q,open(p,1),.02)))}))a='side'}why.ali=a;
  // lunch for three, by day, on the same wardrobe
  a='';if(!inn(m))a='out';else{const d=blocked(m,0,all);if(d)a=d.kind||d;else{const q=seats(m);if(!inRoom(q,.03)||all.some(p=>p!==m&&inn(p)&&hit(q,box(p),.03)))a='seat'}}why.sayed=a;
  // her mother, one night only: the sofa opens, nobody sees anybody, and the bathroom is not behind their bed
  a='';if(!inn(s))a='out';else{const d=blocked(s,1,all);if(d)a=d.kind||d;else if(!inn(m)||bn)a='bed';else{const H=[-.38,.38].map(e=>front(m,.50,e)),B=[-.5,0,.5].map(e=>front(s,.25,e)),sc=inn(c)&&!blocked(c,1,all)?open(c,1):null,T=[['bath',BATH],['ward',box(m)],['screen',sc]].filter(q=>q[1]);const see=L=>H.some(p=>B.some(q=>!L.some(b=>cross(p,q,b[1]))));
    if(see(T))a='see';else{const g=floor(all,1);const F=[-.5,0,.5].map(e=>front(s,1.16,e)).concat([front(s,.5,1.05),front(s,.5,-1.05)]);if(!F.some(q=>q.x>.1&&q.z>.1&&q.x<W-.1&&q.z<D-.1&&reach(g,q,TAP)))a='way';else plan=!see(T.filter(q=>q[0]!=='screen'))?(m.r&3)===2?'window':'door':'screen'}}}why.mama=a;
  // and the roof, which is the reception
  a='';if(![b,t,c1,c2].every(out))a='roof';else if([m,k,s,c].some(out))a='junk';else for(const p of[b,c1,c2]){const q=front(p,.75),dx=t.x-p.x,dz=t.z-p.z,l=Math.hypot(dx,dz),n=FR[p.r&3];if(l>1.45)a='far';else if((dx*n[0]+dz*n[1])/l<.70)a='face';if(a)break}why.byte=a;
  const ok={};let n=0;for(const q in why){ok[q]=!why[q];if(ok[q])n++}let area=W*D-1.5;for(const p of all)if(inn(p)){const q=KINDS[p.kind];area-=q.w*q.d}
  return{why,ok,n,plan,free:area}}
