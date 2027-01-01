// The pieces that can be moved. Each has a drawn group and a footprint.
import {T,make} from './engine.js';
import {COL} from './world.js';
const V3=T.Vector3;
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const RISE=1.12;
export class Piece{constructor(P,id){this.P=P;this.id=id;this.g=new T.Group;this.parts=[]}
  add(n,x=0,y=0,z=0,ry=0,o={},to=this.g){const m=make(this.P[n],o);m.position.set(x,y,z);m.rotation.y=ry;to.add(m);this.parts.push(m);return m}
  warn(v){for(const p of this.parts)p.u.uWarn.value=v} cast(b){for(const p of this.parts)p.cast=b}}
export class Bed extends Piece{
  constructor(P,who){super(P,'bed_'+who);this.kind='bed';this.who=who;this.w=.86;this.d=1.92;this.mass=1;this.up=0;this.upV=0;this.side=1;
    const t=COL[who];this.lift=new T.Group;this.g.add(this.lift);this.body=this.add('bed',0,0,0,0,{tint:t},this.lift);this.squash=0;this.sqV=0;
    this.posts=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>({x,z,m:this.add('post',0,0,0),f:this.add('pfoot',0,0,0)}));
    this.guards=[-1,1].map(s=>this.add('guard',s*.452,0,0,s<0?Math.PI:0));this.guards[0].scale.z=-1;this.guards[0].material.side=T.DoubleSide;this.guards[0].M.m.side=T.DoubleSide;
    this.lad=this.add('ladder',.462,0,.62);this.pose(0)}
  // u: 0 flat on the floor .. 1 up on its posts; air: how far the whole thing is off the floor while it is carried
  pose(u,air=0,leg=1){ this.u=u; const y=RISE*u; this.lift.position.y=y+air; const q=1-this.squash; this.lift.scale.set(1+this.squash*.25,q,1+this.squash*.12);
    const out=smooth(0,.25,u); for(const p of this.posts){p.m.visible=p.f.visible=u>.02&&leg>.01;const L=Math.max(.01,(y+air*(1-0)+.14)*smooth(.02,1,u)*(.12+.88*leg));p.m.scale.y=L;p.m.position.set(p.x*(.408+.047*out),y+air+.16-L,p.z*(.935+.05*out));p.f.position.set(p.m.position.x,y+air+.16-L,p.m.position.z)}
    const g=smooth(.55,.95,u)*(.0+1*Math.min(1,leg*1.2));for(const m of this.guards){m.visible=g>.02;m.position.y=y+air-.55*(1-g);m.scale.y=Math.max(.02,g)}
    const l=smooth(.65,1,u)*smooth(.3,1,leg);this.lad.visible=l>.02&&!this.noLadder;this.lad.position.set(this.side*.474,air+.0+(1-l)*.9,.62);this.lad.scale.y=Math.max(.02,l) }
}
export class Ward extends Piece{constructor(P){super(P,'ward');this.kind='ward';this.w=.95;this.d=.5;this.h=2.2;this.mass=1.25;const f={defines:{FADE:1}};this.add('ward',0,0,0,0,f);this.dl=this.add('wdoor',-.475,0,.222,0,{defines:{FADE:1}});this.dr=this.add('wdoor',.475,0,.222,0,{defines:{FADE:1}});this.dr.scale.x=-1;this.dr.M.m.side=T.DoubleSide;this.open=0;this.pose()}
  pose(){this.dl.rotation.y=-this.open*1.9;this.dr.rotation.y=this.open*1.9}}
export class Desk extends Piece{constructor(P){super(P,'desk');this.kind='desk';this.w=.93;this.d=.46;this.h=.76;this.mass=.6;this.add('desk',0,0,0,0,{tint:COL.yassin});this.stool=this.add('stool',0,0,.16);this.parts[0].scale.x=.93}}
export class Lamp extends Piece{constructor(P){super(P,'lamp');this.kind='lamp';this.light=1;this.w=.32;this.d=.32;this.h=.8;this.mass=.2;this.add('lamp');this.shade=this.add('shade',0,0,0,0,{side:T.DoubleSide,cast:1});for(const p of this.parts)p.cast=3;this.shade.cast=3}}
export class Rug extends Piece{constructor(P){super(P,'rug');this.kind='rug';this.light=1;this.w=1.05;this.d=1.5;this.h=.02;this.mass=.3;this.m=this.add('rug',0,0,0,0,{defines:{ROLL:1},noCull:true});this.roll=0;this.pose()}
  pose(){this.m.u.uRoll.value=this.roll}}
