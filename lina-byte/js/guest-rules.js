// Level 4, the locked room: three metres by three, full of gold that nobody may sit on. Sell, keep, and make a bedroom out of it.
export const W=3,D=3,H0=3.12,H1=6.32,HW=3,NX=4.66,DX0=.26,DX1=1.18;
export const ZIN={x0:DX0,z0:2.54,x1:DX1,z1:3},ZOUT={x0:DX0,z0:3.12,x1:DX1,z1:3.72},ZWIN={x0:.92,z0:0,x1:2.08,z1:.34};
// the platform of the furniture lift, outside the south wall
export const LIFT={x0:.52,z0:6.50,x1:2.58,z1:7.46},MOUTH={x0:.48,x1:2.62};
export const KINDS={gsofa:{w:1.78,d:.78,h:1.06},gchair:{w:.74,d:.72,h:1.04},gtable:{w:1.06,d:.60,h:.46},niche:{w:1.16,d:.42,h:1.92},bed:{w:.86,d:1.94,h:.74},ward:{w:1.16,d:.56,h:1.98},desk:{w:1.10,d:.50,h:.80},hsofa:{w:1.90,d:.84,h:.80}};
// what the man downstairs pays, and what the new things cost. fourteen of gold, and ten are needed
export const GOLD={gsofa:4,niche:4,gchair:2,gtable:2},COST={bed:4,ward:4,desk:2};
// is the platform at the window? and the open leaf of the door, flat against the wall
export const S={up:1},TOYS={x0:1.14,z0:4.72,x1:1.62,z1:5.28},LEAF={x0:.19,z0:3.12,x1:.262,z1:4.05};
const E=.006,FR=[[0,1],[1,0],[0,-1],[-1,0]];
export const half=(p,r=p.r)=>{const k=KINDS[p.kind];return r&1?[k.d/2,k.w/2]:[k.w/2,k.d/2]};
export const box=(p,x=p.x,z=p.z,r=p.r)=>{const[a,b]=half(p,r);return{x0:x-a,z0:z-b,x1:x+a,z1:z+b}};
export const hit=(a,b,e=E)=>a.x0<b.x1-e&&a.x1>b.x0+e&&a.z0<b.z1-e&&a.z1>b.z0+e;
export const inRoom=(b,e=.003)=>b.x0>-e&&b.x1<W+e&&b.z0>-e&&b.z1<D+e,inHall=(b,e=.003)=>b.x0>-e&&b.x1<HW+e&&b.z0>H0-e&&b.z1<H1+e,onLift=(b,e=.003)=>b.x0>LIFT.x0-e&&b.x1<LIFT.x1+e&&b.z0>LIFT.z0-e&&b.z1<LIFT.z1+e;
export const front=(p,d,s=0)=>{const[a,b]=FR[p.r&3];return{x:p.x+a*d+b*s,z:p.z+b*d-a*s}};
export const ahead=(p,d0,d1,s0,s1)=>{const a=front(p,d0,s0),b=front(p,d1,s1);return{x0:Math.min(a.x,b.x),z0:Math.min(a.z,b.z),x1:Math.max(a.x,b.x),z1:Math.max(a.z,b.z)}};
const zone=z=>z<3.06?0:z<6.41?1:2;
export function refuse(p,x,z,r,up,all){
  const b=box(p,x,z,r),k=zone(z);if(k===2){if(p.kind==='hsofa')return'keep';if(!S.up)return'busy';if(!onLift(b))return'wall'}else if(!(k?inHall(b):inRoom(b)))return'wall';
  if(hit(b,ZIN)||hit(b,ZOUT)||hit(b,LEAF))return'door';
  for(const q of all)if(q!==p&&!q.held&&hit(b,box(q)))return k===2?'busy':'full';
  return'';
}
export function snap(p,x,z,r,up,all,pull=.17){
  const[a,b]=half(p,r),k=zone(z);if(k===2){const X=(LIFT.x0+LIFT.x1)/2,Z=(LIFT.z0+LIFT.z1)/2;return{x:X,z:Z}}
  const X1=3,Z0=k?H0:0,Z1=k?H1:D,cx=[a,X1-a],cz=[Z0+b,Z1-b];if(!k){cz.push(ZIN.z0-b);cx.push(DX1+a)}else{cz.push(ZOUT.z1+b);cx.push(DX1+a)}
  for(const q of all){if(q===p||q.held)continue;const c=box(q);if(z+b>c.z0-.1&&z-b<c.z1+.1)cx.push(c.x0-a,c.x1+a);if(x+a>c.x0-.1&&x-a<c.x1+.1)cz.push(c.z0-b,c.z1+b)}
  const A=cx.filter(v=>Math.abs(v-x)<pull).concat(x),B=cz.filter(v=>Math.abs(v-z)<pull).concat(z);let o=null,od=9;
  for(const X of A)for(const Z of B){if(refuse(p,X,Z,r,up,all))continue;const wall=(X===a||X===X1-a?.13:0)+(Z===Z0+b||Z===Z1-b?.13:0),d=Math.hypot(X-x,Z-z)-wall-(X!==x?.05:0)-(Z!==z?.05:0);if(d<od){od=d;o={x:X,z:Z}}}
  return o||{x,z};
}
export function near(p,x,z,r,up,all,R=.42){if(zone(z)===2)return null;let best=null,bd=9;for(let d=.06;d<=R;d+=.06)for(let i=0;i<16;i++){const a=i/16*6.2832,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(d<bd&&!refuse(p,X,Z,r,up,all)){bd=d;best={x:X,z:Z}}}return best}
// where somebody can walk: the whole flat in cells of 10 cm, reached from the table where they wait
export const N=64,TABLE={x0:3.36,z0:3.62,x1:4.16,z1:5.42},SILL={x:1.55,z:6.18};
export function walk(all,pad=.11){
  const g=new Uint8Array(N*N).fill(1);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*.1,z=j*.1;if(x>.09&&x<2.91&&z>.09&&z<2.91||x>DX0+.05&&x<DX1-.05&&z>2.8&&z<3.3||x>.09&&x<4.56&&z>3.21&&z<6.23)g[j*N+i]=0}
  const block=(b,q=pad)=>{for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*.1,z=j*.1;if(x>b.x0-q&&x<b.x1+q&&z>b.z0-q&&z<b.z1+q)g[j*N+i]=1}};
  block({x0:3.26,z0:3.5,x1:4.6,z1:5.4},.02);block({x0:4.0,z0:5.74,x1:4.6,z1:6.3},.04);block(LEAF);for(const p of all)if(!p.held&&p.z<6.41)block(box(p));
  const d=new Int16Array(N*N).fill(-1),q=[];for(let i=31;i<=45;i++){const k=59*N+i;if(!g[k]){d[k]=0;q.push(k)}}for(let h=0;h<q.length;h++){const k=q[h],i=k%N,j=k/N|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x<0||y<0||x>=N||y>=N)continue;const m=y*N+x;if(g[m]||d[m]>=0)continue;d[m]=d[k]+1;q.push(m)}}
  return{g,d};
}
export function gate(M,b,reach=.30){let best=null,bd=1e9;for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(M.d[j*N+i]<0)continue;const x=i*.1,z=j*.1,ex=Math.max(b.x0-x,0,x-b.x1),ez=Math.max(b.z0-z,0,z-b.z1),e=Math.hypot(ex,ez);if(e<=reach){const c=M.d[j*N+i]+e*8;if(c<bd){bd=c;best={x,z}}}}return best}
// the lower bed comes out on one long side: which one has the room for it?
export const pull=(b,s)=>s>0?ahead(b,-.92,.92,.44,1.22):ahead(b,-.92,.92,-1.22,-.44);
export function judge(all,g){
  const P={};for(const p of all)P[p.id]=p;const M=walk(all),R={why:{},W:M},here=p=>!p.held&&p.z<6.41,room=p=>here(p)&&p.z<3.06,hall=p=>here(p)&&p.z>3.06,win=g?!!g.win:true;
  const free=(q,...no)=>!all.some(p=>here(p)&&!no.includes(p)&&hit(q,box(p),.02)),b=P.bed,w=P.ward,d=P.desk,s=P.hsofa;
  // Salma: a bed, and a desk in the light of the window
  let a='';if(!room(b))a='bed';else if(!room(d))a='desk';else if(!win)a='win';else{const c=box(d);if(c.x0>1.72||c.x1<1.28||c.z0>.34)a='light';else{const q=ahead(d,.25,.68,-.24,.24);if(!inRoom(q,.02)||!free(q,d))a='stool';else if(!gate(M,ahead(d,.40,.78,-.3,.3),.16))a='way'}}R.why.salma=a;
  // Farah, her cousin: the second bed rolls out from under the first
  let f='';R.side=0;if(!room(b))f='bed';else{for(const s of[1,-1]){const q=pull(b,s);if(!inRoom(q,.02)||!free(q,b)||hit(q,ZIN,.02))continue;if(!gate(M,q,.1))continue;if(!R.side||Math.hypot(front(b,0,.8*s).x-1.5,front(b,0,.8*s).z-1.5)<Math.hypot(front(b,0,-.8*s).x-1.5,front(b,0,-.8*s).z-1.5))R.side=s}if(!R.side)f='roll'}R.why.farah=f;
  // Adam: a wardrobe that opens, so his toys stop sleeping in the hall
  let o='';if(!room(w))o='ward';else if(hit(box(w),ZWIN))o='dark';else{const q=ahead(w,.28,.74,-.54,.54);if(!inRoom(q,.02)||!free(q,w))o='doors';else if(!gate(M,ahead(w,.5,.8,-.3,.3),.16))o='way'}R.why.adam=o;
  // Mama: something of her gold stays, out in the hall where people can see it
  const ck=p=>{const k=KINDS[p.kind],q=ahead(p,k.d/2,k.d/2+.40,-k.w/2+.06,k.w/2-.06);return q.z0>H0-.02&&q.z1<H1+.02&&q.x0>-.02&&q.x1<3.3&&free(q,p)&&!!gate(M,q,.1)},tall=P.niche,c1=P.gchair1,c2=P.gchair2,lean=p=>{const c=box(p),[x,z]=FR[p.r&3];return x>0?c.x0<.08:x<0?false:z>0?c.z0<H0+.08:c.z1>H1-.08};
  let m='none';R.keep=null;if(hall(c1)&&hall(c2))m=ck(c1)&&ck(c2)?(R.keep='chairs',''):'face';if(m&&hall(P.gsofa))m=ck(P.gsofa)?(R.keep='sofa',''):'face';if(m&&hall(tall))m=!lean(tall)?'lean':ck(tall)?(R.keep='niche',''):'face';if(m==='none'&&(hall(c1)||hall(c2)))m='one';R.why.mama=m;
  // Baba: the sofa opens into a bed for two, and the guests can get from the lift to it
  let t='';if(!hall(s))t='sofa';else{const q=ahead(s,.42,1.12,-.92,.92);if(!inHall(q,.03)||!free(q,s))t='open';else if(R.why.adam&&hit(q,TOYS,.02))t='toys';else if(hit(q,ZOUT,.02))t='door';else if(!gate(M,{x0:1.0,x1:2.1,z0:6.1,z1:6.3},.1)||!gate(M,{x0:.5,x1:.95,z0:3.0,z1:3.2},.1))t='way'}R.why.baba=t;
  R.ok={};let n=0;for(const i in R.why){R.ok[i]=R.why[i]==='';if(R.ok[i])n++}R.n=n;R.plan=R.keep||'own';
  let fr=0;for(let j=0;j<30;j++)for(let i=0;i<30;i++)if(M.d[j*N+i]>=0)fr++;R.free=fr/100;return R;
}
