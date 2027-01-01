// The fifth floor: a six metre living room, the hall where grandma waits, and a whole river under the window.
import {T,G,make,day} from './engine.js';
import {Piece} from './beds.js';
const V3=T.Vector3,PI=Math.PI,sm=T.MathUtils.smoothstep,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=u=>{u=cl(u);return u*u*(3-2*u)};
export const COL={teta:new V3(.60,.47,.88),byte:new V3(.22,.66,.80),mama:new V3(.90,.64,.18),baba:new V3(.22,.50,.66),malak:new V3(.90,.38,.50)};
// golden afternoon on the water, then lilac, then the moon. t, elevation, azimuth, sun, window sky, ambient up, ambient down, hall, out sky, out ground, haze, zenith
const KEYS=[
 [0,  38, 14,[5.3,4.2,2.85],[3.1,3.5,3.8],[.67,.625,.535],[.46,.39,.29],[.58,.515,.42],[.62,.72,.84],[.42,.36,.28],[.92,.89,.80],[.36,.58,.78]],
 [.40,28, 11,[5.5,3.9,2.2],[3.1,3.1,3.05],[.68,.59,.475],[.48,.375,.255],[.565,.475,.36],[.62,.66,.74],[.43,.34,.25],[1.0,.86,.68],[.42,.57,.74]],
 [.70,15,  8,[5.3,2.95,1.25],[2.9,2.3,1.95],[.62,.48,.375],[.46,.315,.20],[.51,.39,.285],[.58,.51,.57],[.42,.28,.20],[1.05,.70,.46],[.46,.46,.66]],
 [.90,5,   6,[3.3,1.25,.44],[2.1,1.4,1.4],[.42,.295,.30],[.30,.19,.16],[.38,.275,.24],[.43,.34,.48],[.30,.19,.18],[.90,.48,.44],[.36,.33,.60]],
 [1,  1,   6,[.95,.30,.14],[1.35,1.0,1.4],[.26,.215,.285],[.17,.13,.16],[.285,.225,.225],[.29,.28,.48],[.18,.15,.20],[.56,.38,.52],[.22,.25,.54]],
 [1.35,-4, 6,[0,0,0],[.62,.76,1.35],[.125,.135,.222],[.082,.078,.122],[.16,.145,.165],[.11,.16,.34],[.07,.08,.15],[.18,.22,.44],[.07,.12,.32]],
 [2,  -9,  6,[0,0,0],[.52,.74,1.42],[.080,.096,.182],[.048,.054,.106],[.050,.054,.095],[.055,.085,.21],[.03,.038,.085],[.080,.11,.25],[.03,.055,.17]]];
const F_=[9,9,9],F2=[9.1,9.1,9.1];
export const SITE={win:[1.0,2.8,.95,2.24],flat:[3.8,8.7,6.06,99],bulb:[1.9,2.30,7.4],lampHall:.30,keys:KEYS,lit:t=>sm(t,.80,1.3),ob:[[-.14,-.3,-.14],[3.94,2.72,8.84],F_,F2,F_,F2,F_,F2]};
export const LAMP=new V3(1.9,2.10,4.0),YS=-16.5,TEA=[1.9,8.47];
export class World{
  constructor(P,C){
    this.P=P;const g=this.g=new T.Group;this.walls={};
    const add=this.add=(n,x=0,y=0,z=0,ry=0,o={},to=g)=>{const m=make(P[n],o);m.position.set(x,y,z);m.rotation.y=ry;to.add(m);return m};
    for(const n of['tN','tW','tE','tM','hW','hE','hS']){const w=add(n,0,0,0,0,{defines:{SHELL:1,TET:1},cast:n==='tM'||n==='tE'?7:n==='tN'||n==='tW'?5:1});w.u.uCut.value=2.72;this.walls[n]={m:w,cut:2.72,to:2.72}}
    add('tfloor',0,0,0,0,{cast:1});const roof=make(P.tfloor,{cast:1});roof.position.set(0,2.72+.34,0);roof.M.m.visible=false;roof.M.dm.visible=true;g.add(roof);
    this.deco=[];const on=(m,w,h=2.1)=>{this.deco.push([m,w,h]);return m};
    on(add('tsash',0,0,0,0,{cast:1}),'tN');this.leaves=[on(add('tleaf',1.055,.995,-.078,0,{cast:1}),'tN'),on(add('tleaf',2.745,.995,-.078,0,{cast:1,side:T.DoubleSide}),'tN')];this.leaves[1].scale.x=-1;this.leaves[0].rotation.y=1.75;this.leaves[1].rotation.y=-1.75;
    const L={defines:{SWAY:1,FADE:1},cast:0,side:T.DoubleSide};on(add('lrod',1.9,2.36,0,0,{cast:0}),'tN');this.lace=[on(add('lace',.90,2.34,.07,0,L),'tN'),on(add('lace',2.90,2.34,.07,0,L),'tN')];this.lace[0].scale.set(.46,1,1.5);this.lace[1].scale.set(-.46,1,1.5);for(const m of this.lace){m.u.uSway.value=.05;m.u.uFade.value=.86}
    on(add('jasm',1.9,.95,-.03,0,{cast:1}),'tN',.94);
    this.arch=add('tarch',0,0,0,0,{cast:5,defines:{FADE:1}});
    on(add('hrail',0,0,0,0,{cast:0}),'tM',.95);add('bathb',3.94,0,6.38,0,{cast:0});on(add('bframe',0,0,0,0,{cast:0}),'hE');this.bath=new T.Group;this.bath.position.set(3.80,0,6.384);g.add(this.bath);this.bd=add('bdoor',0,0,0,0,{cast:1},this.bath);on(this.bd,'hE');
    on(add('fdoor',0,0,7.45,PI/2,{cast:0}),'hW');on(add('hpics5',3.799,0,7.85,-PI/2,{cast:0}),'hE');
    add('bench5',2.925,0,8.45,PI,{cast:0});
    // what came up the stairs with her
    this.bags=[add('trunk5',3.53,0,7.58,-PI/2,{cast:0}),add('case5',2.02+.06,0,8.02,.35,{cast:0})];this.cat=add('cat5',3.55,.355,7.56,-1.9,{cast:0});
    this.slip=add('slip5',2,0,1,0,{cast:0});this.slip.visible=false;this.feet=[add('slip1',0,0,0,0,{cast:0}),add('slip1',0,0,0,0,{cast:0})];for(const m of this.feet)m.visible=false;
    this.lump=make(P.lump5,{cast:0});this.lump.visible=false;g.add(this.lump);
    this.globe=new T.Group;this.globe.position.set(1.9,2.72,4.0);g.add(this.globe);this.shade=add('klamp',0,0,0,0,{cast:0},this.globe);
    this.globe2=new T.Group;this.globe2.position.set(1.9,2.72,7.4);g.add(this.globe2);this.shade2=add('klamp',0,0,0,0,{cast:0},this.globe2);
    if(C)for(const k in C)if(k!=='_'&&k!=='feluc'){const m=make(C[k],{defines:k==='near'?{CITY:1,NEAR:1}:k==='river'?{CITY:1,RIVER:1}:{CITY:1},cast:0});g.add(m);this['c_'+k]=m}
    this.sails=[];if(C?.feluc)for(const[x,z,s,v]of[[-14,-27,1.15,.34],[11,-36,1.25,-.26],[27,-22.5,1.0,.30],[-34,-47,1.3,.22],[2,-54,1.2,-.2]]){const m=make(C.feluc,{defines:{CITY:1},cast:0});m.position.set(x,YS-1.9,z);m.scale.setScalar(s);m.rotation.y=v<0?PI-.12:.12;g.add(m);this.sails.push({m,x,z,v,s})}
    this.t=0;this.sway=0;this.door(0)}
  door(k){this.bk=k;this.bath.rotation.y=k*1.35}
  update(dt,cam,t){
    const c=cam.position,want={tN:c.z<-.2,tW:c.x<-.2,tE:c.x>4,tM:c.z>6.1,hW:c.x<-.2,hE:c.x>4,hS:c.z>8.9};
    for(const n in this.walls){const w=this.walls[n];w.to=want[n]?.115:2.72;w.cut+=(w.to-w.cut)*(1-Math.exp(-dt*7));w.m.u.uCut.value=w.cut}
    for(const[m,n,h]of this.deco)m.visible=this.walls[n].cut>h;const a=this.walls.tM.cut;this.arch.visible=a>.3;this.arch.u.uCut.value=a+.006;
    this.t+=dt;this.sway*=Math.exp(-dt*.7);for(const[g,p]of[[this.globe,0],[this.globe2,1.7]]){g.rotation.z=Math.sin(this.t*2.1+p)*(.007+this.sway*.06);g.rotation.x=Math.cos(this.t*1.9+p)*(.006+this.sway*.03)}
    for(const[i,b]of this.sails.entries()){b.x+=b.v*dt;if(Math.abs(b.x)>62)b.x=-Math.sign(b.v)*60;b.m.position.set(b.x,YS-1.9+Math.sin(this.t*.7+i)*.05,b.z);b.m.rotation.x=(.05+.025*Math.sin(this.t*.5+i*2))*(b.v<0?-1:1);b.m.rotation.z=Math.sin(this.t*.8+i)*.012}}
}
const F=o=>({defines:{FADE:1},...o});
class Pc extends Piece{constructor(P,kind,id,...parts){super(P,id||kind);this.kind=kind;for(const n of parts)this.add(n,0,0,0,0,F());this.cast(7)}
  cast(b){for(const p of this.parts)p.cast=p.nc?0:b} step(dt){this.move?.(dt)}}
export const simple=(P,kind,part,id)=>new Pc(P,kind,id,part);
export class Bed extends Pc{constructor(P){super(P,'bed','bed','bed5','cov5');this.parts[1].nc=1;this.led=this.add('led5',0,0,0,0,F());this.led.nc=1;this.squash=this.sqV=0;this.on=0;this.k=0;this.led.u.uGlow.value.set(0,0);this.cast(7)}
  pose(){const q=this.squash;this.g.scale.set(1+q*.04,1-q*.14,1+q*.02)}
  move(dt){this.k+=(this.on-this.k)*(1-Math.exp(-5*dt));this.led.u.uGlow.value.set(0,this.k)}}
// half of it stays, half of it slides; it opens by itself for whoever comes near
export class Glass extends Pc{constructor(P){super(P,'glass','glass','glass5');this.leaf=this.add('gleaf5',0,0,0,0,F());this.pa=this.add('gpane5',0,0,0,0,F());this.pb=this.add('mpane5',0,0,0,0,F());for(const p of[this.pa,this.pb]){p.nc=1;p.glass=1;p.u.uFade.value=.16}this.open=0;this.ot=0;this.cast(7)}
  move(dt){this.open+=(this.ot-this.open)*(1-Math.exp(-dt*5));this.leaf.position.x=this.pb.position.x=-.85*this.open}}
export class TV extends Pc{constructor(P){super(P,'tv','tv','tv5');this.scr=this.add('tvs5',0,0,0,0,F());this.scr.nc=1;this.on=0;this.k=0;this.scr.u.uGlow.value.set(0,0);this.cast(7)}
  move(dt){this.k+=(this.on-this.k)*(1-Math.exp(-7*dt));this.scr.visible=this.k>.02;const t=performance.now()/1000;this.scr.u.uGlow.value.set(0,this.k*(.42+.10*Math.sin(t*3.1)*Math.sin(t*1.3)+.05*Math.sin(t*11)))}}
export class Rug extends Pc{constructor(P){super(P,'rug','rug');this.light=1;this.m=this.add('rug5',0,0,0,0,{defines:{ROLL:1},noCull:true});this.roll=1;this.pose()}
  pose(){this.m.u.uRoll.value=this.roll}}
// it lies on the floor until somebody hangs it: hand height, and firm
export class Rail extends Pc{constructor(P,id){super(P,'rail',id);this.light=1;this.m=this.add('rail5');this.h=0;this.on=0}
  move(dt){const to=this.held?0:this.on?.90:.022;this.h+=(to-this.h)*(1-Math.exp(-dt*(this.on?11:16)));this.m.position.y=this.h;this.m.rotation.x=this.on||this.held?0:0}}
// her steps, in chalk: pale where there is something to hold, red and shaking where there is not
export class Steps{constructor(S){const N=this.N=64,g=new T.BufferGeometry,ps=new Float32Array(N*12),ix=[];for(let i=0;i<N;i++){ps.set([-1,0,-1,1,0,-1,1,0,1,-1,0,1],i*12);ix.push(...[0,3,2,0,2,1].map(k=>k+i*4))}g.setAttribute('position',new T.BufferAttribute(ps,3));g.setIndex(ix);this.a=new T.BufferAttribute(new Float32Array(N*16),4);this.b=new T.BufferAttribute(new Float32Array(N*16),4);g.setAttribute('a0',this.a);g.setAttribute('b0',this.b);g.setDrawRange(0,0);this.geo=g;
    this.u={time:{value:0},lit:{value:1},al:{value:0}};const mk=gh=>new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:!gh,uniforms:{...this.u,ghost:{value:gh?.22:1}},vertexShader:`attribute vec4 a0,b0;varying vec2 p;varying vec4 b;uniform float time;void main(){p=position.xz*vec2(.075,.145);b=b0;float s=sin(time*17.+a0.x*9.)*.10*b0.x+a0.w;float c=cos(s),q=sin(s);vec2 w=vec2(p.x*b0.z*c+p.y*q,-p.x*b0.z*q+p.y*c)*(1.12+.25*b0.w+b0.x*(.22+.10*sin(time*6.)));gl_Position=projectionMatrix*viewMatrix*vec4(a0.x+w.x,a0.y,a0.z+w.y,1.);}`,
      fragmentShader:`precision highp float;varying vec2 p;varying vec4 b;uniform float lit,al,ghost;float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);vec4 v=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5);return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);}
      float e(vec2 q,vec2 r){return (length(q/r)-1.)*min(r.x,r.y);}
      void main(){float d=min(e(p-vec2(.004,.045),vec2(.044,.066)),e(p-vec2(-.002,-.062),vec2(.033,.045)));d=min(d,max(abs(p.x)-.026+.004*sin(p.y*30.),abs(p.y+.015)-.05));float g=n(p*230.)*.6+n(p*90.+7.)*.55;float w=fwidth(d)+.001;float ln=smoothstep(.0055+w,.002,abs(d+.004));float in_=smoothstep(w,-w,d+.006);float band=smoothstep(.004+w,.001,abs(p.y-.012-.25*p.x*p.x*20.))*in_;
      float k=max(ln,band)*smoothstep(.20,.55,g)+in_*(.30+.25*g)*mix(.75,1.,b.x)+in_*b.w*.8;float day=smoothstep(.55,1.2,lit);k=mix(k,clamp(k*1.35+in_*.25,0.,1.),max(day,b.x));vec3 c=mix(mix(vec3(.97,.96,.90),vec3(.36,.20,.58),day),vec3(.90,.09,.05),b.x);c=mix(c,vec3(1.,.80,.42),b.w*(1.-b.x));float L=mix(mix(lit,1.,day),1.9,b.w);gl_FragColor=vec4(c*L,clamp(k,0.,1.)*al*b.y*ghost);}`});
    this.g=new T.Group;[mk(0),mk(1)].map((m,i)=>{const q=new T.Mesh(g,m);q.frustumCulled=false;q.renderOrder=46+i;this.g.add(q)});S.add(this.g);this.n=0;this.glow=new Float32Array(N);this.at=0}
  // one foot after the other along the way
  set(pts){const q=[];if(pts&&pts.length>2){let L=0,side=1,next=.16;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=Math.hypot(b.x-a.x,b.z-a.z);while(next<=L+l){const u=(next-L)/l,i0=Math.max(0,i-3),i1=Math.min(pts.length-1,i+3),A=pts[i0],B=pts[i1],d=Math.hypot(B.x-A.x,B.z-A.z)||1,dx=(B.x-A.x)/d,dz=(B.z-A.z)/d;q.push({x:a.x+(b.x-a.x)*u+dz*.062*side,z:a.z+(b.z-a.z)*u-dx*.062*side,y:Math.atan2(dx,dz),s:side,bad:b.h&&!b.rug?0:1,d:next});side=-side;next+=.27}L+=l}}
    this.q=q.slice(0,this.N);this.n=this.q.length;this.at=0}
  update(dt,t,show,lit){this.at+=dt;this.u.time.value=t;this.u.lit.value=lit;this.u.al.value+=((show?1:0)-this.u.al.value)*(1-Math.exp(-dt*9));this.g.visible=this.u.al.value>.02&&this.n>0;for(let i=0;i<this.n;i++){const s=this.q[i],k=ease((this.at-i*.022)/.16);this.glow[i]=Math.max(0,this.glow[i]-dt*.16);for(let v=i*4;v<i*4+4;v++){this.a.setXYZW(v,s.x,.013+(s.bad?.0005:0),s.z,s.y);this.b.setXYZW(v,s.bad,k,s.s,this.glow[i])}}this.a.needsUpdate=this.b.needsUpdate=true;this.geo.setDrawRange(0,this.n*6)}
  light(d){for(let i=0;i<this.n;i++)if(Math.abs(this.q[i].d-d)<.16)this.glow[i]=1}
}
