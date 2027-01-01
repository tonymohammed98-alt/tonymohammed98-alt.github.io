// Level 2, the kitchen: every door has to open. No pictures here, so it can be tested alone.
export const W=2,D=2,DX0=.70,DX1=1.50,H0=2.12,H1=4.72,HW=2.12,LEAF=.78;
export const ZIN={x0:.74,z0:1.58,x1:1.35,z1:2},ZOUT={x0:DX0,z0:2.12,x1:DX1,z1:2.72},ZWIN={x0:.65,z0:0,x1:1.35,z1:.45},TAP={x:1,z:0};
export const KINDS={fridge:{w:.65,d:.65,h:1.72},cooker:{w:.56,d:.56,h:.90},sink:{w:.90,d:.50,h:.90},count:{w:.55,d:.50,h:.90},gas:{w:.28,d:.28,h:.62},cup:{w:.60,d:.34,h:.74},stool:{w:.32,d:.32,h:.46}};
export const HANG=1.44;
const E=.006;
export const half=(p,r=p.r)=>{const k=KINDS[p.kind];return r&1?[k.d/2,k.w/2]:[k.w/2,k.d/2]};
export const box=(p,x=p.x,z=p.z,r=p.r)=>{const[a,b]=half(p,r);return{x0:x-a,z0:z-b,x1:x+a,z1:z+b}};
export const hit=(a,b,e=E)=>a.x0<b.x1-e&&a.x1>b.x0+e&&a.z0<b.z1-e&&a.z1>b.z0+e;
const ys=(p,up=p.up)=>p.kind==='cup'&&up?[HANG,HANG+.74]:[0,KINDS[p.kind].h];
export const inRoom=(b,e=.003)=>b.x0>-e&&b.x1<W+e&&b.z0>-e&&b.z1<D+e,inHall=b=>b.x0>-.003&&b.x1<HW+.003&&b.z0>H0-.003&&b.z1<H1+.003;
const FR=[[0,1],[1,0],[0,-1],[-1,0]];
export const front=(p,d,s=0)=>{const[a,b]=FR[p.r&3];return{x:p.x+a*d+b*s,z:p.z+b*d-a*s}};
// a box in front of a piece: from d0 to d1 ahead, from s0 to s1 sideways (s grows to its own right as you look at it)
export const ahead=(p,d0,d1,s0,s1)=>{const a=front(p,d0,s0),b=front(p,d1,s1);return{x0:Math.min(a.x,b.x),z0:Math.min(a.z,b.z),x1:Math.max(a.x,b.x),z1:Math.max(a.z,b.z)}};
// the kitchen door swings in, hinge on the right: how far can it go before it meets something?
export function swing(all){let m=Math.PI/2;for(const p of all){if(p.held||p.kind==='stool'||(p.kind==='cup'&&p.up))continue;const b=box(p);if(b.z0>1.98||b.z1<1.2)continue;
  for(let a=0;a<=90;a+=1){const t=a*Math.PI/180;if(t>=m)break;let h=0;for(let k=.06;k<=LEAF+.001&&!h;k+=.04){const x=DX1-Math.cos(t)*k,z=2-Math.sin(t)*k;if(x>b.x0-.012&&x<b.x1+.012&&z>b.z0-.012&&z<b.z1+.012)h=1}if(h){m=Math.max(0,t-.02);break}}}return m}
export function refuse(p,x,z,r,up,all,S=snap.S){
  const b=box(p,x,z,r),Y=ys(p,up),room=inRoom(b);if(!room&&!inHall(b))return'wall';const hung=p.kind==='cup'&&up;
  if(hung){if(!room)return'nowall';const f=FR[r&3],back=f[0]?(f[0]>0?b.x0:W-b.x1):(f[1]>0?b.z0:D-b.z1);if(back>.03)return'nowall';if(hit(b,ZWIN))return'window';if(hit(b,ZIN))return'door'}
  else{if(hit(b,ZIN)||hit(b,ZOUT))return'door';if(S.rail&&!room&&b.z0<2.2&&b.x0<.79)return'rail'}
  for(const q of all){if(q===p||q.held)continue;const Q=ys(q);if(Y[0]<Q[1]&&Q[0]<Y[1]&&hit(b,box(q)))return'full'}
  if(!S.rail&&!hung&&room){const k=Object.assign(Object.create(p),{x,z,r,held:false,up});if(swing([...all.filter(q=>q!==p),k])<.72)return'swing'}
  return'';
}
export function snap(p,x,z,r,up,all,pull=.17){
  const[a,b]=half(p,r),cx=[],cz=[],room=z<2.06,X1=room?W:HW,Z0=room?0:H0,Z1=room?D:H1;cx.push(a,X1-a);cz.push(Z0+b,Z1-b);
  const hung=p.kind==='cup'&&up;if(hung&&room){const f=FR[r&3];if(f[0])x=f[0]>0?a:W-a;else z=f[1]>0?b:D-b;cx.push(ZWIN.x0-a,ZWIN.x1+a)}
  for(const q of all){if(q===p||q.held)continue;const c=box(q);if(z+b>c.z0-.1&&z-b<c.z1+.1)cx.push(c.x0-a,c.x1+a);if(x+a>c.x0-.1&&x-a<c.x1+.1)cz.push(c.z0-b,c.z1+b);if(hung||p.kind==='cup')cx.push(q.x),cz.push(q.z)}
  if(p.kind==='sink'&&room&&!(r&1))cx.push(TAP.x);
  const A=cx.filter(v=>Math.abs(v-x)<pull).concat(x),B=cz.filter(v=>Math.abs(v-z)<pull).concat(z);let o=null,od=9;
  for(const X of A)for(const Z of B){if(refuse(p,X,Z,r,up,all,snap.S))continue;const wall=(X===a||X===X1-a?.15:0)+(Z===Z0+b||Z===Z1-b?.15:0),d=Math.hypot(X-x,Z-z)-wall-(X!==x?.05:0)-(Z!==z?.05:0);if(d<od){od=d;o={x:X,z:Z}}}
  return o||{x,z};
}
snap.S={};
export function near(p,x,z,r,up,all,R=.42){let best=null,bd=9;for(let d=.06;d<=R;d+=.06)for(let i=0;i<16;i++){const a=i/16*6.2832,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(d<bd&&!refuse(p,X,Z,r,up,all,snap.S)){bd=d;best={x:X,z:Z}}}return best}
// where somebody can walk: cells of 10 cm
export const N=21;
export function walk(all,extra=[],pad=.11){
  const g=new Uint8Array(N*N),block=b=>{for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*.1,z=j*.1;if(x>b.x0-pad&&x<b.x1+pad&&z>b.z0-pad&&z<b.z1+pad)g[j*N+i]=1}};
  for(const p of all){if(p.held||p.z>2.06||p.kind==='stool'||(p.kind==='cup'&&p.up))continue;block(box(p))}for(const b of extra)block(b);
  for(let i=0;i<N;i++){g[i]=g[(N-1)*N+i]=g[i*N]=g[i*N+N-1]=1}for(let i=10;i<=16;i++)g[20*N+i]=0;
  const d=new Int16Array(N*N).fill(-1),q=[];for(let i=11;i<=15;i++){const k=19*N+i;if(!g[k]){d[k]=0;q.push(k)}}for(let h=0;h<q.length;h++){const k=q[h],i=k%N,j=k/N|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x<0||y<0||x>=N||y>=N)continue;const m=y*N+x;if(g[m]||d[m]>=0)continue;d[m]=d[k]+1;q.push(m)}}
  return{g,d};
}
export function gate(M,b,reach=.30){let best=null,bd=1e9;for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(M.d[j*N+i]<0)continue;const x=i*.1,z=j*.1,ex=Math.max(b.x0-x,0,x-b.x1),ez=Math.max(b.z0-z,0,z-b.z1),e=Math.hypot(ex,ez);if(e<=reach){const c=M.d[j*N+i]+e*8;if(c<bd){bd=c;best={x,z}}}}return best}
export const gap=(a,b)=>Math.hypot(Math.max(b.x0-a.x1,0,a.x0-b.x1),Math.max(b.z0-a.z1,0,a.z0-b.z1));
// the fridge door, wide open: a wall of its own. hinge 1: on its right as you look at it, -1: left
export const fleaf=p=>{const s=(p.hinge||1);return s>0?ahead(p,.325,.325+.60,.265,.325):ahead(p,.325,.325+.60,-.325,-.265)};
export const board=p=>ahead(p,.26,.26+.44,-.21,.21);
export function judge(all,S={}){
  const P={};for(const p of all)P[p.kind]=p;const low=all.filter(p=>!p.held&&p.z<2.06&&!(p.kind==='cup'&&p.up)),M=walk(all),R={why:{},W:M},inn=p=>!p.held&&p.z<2.06;
  const free=(b,...no)=>inRoom(b,.02)&&!low.some(q=>!no.includes(q)&&q.kind!=='stool'&&hit(b,box(q),.02));
  const c=P.cooker,s=P.sink,n=P.count,f=P.fridge,g=P.gas,u=P.cup,t=P.stool,spot=p=>gate(M,ahead(p,KINDS[p.kind].d/2+.22,KINDS[p.kind].d/2+.34,-.1,.1),.16);
  // the window must not be shut by the fridge
  R.dark=inn(f)&&hit(box(f),ZWIN);
  // Mama: water at the tap, fire away from water, a counter between them
  let m='';if(!inn(s))m='sink';else if(!(box(s).z0<.06&&!(s.r&3)&&box(s).x0<TAP.x-.04&&box(s).x1>TAP.x+.04))m='tap';else if(!inn(c))m='none';else if(hit(box(c),{...ZWIN,z1:.3}))m='flame';else if(gap(box(c),box(s))<.35)m='water';else if(!inn(n)||gap(box(n),box(c))>.14||gap(box(n),box(s))>.14)m='prep';else if(!spot(c)||!free(ahead(c,.28,.70,-.27,.27)))m='oven';else if(!spot(s))m='way';else if(R.dark)m='dark';R.why.mama=m;R.cook=inn(c)&&spot(c);R.wash=inn(s)&&spot(s);
  // Baba: the fridge door opens all the way, and you can still stand at it
  let b='';if(!inn(f))b='none';else if(!free(ahead(f,.325,.93,-.32,.32)))b='open';else if(gap(box(f),box(c))<.05&&inn(c))b='heat';else{const M2=walk(all,[fleaf(f)],.09),at=ahead(f,.50,.72,-.16,.16);R.fr=gate(M2,at,.12);if(!R.fr)b='way'}R.why.baba=b;
  // Karim: the board slides out and the stool stands at it
  let k='';if(!inn(n))k='none';else{const o=board(n);if(!free(o))k='board';else if(!inn(t)||gap(box(t),o)>.14||hit(box(t),{...o,...ahead(n,.26,.48,-.21,.21)},.03)&&0)k='stool';else if(!gate(M,box(t),.2))k='way'}R.why.karim=k;
  // Nour: her cup is in the cupboard on the wall, where Mama can reach
  let y='';if(u.held||!u.up)y='none';else if(inn(c)&&hit(box(u),box(c),.05))y='fire';else if(!gate(M,box(u),.48))y='way';R.why.nour=y;
  // Byte: the kitchen door opens all the way and the gas bottle is beside the cooker
  let x='';const a=S.rail?Math.PI/2:swing(all);R.a=a;if(a<1.50)x='door';else if(!inn(g))x='none';else if(!inn(c)||gap(box(g),box(c))>.45)x='hose';else if(Math.min(box(g).x0,box(g).z0,W-box(g).x1,D-box(g).z1)>.06)x='loose';R.why.byte=x;
  R.ok={};let q=0;for(const i in R.why){R.ok[i]=R.why[i]==='';if(R.ok[i])q++}R.n=q;
  // the name of the idea
  let plan='own';if(inn(c)&&inn(f)){const sw=!S.rail&&a>=1.50;plan=sw?'swing':box(f).z1>1.85?'guard':c.x<1?'west':'east'}R.plan=plan;
  let fr=0;for(let i=0;i<N*N;i++)if(M.d[i]>=0)fr++;R.free=fr/100;return R;
}
