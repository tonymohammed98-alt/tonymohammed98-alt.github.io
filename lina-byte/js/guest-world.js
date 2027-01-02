// The fourth floor: a room that is kept locked for guests, a hall, and a furniture lift that climbs the front of the house.
import {T,G,make,day} from './engine.js';
import {Piece} from './beds.js';
const V3=T.Vector3,PI=Math.PI,sm=T.MathUtils.smoothstep,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const COL={salma:new V3(.90,.42,.22),farah:new V3(.36,.42,.86),adam:new V3(.25,.58,.30),mama:new V3(.66,.18,.42),baba:new V3(.90,.64,.16),gold:new V3(1.,.74,.25)};
// from the afternoon to the blue hour, when the guests come. t, elevation, azimuth, sun, window sky, ambient up, ambient down, hall, out sky, out ground, haze, zenith
const KEYS=[
 [0,  40, 16,[5.2,4.1,2.75],[3.1,3.4,3.6],[.69,.625,.515],[.47,.385,.275],[.60,.515,.40],[.62,.70,.82],[.42,.35,.28],[.90,.86,.76],[.38,.56,.74]],
 [.40,30, 13,[5.4,3.8,2.1],[3.1,3.05,2.9],[.70,.59,.45],[.49,.37,.24],[.58,.475,.345],[.62,.64,.70],[.43,.33,.24],[.98,.82,.62],[.42,.55,.70]],
 [.70,16, 10,[5.2,2.85,1.15],[2.9,2.25,1.75],[.64,.48,.34],[.47,.31,.18],[.52,.385,.26],[.57,.50,.52],[.43,.28,.19],[1.0,.66,.40],[.42,.45,.60]],
 [.90,5,   8,[3.2,1.15,.36],[2.1,1.35,1.15],[.42,.28,.255],[.30,.18,.14],[.38,.27,.215],[.42,.33,.42],[.30,.18,.16],[.86,.44,.33],[.32,.31,.52]],
 [1,  1,   8,[.9,.26,.10],[1.3,.95,1.20],[.25,.20,.25],[.165,.12,.14],[.28,.215,.20],[.28,.27,.42],[.18,.14,.18],[.52,.34,.42],[.20,.23,.46]],
 [1.35,-4, 8,[0,0,0],[.60,.72,1.25],[.13,.13,.205],[.085,.075,.115],[.20,.165,.165],[.11,.15,.31],[.07,.07,.14],[.17,.20,.39],[.07,.11,.28]],
 [2,  -9,  8,[0,0,0],[.50,.68,1.30],[.084,.094,.172],[.050,.053,.100],[.060,.058,.095],[.055,.08,.19],[.03,.036,.08],[.075,.10,.225],[.03,.05,.15]]];
const F_=[9,9,9],F2=[9.1,9.1,9.1];
export const SITE={room:[4.66,7.46],win:[.90,2.10,.95,2.15],flat:[4.66,6.32,3.06,99],not:[3.139,2.981],bulb:[1.7,2.30,4.7],lampHall:.30,keys:KEYS,lit:t=>sm(t,.80,1.3),ob:[[-.14,-.3,-.14],[3.14,2.72,3.12],[-.14,-.3,2.98],[4.80,2.72,6.46],F_,F2,F_,F2]};
export const LAMP=new V3(1.5,2.16,1.5),YS=-13.3,RUN=12.33,LEAN=.30,LC={x:1.55,z:6.98};
// where things wait in the square: on the truck, or beside the man who buys old things
const SLOT={bed:[1.06,.92,13.55,0],ward:[2.14,.92,13.1,1],desk:[2.16,.92,14.4,1],gsofa:[5.4,0,10.9,2.2],niche:[6.9,0,11.3,3.3],gchair1:[4.3,0,11.9,2.6],gchair2:[4.2,0,13.0,1.5],gtable:[5.7,0,12.4,.3]};
export class World{
  constructor(P,C){
    this.P=P;const g=this.g=new T.Group;this.walls={};
    const add=this.add=(n,x=0,y=0,z=0,ry=0,o={},to=g)=>{const m=make(P[n],o);m.position.set(x,y,z);m.rotation.y=ry;to.add(m);return m},F={defines:{FADE:1}};
    for(const n of['oN','oW','oE','oM','pM','pW','pE','pS']){const w=add(n,0,0,0,0,{defines:{SHELL:1,GST:1},cast:n==='oM'||n==='oE'?7:n==='oN'||n==='oW'?5:1});w.u.uCut.value=2.72;this.walls[n]={m:w,cut:2.72,to:2.72}}
    add('ofloors',0,0,0,0,{cast:1});const roof=make(P.ofloors,{cast:1});roof.position.set(0,2.72+.34,0);roof.M.m.visible=false;roof.M.dm.visible=true;g.add(roof);
    add('osash',0,0,0,0,{cast:1});this.leaves=[add('oleaf',.955,1.0,-.075,0,{cast:1}),add('oleaf',2.045,1.0,-.075,0,{cast:1,side:T.DoubleSide})];this.leaves[1].scale.x=-1;
    this.frame=add('odframe',0,0,0,0,{cast:5,...F});this.door=new T.Group;this.door.position.set(.243,0,3.10);g.add(this.door);this.leaf=add('odoor',.02,0,0,0,{cast:5,...F},this.door);this.lock=new T.Group;g.add(this.lock);add('lock4',0,0,0,0,{cast:0},this.lock);this.key=add('key4',0,0,0,0,{cast:0});this.key.visible=false;
    this.sill=add('osill',0,0,0,0,{cast:1});this.deco=[];const on=(m,w)=>{this.deco.push([m,w]);return m};
    // what was there for the guests
    this.old=[];const old=(n,x,y,z,ry,s=1)=>{const m=add(n,x,y,z,ry,{cast:0});m.scale.setScalar(s);m.s0=m.scale.clone();this.old.push(m);return m};
    this.cur=[old('curt',.68,2.26,.10,0),old('curt',2.32,2.26,.10,0)];this.cur[1].M.m.side=T.DoubleSide;for(const c of this.cur)c.cast=7;this.pelmet=old('pelmet',1.5,2.20,.0,0,.86);this.open=0;
    this.oldp=old('oldpics',2.999,0,1.55,-PI/2);this.pers=old('pers',1.50,0,1.55,PI/2);old('web',2.995,2.70,.005,-PI/2,.8);
    // and what she would put in its place
    this.new=[add('newpics',2.999,0,1.5,-PI/2,{cast:0}),add('rugn',1.55,0,1.55,0,{cast:0})];
    this.naga=new T.Group;this.naga.position.set(LAMP.x,2.72,LAMP.z);g.add(this.naga);this.cand=add('naga',0,0,0,0,{cast:0},this.naga);
    this.globe=new T.Group;this.globe.position.set(1.7,2.72,4.7);g.add(this.globe);this.shade=add('klamp',0,0,0,0,{cast:0},this.globe);
    // the corner where the family waits
    this.tab=[add('dta',3.76,0,4.52),add('dtb',3.76,0,4.52)];this.leafT=add('dtl',3.76,0,4.52);this.tea=add('teaset',3.76,.767,4.40,.4,{cast:0});this.kahk=add('kahk',3.74,.767,4.80,0,{cast:0});
    this.seats=[[3.76,3.50,0],[4.40,3.98,-PI/2],[4.40,4.52,-PI/2],[4.40,5.06,-PI/2]].map(([x,z,r],i)=>add('dchair',x,0,z,r+[.06,-.05,.08,-.04][i],{cast:0}));add('chest4',4.30,0,6.02,-PI/2-.45,{cast:0});this.toys=add('toys4',1.38,0,5.00,.5,{cast:0});
    on(add('hpics',4.659,0,4.55,-PI/2,{cast:0}),'pE');add('basil',4.36,0,3.36,1.2,{cast:0}).scale.setScalar(1.05);
    this.bell=new T.Group;this.bell.position.set(3.20,1.38,6.30);this.bell.rotation.y=PI;g.add(this.bell);this.bellM=add('bell4',0,0,0,0,{cast:0},this.bell);
    // the lift
    this.plat=new T.Group;g.add(this.plat);add('plat',0,0,0,0,{cast:1},this.plat);this.rails=add('rails4',LC.x,-.05,LC.z+.52,0,{cast:0});this.lift(0);
    this.coins=[...Array(8)].map(()=>{const m=add('coin4',0,0,0,0,{cast:0});m.visible=false;return m});
    this.cases=[add('case4',0,0,0,0,{cast:0}),add('case4',0,0,0,0,{cast:0})];for(const c of this.cases)c.visible=false;
    if(C)for(const k in C)if(k!=='_'){const m=make(C[k],{defines:k==='near'?{CITY:1,NEAR:1}:{CITY:1},cast:0});g.add(m);this['c_'+k]=m}
    if(this.c_truck)this.c_truck.position.set(LC.x,YS,13.45);if(this.c_cart){this.c_cart.position.set(3.7,YS,10.5);this.c_cart.rotation.y=2.5}
    this.t=0;this.sway=0;this.paintR=0;this.curtain(0);this.shut(1);this.ext(0);this.age(0)}
  // 0 at the window, 1 down in the square
  lift(s){this.s=s;this.plat.position.set(LC.x,-.005-s*RUN,LC.z+s*RUN*LEAN)}
  curtain(k){this.open=k;const q=1-.74*k;for(const[i,c]of this.cur.entries()){c.scale.set((i?-1:1)*1.03*q*c.s0.x,c.s0.y,1+1.1*k)}const a=sm(k,.4,1)*1.9;this.leaves[0].rotation.y=a;this.leaves[1].rotation.y=-a}
  shut(k){this.dk=k;this.door.rotation.y=-(1-k)*PI/2;this.lock.visible=k>.5&&!this.freeLock;if(!this.freeLock){this.lock.position.set(1.10,1.16,3.155);this.lock.rotation.set(0,0,0)}}
  // the table that grows from four to eight
  ext(k){this.tk=k;const d=.35*k;this.tab[0].position.z=4.52-d;this.tab[1].position.z=4.52+d;this.leafT.visible=k>.05;this.leafT.scale.z=Math.max(.02,k)}
  // old things go, new things come, as the paint reaches them
  age(r,o){this.paintR=r;if(o)G.uPaint.value.set(o.x,.35,o.z,r);else G.uPaint.value.w=r;const c=G.uPaint.value;for(const m of this.old){const d=Math.hypot(m.position.x-c.x,m.position.z-c.z),k=r<=0?1:1-sm(r,d-.05,d+.55);m.visible=k>.02;if(!this.cur.includes(m))m.scale.copy(m.s0).multiplyScalar(Math.max(.01,k));else m.scale.y=m.s0.y*Math.max(.02,k)}
    for(const[i,m]of this.new.entries()){const d=i?Math.hypot(m.position.x-c.x,m.position.z-c.z):2.0,x=cl((r-d-.25)/1.1),k=x<=0?0:1+2.2*(x-1)**3+1.2*(x-1)**2;m.visible=k>.02&&m.fit!==0;m.k=k;m.scale.setScalar(Math.max(.01,k*(m.fit??1)));if(!i)m.position.y=1.62*(1-k*(m.fit??1))}}
  slot(id){const s=SLOT[id];return{x:s[0],y:YS+s[1],z:s[2],r:s[3]}}
  update(dt,cam,t){
    const c=cam.position,want={oN:c.z<-.2,oW:c.x<-.2,oE:c.x>3.2,oM:c.z>3.1,pM:c.z<2.9,pW:c.x<-.2,pS:c.z>6.5,pE:c.x>4.9};
    for(const n in this.walls){const w=this.walls[n];w.to=want[n]?.115:2.72;w.cut+=(w.to-w.cut)*(1-Math.exp(-dt*7));w.m.u.uCut.value=w.cut}
    this.sill.u.uCut.value=this.walls.pS.cut+.006;this.bell.visible=true;
    for(const[m,n]of this.deco)m.visible=this.walls[n].cut>2.1;for(const m of this.old)if(m===this.oldp)m.visible=m.visible&&this.walls.oE.cut>2.1;this.new[0].visible=this.new[0].visible&&this.walls.oE.cut>2.1;this.pelmet.visible=this.pelmet.visible&&this.walls.oN.cut>2.1;
    this.t+=dt;this.sway*=Math.exp(-dt*.7);this.naga.rotation.z=Math.sin(this.t*1.7)*(.006+this.sway*.06);this.naga.rotation.x=Math.cos(this.t*1.4)*(.005+this.sway*.04);this.globe.rotation.z=Math.sin(this.t*2.1+1)*(.008+this.sway*.06);this.globe.rotation.x=Math.cos(this.t*1.9)*(.006+this.sway*.03);this.bell.rotation.z=(this.ring||0)*Math.sin(this.t*21)*.35;this.ring=(this.ring||0)*Math.exp(-dt*2.6)}
}
const F=o=>({defines:{FADE:1},...o}),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
class Gst extends Piece{constructor(P,kind,id){super(P,id||kind);this.kind=kind;this.open=0;this.ot=0}
  cast(b){for(const p of this.parts)p.cast=p.nc?0:b}
  step(dt){this.open+=(this.ot-this.open)*(1-Math.exp(-dt*(this.slow||5)));this.move?.(dt)}}
// gold under a bed sheet, until somebody is brave enough
export class Gold extends Gst{constructor(P,kind,id){super(P,kind,id);this.add(kind,0,0,0,0,F());this.sh=this.add('sh'+kind,0,0,0,0,F());this.sh.nc=0;this.sheet=1;this.cast(7)}
  cover(v){this.sheet=v;this.sh.visible=!!v;this.sh.position.set(0,0,0);this.sh.rotation.set(0,0,0);this.sh.scale.set(1,1,1);this.sh.u.uFade.value=1;this.off_=null}
  whip(dx,dz){if(!this.sheet)return false;this.sheet=0;this.off_={t:0,dx,dz};return true}
  move(dt){const o=this.off_;if(!o)return;o.t+=dt;const u=cl(o.t/.95),c=Math.cos(-this.g.rotation.y),s=Math.sin(-this.g.rotation.y),x=o.dx*c+o.dz*s,z=-o.dx*s+o.dz*c,e=1-(1-u)**2;this.sh.position.set(x*e*.95,.15+1.35*Math.sin(Math.min(1,u*1.15)*PI*.62),z*e*.95);this.sh.scale.set(1-.35*u,Math.max(.12,1-1.25*ss(0,.75,u)),1-.35*u);this.sh.rotation.set(z*.9*u,1.4*u,-x*.9*u);this.sh.u.uFade.value=1-ss(.55,1,u);if(u>=1){this.off_=null;this.sh.visible=false}}}
export class Bed extends Gst{constructor(P){super(P,'bed');this.add('bed4',0,0,0,0,F());this.tr=this.add('trund',0,0,0,0,F());this.tp=this.add('tpil',0,0,0,0,F());this.side=1;this.slow=4;this.squash=this.sqV=0;this.cast(7)}
  pose(){const q=this.squash;this.g.scale.set(1+q*.05,1-q*.16,1+q*.03)}
  move(){this.tr.position.x=this.tp.position.x=this.side*.82*this.open;this.tr.scale.x=1;this.tp.visible=this.open>.55}}
export class Ward extends Gst{constructor(P){super(P,'ward');this.add('ward4',0,0,0,0,F());this.a=this.add('wdoor4',-.579,0,.262,0,F());this.b=this.add('wdoor4',.579,0,.262,0,F({side:T.DoubleSide}));this.b.scale.x=-1;this.top=this.add('wtop',0,1.98,0,0,F());this.up=0;this.ut=0;this.up_(0);this.cast(7)}
  up_(k){this.up_k=k;this.top.visible=k>.02;this.top.scale.y=Math.max(.02,k)}
  move(dt=0){this.a.rotation.y=-this.open*1.62;this.b.rotation.y=this.open*1.62;const k=this.up_k+(this.ut-this.up_k)*(1-Math.exp(-dt*6));if(Math.abs(k-this.up_k)>1e-4)this.up_(k)}}
export class Desk extends Gst{constructor(P){super(P,'desk');this.add('desk4',0,0,0,0,F());this.st=this.add('stool4',-.10,0,.13,0,F());this.cast(7)}}
export class Sofa extends Gst{constructor(P){super(P,'hsofa');this.slow=3.4;this.add('hsofa',0,0,0,0,F());this.pl=this.add('hpull',0,0,0,0,F());this.sl=this.add('hslat',0,0,0,0,F());this.md=this.add('hmade',0,0,0,0,F());this.ns=this.add('nest',0,0,0,0,F());this.md.nc=this.ns.nc=1;this.made=0;this.nest=1;this.cast(7);this.move()}
  move(){const o=this.open;this.pl.position.z=.70*o;this.sl.visible=o>.06;this.sl.scale.z=Math.max(.05,o);this.md.visible=!!this.made&&o>.93;this.ns.visible=!!this.nest&&o<.05}}
