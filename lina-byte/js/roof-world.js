// The roof: one room in blue limewash, a wardrobe that is a bedroom at night, and the whole city for a living room.
import {T,G,make} from './engine.js';
import {Piece} from './beds.js';
const V3=T.Vector3,PI=Math.PI,sm=T.MathUtils.smoothstep,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=u=>{u=cl(u);return u*u*(3-2*u)};
export const COL={hana:new V3(.93,.50,.60),ali:new V3(.16,.52,.50),sayed:new V3(.38,.54,.72),mama:new V3(.72,.26,.38),byte:new V3(.22,.66,.80)};
// a winter afternoon, the sun going down behind three old triangles, then everybody's lamps
const AZ=-58;
const KEYS=[
 [0,  41, AZ,[2.75,2.25,1.55],[2.9,3.3,3.6],[.63,.585,.50],[.44,.37,.27],[.66,.62,.54],[.74,.84,.98],[.52,.45,.36],[.86,.88,.84],[.34,.57,.80]],
 [.40,32, AZ-3,[2.85,2.10,1.18],[2.9,3.0,3.0],[.64,.56,.45],[.46,.36,.25],[.68,.59,.47],[.74,.78,.86],[.54,.43,.32],[.98,.86,.70],[.40,.56,.75]],
 [.70,19, AZ-7,[2.90,1.72,.72],[2.7,2.2,1.9],[.58,.455,.355],[.44,.30,.19],[.62,.47,.34],[.68,.60,.64],[.52,.36,.25],[1.06,.72,.48],[.45,.46,.66]],
 [.90,8,  AZ-10,[2.15,.86,.28],[1.9,1.3,1.3],[.40,.28,.285],[.29,.185,.155],[.45,.32,.29],[.50,.40,.54],[.36,.23,.21],[.98,.50,.42],[.36,.32,.58]],
 [1,  2,  AZ-11,[.70,.22,.10],[1.25,.95,1.35],[.25,.205,.275],[.165,.125,.155],[.30,.235,.28],[.34,.32,.54],[.21,.17,.23],[.66,.38,.46],[.22,.23,.52]],
 [1.35,-4,AZ-12,[0,0,0],[.60,.74,1.3],[.125,.13,.215],[.082,.076,.12],[.15,.15,.22],[.20,.265,.47],[.125,.13,.22],[.22,.22,.44],[.07,.11,.32]],
 [2,  -9, AZ-12,[0,0,0],[.50,.72,1.38],[.082,.096,.178],[.048,.054,.104],[.08,.095,.16],[.125,.175,.35],[.075,.085,.155],[.095,.12,.26],[.03,.05,.17]]];
const F_=[9,9,9],F2=[9.1,9.1,9.1];
export const SITE={room:[6.2,7.4],win:[.95,2.25,.95,2.06],flat:[3.5,3.475,3.45,99],bulb:[1.55,2.3,3.4],lampHall:.6,keys:KEYS,sun:[3.0,.8,3.5,5.7],soft:.42,city:.60,lit:t=>sm(t,.80,1.3),ob:[[-.14,-.3,-.14],[6.34,.2,7.54],[-.14,-.3,-.14],[3.64,2.6,3.62],[4.74,0,3.66],[6.2,2.2,4.96],F_,F2]};
export const H=2.60,LAMP=new V3(1.60,2.02,1.75);
export class World{
  constructor(P,C){
    this.P=P;const g=this.g=new T.Group;this.walls={};
    const add=this.add=(n,x=0,y=0,z=0,ry=0,o={},to=g)=>{const m=make(P[n],o);m.position.set(x,y,z);m.rotation.y=ry;to.add(m);return m};
    for(const n of['rN','rW','rE','rM','rB']){const w=add(n,0,0,0,0,{defines:{SHELL:1,ROOF:1},cast:n==='rB'?0:n==='rN'?1:7});w.u.uCut.value=H;this.walls[n]={m:w,cut:H,to:H}}
    add('rfloor',0,0,0,0,{cast:1});const top=this.top=make(P.rfloor,{cast:1});top.position.set(0,H+.34,0);top.M.m.visible=false;top.M.dm.visible=true;g.add(top);
    add('rroof',0,0,0,0,{cast:0});add('para',0,0,0,0,{cast:1});this.hut=add('stair6',0,0,0,0,{cast:1,defines:{FADE:1}});this.junk=add('junk6',0,0,0,0,{cast:1,defines:{FADE:1}});
    this.deco=[];const on=(m,w,h=2.0)=>{this.deco.push([m,w,h]);return m};
    on(add('sash6',0,0,0,0,{cast:1}),'rN');this.leaves=[on(add('sleaf6',.95,.965,-.15,0,{cast:1}),'rN'),on(add('sleaf6',2.25,.965,-.15,0,{cast:1,side:T.DoubleSide}),'rN')];this.leaves[1].scale.x=-1;this.leaves[0].rotation.y=2.75;this.leaves[1].rotation.y=-2.75;
    const L={defines:{SWAY:1,FADE:1},cast:0,side:T.DoubleSide};on(add('rod6',1.6,2.20,0,0,{cast:0}),'rN');this.lace=[on(add('curt6',.78,2.19,.05,0,L),'rN'),on(add('curt6',2.42,2.19,.05,0,L),'rN')];this.lace[0].scale.set(.62,1,.96);this.lace[1].scale.set(-.62,1,.96);for(const m of this.lace){m.u.uSway.value=.05;m.u.uFade.value=.92}
    on(add('rpics6',.002,1.62,2.62,PI/2,{cast:0}),'rW');add('bath6',0,0,0,0,{cast:0});
    this.bd=new T.Group;this.bd.position.set(2.54,0,2.27);g.add(this.bd);this.bdm=add('bdoor6',0,0,0,0,{cast:0},this.bd);this.bdm.u.uCut.value=1.05;
    this.fest=add('fest',0,0,0,0,{cast:0});this.bunt=add('bunt6',0,0,0,0,{cast:0});this.bunt.visible=false;
    this.globe=new T.Group;this.globe.position.set(1.60,H,1.75);g.add(this.globe);this.shade=add('lamp6',0,0,0,0,{cast:0},this.globe);
    if(C)for(const k in C)if(k!=='_'){const m=make(C[k],{defines:k==='near'?{CITY:1,NEAR:1}:k==='giza'?{CITY:1,GIZA:1}:{CITY:1},cast:0});g.add(m)}
    this.t=0;this.sway=0;this.festK=0;this.festT=0;this.door(0)}
  door(k){this.bd.rotation.y=-k*1.5}
  lamps(k){this.fest.u.uGlow.value.set(0,.10+k*1.0);G.roofL.value=k*1.35}
  update(dt,cam){
    const c=cam.position,want={rN:c.z<-.2,rW:c.x<-.2&&c.y<9,rE:c.x>3.9,rM:c.z>3.7,rB:true};
    for(const n in this.walls){const w=this.walls[n];w.to=want[n]?n==='rB'?1.05:.115:H;w.cut+=(w.to-w.cut)*(1-Math.exp(-dt*7));w.m.u.uCut.value=w.cut}
    for(const[m,n,h]of this.deco)m.visible=this.walls[n].cut>h;
    this.t+=dt;this.sway*=Math.exp(-dt*.7);this.globe.rotation.z=Math.sin(this.t*2.1)*(.007+this.sway*.06);this.globe.rotation.x=Math.cos(this.t*1.9)*(.006+this.sway*.03);
    this.festK+=(this.festT-this.festK)*(1-Math.exp(-dt*3.2))}
}
const Fd=o=>({defines:{FADE:1},...o});
class Pc extends Piece{constructor(P,kind,id,...parts){super(P,id||kind);this.kind=kind;for(const n of parts)this.add(n,0,0,0,0,Fd());this.cast(7)}
  into(n,to,x=0,y=0,z=0){const m=this.add(n,0,0,0,0,Fd());to.add(m);m.position.set(x,y,z);return m}
  cast(b){for(const p of this.parts)p.cast=p.nc?0:b}step(dt){this.move?.(dt)}}
export const simple=(P,kind,part,id)=>new Pc(P,kind,id,part);
const grp=(to,x,y,z)=>{const g=new T.Group;g.position.set(x,y,z);to.add(g);return g};
// a little weight at the end of every fold: it arrives, and settles
const settle=u=>u>=1?1:u<=0?0:ease(u)+Math.sin(u*PI*3)*.018*(1-u)*u*4;
// day k=0: a table and three stools. night k=1: a bed for two. in between: shut
export class Mur extends Pc{constructor(P){super(P,'mur','mur','mur6');this.lamps=this.add('mlamp6',0,0,0,0,Fd());this.lamps.nc=1;this.lamps.u.uGlow.value.set(0,0);
    this.leaf=grp(this.g,0,.34,.222);this.bedm=this.into('mleaf6',this.leaf);this.foot=grp(this.leaf,0,1.52,.004);this.into('mleg6',this.foot);this.tab=grp(this.leaf,0,.40,.006);this.into('mtab6',this.tab);this.tleg=grp(this.tab,0,.66,.046);this.into('mtleg6',this.tleg);
    this.st=[-.38,0,.38].map(x=>{const q=grp(this.g,x,0,1.20);this.into('pouf6',q);return q});this.food=this.into('lunch6',this.g,0,.740,.60);this.food.nc=1;this.food.visible=false;this.bed=this.table=0;this.bt=this.tt=0;this.ajar=0;this.cast(7)}
  // how far each one is meant to open: 1 all the way, or a hand's width when something stands there
  want(bed,table){this.bt=bed;this.tt=table}
  move(dt){const sp=this.fast?3.2:1.55;const go=(v,to)=>v<to?Math.min(to,v+dt*sp):Math.max(to,v-dt*sp*1.25);
    // the table has to be shut before the bed comes down, and the other way round
    if(this.bt>0&&this.table>0)this.table=go(this.table,0);else this.bed=go(this.bed,this.bt);if(this.tt>0&&this.bed>0)this.bed=go(this.bed,0);else if(!(this.bt>0&&this.table>0))this.table=go(this.table,this.tt);this.pose()}
  pose(){const b=settle(this.bed),t=settle(this.table);this.leaf.rotation.x=b*PI/2;this.foot.rotation.x=-PI/2*ease(cl(this.bed*2.2));this.tab.rotation.x=t*PI/2;this.tleg.rotation.x=-PI/2*ease(cl(this.table*1.8));
    this.st.forEach((q,i)=>{const k=ease(cl((this.table-.45-.12*i)/.30)),u=1-k;q.position.z=1.20-.72*u;q.position.y=Math.sin(k*PI)*.10;q.scale.setScalar(.72+.28*k);q.visible=k>.01});this.lamps.u.uGlow.value.set(0,this.lit??0)}}
// by day a sofa; by night a box rolls out and somebody has already put a blanket on it
export class Sofa extends Pc{constructor(P){super(P,'sofa','sofa','sofa6');this.pull=this.into('spull6',this.g);this.made=this.into('smade6',this.g);this.made.nc=1;this.made.visible=false;this.k=0;this.kt=0;this.cast(7)}
  want(k){this.kt=k} move(dt){const a=this.k;this.k=a<this.kt?Math.min(this.kt,a+dt*1.7):Math.max(this.kt,a-dt*2.2);this.pose()}
  pose(){const k=settle(this.k);this.pull.position.z=.42*k;const m=ease(cl((this.k-.80)/.20));this.made.visible=m>.02;this.made.scale.set(1,.6+.4*m,.2+.8*m);this.made.position.y=(1-m)*.10}}
// three leaves of tentmakers' cloth
export class Scr extends Pc{constructor(P){super(P,'scr','scr');this.a=grp(this.g,0,0,0);this.p1=this.into('spanel6',this.a);this.b=grp(this.a,.515,0,0);this.into('spanel6',this.b);this.c=grp(this.b,.515,0,0);this.into('spanel6',this.c);this.k=0;this.kt=0;this.pose();this.cast(7)}
  want(k){this.kt=k} move(dt){const a=this.k;this.k=a<this.kt?Math.min(this.kt,a+dt*1.5):Math.max(this.kt,a-dt*2);this.pose()}
  pose(){const k=settle(this.k),z=.10;this.a.position.set(-.258-.515*k,0,-.055*(1-k)-.02*k);this.a.rotation.y=-z*k;this.b.rotation.y=PI*.955*(1-k)*-1+2*z*k;this.c.rotation.y=PI*.955*(1-k)-2*z*k}}
