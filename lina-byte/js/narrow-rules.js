// Level 3, one metre and a half by four: nothing can pass anything, unless one of them is up in the air.
export const W=1.5,D=4,DX0=.36,DX1=1.16,H0=4.12,H1=6.72,HW=3,RISE=1.42;
export const ZIN={x0:DX0,z0:3.50,x1:DX1,z1:4},ZOUT={x0:DX0,z0:4.12,x1:DX1,z1:4.74},ZWIN={x0:.34,z0:0,x1:1.16,z1:.30},LANE=.44;
export const KINDS={bed:{w:.92,d:1.92,h:.66},ward:{w:.90,d:.50,h:1.42},desk:{w:.92,d:.50,h:.98},steps:{w:.46,d:.96,h:1.46},mirror:{w:.50,d:.06,h:1.70},chair:{w:.36,d:.36,h:.84}};
export const HIGH={w:.955,d:2.0};
// where the brothers sit in the hall
export const SEATS=[{x:2.62,z:4.62},{x:2.66,z:5.16},{x:2.64,z:5.68},{x:2.62,z:6.22}],BENCH={x0:2.34,z0:4.34,x1:3,z1:6.50};
const E=.006,FR=[[0,1],[1,0],[0,-1],[-1,0]];
export const half=(p,r=p.r,up=p.up)=>{const k=p.kind==='bed'&&up?HIGH:KINDS[p.kind];return r&1?[k.d/2,k.w/2]:[k.w/2,k.d/2]};
export const box=(p,x=p.x,z=p.z,r=p.r,up=p.up)=>{const[a,b]=half(p,r,up);return{x0:x-a,z0:z-b,x1:x+a,z1:z+b}};
export const hit=(a,b,e=E)=>a.x0<b.x1-e&&a.x1>b.x0+e&&a.z0<b.z1-e&&a.z1>b.z0+e;
const ys=(p,up=p.up)=>p.kind==='bed'?(up?[RISE+.13,RISE+.85]:[0,.66]):[0,KINDS[p.kind].h];
export const posts=(p,b=box(p))=>{const o=[];for(const x of[b.x0,b.x1-.04])for(const z of[b.z0,b.z1-.04])o.push({x0:x,z0:z,x1:x+.04,z1:z+.04});return o};
export const inRoom=(b,e=.003)=>b.x0>-e&&b.x1<W+e&&b.z0>-e&&b.z1<D+e,inHall=b=>b.x0>-.003&&b.x1<HW+.003&&b.z0>H0-.003&&b.z1<H1+.003;
export const front=(p,d,s=0)=>{const[a,b]=FR[p.r&3];return{x:p.x+a*d+b*s,z:p.z+b*d-a*s}};
// a box in front of a piece: from d0 to d1 ahead, from s0 to s1 sideways
export const ahead=(p,d0,d1,s0,s1)=>{const a=front(p,d0,s0),b=front(p,d1,s1);return{x0:Math.min(a.x,b.x),z0:Math.min(a.z,b.z),x1:Math.max(a.x,b.x),z1:Math.max(a.z,b.z)}};
export const gap=(a,b)=>Math.hypot(Math.max(b.x0-a.x1,0,a.x0-b.x1),Math.max(b.z0-a.z1,0,a.z0-b.z1));
const cover=(a,b)=>{const w=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),h=Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0);return w>0&&h>0?w*h/((a.x1-a.x0)*(a.z1-a.z0)):0};
// a mirror leans on a wall, its back to it
const back=(p,x,z,r)=>{const b=box(p,x,z,r),[a,c]=FR[r&3],room=z<4.06,X1=room?W:HW,Z0=room?0:H0,Z1=room?D:H1;return a>0?b.x0:a<0?X1-b.x1:c>0?b.z0-Z0:Z1-b.z1};
export function refuse(p,x,z,r,up,all){
  const b=box(p,x,z,r,up),Y=ys(p,up),room=inRoom(b);if(!room&&!inHall(b))return'wall';if(p.kind==='bed'&&!room)return'wall';
  if(hit(b,ZIN)||hit(b,ZOUT))return'door';if(!room&&hit(b,BENCH))return'full';
  if(p.kind==='bed'&&up&&hit(b,ZWIN))return'window';if(p.kind==='mirror'&&back(p,x,z,r)>.03)return'lean';
  const mine=p.kind==='bed'&&up?posts(p,b):null;
  for(const q of all){if(q===p||q.held)continue;const c=box(q),V=ys(q);if(Y[0]<V[1]&&V[0]<Y[1]&&hit(b,c))return'full';
    if(mine)for(const m of mine)if(hit(m,c,.002))return'leg';if(q.kind==='bed'&&q.up)for(const m of posts(q,c))if(hit(m,b,.002))return'leg'}
  return'';
}
export function snap(p,x,z,r,up,all,pull=.17){
  const[a,b]=half(p,r,up),cx=[],cz=[],room=z<4.06,X1=room?W:HW,Z0=room?0:H0,Z1=room?D:H1;cx.push(a,X1-a);cz.push(Z0+b,Z1-b);if(p.kind==='bed'&&up)cz.push(ZWIN.z1+b);if(room)cz.push(ZIN.z0-b);
  if(p.kind==='mirror'){const[u,v]=FR[r&3];if(u)x=u>0?a:X1-a;else z=v>0?Z0+b:Z1-b}
  for(const q of all){if(q===p||q.held)continue;const c=box(q);
    if(q.kind==='bed'&&q.up&&p.kind!=='bed'){if(hit({x0:x-a,z0:z-b,x1:x+a,z1:z+b},{x0:c.x0-.2,x1:c.x1+.2,z0:c.z0-.2,z1:c.z1+.2})){cz.push(c.z0+.04+b,c.z1-.04-b,c.z0-b,c.z1+b);cx.push(c.x0-a,c.x1+a,c.x1-.04-a)}continue}
    if(p.kind==='bed'&&up){if(hit({x0:x-a,z0:z-b,x1:x+a,z1:z+b},c,-.2)){cz.push(c.z0-.04+b,c.z1+.04-b,c.z0-b,c.z1+b)}continue}
    if(z+b>c.z0-.1&&z-b<c.z1+.1)cx.push(c.x0-a,c.x1+a);if(x+a>c.x0-.1&&x-a<c.x1+.1)cz.push(c.z0-b,c.z1+b)}
  const P=p.kind==='mirror'?.03:pull,A=cx.filter(v=>Math.abs(v-x)<P).concat(x),B=cz.filter(v=>Math.abs(v-z)<P).concat(z);let o=null,od=9;
  for(const X of A)for(const Z of B){if(refuse(p,X,Z,r,up,all))continue;const wall=(X===a||X===X1-a?.15:0)+(Z===Z0+b||Z===Z1-b?.10:0),d=Math.hypot(X-x,Z-z)-wall-(X!==x?.05:0)-(Z!==z?.05:0);if(d<od){od=d;o={x:X,z:Z}}}
  return o||{x,z};
}
export function near(p,x,z,r,up,all,R=.42){let best=null,bd=9;if(p.kind==='mirror'){const q=snap(p,x,z,r,up,all);x=q.x;z=q.z}for(let d=.06;d<=R;d+=.06)for(let i=0;i<16;i++){const a=i/16*6.2832,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(d<bd&&!refuse(p,X,Z,r,up,all)){bd=d;best={x:X,z:Z}}}return best}
// where somebody can walk: cells of 10 cm, 1.5 m of them across
export const N=41;
export function walk(all,pad=.10){
  const g=new Uint8Array(N*N),block=(b,q=pad)=>{for(let j=0;j<N;j++)for(let i=0;i<16;i++){const x=i*.1,z=j*.1;if(x>b.x0-q&&x<b.x1+q&&z>b.z0-q&&z<b.z1+q)g[j*N+i]=1}};
  for(const p of all){if(p.held||p.z>4.06||p.kind==='chair')continue;if(p.kind==='bed'&&p.up){for(const m of posts(p))block(m,pad-.05)}else block(box(p),p.kind==='mirror'?.05:pad)}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(i<1||i>14||j<1||j>39)g[j*N+i]=1;for(let i=5;i<=10;i++)g[40*N+i]=0;
  const d=new Int16Array(N*N).fill(-1),q=[];for(let i=5;i<=10;i++){const k=39*N+i;if(!g[k]){d[k]=0;q.push(k)}}for(let h=0;h<q.length;h++){const k=q[h],i=k%N,j=k/N|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x<0||y<0||x>=N||y>=N)continue;const m=y*N+x;if(g[m]||d[m]>=0)continue;d[m]=d[k]+1;q.push(m)}}
  return{g,d};
}
export function gate(M,b,reach=.30){let best=null,bd=1e9;for(let j=0;j<N;j++)for(let i=0;i<16;i++){if(M.d[j*N+i]<0)continue;const x=i*.1,z=j*.1,ex=Math.max(b.x0-x,0,x-b.x1),ez=Math.max(b.z0-z,0,z-b.z1),e=Math.hypot(ex,ez);if(e<=reach){const c=M.d[j*N+i]+e*8;if(c<bd){bd=c;best={x,z}}}}return best}
// the lane: a straight strip of floor from the door to the window, nothing on it
export function lane(all){const o=[];for(const p of all){if(p.held||p.z>4.06)continue;if(p.kind==='bed'&&p.up)o.push(...posts(p));else o.push(box(p))}
  let run=0,best=null;for(let x=0;x<=W-LANE+.001;x+=.01){const b={x0:x,x1:x+LANE,z0:0,z1:3.5};if(!o.some(q=>hit(b,q,.004))){const c=x+LANE/2;if(!best||Math.abs(c-.76)<Math.abs(best-.76))best=c}}return best}
// is Byte still stuck between the bed and the wall?
export const WEDGE={x:1.29,z:2.05};
export const stuck=bed=>{const b=box(bed);return!bed.up&&b.x1>1.0&&b.z0<WEDGE.z+.18&&b.z1>WEDGE.z-.18};
export function judge(all){
  const P={};for(const p of all)P[p.kind]=p;const M=walk(all),R={why:{},W:M},inn=p=>!p.held&&p.z<4.06,low=all.filter(p=>inn(p)&&!(p.kind==='bed'&&p.up));
  const b=P.bed,w=P.ward,d=P.desk,s=P.steps,m=P.mirror,c=P.chair,bb=box(b),high=!b.held&&!!b.up,free=(q,...no)=>inRoom(q,.02)&&!low.some(p=>!no.includes(p)&&hit(q,box(p),.02));
  // Omar: his bed up in the air, and a wardrobe whose doors open
  let o='';if(!high)o='bed';else if(!inn(w))o='ward';else if(hit(box(w),ZWIN))o='dark';else if(!free(ahead(w,.25,.64,-.40,.40)))o='doors';else if(!gate(M,ahead(w,.45,.70,-.2,.2),.16))o='way';R.why.omar=o;
  // Yassin: the desk, and a chair he can sit on
  let y='';const q=ahead(d,.27,.66,-.34,.34);if(!inn(d))y='none';else if(!inn(c)||!hit(box(c),q)||c.r===undefined)y='chair';else if(!free(ahead(d,.25,.60,-.20,.20),c)||!gate(M,box(c),.28))y='way';R.why.yassin=y;
  // Mazen: the ball has to reach the window in one straight roll
  R.lane=lane(all);R.why.mazen=R.lane===null?'lane':'';
  // Seif: a tall mirror on a long wall, near enough to the window to catch it
  let f='';if(!inn(m))f='none';else if(!(m.r&1))f='side';else if(m.z>2.45)f='dark';else if(!free(ahead(m,.04,.44,-.2,.2))||(high&&hit(box(m),bb)))f='shut';R.why.seif=f;
  // Ziad: stairs that arrive at the bed, and drawers that open
  let z='';if(!inn(s))z='none';else{const t=ahead(s,-.58,-.40,-.20,.20);if(!high||!hit(t,bb,.02)||gap(box(s),bb)>.09)z='bed';else if(!gate(M,ahead(s,.50,.64,-.12,.12),.16))z='way';else if(!free(ahead(s,-.44,.44,.23,.52))&&!free(ahead(s,-.44,.44,-.52,-.23)))z='draw'}R.why.ziad=z;
  R.ok={};let n=0;for(const i in R.why){R.ok[i]=R.why[i]==='';if(R.ok[i])n++}R.n=n;R.high=high;
  let plan='own';if(high&&inn(w)&&inn(d)){const u=cover(box(w),bb)>.5,v=cover(box(d),bb)>.5;plan=!v&&d.z<1.1?'window':u&&v?(s.z<b.z?'climb':'under'):'own'}R.plan=plan;
  let fr=0;for(let i=0;i<N*N;i++)if(M.d[i]>=0)fr++;R.free=fr/100;return R;
}
