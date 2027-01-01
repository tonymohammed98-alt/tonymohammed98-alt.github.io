// Level 5, grandma moves in: six metres of living room, and a way through the dark with something to hold at every step.
export const W=3.8,D=6,H0=6.12,H1=8.7,HW=3.8,AX0=2.05,AX1=3.35;
export const ZIN={x0:AX0,z0:5.62,x1:AX1,z1:6},ZOUT={x0:AX0,z0:H0,x1:AX1,z1:6.56},ZB={x0:3.1,z0:6.12,x1:3.8,z1:7.2},WIN={x0:1.0,x1:2.8},BATH={x:3.48,z:6.74},BENCH={x0:3.28,z0:7.2,x1:3.8,z1:8.7},TRUNK={x0:2.58,z0:8.22,x1:3.28,z1:8.7};
export const KINDS={bed:{w:1.0,d:2.0,h:.98},ward:{w:1.9,d:.56,h:2.05},glass:{w:1.8,d:.10,h:2.05},sofa:{w:1.8,d:.84,h:.82},tv:{w:1.3,d:.40,h:1.18},arm:{w:.70,d:.70,h:.96},buf:{w:1.15,d:.40,h:.92},rail:{w:.9,d:.08,h:.1},rug:{w:1.1,d:1.5,h:.02}};
// what a hand may lean on. a television is not, and neither is a rug
export const HOLD={bed:1,ward:1,glass:1,sofa:1,arm:1,buf:1,rail:1},REACH=.50;
const E=.006,FR=[[0,1],[1,0],[0,-1],[-1,0]];
export const half=(p,r=p.r)=>{const k=KINDS[p.kind];return r&1?[k.d/2,k.w/2]:[k.w/2,k.d/2]};
export const box=(p,x=p.x,z=p.z,r=p.r)=>{const[a,b]=half(p,r);return{x0:x-a,z0:z-b,x1:x+a,z1:z+b}};
export const hit=(a,b,e=E)=>a.x0<b.x1-e&&a.x1>b.x0+e&&a.z0<b.z1-e&&a.z1>b.z0+e;
export const inRoom=(b,e=.003)=>b.x0>-e&&b.x1<W+e&&b.z0>-e&&b.z1<D+e;
export const inHall=(b,e=.003)=>b.x0>-e&&b.x1<HW+e&&b.z0>H0-e&&b.z1<H1+e;const hall=z=>z>6.06;
export const front=(p,d,s=0)=>{const[a,b]=FR[p.r&3];return{x:p.x+a*d+b*s,z:p.z+b*d-a*s}};
export const ahead=(p,d0,d1,s0,s1)=>{const a=front(p,d0,s0),b=front(p,d1,s1);return{x0:Math.min(a.x,b.x),z0:Math.min(a.z,b.z),x1:Math.max(a.x,b.x),z1:Math.max(a.z,b.z)}};
// the glass door: one half stays, the other half slides away in front of it
export const pane=p=>{const a=front(p,-.05,-.9),b=front(p,.05,0);return{x0:Math.min(a.x,b.x),z0:Math.min(a.z,b.z),x1:Math.max(a.x,b.x),z1:Math.max(a.z,b.z)}};
const soft=p=>p.kind==='rug'||p.kind==='rail';
export function refuse(p,x,z,r,up,all){
  if(p.kind==='rail'){const s=rail(x,z,all,p);return s?'':'wallr'}
  const b=box(p,x,z,r),k=hall(z);
  if(p.kind==='rug'){if(!(k?inHall(b):inRoom(b)))return'wall';for(const q of all)if(q!==p&&!q.held&&q.kind!=='rail'&&hit(b,box(q)))return'full';return hit(b,ZOUT)||hit(b,{...ZIN,z0:5.8})||hit(b,BENCH)||hit(b,TRUNK)?'door':''}
  if(!(k?inHall(b):inRoom(b)))return'wall';if(hit(b,ZIN)||hit(b,ZOUT)||hit(b,ZB))return'door';if(hit(b,BENCH)||hit(b,TRUNK))return'full';
  for(const q of all)if(q!==p&&!q.held&&q.kind!=='rail'&&!(q.kind==='rug'&&!q.flat)&&hit(b,box(q)))return q.kind==='rug'?'rug':'full';
  // a tall thing cannot stand in front of a rail that is already on the wall
  for(const q of all)if(q.kind==='rail'&&!q.held&&q.on&&hit(b,box(q),.02))return'rail';
  return'';
}
// a grab rail goes on the nearest bare wall, at the height of a hand
export function rail(x,z,all,me){let b=null,bd=.75;const L=.45,T=.04,c=(v,a,b)=>Math.max(a,Math.min(b,v)),room=z<6.06;
  const W_=room?[[1,T,c(z,L,D-L)],[3,W-T,c(z,L,D-L)],...(x<WIN.x0+.2||x>WIN.x1-.2?[]:[]),[2,c(x,L,AX0-L),D-T]]:[[0,c(x,L,AX0-L),H0+T],[3,W-T,c(z,H0+L,6.32-.0)]];
  for(const[r,X,Z]of W_){if(!room&&r===3)continue;const d=Math.hypot(X-x,Z-z);if(d>bd)continue;const q={x0:0,x1:0,z0:0,z1:0},k={kind:'rail',x:X,z:Z,r};Object.assign(q,box(k));if(all.some(p=>p!==me&&!p.held&&(p.kind==='rail'?p.on&&hit(q,box(p)):p.kind!=='rug'&&hit({x0:q.x0-.02,z0:q.z0-.02,x1:q.x1+.02,z1:q.z1+.02},box(p),0))))continue;bd=d;b={x:X,z:Z,r,on:1}}return b}
export function snap(p,x,z,r,up,all,pull=.17){
  if(p.kind==='rail')return rail(x,z,all,p)||{x,z};
  const[a,b]=half(p,r),k=hall(z),cx=[a,W-a],cz=k?[H0+b,H1-b,ZOUT.z1+b]:[b,D-b,ZIN.z0-b];
  for(const q of all){if(q===p||q.held||soft(q)&&!(q.kind==='rug'&&q.flat))continue;const c=box(q);if(z+b>c.z0-.1&&z-b<c.z1+.1)cx.push(c.x0-a,c.x1+a);if(x+a>c.x0-.1&&x-a<c.x1+.1)cz.push(c.z0-b,c.z1+b);if((p.kind==='glass'&&q.kind==='ward'||p.kind==='ward'&&q.kind==='glass')&&!((p.r??r)&1))cz.push(q.z)}
  const A=cx.filter(v=>Math.abs(v-x)<pull).concat(x),B=cz.filter(v=>Math.abs(v-z)<pull).concat(z);let o=null,od=9;
  for(const X of A)for(const Z of B){if(refuse(p,X,Z,r,up,all))continue;const wall=(X===a||X===W-a?.13:0)+(Z===cz[0]||Z===cz[1]?.13:0),d=Math.hypot(X-x,Z-z)-wall-(X!==x?.05:0)-(Z!==z?.05:0);if(d<od){od=d;o={x:X,z:Z}}}
  return o||{x,z};
}
export function near(p,x,z,r,up,all,R=.42){if(p.kind==='rail')return null;let best=null,bd=9;for(let d=.06;d<=R;d+=.06)for(let i=0;i<16;i++){const a=i/16*6.2832,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(d<bd&&!refuse(p,X,Z,r,up,all)){bd=d;best={x:X,z:Z}}}return best}
// the floor in cells of ten centimetres
export const NX=39,NZ=88;
const WALLS=[{x0:-1,z0:-1,x1:0,z1:9},{x0:W,z0:-1,x1:9,z1:9},{x0:-1,z0:-1,x1:9,z1:0},{x0:-1,z0:D,x1:AX0,z1:H0},{x0:AX1,z0:D,x1:9,z1:H0},{x0:-1,z0:H1,x1:9,z1:9},BENCH,TRUNK];
const gap=(x,z,b)=>Math.hypot(Math.max(b.x0-x,0,x-b.x1),Math.max(b.z0-z,0,z-b.z1));
export const solid=all=>all.filter(p=>!p.held&&!soft(p)).map(p=>p.kind==='glass'?pane(p):box(p));
// her way at night: the easiest one, where every step without a hand on something costs her six
export function way(all,from){
  const S=[...WALLS,...solid(all)],H=all.filter(p=>!p.held&&HOLD[p.kind]&&(p.kind!=='rail'||p.on)).map(p=>({...(p.kind==='glass'?pane(p):box(p)),p})),RG=all.filter(p=>p.kind==='rug'&&!p.held&&p.flat).map(p=>box(p));
  const n=NX*NZ,f=new Int8Array(n),hold=new Int8Array(n).fill(-1),cost=new Float64Array(n).fill(1e9),prev=new Int32Array(n).fill(-1);
  f.fill(1);const near_=new Float32Array(n).fill(REACH),each=(b,r,go)=>{const i0=Math.max(0,Math.ceil((b.x0-r)*10)),i1=Math.min(NX-1,Math.floor((b.x1+r)*10)),j0=Math.max(0,Math.ceil((b.z0-r)*10)),j1=Math.min(NZ-1,Math.floor((b.z1+r)*10));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=gap(i*.1,j*.1,b);if(d<r)go(j*NX+i,d)}};
  for(const b of S)each(b,.24,k=>{f[k]=0});for(const b of RG)each(b,.12,k=>{if(f[k])f[k]=2});
  // the hall has a rail of its own, all the way to the bathroom
  H.push({x0:0,z0:H0-.1,x1:HW,z1:H1,p:{kind:'hall',id:'hall'}});H.forEach((b,m)=>each(b,REACH,(k,d)=>{if(d<near_[k]){near_[k]=d;hold[k]=m}}));
  // a small heap
  const Q=[];const put=(c,k)=>{let i=Q.length;Q.push([c,k]);while(i){const u=(i-1)>>1;if(Q[u][0]<=c)break;Q[i]=Q[u];i=u}Q[i]=[c,k]},pop=()=>{const t=Q[0],e=Q.pop();if(Q.length){let i=0;for(;;){let c=2*i+1;if(c>=Q.length)break;if(c+1<Q.length&&Q[c+1][0]<Q[c][0])c++;if(Q[c][0]>=e[0])break;Q[i]=Q[c];i=c}Q[i]=e}return t};
  for(const s of from){const k=Math.round(s.z*10)*NX+Math.round(s.x*10);if(f[k]){cost[k]=0;put(0,k)}}
  const g=Math.round(BATH.z*10)*NX+Math.round((BATH.x-.05)*10);
  while(Q.length){const[c,k]=pop();if(c>cost[k])continue;if(k===g)break;const i=k%NX,j=k/NX|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const x=i+a,z=j+b;if(x<0||z<0||x>=NX||z>=NZ)continue;const m=z*NX+x;if(!f[m]||a&&b&&(!f[j*NX+x]||!f[z*NX+i]))continue;const l=a&&b?1.414:1,v=c+l*(hold[m]>=0?1:6)*(f[m]===2?9:1);if(v<cost[m]-1e-6){cost[m]=v;prev[m]=k;put(v,m)}}}
  if(cost[g]>1e8)return{why:'way',pts:[],use:{}};
  const pts=[];for(let k=g;k>=0;k=prev[k])pts.unshift({x:(k%NX)*.1,z:(k/NX|0)*.1,h:hold[k]>=0?H[hold[k]]:null,rug:f[k]===2});
  let run=0,best=0,at=null,rug=null;const use={};for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=Math.hypot(a.x-b.x,a.z-b.z);if(b.rug&&!rug)rug=b;if(b.h){const n=b.h.p.kind;if(b.z>2.2&&b.z<6&&n!=='hall')use[n]=(use[n]||0)+l;run=0}else{run+=l;if(run>best){best=run;at=b}}}
  return{why:rug?'rug':best>.43?'gap':'',pts,at:rug||at,gap:best,use};
}
export function judge(all,g){
  const P={};for(const p of all)P[p.id]=p;const R={why:{}},b=P.bed,w=P.ward,d=P.glass,s=P.sofa,t=P.tv,here=p=>p&&!p.held;
  const free=(q,...no)=>!all.some(p=>here(p)&&!soft(p)&&!no.includes(p)&&hit(q,box(p),.02));
  // where she gets up: either long side, if there is room for her feet
  const from=[];if(here(b))for(const x of[1,-1]){const q=ahead(b,-.35,.55,x>0?.5:-.98,x>0?.98:-.5);if(inRoom(q,.02)&&free(q,b)){for(const o of[-.3,0,.3,.5]){const c=front(b,o,x*.80);from.push(c)}R.side=R.side||x}}R.from=from;
  // a hall of her own at the end of the room: the wardrobe is the wall, the glass lets the light through
  let m='';if(!here(w)||!here(d)||hall(w.z)||hall(d.z))m='wall';else if((w.r&1)||(d.r&1))m='across';else{const a=box(w),c=box(d),L=a.x0<c.x0?[a,c]:[c,a];R.line=(w.z+d.z)/2;if(Math.abs(w.z-d.z)>.34)m='line';else if(L[0].x0>.17||L[1].x0-L[0].x1>.17||W-L[1].x1>.17)m='gap';else if(!here(b)||b.z>R.line)m='bed'}R.why.mama=m;
  // her bed by the window, and the television where she can see it from the pillow
  let a='';if(!here(b))a='bed';else if(b.z>2.1)a='win';else if(!from.length)a='up';else if(!here(t)||hall(t.z))a='tv';else{const h=front(b,-.70),q=front(t,.12),dx=h.x-q.x,dz=h.z-q.z,l=Math.hypot(dx,dz),n=FR[t.r&3];if((dx*n[0]+dz*n[1])/l<.42)a='turn';else if(all.some(p=>here(p)&&(p.kind==='ward')&&cross(h,q,box(p))))a='hid'}R.why.teta=a;
  // the sofa looks at the television, and nothing stands between them
  let o='';if(!here(s)||!here(t)||hall(s.z)||hall(t.z))o='sofa';else{const n=FR[s.r&3],dx=t.x-s.x,dz=t.z-s.z,f=dx*n[0]+dz*n[1],e=Math.abs(dx*n[1]-dz*n[0]);if(f<0||((s.r^t.r)&3)!==2)o='face';else if(e>.55)o='side';else if(f<1.55)o='near';else if(f>3.9)o='far';else if(!free(ahead(s,.44,f-.22,-.34,.34),s,t))o='mid'}R.why.baba=o;
  // a soft square to play on, out of the way
  const u=P.rug;let k='';if(!here(u)||!u.flat)k='rug';else if(hall(u.z))k='hall';else if(here(d)&&here(w)&&!m&&u.z<R.line)k='room';R.why.malak=k;
  const N=here(b)?way(all,from.length?from:[{x:b.x,z:b.z}]):{why:'bed',pts:[],use:{}};R.way=N;let y=!here(b)||b.z>2.6?'bed':!from.length?'up':N.why;if(y==='rug')R.why.malak=R.why.malak||'path';R.why.byte=y;
  R.ok={};let n=0;for(const i in R.why){R.ok[i]=R.why[i]==='';if(R.ok[i])n++}R.n=n;
  const U=N.use||{},c={wall:U.rail||0,chairs:(U.arm||0),sofa:(U.sofa||0),buf:U.buf||0};R.plan=n===5||!y?Object.keys(c).reduce((x,i)=>c[i]>c[x]?i:x,'wall'):'own';R.use=c;
  let fr=0;const S=solid(all);if(!g)for(let j=0;j<60;j++)for(let i=0;i<38;i++)if(!S.some(b=>gap(i*.1+.05,j*.1+.05,b)<.01))fr++;R.free=fr/100;return R;
}
const cross=(p,q,b)=>{let t0=0,t1=1;for(const[a,d,l,h]of[[p.x,q.x-p.x,b.x0,b.x1],[p.z,q.z-p.z,b.z0,b.z1]]){if(Math.abs(d)<1e-6){if(a<l||a>h)return false;continue}let u=(l-a)/d,v=(h-a)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}return true};

// where the family can walk, in cells of ten centimetres, reached from the hall
export const N=90;
export function walk(all,pad=.13){const g=new Uint8Array(N*N).fill(1);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*.1,z=j*.1;if(x>.13&&x<3.67&&z>.13&&z<5.87||x>AX0+.1&&x<AX1-.1&&z>5.8&&z<6.3||x>.13&&x<3.67&&z>6.25&&z<8.57)g[j*N+i]=0}
  for(const b of[BENCH,TRUNK,...solid(all)])for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*.1,z=j*.1;if(x>b.x0-pad&&x<b.x1+pad&&z>b.z0-pad&&z<b.z1+pad)g[j*N+i]=1}
  const d=new Int16Array(N*N).fill(-1),q=[];for(let j=64;j<80;j++)for(let i=20;i<31;i++){const k=j*N+i;if(!g[k]){d[k]=0;q.push(k)}}for(let h=0;h<q.length;h++){const k=q[h],i=k%N,j=k/N|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x<0||y<0||x>=N||y>=N)continue;const m=y*N+x;if(g[m]||d[m]>=0)continue;d[m]=d[k]+1;q.push(m)}}
  return{g,d}}
