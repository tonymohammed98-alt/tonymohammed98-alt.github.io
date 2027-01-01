// The flat and everything that never leaves it.
import {T,G,make,day,solids} from './engine.js';
const V3=T.Vector3;
export const COL={yassin:new V3(.20,.31,.53),mazen:new V3(.20,.56,.52),seif:new V3(.86,.42,.30),ziad:new V3(.90,.68,.22)};
export const ROOM={x0:0,x1:3,z0:0,z1:3},HALL={x0:0,x1:3,z0:3.12,z1:5.72},DOOR={x0:2.08,x1:2.92,z:3.06};
export class World{
  constructor(P,C){
    this.P=P; this.g=new T.Group; this.walls={};
    const add=(n,x=0,y=0,z=0,ry=0,o={})=>{const m=make(P[n],o);m.position.set(x,y,z);m.rotation.y=ry;this.g.add(m);return m}; this.add=add;
    // walls are whole for the light and cut for the eye
    for(const n of['wN','wE1','wW1','wM','wE2','wW2','wS']){const w=add(n,0,0,0,0,{defines:{SHELL:1},cast:n==='wM'?7:1});w.u.uCut.value=2.72;this.walls[n]={m:w,cut:2.72,to:2.72}}
    add('floors',0,0,0,0,{cast:1});
    // the ceiling only exists for the sun
    const roof=make(P.floors,{cast:1});roof.position.set(0,2.72+.34,0);roof.M.m.visible=false;roof.M.dm.visible=true;this.g.add(roof);this.roof=roof;
    add('sash',0,0,0,0,{cast:1}); this.frame=add('dframe',0,0,0,0,{cast:5,defines:{FADE:1}});
    this.door=add('door',2.915,0,3.03,0,{cast:7,defines:{FADE:1}});this.doorA=1.5;
    // left shutter thrown open, right one shut, so half the light comes in as stripes
    add('shutter',.855,.965,-.155,2.62,{cast:1}); add('shutter',2.145,.965,-.125,Math.PI,{cast:1});
    add('plant',1.02,.95,-.02,.4,{cast:3}); add('plant2',1.24,.95,-.05,2,{cast:3}).scale.setScalar(.72);
    this.deco=[];const wallset=(m,w)=>{this.deco.push([m,w]);return m};
    wallset(add('frames',3,0,4.72,-Math.PI/2,{cast:0}),'wE2'); this.hands=[0,1].map(i=>{const h=add('hand',2.972-.004*i,1.74,4.80,-Math.PI/2,{cast:0});h.scale.set(i?.7:1,i?1.05:.72,1);wallset(h,'wE2');return h});
    wallset(add('calendar',2.0-.35,1.42,3.126,0,{cast:0}),'wM'); wallset(add('hooks',.92,0,3.125,0,{cast:1}),'wM'); add('slippers',.52,0,3.28,0);
    this.sofa=add('sofa',2.64,0,4.93,Math.PI/2);this.sofa.scale.x=.945;
    add('rope',0,0,0,0,{cast:0}); const cs=Object.values(COL);this.shirts=cs.map((c,i)=>{const s=add('shirt',.50+i*.64,.553-.012*Math.sin((i+.5)/4*Math.PI),-.52,0,{tint:c,defines:{SWAY:1},cast:0,side:T.DoubleSide});s.scale.setScalar(1-.10*i);s.u.uSway.value=.10;return s});
    if(C){for(const k in C)if(k!=='_'){const m=make(C[k],{defines:k==='near'?{CITY:1,NEAR:1}:{CITY:1},cast:0});m.position.y=0;this.g.add(m);m.cast=0;}}
  }
  update(dt,cam,t){
    // the walls between the eye and the room go down
    const c=cam.position, want={wN:c.z<-.2,wE1:c.x>3.2,wW1:c.x<-.2,wM:c.z>3,wE2:c.x>3.2,wW2:c.x<-.2,wS:c.z>5.6};
    for(const n in this.walls){const w=this.walls[n];w.to=want[n]?(n==='wM'?.115:.115):2.72;w.cut+=(w.to-w.cut)*(1-Math.exp(-dt*7));w.m.u.uCut.value=w.cut}
    for(const[m,n]of this.deco)m.visible=this.walls[n].cut>2.1;
    this.door.rotation.y=this.doorA;
    const h=3+Math.min(2.2,G.sunDir.value.y<-.1?5:t*2.2);this.hands[1].rotation.set(0,-Math.PI/2,0);this.hands[0].rotation.set(0,-Math.PI/2,0);this.hands[0].rotateZ(-h/12*6.283);this.hands[1].rotateZ(-(h%1)*6.283);
  }
}
