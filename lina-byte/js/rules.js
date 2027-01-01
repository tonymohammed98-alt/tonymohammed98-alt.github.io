// What fits, what blocks and what each brother wants. No pictures here, so it can be tested alone.
export const ZDOOR={x0:2.04,z0:2.14,x1:3,z1:3},ZHALL={x0:1.98,z0:3.12,x1:3,z1:3.92},ZWIN={x0:.99,z0:0,x1:2.01,z1:.42};
export const KINDS={bed:{w:.86,d:1.92},ward:{w:.95,d:.5,h:2.2},desk:{w:.93,d:.46,h:.98},lamp:{w:.32,d:.32,h:.8},rug:{w:1.05,d:1.5,h:.02}};
export const HIGH={w:.955,d:2.015};
const E=.006,ROLLED={w:1.05,d:.24};
export const half=(p,r=p.r,up=p.up)=>{const k=p.kind==='bed'&&up?HIGH:p.kind==='rug'&&!p.flat?ROLLED:KINDS[p.kind];return r&1?[k.d/2,k.w/2]:[k.w/2,k.d/2]};
export const box=(p,x=p.x,z=p.z,r=p.r,up=p.up)=>{const[a,b]=half(p,r,up);return{x0:x-a,z0:z-b,x1:x+a,z1:z+b}};
export const hit=(a,b,e=E)=>a.x0<b.x1-e&&a.x1>b.x0+e&&a.z0<b.z1-e&&a.z1>b.z0+e;
const ys=(p,up=p.up)=>p.kind==='bed'?(up?[1.22,2.0]:[0,.66]):[0,KINDS[p.kind].h];
const posts=(p,b)=>{const o=[];for(const x of[b.x0,b.x1-.045])for(const z of[b.z0,b.z1-.045])o.push({x0:x,z0:z,x1:x+.045,z1:z+.045});return o};
export const inRoom=b=>b.x0>-.003&&b.x1<3.003&&b.z0>-.003&&b.z1<3.003,inHall=b=>b.x0>-.003&&b.x1<3.003&&b.z0>3.117&&b.z1<5.723;
const SOFA={x0:2.28,z0:4.13,x1:3,z1:5.72};
// a low bed this close is meant to go underneath: it slides over to line up, if it can
export const twins=(p,x,z,r,q,all)=>q.kind==='bed'&&!q.up&&!q.held&&(q.r&1)===(r&1)&&Math.abs(q.x-x)<.31&&Math.abs(q.z-z)<.31&&(!all||(q.x===x&&q.z===z)||!refuse(q,x,z,q.r,0,all));
// can this piece stand here? returns '' or the reason it can't
export function refuse(p,x,z,r,up,all){
  const b=box(p,x,z,r,up),Y=ys(p,up);if(!inRoom(b)&&!inHall(b))return'wall';if(p.kind==='bed'&&!inRoom(b))return'wall';
  if(p.kind!=='rug'&&(hit(b,ZDOOR)||hit(b,ZHALL)))return'door';if(p.kind==='rug'&&!inRoom(b))return'';
  if(inHall(b)&&hit(b,SOFA))return'full';if(p.kind==='bed'&&up&&hit(b,ZWIN))return'window';
  const mine=p.kind==='bed'&&up?posts(p,b):null;
  for(const q of all){if(q===p||q.held)continue;const c=box(q),W=ys(q);if(q.kind==='rug'||p.kind==='rug'){continue}
    if(Y[0]<W[1]&&W[0]<Y[1]&&hit(b,c))return'full';
    if(mine&&!q.up&&!twins(p,x,z,r,q,all))for(const m of mine)if(hit(m,c,.002))return'full';if(q.kind==='bed'&&q.up&&!(p.kind==='bed'&&up))for(const m of posts(q,c))if(hit(m,b,.002))return'full'}
  if(p.kind==='rug'){let n=0;for(const q of all)if(q!==p&&!q.held&&q.kind!=='lamp'&&!(q.kind==='bed'&&q.up)&&hit(b,box(q),.03))n++;if(n)return'full'}
  return'';
}
// pull towards walls, neighbours and the bed below
export function snap(p,x,z,r,up,all,pull=.17){
  const[a,b]=half(p,r,up),cx=[],cz=[],room=z<3.06;const Z0=room?0:3.12,Z1=room?3:5.72;cx.push(a,3-a);cz.push(Z0+b,Z1-b);if(room){cx.push(ZDOOR.x0-a)}
  let bx=x,bz=z;
  for(const q of all){if(q===p||q.held||q.kind==='rug')continue;const c=box(q);
    if(p.kind==='bed'&&q.kind==='bed'&&!!q.up!==!!up&&(q.r&1)===(r&1)&&Math.abs(q.x-x)<.46&&Math.abs(q.z-z)<.46){const f=(v,h,m)=>Math.min(m-h,Math.max(h,v)),xs=[f(q.x,a,3)],zs=[f(q.z,b,3)];if(up){xs.push(a,3-a,ZWIN.x0-a,ZWIN.x1+a);zs.push(b,3-b,ZWIN.z1+b)}
      let o=null,od=9;for(const X of xs)for(const Z of zs){const d=Math.hypot(X-q.x,Z-q.z)+.15*Math.hypot(X-x,Z-z)-(up&&(X===a||X===3-a)&&Math.abs(X-q.x)<.13?.13:0)-(up&&(Z===b||Z===3-b)&&Math.abs(Z-q.z)<.13?.13:0);if(Math.abs(X-q.x)<.31&&Math.abs(Z-q.z)<.31&&d<od&&!refuse(p,X,Z,r,up,all)){od=d;o={x:X,z:Z,on:q}}}if(o)return o}
    if(up&&p.kind==='bed')continue;if(z+b>c.z0-.1&&z-b<c.z1+.1)cx.push(c.x0-a,c.x1+a);if(x+a>c.x0-.1&&x-a<c.x1+.1)cz.push(c.z0-b,c.z1+b)}
  let dx=pull,dz=pull;for(const v of cx)if(Math.abs(v-x)<dx){dx=Math.abs(v-x);bx=v}for(const v of cz)if(Math.abs(v-z)<dz){dz=Math.abs(v-z);bz=v}
  for(const[X,Z]of[[bx,bz],[bx,z],[x,bz]])if(!refuse(p,X,Z,r,up,all))return{x:X,z:Z};return{x:bx,z:bz};
}
// nearest place where it does fit, if there is one close by
export function near(p,x,z,r,up,all,R=.42){let best=null,bd=9;for(let d=.06;d<=R;d+=.06)for(let i=0;i<16;i++){const a=i/16*6.2832,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(d<bd&&!refuse(p,X,Z,r,up,all)){bd=d;best={x:X,z:Z}}}return best}
// where a child can walk: cells of 10 cm
export const N=31;
export function walk(all){
  const g=new Uint8Array(N*N),pad=.10;const block=b=>{for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*.1,z=j*.1;if(x>b.x0-pad&&x<b.x1+pad&&z>b.z0-pad&&z<b.z1+pad)g[j*N+i]=1}};
  for(const p of all){if(p.held||p.kind==='rug'||p.z>3.06)continue;const b=box(p);if(p.kind==='bed'&&p.up){for(const m of posts(p,b))block({x0:m.x0+.05,x1:m.x1-.05,z0:m.z0+.05,z1:m.z1-.05})}else block(b)}
  for(let i=0;i<N;i++){g[i]=g[(N-1)*N+i]=g[i*N]=g[i*N+N-1]=1}for(let i=22;i<=28;i++){g[30*N+i]=0}
  const d=new Int16Array(N*N).fill(-1),q=[];for(let i=23;i<=27;i++){const k=29*N+i;if(!g[k]){d[k]=0;q.push(k)}}for(let h=0;h<q.length;h++){const k=q[h],i=k%N,j=k/N|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x<0||y<0||x>=N||y>=N)continue;const m=y*N+x;if(g[m]||d[m]>=0)continue;d[m]=d[k]+1;q.push(m)}}
  return{g,d};
}
export function gate(W,b,reach=.30){let best=null,bd=1e9;for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(W.d[j*N+i]<0)continue;const x=i*.1,z=j*.1,ex=Math.max(b.x0-x,0,x-b.x1),ez=Math.max(b.z0-z,0,z-b.z1),e=Math.hypot(ex,ez);if(e<=reach){const c=W.d[j*N+i]+e*8;if(c<bd){bd=c;best={x,z}}}}return best}
const FR=[[0,1],[1,0],[0,-1],[-1,0]];
export const front=(p,d)=>({x:p.x+FR[p.r&3][0]*d,z:p.z+FR[p.r&3][1]*d});
const cover=(a,b)=>{const w=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),h=Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0);return w>0&&h>0?w*h/((a.x1-a.x0)*(a.z1-a.z0)):0};
const gap=(a,b)=>Math.hypot(Math.max(b.x0-a.x1,0,a.x0-b.x1),Math.max(b.z0-a.z1,0,a.z0-b.z1));
export function judge(all){
  const P={};for(const p of all)P[p.id]=p;const live=all.filter(p=>!p.held),W=walk(all),beds={},R={why:{},W};const highs=live.filter(p=>p.kind==='bed'&&p.up);const winBlocked=live.some(p=>p.kind==='ward'&&p.z<3&&hit(box(p),ZWIN));
  for(const n of['yassin','mazen','seif','ziad']){const p=P['bed_'+n];beds[n]=p.held?null:gate(W,box(p),p.up?.34:.28)}R.beds=beds;
  const d=P.desk,l=P.lamp,r=P.rug,w=P.ward,lamp=!l.held&&l.z<3.06;
  // Yassin: a desk he can sit at, with light on it
  let y='';if(d.held||d.z>3.06)y='none';else{const b=box(d),f=front(d,.50),c={x0:f.x-.16,x1:f.x+.16,z0:f.z-.16,z1:f.z+.16};const shut=live.some(q=>q!==d&&q.kind!=='rug'&&!(q.kind==='bed'&&q.up)&&hit(c,box(q)))||!inRoom(c),at=gate(W,c,.24);const under=highs.some(q=>cover(b,box(q))>.35);const sun=!under&&!winBlocked&&d.z<1.45&&d.x>.3&&d.x<2.7,lit=lamp&&gap(b,box(l))<.55;if(shut||!at)y='seat';else if(!sun&&!lit)y='dark';R.seat=at;R.sun=sun}
  R.why.yassin=y;
  // Mazen: the rug lying flat under open air
  let m='';if(r.held||r.z>3.06||!r.flat)m='none';else{const b=box(r);if(highs.some(q=>cover(b,box(q))>.12))m='low';else if(live.some(q=>q!==r&&q.kind!=='lamp'&&!(q.kind==='bed'&&q.up)&&hit(b,box(q),.05)))m='full';else if(!gate(W,b,.1))m='way'}R.why.mazen=m;
  // Seif: a cave, his bed low with another one over it
  let s='';const sb=P.bed_seif;if(sb.held)s='none';else if(sb.up||!highs.some(q=>q!==sb&&cover(box(sb),box(q))>.8))s='open';else if(!beds.seif)s='way';R.why.seif=s;
  // Ziad: a light he can reach from his own low bed
  let z='';const zb=P.bed_ziad;if(zb.held)z='none';else if(!lamp||gap(box(zb),box(l))>.42)z='dark';else if(!beds.ziad)z='way';R.why.ziad=z;
  // Mama: the clothes are in, and the doors can open
  let c='';if(w.held||w.z>3.06)c='none';else{const f=front(w,.25+.22),e={x0:f.x-.2,x1:f.x+.2,z0:f.z-.2,z1:f.z+.2};if(!inRoom({x0:f.x-.1,x1:f.x+.1,z0:f.z-.1,z1:f.z+.1})||live.some(q=>q!==w&&q.kind!=='rug'&&!(q.kind==='bed'&&q.up)&&hit(e,box(q)))||!gate(W,e,.25))c='way'}R.why.mama=c;
  R.ok={};let n=0;for(const k in R.why){R.ok[k]=R.why[k]==='';if(R.ok[k])n++}R.n=n;R.reach=Object.values(beds).filter(Boolean).length;R.winBlocked=winBlocked;
  // the name of the idea
  let plan='own';if(highs.length>=1&&!d.held&&d.z<3&&highs.some(q=>cover(box(d),box(q))>.5))plan='under';else if(highs.length===2){const[a,b]=highs;if((a.r&1)!==(b.r&1))plan='corner';else if(!(a.r&1)&&Math.abs(a.x-b.x)>1.6)plan='facing'}R.plan=plan;
  let free=0;for(let i=0;i<N*N;i++)if(W.d[i]>=0)free++;R.free=free/100;return R;
}
