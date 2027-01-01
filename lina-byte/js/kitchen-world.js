// The second floor: a kitchen of two metres by two, a hall, and stairs full of people waiting for breakfast.
import {T,G,make} from './engine.js';
import {Piece} from './beds.js';
import {HANG} from './kitchen-rules.js';
const V3=T.Vector3,PI=Math.PI;
export const COL={mama:new V3(.72,.27,.36),baba:new V3(.24,.42,.60),karim:new V3(.20,.56,.42),nour:new V3(.93,.52,.60),byte:new V3(.31,.76,.84)};
// dawn to school. t, elevation, azimuth, sun, window sky, ambient up, ambient down, hall, out sky, out ground, haze, zenith
const KEYS=[
 [0,  -9,-27,[0,0,0],[.30,.44,.98],[.100,.112,.185],[.072,.070,.105],[.115,.100,.120],[.10,.14,.28],[.065,.065,.115],[.20,.25,.44],[.05,.085,.235]],
 [.20,-3,-27,[0,0,0],[.78,.76,1.08],[.20,.195,.25],[.13,.115,.135],[.195,.165,.170],[.26,.27,.43],[.17,.145,.18],[.66,.45,.49],[.19,.25,.49]],
 [.34, 4,-25,[3.0,1.05,.42],[1.75,1.35,1.25],[.37,.295,.275],[.25,.18,.15],[.33,.245,.215],[.42,.38,.46],[.30,.22,.20],[1.0,.62,.45],[.31,.39,.62]],
 [.58,11,-21,[5.3,2.8,1.25],[2.7,2.30,1.95],[.57,.465,.36],[.41,.295,.19],[.49,.38,.28],[.54,.55,.62],[.42,.33,.25],[1.0,.80,.58],[.39,.53,.74]],
 [.82,18,-16,[5.3,3.75,2.2],[3.0,3.05,2.95],[.67,.595,.475],[.48,.375,.255],[.58,.485,.375],[.60,.69,.80],[.42,.36,.28],[.93,.89,.77],[.39,.59,.79]],
 [1,  24,-11,[5.1,4.1,2.9],[3.1,3.5,3.8],[.71,.65,.54],[.48,.40,.29],[.61,.53,.42],[.62,.75,.88],[.40,.36,.30],[.80,.86,.84],[.38,.60,.80]],
 [2,  30,-6, [5.0,4.15,3.05],[3.1,3.5,3.9],[.71,.65,.55],[.48,.40,.29],[.61,.53,.42],[.62,.76,.90],[.40,.36,.30],[.80,.87,.86],[.38,.60,.80]]];
export const SITE={win:[.62,1.38,1.08,2.08],flat:[3,4.72,2.06,2.06],bulb:[1.15,2.45,3.5],lampHall:1,keys:KEYS,lit:t=>1-T.MathUtils.smoothstep(t,.10,.55),ob:[[-.14,-.3,-.14],[3.14,2.72,4.86],[9,9,9],[9.1,9.1,9.1],[9,9,9],[9.1,9.1,9.1],[9,9,9],[9.1,9.1,9.1]]};
export const LAMP=new V3(1,2.10,1.02);
export class World{
  constructor(P,C){
    this.P=P;const g=this.g=new T.Group;this.walls={};
    const add=this.add=(n,x=0,y=0,z=0,ry=0,o={},to=g)=>{const m=make(P[n],o);m.position.set(x,y,z);m.rotation.y=ry;to.add(m);return m};
    for(const n of['kN','kW','kE','kM','hW','hS','hE','stB']){const w=add(n,0,0,0,0,{defines:{SHELL:1,KIT:1},cast:n==='kM'||n==='kE'||n==='stB'?7:n==='kN'||n==='kW'?5:1});w.u.uCut.value=2.72;this.walls[n]={m:w,cut:2.72,to:2.72}}
    add('stA',0,0,0,0,{defines:{SHELL:1,KIT:1},cast:7}).u.uCut.value=9;add('kfloors',0,0,0,0,{cast:1});
    const roof=make(P.kfloors,{cast:1});roof.position.set(0,2.72+.34,0);roof.M.m.visible=false;roof.M.dm.visible=true;g.add(roof);
    add('ksash',0,0,0,0,{cast:1});this.frame=add('kdframe',0,0,0,0,{cast:5,defines:{FADE:1}});
    // the window is thrown open, both leaves, and the radio sits in it
    add('kleaf',.645,1.10,-.125,2.25,{cast:1});const l=add('kleaf',1.355,1.10,-.125,-2.25,{cast:1,side:T.DoubleSide});l.scale.x=-1;
    add('radio',.80,1.08,-.035,.22,{cast:3});add('basil',1.26,1.08,-.06,1.1,{cast:3}).scale.setScalar(.62);
    add('tap',0,0,0,0,{cast:4});
    this.deco=[];const on=(m,w)=>{this.deco.push([m,w]);return m};
    on(add('garlic',.004,2.08,.62,PI/2,{cast:4}),'kW');on(add('onions',.004,2.10,.94,PI/2,{cast:4}),'kW');
    on(add('kclock',.30,2.26,.012,0,{cast:0}),'kN');this.hands=[0,1].map(i=>{const h=add('khand',.30,2.26,.045+.004*i,0,{cast:0});h.scale.set(i?.8:1.1,i?1.05:.72,1);return on(h,'kN')});
    // the hall
    on(add('meter',.002,1.55,2.52,PI/2,{cast:0}),'hW');on(add('bagh',.004,1.62,3.45,PI/2,{cast:0}),'hW');on(add('climb',2.996,0,2.72,-PI/2,{cast:0}),'hE');this.rail=on(add('hrail',0,0,0,0,{cast:0}),'hE');
    add('kmat',1.10,0,2.42,0,{cast:0});add('shoes',2.44,0,4.58,PI,{cast:0});add('scoot',2.05,0,4.60,.06,{cast:0});
    // the lamp over the table that isn't there yet
    this.bulb=new T.Group;this.bulb.position.copy(LAMP).setY(0);g.add(this.bulb);this.shade=add('klamp',0,2.72,0,0,{cast:0,side:T.DoubleSide},this.bulb);
    // the door, and the rail it can hang from
    this.door=new T.Group;g.add(this.door);this.leaf=add('kdoor',0,0,0,0,{cast:7,defines:{FADE:1}},this.door);this.leafs=[this.leaf];
    this.track=add('track',0,0,0,0,{cast:1,defines:{FADE:1}});this.wheels=[-.62,-.16].map(x=>add('wheel',x,2.04+.045,0,0,{cast:0,defines:{FADE:1}},this.door));
    this.a=0;this.rk=0;this.slid=0;this.sway=0;this.t=0;
    if(C)for(const k in C)if(k!=='_'){const m=make(C[k],{defines:k==='near'?{CITY:1,NEAR:1}:{CITY:1},cast:0});g.add(m);this['c_'+k]=m}
    if(this.c_ful)this.c_ful.position.set(-3.6,0,-1.15);this.busX(-60);
    this.pose()}
  busX(x){if(this.c_bus){this.c_bus.position.set(x,-7.1,-3.25);this.c_bus.visible=x>-45}}
  // a: how far the door has swung; rk: 0 on its hinges, 1 hanging from the rail; slid: 0 over the opening, 1 beside it
  pose(){const r=this.rk,d=this.door,lift=Math.sin(Math.min(1,r*1.6)*PI)*.05;d.position.set(1.5-(.715)*this.slid*Math.min(1,r),.006*r+lift,2+(.169)*r);d.rotation.y=-this.a*(1-r);for(const w of this.wheels){w.visible=r>.5;w.scale.setScalar(Math.max(.01,Math.min(1,(r-.5)*2.5)));w.rotation.z=this.slid*9}const k=Math.min(1,Math.max(0,r*2));this.track.visible=k>.02;this.track.scale.x=Math.max(.01,k);this.track.position.x=.74*(1-k)}
  update(dt,cam,t){
    const c=cam.position,want={kN:c.z<-.2,kW:c.x<-.2,kE:c.x>2.3,stB:c.x>2.3&&c.z<3.2,kM:c.z>2,hW:c.x<-.2,hS:c.z>4.6,hE:c.x>3.2};
    for(const n in this.walls){const w=this.walls[n];w.to=want[n]?(n==='stB'?1.37:.115):2.72;w.cut+=(w.to-w.cut)*(1-Math.exp(-dt*7));w.m.u.uCut.value=w.cut}
    for(const[m,n]of this.deco)m.visible=this.walls[n].cut>2.1;
    const h=5+Math.min(2,t*2);this.hands[0].rotation.z=-h/12*6.283;this.hands[1].rotation.z=-(h%1)*6.283;
    this.t+=dt;this.sway*=Math.exp(-dt*.7);this.bulb.rotation.z=Math.sin(this.t*2.3)*(.012+this.sway*.1);this.bulb.rotation.x=Math.cos(this.t*1.9)*(.010+this.sway*.06);this.pose()}
}
const F=o=>({defines:{FADE:1},...o});
class Kit extends Piece{constructor(P,kind){super(P,kind);this.kind=kind;this.open=0;this.ot=0}
  cast(b){for(const p of this.parts)p.cast=p.nc?0:b}
  step(dt){this.open+=(this.ot-this.open)*(1-Math.exp(-dt*6));this.move?.(dt)}}
export class Fridge extends Kit{constructor(P){super(P,'fridge');this.snd='hum';this.hinge=1;this.key2=1;this.add('fridge',0,0,0,0,F());this.d=this.add('fdoor',0,0,.262,0,F({side:T.DoubleSide}));this.f=this.add('ftop',0,0,.262,0,F({side:T.DoubleSide}));this.cast(7);this.move()}
  move(){const s=this.hinge>0?-1:1;for(const m of[this.d,this.f]){m.position.x=-s*.325;m.scale.x=s}this.d.rotation.y=-s*this.open*1.62;this.f.rotation.y=-s*this.open*(this.top||0)*1.2}}
export class Cooker extends Kit{constructor(P){super(P,'cooker');this.add('cooker');this.d=this.add('odoor',0,.165,.262);this.fl=[[-.14,.10],[.14,-.13]].map(([x,z])=>{const m=this.add('flame',x,.905,z);m.nc=1;m.u.uGlow.value.set(0,1);m.visible=false;return m});this.pan=this.add('pan',-.14,.935,.10,.5);this.fire=0;this.cast(7);this.g.scale.set(.933,1,.933)}
  move(dt){this.d.rotation.x=this.open*1.45;for(const[i,m]of this.fl.entries()){m.visible=this.fire>.05&&(i===0||this.fire>1);m.scale.set(1,.85+.3*Math.random(),1)}}}
export class Sink extends Kit{constructor(P){super(P,'sink');this.add('sink');this.cast(7)}}
export class Count extends Kit{constructor(P){super(P,'count');this.add('count');this.b=new T.Group;this.g.add(this.b);this.add('board',0,0,0,0,{},this.b);this.br=this.add('brek',0,.0235,-.115,0,{},this.b);this.b.position.set(0,.838,.25);this.cast(7);this.g.scale.x=.917;this.move()}
  move(){this.b.position.z=.252+.438*this.open;this.br.visible=this.open>.55;const k=Math.min(1,Math.max(0,(this.open-.55)*2.6));this.br.scale.setScalar(Math.max(.01,k))}}
export class Gas extends Kit{constructor(P){super(P,'gas');this.snd='clank';this.add('gas');this.cast(7);this.g.scale.set(.933,1,.933)}}
export class Cup extends Kit{constructor(P){super(P,'cup');this.up=0;this.lift=new T.Group;this.g.add(this.lift);this.add('cup',0,0,0,0,{},this.lift);this.a=this.add('cdoor',-.30,0,.148,0,{},this.lift);this.b=this.add('cdoor',.30,0,.148,0,{side:T.DoubleSide},this.lift);this.b.scale.x=-1;this.cast(7)}
  pose(u,air=0){this.u=u;this.lift.position.y=HANG*u+air}
  move(){this.a.rotation.y=-this.open*1.9;this.b.rotation.y=this.open*1.9}}
export class Stool extends Kit{constructor(P){super(P,'stool');this.light=1;this.add('stool');this.cast(7)}}
// a soft tube through a few points
function tube(P,n=30,r=.0125,k=7){const at=u=>{const s=u*(P.length-1),i=Math.min(P.length-2,s|0),t=s-i,p=j=>P[Math.max(0,Math.min(P.length-1,j))],o=new V3;for(const c of['x','y','z']){const a=p(i-1)[c],b=p(i)[c],d=p(i+1)[c],e=p(i+2)[c];o[c]=.5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t*t*t)}return o};
  const v=[],N=[],x=[];for(let i=0;i<=n;i++){const c=at(i/n),d=at(Math.min(1,i/n+.01)).sub(at(Math.max(0,i/n-.01))).normalize(),s=new V3(0,1,0).cross(d);if(s.lengthSq()<1e-4)s.set(1,0,0);s.normalize();const w=d.clone().cross(s);for(let j=0;j<k;j++){const a=j/k*2*PI,q=s.clone().multiplyScalar(Math.cos(a)).addScaledVector(w,Math.sin(a));N.push(q.x,q.y,q.z);v.push(c.x+q.x*r,c.y+q.y*r,c.z+q.z*r);if(i<n){const A=i*k+j,B=i*k+(j+1)%k;x.push(A,B,A+k,B,B+k,A+k)}}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));g.setIndex(x);return g}
// the rubber hose from the bottle to the cooker
export class Hose{constructor(S){this.m=new T.Mesh(tube([new V3,new V3(.1,0,0)]),new T.ShaderMaterial({uniforms:{a:G.ambUp,b:G.skyCol,l:G.lampCol},vertexShader:'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;varying vec3 n;uniform vec3 a,b,l;void main(){float k=.45+.55*n.y+.25*n.x;gl_FragColor=vec4(vec3(.58,.11,.035)*(a*1.1+b*.10+l*.16)*(k+.25)+a*.10*pow(max(0.,n.y),12.),1.);}'}));this.m.visible=false;S.add(this.m);this.k=0}
  set(a,b){const m=a.clone().lerp(b,.5);m.y=.035;const q=a.clone().lerp(m,.55);q.y=.20;const w=b.clone().lerp(m,.5);w.y=.10;this.m.geometry.dispose();this.m.geometry=tube([a,q,m,w,b])}
  close(){this.m.geometry.dispose();this.m.material.dispose()}}
