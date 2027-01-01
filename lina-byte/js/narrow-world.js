// The third floor: a bedroom one metre and a half wide, an L-shaped house, and the rain.
import {T,G,make} from './engine.js';
import {Piece} from './beds.js';
import {COL as BOYS} from './world.js';
import {RISE} from './narrow-rules.js';
const V3=T.Vector3,PI=Math.PI,sm=T.MathUtils.smoothstep;
export const COL={omar:new V3(.29,.55,.49),...BOYS};
// a storm, then the sky opens. t, elevation, azimuth, sun, window sky, ambient up, ambient down, hall, out sky, out ground, haze, zenith
const KEYS=[
 [0,  -6,-4,[0,0,0],[1.55,1.82,2.30],[.43,.445,.50],[.31,.285,.27],[.45,.405,.395],[.36,.42,.52],[.21,.22,.25],[.47,.53,.61],[.28,.35,.46]],
 [.42,-6,-4,[0,0,0],[1.05,1.32,1.95],[.33,.345,.43],[.25,.23,.23],[.38,.335,.325],[.27,.32,.43],[.16,.165,.20],[.37,.42,.52],[.20,.26,.38]],
 [.75, 8,-4,[0,0,0],[1.70,1.86,2.15],[.43,.44,.48],[.31,.28,.26],[.45,.40,.385],[.38,.43,.52],[.23,.23,.25],[.55,.58,.62],[.31,.38,.48]],
 [1,  22,-4,[.15,.11,.07],[2.3,2.2,2.1],[.53,.50,.46],[.39,.33,.27],[.53,.455,.40],[.50,.51,.54],[.32,.29,.26],[.78,.70,.60],[.36,.44,.56]],
 [1.3,27,-3,[5.4,3.9,2.1],[3.2,3.0,2.6],[.66,.58,.46],[.50,.39,.27],[.60,.50,.39],[.45,.51,.62],[.34,.28,.22],[.72,.64,.63],[.13,.28,.54]],
 [2,  27,-3,[5.4,3.9,2.1],[3.2,3.0,2.6],[.66,.58,.46],[.50,.39,.27],[.60,.50,.39],[.45,.51,.62],[.34,.28,.22],[.72,.64,.63],[.13,.28,.54]]];
const F_=[9,9,9],F2=[9.1,9.1,9.1];
export const SITE={win:[.38,1.12,1.02,2.14],flat:[3,6.72,4.06,99],not:[1.639,3.981],bulb:[1.9,2.35,5.4],lampHall:.30,keys:KEYS,lit:t=>1-sm(t,.85,1.25)*.75,ob:[[-.14,-.3,-.14],[1.64,2.72,4.12],[-.14,-.3,3.98],[3.14,2.72,6.86],F_,F2,F_,F2]};
export const LAMP=new V3(.76,2.22,3.66);
// streaks of rain round the house, never inside it, and rings where they land
class Rain{
  constructor(n=1500){const g=this.g=new T.Group,U=this.u={time:G.time,amt:{value:1},col:G.haze};
    const quad=(N,f,idx)=>{const a=new Float32Array(N*16),b=new Float32Array(N*8),x=[];for(let i=0;i<N;i++){const s=[Math.random(),Math.random(),Math.random(),Math.random()];for(let k=0;k<4;k++){a.set(s,i*16+k*4);b.set([k&1?1:-1,k>>1],i*8+k*2)}const o=i*4;x.push(o,o+1,o+3,o,o+3,o+2)}const q=new T.BufferGeometry;q.setAttribute('position',new T.BufferAttribute(new Float32Array(N*12),3));q.setAttribute('s',new T.BufferAttribute(a,4));q.setAttribute('c',new T.BufferAttribute(b,2));q.setIndex(x);return q};
    const IN='bool inside(vec3 p){return p.y>-.30&&p.y<3.&&p.z>-.16&&p.z<6.88&&p.x>-.16&&p.x<(p.z<3.96?1.66:3.16);}';
    const A=new T.Mesh(quad(n),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,vertexShader:`attribute vec4 s;attribute vec2 c;uniform float time,amt;varying float a;varying vec2 q;${IN}
      void main(){float v=8.5+2.*s.w,h=17.;vec3 p=vec3(mix(-8.5,10.,s.x),7.5-mod(s.y*h+time*v,h),mix(-9.,10.,s.z));p.x+=p.y*-.07;float L=.34+.20*s.w;vec3 d=normalize(vec3(-.07,1.,.02));vec3 e=normalize(cross(d,cameraPosition-p));float D=distance(cameraPosition,p);vec3 w=p+d*c.y*L+e*c.x*(.0022+.00075*D);q=c;a=step(s.w*.97+.01,amt)*(inside(p)||inside(p+d*L)?0.:1.)*smoothstep(1.6,4.,D)*.42;gl_Position=a>0.?projectionMatrix*viewMatrix*vec4(w,1.):vec4(2.,2.,2.,1.);}`,
      fragmentShader:'precision highp float;varying float a;varying vec2 q;uniform vec3 col;void main(){gl_FragColor=vec4(col*1.25+.10,a*smoothstep(0.,.5,q.y)*(1.-q.y*.35)*(1.-q.x*q.x*.7));}'}));
    const B=new T.Mesh(quad(150),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,vertexShader:`attribute vec4 s;attribute vec2 c;uniform float time,amt;varying float k,a;varying vec2 q;
      void main(){float t=time*(1.3+.5*s.w)+s.w*9.,i=floor(t);k=fract(t);vec2 r=fract(s.xz+vec2(.618,.382)*i);bool sill=s.y<.18;vec3 p=sill?vec3(mix(.35,1.15,r.x),1.022,mix(-.20,-.13,r.y)):vec3(mix(1.76,4.8,r.x),-2.128,mix(.1,3.9,r.y));q=vec2(c.x,c.y*2.-1.);float R=(sill?.022:.075)*(.25+k);p.xz+=q*R;a=step(s.w,amt)*(1.-k);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:'precision highp float;varying float k,a;varying vec2 q;uniform vec3 col;void main(){float r=length(q);gl_FragColor=vec4(col*1.3+.1,a*.55*smoothstep(.62,.85,r)*smoothstep(1.,.9,r));}'}));
    // water running down the two panes
    const wg=new T.BufferGeometry;wg.setAttribute('position',new T.BufferAttribute(new Float32Array([.42,1.06,-.066,1.08,1.06,-.066,1.08,2.09,-.066,.42,2.09,-.066]),3));wg.setIndex([0,1,2,0,2,3]);
    const W=new T.Mesh(wg,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:`precision highp float;varying vec3 w;uniform float time,amt;uniform vec3 col;float h(float n){return fract(sin(n*91.7)*4375.5);}
      void main(){float o=0.;for(int j=0;j<2;j++){float S=j==0?30.:17.,c=floor(w.x*S),f=fract(w.x*S)-.5,r=h(c+float(j)*37.);float y=w.y*1.1+time*(.10+.22*r)+r*9.;float d=fract(y),wob=.22*sin(w.y*23.+r*40.);float w2=mix(.05,.20,smoothstep(.88,1.,d));o+=smoothstep(w2+.07,w2,abs(f-wob))*smoothstep(.12,1.,d)*step(d,.985)*step(r,.72);}float b=h(floor(w.x*70.)+floor(w.y*62.)*13.);vec2 e=fract(w.xy*vec2(70.,62.))-.5;o+=.5*step(.80,b)*smoothstep(.32*b,.1,length(e));gl_FragColor=vec4(col*1.5+.15,clamp(o,0.,1.)*.30*amt+.05);}`}));
    for(const m of[A,B,W]){m.frustumCulled=false;m.renderOrder=40;g.add(m)}this.n=n}
  set(v){this.u.amt.value=v;this.g.children[0].visible=this.g.children[1].visible=v>.01}}
// seven colours over the wet roofs
class Bow{constructor(){const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);this.a={value:0};this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{a:this.a},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;varying vec2 q;uniform float a;vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}void main(){float r=length(q);float k=(r-.84)/.11;float i=smoothstep(0.,.25,k)*smoothstep(1.,.75,k);vec3 c=hue((1.-k)*.76)*i*.75+vec3(.10)*smoothstep(.86,.6,r)*.35;float s=(r-1.02)/.05;gl_FragColor=vec4(c*a*smoothstep(0.,.30,q.y),1.);}'}));this.m.frustumCulled=false;this.m.renderOrder=98;this.m.visible=false}
  set(v){this.a.value=v;this.m.visible=v>.01}}
export class World{
  constructor(P,C){
    this.P=P;const g=this.g=new T.Group;this.walls={};
    const add=this.add=(n,x=0,y=0,z=0,ry=0,o={},to=g)=>{const m=make(P[n],o);m.position.set(x,y,z);m.rotation.y=ry;to.add(m);return m};
    for(const n of['nN','nW','nE','nM','mW','mE','mS']){const w=add(n,0,0,0,0,{defines:{SHELL:1,NAR:1},cast:n==='nM'||n==='nE'?7:n==='nN'||n==='nW'?5:1});w.u.uCut.value=2.72;this.walls[n]={m:w,cut:2.72,to:2.72}}
    add('nfloors',0,0,0,0,{cast:1});const roof=make(P.nfloors,{cast:1});roof.position.set(0,2.72+.34,0);roof.M.m.visible=false;roof.M.dm.visible=true;g.add(roof);
    add('nsash',0,0,0,0,{cast:1});this.frame=add('ndframe',0,0,0,0,{cast:5,defines:{FADE:1}});this.door=add('ndoor',1.19,0,4.12,0,{cast:5,defines:{FADE:1}});
    this.deco=[];const on=(m,w)=>{this.deco.push([m,w]);return m};
    on(add('posters',1.499,0,2.05,-PI/2,{cast:0}),'nE');on(add('posters',.001,0,2.05,PI/2,{cast:0}),'nW');
    on(add('coats',2.52,1.72,4.121,0,{cast:0}),'nM').scale.setScalar(.72);on(add('nclock',2.998,1.95,5.42,-PI/2,{cast:0}),'mE');this.hands=[0,1].map(i=>{const h=add('khand',2.960-.004*i,1.95,5.42,-PI/2,{cast:0});h.scale.set(i?.75:1.05,i?.92:.64,1);return on(h,'mE')});
    add('umbo',.36,0,6.36,.5,{cast:0}).scale.setScalar(.72);add('puddle',.40,0,6.30,0,{cast:0}).scale.set(1.15,1,1.15);add('boots',1.28,0,6.60,PI,{cast:0}).scale.setScalar(.80);
    add('basil',.48,1.02,-.065,.5,{cast:0}).scale.setScalar(.50);this.seats=[0,1,2,3].map(i=>add('seat'+i,0,0,0,-PI/2+[.10,-.2,0,.12][i],{cast:0}));
    this.globe=new T.Group;this.globe.position.set(LAMP.x,2.72,LAMP.z);g.add(this.globe);this.shade=add('nbulb',0,0,0,0,{cast:0},this.globe);
    if(C)for(const k in C)if(k!=='_'){const m=make(C[k],{defines:k==='near'?{CITY:1,NEAR:1}:{CITY:1},cast:0});g.add(m);this['c_'+k]=m}
    this.rain=new Rain;g.add(this.rain.g);this.bow=new Bow;g.add(this.bow.m);this.bow.m.position.set(22,-6,-70);this.bow.m.scale.set(27,27,1);
    this.t=0;this.sway=0;this.flash=0;this.wet=1}
  update(dt,cam,t){
    const c=cam.position,want={nN:c.z<-.2,nW:c.x<-.2,nE:c.x>1.7,nM:c.z>4.1,mW:c.x<-.2,mS:c.z>6.5,mE:c.x>3.2};
    for(const n in this.walls){const w=this.walls[n];w.to=want[n]?.115:2.72;w.cut+=(w.to-w.cut)*(1-Math.exp(-dt*7));w.m.u.uCut.value=w.cut}
    for(const[m,n]of this.deco)m.visible=this.walls[n].cut>2.1;
    const h=3.5+Math.min(2,t*1.4);this.hands[0].rotation.set(0,-PI/2,0);this.hands[1].rotation.set(0,-PI/2,0);this.hands[0].rotateZ(-h/12*6.283);this.hands[1].rotateZ(-(h%1)*6.283);
    this.t+=dt;this.sway*=Math.exp(-dt*.7);this.globe.rotation.z=Math.sin(this.t*2.1)*(.010+this.sway*.09);this.globe.rotation.x=Math.cos(this.t*1.7)*(.008+this.sway*.05)}
}
const F=o=>({defines:{FADE:1},...o});
class Nar extends Piece{constructor(P,kind){super(P,kind);this.kind=kind;this.open=0;this.ot=0}
  cast(b){for(const p of this.parts)p.cast=p.nc?0:b}
  step(dt){this.open+=(this.ot-this.open)*(1-Math.exp(-dt*6));this.move?.(dt)}}
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// the bed that learns to stand on tall legs
export class Loft extends Nar{constructor(P){super(P,'bed');this.up=0;this.u=0;this.squash=this.sqV=0;this.side=1;this.lift=new T.Group;this.g.add(this.lift);this.body=this.add('bed',0,0,0,0,F(),this.lift);
    this.posts=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>({x,z,m:this.add('post',0,0,0,0,F()),f:this.add('pfoot',0,0,0,0,F())}));this.guards=[-1,1].map(s=>this.add('guard',s*.462,0,0,0,F()));this.str=[-1,1].map(s=>{const m=this.add('fairy',s*.455,0,0,0,F());m.nc=1;return m});this.glow=0;this.cast(7);this.pose(0)}
  // u: 0 on the floor .. 1 up on its legs; air: how far it is off the floor while it is carried
  pose(u,air=0,leg=1){this.u=u;const y=RISE*u,q=1-this.squash;this.lift.position.y=y+air;this.lift.scale.set(1+this.squash*.25,q,1+this.squash*.12);
    for(const p of this.posts){p.m.visible=p.f.visible=u>.02&&leg>.01;const L=Math.max(.01,(y+air+.44)*ss(.02,1,u)*(.06+.94*leg));p.m.scale.y=L;p.m.position.set(p.x*.455,y+air+.44-L,p.z*.977);p.f.position.set(p.m.position.x,y+air+.44-L,p.m.position.z)}
    const k=ss(.55,.95,u)*Math.min(1,leg*1.2);for(const[i,m]of this.guards.entries()){m.visible=k>.02;m.position.y=y+air-.5*(1-k);m.scale.y=Math.max(.02,k)}for(const m of this.str){m.visible=k>.5;m.position.y=y+air+.15}}
  move(dt=0){const on=this.up&&!this.held&&!this.drop?1:0;this.glow+=(on-this.glow)*(1-Math.exp(-dt*3));for(const[i,m]of this.str.entries())m.u.uGlow.value.set(0,this.glow*(.85+.15*Math.sin(performance.now()*.004+i*2)))}}
export class Ward extends Nar{constructor(P){super(P,'ward');this.add('ward',0,0,0,0,F());this.a=this.add('wdoor',-.450,0,.2375,0,F());this.b=this.add('wdoor',.450,0,.2375,0,F({side:T.DoubleSide}));this.b.scale.x=-1;this.cast(7)}
  move(){this.a.rotation.y=-this.open*1.55;this.b.rotation.y=this.open*1.55}}
export class Desk extends Nar{constructor(P){super(P,'desk');this.add('desk',0,0,0,0,F());this.cast(7)}}
export class Steps extends Nar{constructor(P){super(P,'steps');this.add('steps',0,0,0,0,F());const c=[COL.seif,COL.ziad,COL.omar];this.d=[];for(const s of[-1,1])for(let k=0;k<3;k++){const m=this.add('sdraw',s*.2305,.02,-.32+k*.32,s<0?PI:0,F({tint:c[k]}));m.scale.y=[1.34,.88,.42][k]/.43*.96;m.s=s;m.k=k;this.d.push(m)}this.sd=1;this.cast(7)}
  move(){for(const m of this.d)m.position.x=m.s*(.2305+(m.s===this.sd?this.open*[.10,.17,.25][m.k]:0))}}
export class Mirror extends Nar{constructor(P){super(P,'mirror');this.in=new T.Group;this.g.add(this.in);this.in.position.z=-.018;this.in.rotation.x=-.002;this.add('mirror',0,0,0,0,F(),this.in);
    const v=[0,.94,0],x=[],w=.215,n=24;for(let i=0;i<=n;i++){const a=PI*i/n;v.push(Math.cos(a)*w,1.45+Math.sin(a)*w,0)}v.push(-w,.035,0,w,.035,0);const N=n+3;for(let i=0;i<N;i++)x.push(0,1+i,1+(i+1)%N);const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3));g.setIndex(x);
    this.rt=null;this.gu={t:{value:null},k:{value:0},tm:{value:new T.Matrix4},sky:G.skyCol,amb:G.ambUp,f:{value:1}};this.glass=new T.Mesh(g,new T.ShaderMaterial({uniforms:this.gu,vertexShader:'varying vec3 p;varying vec4 r;uniform mat4 tm;void main(){p=position;vec4 w=modelMatrix*vec4(position,1.);r=tm*w;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`precision highp float;varying vec3 p;varying vec4 r;uniform sampler2D t;uniform float k,f;uniform vec3 sky,amb;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      void main(){if(f<.999&&ign(gl_FragCoord.xy)>f)discard;vec3 fake=mix(amb*.85,sky*.20+amb*.55,smoothstep(.1,1.6,p.y))*vec3(.93,1.,1.);float b=smoothstep(.05,.0,abs(p.x+p.y*.35-.55))+.6*smoothstep(.02,.0,abs(p.x+p.y*.35-.66));vec3 c=fake+b*.16*sky*.3;if(k>.01)c=mix(c,texture2D(t,r.xy/r.w).rgb*vec3(.90,.955,.935),k);gl_FragColor=vec4(c,1.);}`}));this.glass.position.z=.009;this.in.add(this.glass);this.real=0;this.cast(7)}
  // a true reflection: the flat drawn once more from behind the glass
  draw(r,cam,scene,hide){const gl=this.glass;if(this.real<.01){this.gu.k.value=0;return}const n=new V3(0,0,1).transformDirection(gl.matrixWorld),o=new V3().setFromMatrixPosition(gl.matrixWorld),e=new V3().setFromMatrixPosition(cam.matrixWorld);if(e.clone().sub(o).dot(n)<.05){this.gu.k.value=0;return}
    this.rt||=new T.WebGLRenderTarget(384,512,{type:T.HalfFloatType,samples:2,depthBuffer:true});const c=this.vc||(this.vc=new T.PerspectiveCamera),ref=v=>v.addScaledVector(n,-2*v.dot(n));const v=ref(e.clone().sub(o)).add(o),d=new V3(0,0,-1).transformDirection(cam.matrixWorld),t=ref(d).add(v),up=ref(new V3(0,1,0).transformDirection(cam.matrixWorld));
    c.position.copy(v);c.up.copy(up);c.lookAt(t);c.projectionMatrix.copy(cam.projectionMatrix);c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();
    const pl=new T.Plane().setFromNormalAndCoplanarPoint(n,o).applyMatrix4(c.matrixWorldInverse),q=new T.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),P=c.projectionMatrix.elements,u=new T.Vector4((Math.sign(q.x)+P[8])/P[0],(Math.sign(q.y)+P[9])/P[5],-1,(1+P[10])/P[14]);
    // only the part of the picture that falls on the glass
    let x0=1,x1=-1,y0=1,y1=-1;const M=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);for(const[x,y]of[[-.22,0],[.22,0],[-.22,1.68],[.22,1.68]]){const s=new V3(x,y,0).applyMatrix4(gl.matrixWorld).applyMatrix4(M);x0=Math.min(x0,s.x);x1=Math.max(x1,s.x);y0=Math.min(y0,s.y);y1=Math.max(y1,s.y)}x0=Math.max(-1.2,x0-.01);x1=Math.min(1.2,x1+.01);y0=Math.max(-1.2,y0-.01);y1=Math.min(1.2,y1+.01);if(x1-x0<.01||y1-y0<.01)return;
    q.multiplyScalar(2/q.dot(u));P[2]=q.x;P[6]=q.y;P[10]=q.z+1;P[14]=q.w;const sx=2/(x1-x0),sy=2/(y1-y0),C=new T.Matrix4().set(sx,0,0,-(x0+x1)/(x1-x0),0,sy,0,-(y0+y1)/(y1-y0),0,0,1,0,0,0,0,1);c.projectionMatrix.premultiply(C);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    this.gu.tm.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);const kv=(hide||[]).map(m=>[m,m.visible]);for(const m of hide||[])m.visible=false;gl.visible=false;r.setRenderTarget(this.rt);r.clear();r.render(scene,c);gl.visible=true;for(const[m,v]of kv)m.visible=v;this.gu.t.value=this.rt.texture;this.gu.k.value=this.real}
  close(){this.rt?.dispose();this.glass.geometry.dispose();this.glass.material.dispose()}}
export class Chair extends Nar{constructor(P){super(P,'chair');this.light=1;this.add('chair');this.cast(7)}}
