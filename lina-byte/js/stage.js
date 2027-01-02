// What every flat shares: walking, lifting, turning, placing, the clock, the eye and the way home.
import {T,G,make,drop,day,phone,solids,quality} from './engine.js';
import {Bounce} from './gi.js';
import {Doll,Byte} from './dolls.js';
import * as A from './anim.js';
import {Fun} from './fun.js';
const V3=T.Vector3,{damp,glide,ease,out,back,angle}=A,PI=Math.PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),rnd=(a,b)=>a+Math.random()*(b-a);
export {clamp,rnd};
export class Chalk{ // the line on the floor that shows where a piece will stand
  constructor(scene){const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,0,-1,1,0,-1,1,0,1,-1,0,1]),3));g.setIndex([0,3,2,0,2,1]);
    this.u={h:{value:new T.Vector2(.5,1)},col:{value:new V3(1,1,1)},a:{value:0},bad:{value:0},fr:{value:0},dash:{value:0},seed:{value:0},lit:{value:1}};
    const mat=(ghost)=>new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:!ghost,uniforms:{...this.u,ghost:{value:ghost?.13:1}},vertexShader:'varying vec2 p;uniform vec2 h;void main(){p=position.xz*(h+.12);gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,0.,p.y,1.);}',
      fragmentShader:`precision highp float;varying vec2 p;uniform vec2 h;uniform vec3 col;uniform float a,bad,fr,dash,seed,ghost,lit;
      float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);vec4 v=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5);return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);}
      float line(float d,float w,vec2 q){float g=n(q*95.+seed)*.65+n(q*210.)*.5;return smoothstep(w,w*.35,abs(d))*smoothstep(.22,.62,g);}
      void main(){vec2 w=p+(vec2(n(p*5.+seed),n(p*5.+9.+seed))-.5)*.016;vec2 q=abs(w)-h;float r=.045;vec2 e=q+r;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-r;float u=abs(w.x/h.x)>abs(w.y/h.y)?w.y:w.x;float k=line(d+.012,.013,p);k=max(k,.8*line(d+.016+(n(p*3.+seed+4.)-.5)*.03,.008,p+3.));k*=mix(1.,smoothstep(-.2,.3,sin(u*34.)),dash);
      float in_=step(d,-.012);k=max(k,in_*.10*n(p*60.+seed)*(1.-dash));float hat=line(mod(w.x+w.y,.16)-.08,.012,p*1.3)*in_;k=max(k,hat*bad*.85);
      if(fr>.5){float y=w.y-h.y;k=max(k,line(y-.055+.09*abs(w.x)/.12*.5,.010,p)*step(abs(w.x),.13)*step(.0,y+.02));}
      vec3 c=mix(vec3(.97,.95,.88)*col,vec3(.86,.25,.14),bad);gl_FragColor=vec4(c*lit,k*a*ghost);}`});
    this.g=new T.Group;this.m=[mat(0),mat(1)].map((m,i)=>{const q=new T.Mesh(g,m);q.frustumCulled=false;q.renderOrder=50+i;this.g.add(q);return q});scene.add(this.g);this.seed=0}
  set(x,y,z,yaw,w,d,o={}){this.g.position.set(x,y,z);this.g.rotation.y=yaw;this.u.h.value.set(w,d);this.ta=o.a??1;this.u.fr.value=o.front?1:0;this.u.dash.value=o.dash?1:0;this.tb=o.bad?1:0}
  update(dt,t){this.ta??=0;this.u.a.value=damp(this.u.a.value,this.ta,14,dt);this.u.bad.value=damp(this.u.bad.value,this.tb||0,18,dt);this.g.visible=this.u.a.value>.02;this.u.seed.value=Math.floor(t*6)*.7%7;this.u.lit.value=.35+1.3*Math.min(1,G.ambUp.value.x+G.skyCol.value.x*.18)}
}
export class Bits{ // cotton dust and cut paper
  constructor(P,scene,who,cols){this.sets={};const mk=(n,part,c,tint)=>{const m=make(P[part],{defines:{INST:1},count:c,tint,cast:0});m.count=c;const a=[];for(let i=0;i<c;i++)a.push({l:0,p:new V3,v:new V3,s:1,r:new V3,w:new V3});scene.add(m);this.sets[n]={m,a,i:0};this.write(this.sets[n])};
    this.M=new T.Matrix4;this.Q=new T.Quaternion;this.E=new T.Euler;this.S=new V3;mk('dust','puff',36,new V3(1,1,1));for(const k of who)mk(k,'paper',26,cols[k]);mk('plain','paper',26,new V3(.95,.9,.8))}
  add(n,x,y,z,vx,vy,vz,life,s){const S=this.sets[n],b=S.a[S.i++%S.a.length];b.p.set(x,y,z);b.v.set(vx,vy,vz);b.l=b.L=life;b.s=s;b.r.set(rnd(0,6),rnd(0,6),rnd(0,6));b.w.set(rnd(-7,7),rnd(-7,7),rnd(-7,7));S.on=1}
  dust(x,z,w,d,n=10,y=.05,s=1){for(let i=0;i<n;i++){const a=i/n*2*PI+rnd(-.2,.2),c=Math.cos(a),q=Math.sin(a);this.add('dust',x+c*w*.95,y,z+q*d*.95,c*rnd(.35,.8)*s,rnd(.15,.45),q*rnd(.35,.8)*s,rnd(.35,.6),rnd(.35,.75)*s)}}
  paper(n,x,y,z,c=26){for(let i=0;i<c;i++){const a=rnd(0,6.28);this.add(n,x,y,z,Math.cos(a)*rnd(.3,1.3),rnd(1.6,3.1),Math.sin(a)*rnd(.3,1.3),rnd(1.4,2.3),rnd(.8,1.3))}}
  write(S){for(let i=0;i<S.a.length;i++){const b=S.a[i],dust=S.m===this.sets.dust?.m;let s=0;if(b.l>0){const u=1-b.l/b.L;s=b.s*(S.m===this.sets.dust?.m?Math.sin(PI*Math.pow(u,.45)):Math.min(1,b.l*3))}this.E.set(b.r.x,b.r.y,b.r.z);this.M.compose(b.p,this.Q.setFromEuler(this.E),this.S.setScalar(Math.max(s,.0001)));S.m.setMatrixAt(i,this.M)}S.m.instanceMatrix.needsUpdate=true}
  update(dt){for(const k in this.sets){const S=this.sets[k];if(!S.on)continue;let on=0;const dust=k==='dust';for(const b of S.a){if(b.l<=0)continue;on=1;b.l-=dt;b.p.addScaledVector(b.v,dt);if(dust)b.v.multiplyScalar(Math.exp(-4.5*dt));else{b.v.y-=4.6*dt;b.v.multiplyScalar(Math.exp(-1.5*dt));if(b.p.y<.02){b.p.y=.02;b.v.set(0,0,0);b.w.set(0,0,0);b.r.x=b.r.z=0}}b.r.addScaledVector(b.w,dt)}this.write(S);S.on=on;S.m.visible=!!on}}
}
export class Stage{
  constructor(V,data,snd,inp,ui){
    this.V=V;this.snd=snd;this.inp=inp;this.ui=ui;this.data=data;const{P,D,B}=data,S=V.scene;this.P=P;this.S=S;this.pc={};this.fixed=[];this.uses=[];this.castRest=3;
    this.pos=new V3;this.vel=new V3;this.face=0;this.y=0;this.vy=0;this.time=0;this.co=[];this.mode='title';this.scene0=new Set(S.children);
    this.chalk=new Chalk(S);V.extra=[this.chalk.g];this.lina=new Doll(D,'lina').add(S);this.byte=new Byte(B);S.add(this.byte.g);
    this.birds=make(P.bird,{defines:{INST:1,FLAP:1},count:16,side:T.DoubleSide,cast:0});S.add(this.birds);
    this.setup(data,S);this.all=Object.values(this.pc);if(data.F)this.fun=new Fun(this,data.F);const E=this.eye;this.cam={az:E.az,el:E.el,d:E.d,tgt:new V3(E.x,.6,E.zr+.8),zoom:1,sh:0,az2:E.az,el2:E.el,d2:E.d};this.album=this.loadAlbum();this.reset();
  }
  reg(id,o){o.id=id;o.g.name=id;this.S.add(o.g);this.pc[id]=o;return o}
  // everything this flat put into the world goes away with it
  close(){this.gi?.dispose();this.gi=null;for(const o of[...this.S.children])if(!this.scene0.has(o)){o.traverse(m=>{if(m.M)this.dead=(this.dead||[]).concat(m);else m.geometry?.dispose()});o.removeFromParent()}for(const m of this.dead||[])drop(m);for(const d of[this.lina,...this.boys])d.sk.dispose?.();this.V.extra=[];this.V.lampView=null}
  loadAlbum(){try{return JSON.parse(localStorage.getItem(this.store)||'{}')}catch{return{}}}
  saveAlbum(){try{localStorage.setItem(this.store,JSON.stringify(this.album))}catch{try{for(const k in this.album)delete this.album[k].img;localStorage.setItem(this.store,JSON.stringify(this.album))}catch{}}}
  // does something this size stand between the eye and Lina, or what she carries?
  hides(b){const C=this.V.cam.position,H=this.carry,L=[{x:this.pos.x,y:this.y+.95,z:this.pos.z},{x:this.pos.x,y:this.y+1.25,z:this.pos.z}];if(H)L.push({x:H.x,y:.5+H.u,z:H.z});
    return L.some(q=>{let t0=0,t1=1;for(const[a,d,l,h]of[[C.x,q.x-C.x,b.x0,b.x1],[C.y,q.y-C.y,b.y0||0,b.h],[C.z,q.z-C.z,b.z0,b.z1]]){if(Math.abs(d)<1e-6){if(a<l||a>h)return false;continue}let u=(l-a)/d,v=(h-a)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}return t1<.995})}
  // light that bounces off what is in the room
  glow(dt){if(quality.gi===false)return;if(this.gi&&Math.abs(this.day-(this.giDay??this.day))>.12&&this.gi.warm>1)this.gi.warm=0;this.giDay=this.day;if(!this.gi){this.S.updateMatrixWorld();this.gi=new Bounce(this.A,this.bounce?.()||{});const near=o=>{const d=o.M.m.defines;if(d.CITY||d.INST||d.SKIN||d.FLAP||d.ROLL||d.SWAY)return false;const c=this._c||(this._c=new V3);c.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);const r=o.geometry.boundingSphere.radius+.1;return c.x+r>-.2&&c.z+r>-.2&&c.x-r<this.A.w+.2&&c.z-r<this.A.h1+.2&&c.y-r<2.8};const a=solids.filter(near),st=a.filter(o=>o.M.m.defines.SHELL);this.gi.build(st);this.giM=a.filter(o=>!st.includes(o));this.giT=0}
    {const k=this.gi.o.key?.();if(k!==this.giK){if(this.giK!==undefined)this.gi.build(this.gi.still);this.giK=k}}
    if(this.gi.todo||(this.giT-=dt)<=0){if(!this.gi.todo){this.giT=.10;this.S.updateMatrixWorld()}this.gi.refresh(this.giM,this.gi.warm<1)}this.gi.step(this.gi.warm<2?6:quality.giMs||1.1);this.gi.apply(dt)}
  // enough passes at once for a light that has settled, for the first picture of an hour
  prime(){if(quality.gi===false)return;this.glow(0);if(!this.gi)return;this.S.updateMatrixWorld();this.gi.refresh(this.giM);this.gi.warm=0;const t=performance.now();while(this.gi.warm<4&&performance.now()-t<400)this.gi.step(20);this.gi.gain=[...(this.gi.goal||[1,1])];this.gi.apply(0);this.giDay=this.day}
  // what a level may change
  massOf(p){return 1} paceOf(p){return 1.6} airOf(p,h){return .12} gripY(p,h){return h.air+.6} weight(p){return .7} sizeOf(p,up){return this.R.KINDS[p.kind]}
  liftKey(h){} picked(p){} settled(p){} judged(J,was,placed){} refused(p,why){this.ui.flash('no_'+why)} ouch(){} toys(dt){} extra(dt,play){} twin(p){return null} ground(x,z){return[0,null]} under(x,z){return 0} leaf(){return[]} liftLabel(h){return null} keyLabel(p){return null} use(p){} key2(p){} fresh(){} joy(k){}
  run(g){const c={g,w:0};this.co.push(c);return c}
  steps(dt){for(const c of[...this.co]){if(typeof c.w==='function'){if(!c.w())continue;c.w=0}else{c.w-=dt;if(c.w>0)continue}const r=c.g.next();if(r.done)this.co.splice(this.co.indexOf(c),1);else c.w=r.value??0}}
  say(k,o={}){ // one voice at a time; a line is not repeated unless it has to be
    if(o.once&&this.said[k])return 0;if(this.talkT>0&&!o.force)return 0;this.said[k]=1;const w=this.snd.J?.who[k]?.[0]||this.who?.[k]||'L',d=this.snd.say(k)||2.2;this.talkT=d+.25;this.ui.sub(w,k,d);if(w==='L')this.lina.talk=d-.1;else this.byte.talk=d-.1;return d}
  tell(key,who='B'){if(this.talkT>0)return;this.talkT=2.4;this.ui.line(who,key,2.6);if(who==='B'){this.snd.play('byhm',{gain:.5});this.byte.talk=.5}}
  push(pos,r,list){for(let k=0;k<2;k++)for(const b of list){const cx=clamp(pos.x,b.x0,b.x1),cz=clamp(pos.z,b.z0,b.z1);let dx=pos.x-cx,dz=pos.z-cz,d=Math.hypot(dx,dz);if(d>=r)continue;if(d<1e-5){const e=[pos.x-b.x0,b.x1-pos.x,pos.z-b.z0,b.z1-pos.z],i=e.indexOf(Math.min(...e));if(i===0)pos.x=b.x0-r;else if(i===1)pos.x=b.x1+r;else if(i===2)pos.z=b.z0-r;else pos.z=b.z1+r}else{pos.x=cx+dx/d*r;pos.z=cz+dz/d*r}}}
  pick(){ // the piece in front of her
    let best=null,bs=9;const f=new V3(Math.sin(this.face),0,Math.cos(this.face)),c=[];
    for(const p of[...this.all,...this.uses]){if(p.off)continue;const b=p.box?p.box():this.R.box(p),x=clamp(this.pos.x,b.x0,b.x1),z=clamp(this.pos.z,b.z0,b.z1);let dx=x-this.pos.x,dz=z-this.pos.z;const d=Math.hypot(dx,dz);if(d>.55)continue;const on=d<.02;if(on){dx=p.x-this.pos.x;dz=p.z-this.pos.z}const l=Math.hypot(dx,dz)||1,a=(dx*f.x+dz*f.z)/l;const s=d-(a*.28)+(on?.14:0)+(p.flat?.25:0)+(p.bias||0)-(p===this.sel||(this.sel&&this.twin(this.sel)===p)?.09:0);c.push([p,s]);if(s<bs){bs=s;best=p}}
    if(best&&this.twin(best)){const tw=this.twin(best);if(tw){if(this.swapTo===undefined)this.swapTo=0;const hi=best.up?best:tw,lo=best.up?tw:best;best=this.swapTo?lo:hi;this.canSwap=true;return best}}this.canSwap=false;this.swapTo=0;return best}
  grab(p){
    this.fun?.grabbed(p);p.held=true;p.drop=null;this.sel=null;p.cast(7);const S=this.snd;this.undo={x:p.x,z:p.z,r:p.r,up:p.up,flat:p.flat,on:p.kind==='rail'?p.on:undefined};
    if(p.light){this.hand={p,r:p.r,k:0,from:p.g.position.clone(),yaw0:p.yaw,roll0:p.roll};S.play(p.kind==='rug'&&p.flat?'roll':'pick',{gain:.6});S.play('cloth',{gain:.4});this.inp.rumble(.1,.3,60);if(p.kind==='rug')p.flat=false;this.picked(p)}
    else{const h=this.carry={p,x:p.x,z:p.z,vx:0,vz:0,r:p.r,yaw:p.yaw,yv:0,up:p.up,u:p.u,uv:0,air:0,t:0,per:null,lean:0,tx:0,tz:0,wob:0};h.per=this.perim(p,this.pos.x,this.pos.z);
      S.play(p.kind==='bed'?'creak2':p.snd||'creak1',{gain:.5});S.play('wood3',{gain:.35});S.play('cloth',{gain:.3});this.inp.rumble(.45,.25,110);p.twang=1;this.dustT=0;
      this.picked(p)}
    this.judge();this.hintDone('take');
  }
  perim(p,x,z){const c=this.carry||p,[a,b]=this.R.half(p,c.r??p.r,c.up??p.up),dx=x-(c.x??p.x),dz=z-(c.z??p.z),u=dx/a,v=dz/b;if(Math.abs(v)>=Math.abs(u))return v>0?.5+clamp(u/Math.abs(v),-1,1)*.5:2.5-clamp(u/Math.abs(v),-1,1)*.5;return u>0?1.5-clamp(v/Math.abs(u),-1,1)*.5:3.5+clamp(v/Math.abs(u),-1,1)*.5}
  spot(t,a,b,o,c){t=((t%4)+4)%4;const i=Math.floor(t),f=(t-i)*2-1;let x,z,n;if(i===0){x=f*a;z=b+o;n=PI}else if(i===1){x=a+o;z=-f*b;n=-PI/2}else if(i===2){x=-f*a;z=-b-o;n=0}else{x=-a-o;z=f*b;n=PI/2}
    const e=1-Math.abs(f),q=clamp(1-e/.35,0,1);if(q>0){const s=f>0?1:-1;if(i===0)x+=s*o*q;else if(i===1)z-=s*o*q;else if(i===2)x-=s*o*q;else z+=s*o*q}return{x:c.x+x,z:c.z+z,yaw:n}}
  carryStep(dt){
    const h=this.carry,p=h.p,I=this.inp,bed=!!p.lift;h.t+=dt;const mass=this.massOf(p);
    if(I.hit('turn')||I.hit('turnL'))this.turn(I.hit('turn')?-1:1);
    if(I.hit('lift'))this.liftKey(h);
    const tr=h.up?1:0;h.uv+=((tr-h.u)*100-h.uv*16.5)*dt;h.u+=h.uv*dt;const air=this.airOf(p,h);h.air=damp(h.air,air*ease(h.t/.32),16,dt);
    // the stick moves the piece; the two of them go with it
    const m=this.thumb(dt),vm=this.paceOf(p)*1.18*ease((h.t-.08)/.30),ac=(9.5/mass);h.vx+=(m.x*vm-h.vx)*(1-Math.exp(-ac*dt));h.vz+=(m.z*vm-h.vz)*(1-Math.exp(-ac*dt));
    const ob=this.carryList(h);this.slide(h,h.vx*dt,0,ob);this.slide(h,0,h.vz*dt,ob);
    const ty=h.r*PI/2;h.yv+=(angle(h.yaw,ty)*88-h.yv*16)*dt;h.yaw+=h.yv*dt;
    // it swings a little behind the hands
    h.tx=damp(h.tx,clamp(h.vz*.05,-.09,.09),7,dt);h.tz=damp(h.tz,clamp(-h.vx*.05,-.09,.09),7,dt);h.wob=Math.max(0,h.wob-dt*2.8);const w=Math.sin(this.time*46)*h.wob*.035;
    const o9=Math.exp(-11*dt);h.ox=(h.ox||0)*o9;h.oz=(h.oz||0)*o9;h.sx??=h.x;h.sz??=h.z;{const jx=h.x-h.sx,jz=h.z-h.sz;if(Math.hypot(jx,jz)>.02+2.4*dt){h.ox-=jx;h.oz-=jz}h.sx=h.x;h.sz=h.z}p.g.position.set(h.x+h.ox+w,0,h.z+h.oz);p.g.rotation.set(0,h.yaw,0);const c=Math.cos(-h.yaw),s=Math.sin(-h.yaw),lx=h.tx*c-h.tz*s*-1,lz=h.tz*c+h.tx*s*-1;const tl=bed?p.lift:null;if(bed){p.pose(h.u,h.air+Math.sin(this.time*3.1)*.008,0);p.lift.rotation.set(lx,0,lz)}else{p.g.position.y=h.air;p.g.rotation.set(h.tx*.8,h.yaw,h.tz*.8);p.held3?.(h,this.time)}
    // where it would stand
    const q=this.R.snap(p,h.x,h.z,h.r,h.up,this.all);let why=this.R.refuse(p,q.x,q.z,h.r,h.up,this.all),land=q;if(why){const n=this.R.near(p,h.x,h.z,h.r,h.up,this.all);if(n){land=n;why=''}}h.land=land;h.why=why;const k=this.sizeOf(p,h.up);
    if(h.lk!==(land.x*50|0)+','+(land.z*50|0)+why){if(h.lk&&land.on&&h.lo!==land.on)this.snd.play('chalk',{gain:.5,gap:.1});h.lk=(land.x*50|0)+','+(land.z*50|0)+why;h.lo=land.on}
    this.lx=damp(this.lx??land.x,land.x,22,dt);this.lz=damp(this.lz??land.z,land.z,22,dt);this.ly=damp(this.ly??h.yaw,this.ly===undefined?h.yaw:this.ly+angle(this.ly,ty),22,dt);this.chalk.set(this.lx,.014,this.lz,this.ly,k.w/2,k.d/2,{bad:!!why,front:p.kind!=='bed',a:h.t>.12?1:0,dash:this.dashOf?.(h)});this.showLand?.(p,h,land,why);
    // hands on opposite ends
    const[a,b]=this.R.half(p,h.r,h.up),long=a>b?[1.5,3.5]:[.5,2.5],off=.255-.045*h.u;let bt=h.side??null,bc=9;
    for(const t of[.5,1.5,2.5,3.5]){const s=this.spot(t,a,b,off,h);let c=long.includes(t)?0:.9;c+=Math.abs(angle(h.per*PI/2,t*PI/2))*.22;if(t===h.side)c-=.25;if(!this.standable(s.x,s.z,p))c+=7;if(c<bc){bc=c;bt=t}}h.side=bt;
    const dd=angle(h.per*PI/2,bt*PI/2)/(PI/2),sp=2.5*dt/Math.max(.45,(a+b)*.5);h.per+=clamp(dd,-sp,sp);const s0=this.spot(h.per,a,b,off,h);const px=this.pos.x,pz=this.pos.z;const ar=1-Math.exp(-(h.t<.25?10:26)*dt);this.pos.x+=(s0.x-this.pos.x)*ar;this.pos.z+=(s0.z-this.pos.z)*ar;this.push(this.pos,.12,this.stat);this.vel.set((this.pos.x-px)/Math.max(dt,.004),0,(this.pos.z-pz)/Math.max(dt,.004));
    this.aim=null;this.swing(s0.yaw,dt,.16);
    h.grip={x:clamp(this.pos.x,h.x-a,h.x+a),z:clamp(this.pos.z,h.z-b,h.z+b),y:this.gripY(p,h)};const sb=this.spot(bt+2,a,b,.20,h);h.byte={x:clamp(sb.x,.16,this.A.w-.16),z:sb.z,yaw:sb.yaw,y:h.grip.y};
    if(I.hit('act')&&h.t>.2)this.put();
  }
  // turning starts and stops softly
  swing(y,dt,t){const o=this.fs||(this.fs={a:0,a_:0});o.a=this.face;if(this.faceWas!==undefined&&Math.abs(angle(this.faceWas,this.face))>.02)o.a_=0;this.face=glide(o,'a',this.face+angle(this.face,y),t,dt);this.faceWas=this.face;return this.face}
  faceTo(y,dt,k){return this.face+angle(this.face,y)*(1-Math.exp(-k*dt))}
  standable(x,z,p){const A=this.A,m=A.d;if(x<.12||x>A.w-.12||z<.12||z>A.h1-.12||(z>m-.1&&z<A.h0+.1&&(x<A.dx0+.08||x>A.dx1-.08)))return false;if(A.wr&&z<m&&x>A.wr-.12)return false;for(const f of this.fixed)if(x>f.x0-.1&&x<f.x1+.1&&z>f.z0-.1&&z<f.z1+.1)return false;for(const q of this.all){if(q===p||q.held||q.light||q.kind==='bed'||q.hung)continue;const b=this.R.box(q);if(x>b.x0-.1&&x<b.x1+.1&&z>b.z0-.1&&z<b.z1+.1)return false}return true}
  slide(h,dx,dz,ob){ // move, and knock if something is there
    const[a,b]=this.R.half(h.p,h.r,h.up),ox0=h.x,oz0=h.z;h.x+=dx;h.z+=dz;let hit=0;
    for(const s of ob){if(!(h.x-a<s.x1-.004&&h.x+a>s.x0+.004&&h.z-b<s.z1-.004&&h.z+b>s.z0+.004))continue;
      if(ox0-a<s.x1-.006&&ox0+a>s.x0+.006&&oz0-b<s.z1-.006&&oz0+b>s.z0+.006){ // already touching, as after raising it: ease out the short way
        const e=[h.x+a-s.x0,s.x1-h.x+a,h.z+b-s.z0,s.z1-h.z+b],i=e.indexOf(Math.min(...e)),q=Math.min(e[i],.03);if(i===0)h.x-=q;else if(i===1)h.x+=q;else if(i===2)h.z-=q;else h.z+=q;continue}
      const ox=Math.min(h.x+a-s.x0,s.x1-(h.x-a)),oz=Math.min(h.z+b-s.z0,s.z1-(h.z-b));
      if(dx){if(oz<.16){h.z+=(h.z>(s.z0+s.z1)/2?1:-1)*Math.min(oz,1.6*Math.abs(dx))}h.x=dx>0?Math.min(h.x,s.x0-a):Math.max(h.x,s.x1+a);hit=Math.max(hit,oz<.15?0:Math.abs(h.vx))}
      else{if(ox<.16){h.x+=(h.x>(s.x0+s.x1)/2?1:-1)*Math.min(ox,1.6*Math.abs(dz))}h.z=dz>0?Math.min(h.z,s.z0-b):Math.max(h.z,s.z1+b);hit=Math.max(hit,ox<.15?0:Math.abs(h.vz))}}
    const wx=clamp(h.x,a,this.A.w-a),wz=clamp(h.z,b,this.A.h1-b);if(Math.abs(wx-h.x)>1e-5){h.x=wx}if(Math.abs(wz-h.z)>1e-5)h.z=wz;
    if(hit&&!h.up&&h.z>this.A.d-.3&&h.z<this.A.h0+.78&&Math.abs(h.x-(this.A.dx0+this.A.dx1)/2)<.6&&a>(this.A.dx1-this.A.dx0)/2){h.jam=(h.jam||0)+1;if(h.jam===25)this.tell('tip_door')}
    if(hit){const v=hit;if(dx)h.vx*=-.12;else h.vz*=-.12;if(v>.55&&this.time-(this.bt||0)>.45){this.bt=this.time;const s=clamp((v-.4)/1.1,.2,1);this.snd.play('bump',{gain:.45+.5*s,rate:this.massOf(h.p)>1.2?.85:1});this.snd.play('wood'+(1+Math.random()*3|0),{gain:.4*s});this.inp.rumble(.5*s+.2,.3,130);this.cam.sh=Math.max(this.cam.sh,.5*s);h.wob=Math.max(h.wob,.6*s);this.bits.dust(h.x+(dx?Math.sign(dx)*a:0),h.z+(dz?Math.sign(dz)*b:0),dx?.05:a*.6,dz?.05:b*.6,5,.5+h.air,.7);
        this.fun?.knock(v);if(v>1.08){this.bumps++;this.ui.bumps?.(this.bumps);for(const d of this.boys)if(d.st==='sit'){d.start=.35}if(this.bumps===3||this.bumps===9){this.run((function*(g){yield .5;g.snd.play('knock',{gain:.55,rate:.8});g.cam.sh=.35;if(g.bumps<5)g.ui.flash('neigh')})(this))}else if(this.bumps===2)this.ouch()}}}
  }
  giveBack(){const h=this.carry||this.hand,p=h.p,u=this.undo;p.held=false;Object.assign(p,{x:u.x,z:u.z,r:u.r,up:u.up,flat:u.flat,on:u.on??p.on,yaw:u.r*PI/2});if(p.kind==='rug'){p.roll=u.flat?1:0;p.m.position.set(0,0,u.flat?0:.8);p.pose()}p.g.position.set(u.x,0,u.z);p.g.rotation.set(0,p.yaw,0);if(p.lift){p.lift.rotation.set(0,0,0);p.pose(u.up?1:0,0,1)}this.carry=this.hand=null;this.chalk.ta=0;this.lx=this.ly=this.lz=undefined;this.judge()}
  turn(d){const h=this.carry||this.hand;if(!h)return;if(this.hand){this.hand.r=(h.r+d+4)&3;this.snd.play('whoosh',{gain:.3,rate:1.3});this.hintDone('turn');return}
    const p=h.p,r=(h.r+d+4)&3,[a,b]=this.R.half(p,r,h.up);let x=h.x,z=h.z;const A=this.A,room=z<A.d+.06;const W=room?(A.wr||A.w):A.w;x=clamp(x,a,W-a);z=room?clamp(z,b,A.d-b):clamp(z,A.h0+b,A.h1-b);const o=this.carryList({...h,r}).slice(this.stat.length),bad=(x,z)=>o.some(s=>x-a<s.x1-.01&&x+a>s.x0+.01&&z-b<s.z1-.01&&z+b>s.z0+.01)||x-a<-.01||x+a>W+.01||z-b<(room?-.01:A.h0-.01)||z+b>(room?A.d+.01:A.h1+.01);
    let ok=!bad(x,z);if(!ok)for(let q=.08;q<.75&&!ok;q+=.08)for(let i=0;i<12;i++){const X=x+Math.cos(i*PI/6)*q,Z=z+Math.sin(i*PI/6)*q;if(!bad(X,Z)){x=X;z=Z;ok=true;break}}
    // no room for a quarter turn: about face, where the level allows it
    if(!ok&&this.aboutFace){h.r=(h.r+2)&3;x=h.x;z=h.z}else if(!ok){h.wob=1;this.snd.play('no',{gain:.7});this.inp.rumble(.3,.5,160);this.ui.flash('no_full');return}else h.r=r;h.px=x;h.x+=(x-h.x);h.z+=(z-h.z);h.per=this.perim(p,this.pos.x,this.pos.z);this.snd.play('whoosh',{gain:.4,rate:this.massOf(p)>1.2?.8:1});this.snd.play('creak2',{gain:.18});this.inp.rumble(.15,.3,70);this.hintDone('turn')}
  put(){const h=this.carry,p=h.p;if(h.why){h.wob=1;this.snd.play('no',{gain:.8});this.inp.rumble(.35,.6,170);this.fun?.refused(p);this.refused(p,h.why);return}
    const l=h.land;p.held=false;p.x=l.x;p.z=l.z;p.r=h.r;p.up=h.up;p.drop={t:0,x:h.x+(h.ox||0),z:h.z+(h.oz||0),yaw:h.yaw,air:h.air,u:h.u,d:h.up?.44:.17,n:0};this.carry=null;this.lx=this.ly=this.lz=undefined;this.chalk.ta=0;this.vel.set(0,0,0);p.lift?.rotation.set(0,0,0);this.byteRest=.5;this.ladder?.(p);p.cast(this.castRest);
    if(p.up&&this.R.twins)for(const q of this.all)if(q!==p&&!q.held&&this.R.twins(p,p.x,p.z,p.r,q)&&(q.x!==p.x||q.z!==p.z)){const x0=q.x,z0=q.z;q.x=p.x;q.z=p.z;this.run((function*(g){let t=0;while(t<.26){t+=g.dt;const k=ease(t/.26);if(q.held)return;q.g.position.set(x0+(p.x-x0)*k,0,z0+(p.z-z0)*k);yield 0}})(this))}
   
    // whoever stands where it lands steps aside
    this.hintDone('put')}
  drops(dt){for(const p of this.all){const d=p.drop;if(!d){if(p.kind==='bed'&&(p.squash||p.sqV)){p.sqV+=(-p.squash*260-p.sqV*13)*dt;p.squash+=p.sqV*dt;if(Math.abs(p.squash)+Math.abs(p.sqV)<.002)p.squash=p.sqV=0;p.pose(p.up?1:0,0,1)}continue}
      d.t+=dt;const k=clamp(d.t/d.d,0,1),m=out(d.t/(d.d*.75)),ty=p.r*PI/2,x=d.x+(p.x-d.x)*m,z=d.z+(p.z-d.z)*m,yaw=d.yaw+angle(d.yaw,ty)*m;const hi=p.up;
      let air,leg=0;if(hi){leg=ease(d.t/.27);if(d.n<1&&d.t>.02){d.n=1;this.snd.play(p.kind==='bed'?'posts':'up',{gain:.75})}air=d.air*(1-ease((d.t-.30)/.12)**2)}else air=d.air*(1-k*k);
      p.g.position.set(x,p.lift?0:air,z);p.g.rotation.set(0,yaw,0);if(p.lift)p.pose(hi?1:d.u*(1-k),air,hi?leg:0);
      if(k>=1){p.drop=null;p.yaw=ty;p.g.position.set(p.x,0,p.z);p.g.rotation.set(0,ty,0);if(p.lift)p.pose(hi?1:0,0,1);if(p.kind==='bed')p.sqV=hi?1.1:2.4;this.landed(p,d)}}}
  landed(p){const S=this.snd,[a,b]=this.R.half(p),big=this.weight(p);S.play(big>.9?'thudL':'thudM',{gain:.85*Math.min(1,big),rate:big>1.2?.88:p.up?1.08:1});S.play('wood'+(1+Math.random()*3|0),{gain:.5});if(p.kind==='bed')S.play('squish',{gain:.35});if(p.kind==='desk')S.play('wood2',{gain:.4,t:S.c?.currentTime+.05,rate:1.4});this.inp.rumble(.95*big,.5,150);this.cam.sh=Math.max(this.cam.sh,.55*big);this.bits.dust(p.x,p.z,a,b,14,.04,1);
    for(const q of this.all)if(q!==p&&q.kind==='bed'&&!q.held&&!q.drop&&Math.hypot(q.x-p.x,q.z-p.z)<1.3)q.sqV=(q.sqV||0)+.55;for(const d of this.boys)if(d.st==='sit')d.start=.22;
    this.settled(p);this.fun?.landed(p);this.judge(p)}
  handStep(dt){const h=this.hand,p=h.p,I=this.inp;h.k=Math.min(1,h.k+dt*3.2);const f=new V3(Math.sin(this.face),0,Math.cos(this.face)),e=ease(h.k),rug=p.kind==='rug';
    if(I.hit('turn')||I.hit('turnL'))this.turn(I.hit('turn')?-1:1);const at=new V3(this.pos.x+f.x*(rug?.25:.235),this.y+(rug?.80:.52),this.pos.z+f.z*(rug?.25:.235));
    p.g.position.lerpVectors(h.from,at,e);p.g.position.y=h.from.y+(at.y-h.from.y)*back(h.k,1.2)+Math.sin(this.lina.ph*2||0)*.012*this.lina.amp;if(rug){p.roll=h.roll0*(1-ease(h.k*1.3));p.m.position.z=.80*(1-p.roll)+(0);p.m.position.y=-.05*(1-p.roll);p.pose();p.g.rotation.set(0,h.yaw0+angle(h.yaw0,this.face)*e,0)}else p.g.rotation.set(0,this.face,0);
    const gx=this.pos.x+f.x*(rug?1.0:.48),gz=this.pos.z+f.z*(rug?1.0:.48),was=p.flat;if(rug)p.flat=true;let q=this.R.snap(p,gx,gz,h.r,0,this.all,.14),why=this.R.refuse(p,q.x,q.z,h.r,0,this.all);if(why){const n=this.R.near(p,gx,gz,h.r,0,this.all,.5);if(n){q=n;why=''}}if(rug&&q.z>this.A.d+.06&&!why){const b=this.R.box(p,q.x,q.z,h.r);if(!this.R.inHall(b))why='wall'}p.flat=was;h.land=q;h.why=why;if(q.r!==undefined)h.r=q.r;const k=this.R.KINDS[p.kind],ty=h.r*PI/2;this.lx=damp(this.lx??q.x,q.x,20,dt);this.lz=damp(this.lz??q.z,q.z,20,dt);this.ly=this.ly===undefined?ty:this.ly+angle(this.ly,ty)*(1-Math.exp(-20*dt));this.chalk.set(this.lx,this.y>.2&&!rug?.014:.014,this.lz,this.ly,k.w/2,k.d/2,{bad:!!why,a:h.k>.4?1:0});
    if(I.hit('act')&&h.k>.6){if(why){this.snd.play('no',{gain:.7});this.refused(p,why==='door'||why==='wallr'?why:'full',1);I.rumble(.2,.5,120);return}
      p.held=false;p.x=q.x;p.z=q.z;p.r=h.r;p.yaw=ty;if(q.on!==undefined)p.on=q.on;this.hand=null;this.lx=this.ly=this.lz=undefined;this.chalk.ta=0;const from=p.g.position.clone(),y0=p.g.rotation.y;
      if(rug){p.flat=true;this.snd.play('roll',{gain:.8});this.run((function*(g){let t=0;while(t<.75){t+=g.dt;const a=ease(t/.28),u=ease((t-.20)/.52);p.g.position.set(from.x+(p.x-from.x)*a,from.y*(1-a*a),from.z+(p.z-from.z)*a);p.g.rotation.y=y0+angle(y0,ty)*a;p.roll=u;p.m.position.z=.80*(1-a);p.m.position.y=0;p.pose();yield 0}p.roll=1;p.m.position.z=0;p.pose();g.snd.play('thudS',{gain:.4});g.bits.dust(p.x,p.z,.5,.6,8,.03,.7);g.judge(p)})(this))}
      else this.run((function*(g){let t=0;while(t<.18){t+=g.dt;const a=ease(t/.18);p.g.position.lerpVectors(from,new V3(p.x,0,p.z),a);p.g.rotation.y=y0+angle(y0,ty)*a;yield 0}g.snd.play('thudS',{gain:.7});g.snd.play('wood2',{gain:.3,rate:1.5});g.inp.rumble(.3,.3,70);g.bits.dust(p.x,p.z,.14,.14,6,.03,.6);g.judge(p)})(this))}
  }
  judge(placed){
    const J=this.J=this.R.judge(this.all,this),was=this.ok;this.ok={...J.ok};let gained=[],lost=[];
    for(const k in J.ok){const c=this.band[k];if(c)this.snd.part[c]=J.ok[k]?1:0;if(J.ok[k]&&!was[k])gained.push(k);if(!J.ok[k]&&was[k])lost.push(k)}this.ui.wishes(J);
    if(gained.length){this.snd.play('wish',{gain:.55});this.inp.rumble(.2,.7,260);gained.forEach((k,i)=>this.run((function*(g){yield .12+i*.35;g.joy(k);g.fun?.joy(k)})(this)));this.hintT=0}
    else if(lost.length&&placed!==undefined)this.snd.play('unwish',{gain:.35});
    this.judged(J,was,placed);
    if(placed&&J.n===5&&!this.allDone){this.allDone=1;this.run((function*(g){yield 1.6;g.snd.play('byyay',{gain:.5});g.byte.happy=1;yield 2.5;g.byte.happy=0})(this))}
  }
  stick(){const m=this.inp.move,a=this.cam.az,c=Math.cos(a),s=Math.sin(a);return{x:m.x*c+m.y*s,z:-m.x*s+m.y*c}}
  // what the thumb asks, without its twitches
  thumb(dt){const m=this.stick(),w=this.want||(this.want={x:0,z:0}),l=Math.hypot(m.x,m.z),k=1-Math.exp(-(l>.05?28:34)*dt);w.x+=(m.x-w.x)*k;w.z+=(m.z-w.z)*k;if(l<.05&&Math.hypot(w.x,w.z)<.02)w.x=w.z=0;return w}
  walkStep(dt){if(this.hopT){const h=this.hopT;h.t+=dt;const k=clamp(h.t/h.d,0,1),e=ease(k);this.pos.x=h.x0+(h.x-h.x0)*e;this.pos.z=h.z0+(h.z-h.z0)*e;this.y=Math.sin(k*PI)*.42*Math.min(1.6,h.d*2.4);this.vy=.1;this.vel.set(0,0,0);if(k>=1){this.hopT=null;this.y=this.vy=0;this.land=.8;this.snd.play('thudS',{gain:.35});this.bits.dust(this.pos.x,this.pos.z,.1,.1,5,.03,.6)}return}
    if(this.pos.z<this.A.d-.05)this.zone='room';else if(this.pos.z>this.A.h0+.05)this.zone='hall';const m=this.thumb(dt),run=this.hand?1.85:2.5,[gy,bed]=this.ground(this.pos.x,this.pos.z),cr=this.under(this.pos.x,this.pos.z),vm=run*(gy>.1?.72:1)*(cr?.6:1);this.vel.x+=(m.x*vm-this.vel.x)*(1-Math.exp(-13*dt));this.vel.z+=(m.z*vm-this.vel.z)*(1-Math.exp(-13*dt));const ox=this.pos.x,oz=this.pos.z;
    this.pos.x+=this.vel.x*dt;this.pos.z+=this.vel.z*dt;const S=[...this.stat,...this.fixed,...this.leaf(),...this.solids().filter(b=>b.p!==this.hand?.p)];this.push(this.pos,this.girth||.165,S);this.escape(S);const sp=Math.hypot(this.vel.x,this.vel.z);{const q=this.stick();if(Math.hypot(q.x,q.z)>.08)this.aim=Math.atan2(q.x,q.z);else if(this.hand){this.aim=null;if(this.fs)this.fs.a_=0}}if(this.aim!=null){if(Math.hypot(m.x,m.z)<.08&&Math.abs(angle(this.face,this.aim))<.02)this.aim=null;else this.swing(this.aim,dt,.085)}
    if(sp>.1){const rx=(this.pos.x-ox)/dt,rz=(this.pos.z-oz)/dt,k=clamp(Math.hypot(rx,rz)/sp,0,1);this.vel.x=this.vel.x*.3+rx*.7;this.vel.z=this.vel.z*.3+rz*.7}
    // up on a mattress, and bouncing on it
    if(this.inp.hit('jump')&&this.y<=gy+.02&&!cr){this.vy=gy>.1?3.35:2.75;this.snd.play('whoosh',{gain:.25,rate:1.3});if(bed){bed.sqV=-1.2;this.snd.play('squish',{gain:.4})}}
    if(this.y>gy+.001||this.vy>0){this.vy-=10.5*dt;this.y+=this.vy*dt;if(this.y<=gy&&this.vy<0){const v=-this.vy;this.y=gy;this.vy=0;this.land=Math.min(1,v/3);if(v>1){if(bed){this.fun?.bounced(bed,v);bed.sqV=(bed.sqV||0)+v*.95;this.snd.play('squish',{gain:.25+.12*v});this.inp.rumble(.2,.3,60);if(this.inp.held.has('jump'))this.vy=Math.min(3.9,v*1.02)}else{this.snd.play('thudS',{gain:.35});this.bits.dust(this.pos.x,this.pos.z,.1,.1,5,.03,.6)}}}}
    else if(this.y<gy){if(gy-this.y>.25&&this.vy<=0&&this.y<.01){this.vy=2.95;this.snd.play('soft1',{gain:.4})}else if(this.vy<=0){this.y=gy}}
    this.cr=damp(this.cr||0,cr,10,dt)}
  open(x,z,S,r=.15){const A=this.A;if(x<r||x>A.w-r||z<r||z>A.h1-r||(z>A.d-r&&z<A.h0+r&&(x<A.dx0+r||x>A.dx1-r)))return false;for(const b of S){const dx=x-clamp(x,b.x0,b.x1),dz=z-clamp(z,b.z0,b.z1);if(dx*dx+dz*dz<r*r*.92)return false}return true}
  escape(S){if(this.open(this.pos.x,this.pos.z,S)||this.hopT)return;for(let d=.05;d<2.6;d+=.06)for(let i=0;i<24;i++){const a=i/24*6.2832,x=this.pos.x+Math.cos(a)*d,z=this.pos.z+Math.sin(a)*d;if((z<this.A.d+.06)===(this.zone!=='hall')&&this.open(x,z,S)){if(d<.12){this.pos.x=x;this.pos.z=z;return}this.hopT={t:0,x0:clamp(this.pos.x,.15,this.A.w-.15),z0:this.pos.z,x,z,d:.26+d*.12};this.snd.play('whoosh',{gain:.3,rate:1.2});return}}}
  // if what she has just put down has walled her in, she climbs over it to where the floor is open
  wayOut(from){if(this.carry||this.hand||this.hopT)return;const A=this.A,S=[...this.stat,...this.fixed,...this.leaf(),...this.solids()],q=.06,W=Math.floor(A.w/q)+1,H=Math.floor(A.h1/q)+1,o=new Uint8Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(this.open(i*q,j*q,S,.19))o[j*W+i]=1;
    const near=(x,z,f)=>{let b=-1,bd=9;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(!f(k,i*q,j*q))continue;const d=Math.hypot(i*q-x,j*q-z);if(d<bd){bd=d;b=k}}return[b,bd]};const[s]=near(from.x,from.z,k=>o[k]);if(s<0)return;const Q=[s];o[s]=2;for(let h=0;h<Q.length;h++){const k=Q[h],i=k%W;for(const[d,ok]of[[1,i<W-1],[-1,i>0],[W,1],[-W,1]])if(ok&&o[k+d]===1){o[k+d]=2;Q.push(k+d)}}
    const[me,md]=near(this.pos.x,this.pos.z,k=>o[k]);if(me<0||o[me]===2&&md<.1)return;const room=this.pos.z<A.d+.06,[t,d]=near(this.pos.x,this.pos.z,(k,x,z)=>o[k]===2&&(z<A.d+.06)===room);if(t<0||d>1.5)return;this.hopT={t:0,x0:this.pos.x,z0:this.pos.z,x:(t%W)*q,z:(t/W|0)*q,d:.30+d*.22};this.snd.play('whoosh',{gain:.35,rate:1.1})}
  bodies(dt){const t=this.time,L=this.lina,h=this.carry,H=this.hand,g=L.g;g.position.set(this.pos.x,this.y,this.pos.z);g.rotation.y=this.face;const c=Math.cos(-this.face),s=Math.sin(-this.face),vx=this.vel.x*c+this.vel.z*s,vz=-this.vel.x*s+this.vel.z*c,k=L.k,p=L.p;this.land=Math.max(0,(this.land||0)-dt*4);let look;
    if(this.linaPose){this.linaPose(L,dt,t)}
    else if(h){const str0=clamp(Math.hypot(this.vel.x,this.vel.z)/1.5,0,1),[gy]=this.ground(this.pos.x,this.pos.z);this.y=damp(this.y,gy,12,dt);const e=ease(h.t/.22),st=A.legs(L,vx,vz,dt,{wide:1.35,low:.062+.10*Math.sin(Math.min(1,h.t/.42)*PI)+.035*clamp(h.wob||0,0,1)+.014*Math.sin(t*5.2)*str0});this.foot(st);const lx=(h.grip.x-this.pos.x)*c+(h.grip.z-this.pos.z)*s,lz=-(h.grip.x-this.pos.x)*s+(h.grip.z-this.pos.z)*c,y=h.grip.y-this.y,w=.20*k,hi=h.u,str=clamp(Math.hypot(this.vel.x,this.vel.z)/1.5,0,1);
      const y0=.69*k;p.hL.set(lx+w,y0+(y-y0)*e,.05+(lz+.02)*e);p.hR.set(lx-w,y0+(y-y0)*e,.05+(lz+.02)*e);p.hrL.set(-1.1*e+.3*hi,.3,0);p.hrR.copy(p.hrL);p.el=.45;const lean=clamp(vz*.10,-.16,.16);p.spine.set((.10-.30*hi)*e+lean,-p.rot.y*.8,-p.rot.z);p.chest.set((.06-.16*hi)*e,-p.rot.y*.5,0);look=new V3(h.x,y*.8+this.y,h.z);L.mood.smile=.15;L.mood.ang=.5+.3*str;L.mood.squint=.4*str;L.mood.open=h.wob>.4?.35:0}
    else{const st=A.stand(L,vx,vz,dt,t,{crouch:this.cr||0,low:this.land*.10});this.foot(st);L.mood.smile=.55;L.mood.ang=0;L.mood.squint=0;L.mood.open=0;L.mood.brow=0;if(this.y>.02&&this.vy!==0){p.fL.y+=.05;p.fR.y+=.09;p.fR.z-=.06;p.hL.y+=.16;p.hR.y+=.16;p.hL.x+=.06;p.hR.x-=.06;L.mood.open=.5;L.mood.smile=1}
      if(H){const e=ease(H.k),rug=H.p.kind==='rug';if(rug){p.hL.set(.235*k,.735*k,.22);p.hR.set(-.235*k,.735*k,.22);p.hrL.set(-1.2,0,0);p.hrR.copy(p.hrL);p.spine.x-=.10}else{p.hL.set(.095*k,.60*k,.225);p.hR.set(-.095*k,.72*k,.215);p.hrL.set(-1.0,.3,.2);p.hrR.copy(p.hrL);p.spine.x-=.05}p.el=.3;look=new V3(H.land?.x??0,.1,H.land?.z??0)}
      else look=this.lookFor||(this.sel?new V3(this.sel.x,.5,this.sel.z):this.boys[(t/6|0)%this.boys.length].g.position.clone().setY(.85))}
    if(!this.linaPose){A.lookAt(L,look,dt,this.carry?.7:.8)}this.fun?.body(L,dt);L.g.updateMatrixWorld(true);L.pose(dt);this.byteBody(dt);this.boys.forEach(d=>this.boy(d,dt));this.toys(dt)}
  byteBody(dt){const B=this.byte,t=this.time,h=this.carry;let tx,ty,tz,yaw,k=7;this.byteRest=Math.max(0,(this.byteRest||0)-dt);B.sad=0;B.wide=1;B.shut=false;
    if(this.bytePose){this.bytePose(B,dt,t)}
    else if(h?.byte){const q=h.byte,e=ease(h.t/.35);tx=q.x;tz=q.z;ty=q.y-.20*B.size-.02;yaw=q.yaw;k=h.t<.3?10:24;B.pos.x=damp(B.pos.x,tx,k,dt);B.pos.y=damp(B.pos.y,ty,k,dt);B.pos.z=damp(B.pos.z,tz,k,dt);B.yaw+=angle(B.yaw,yaw)*(1-Math.exp(-12*dt));const r=.30;B.hand(0,.19,.20+.1*e,r);B.hand(1,-.19,.20+.1*e,r);B.look.set(-.05,0,0);B.happy=0;B.sad=h.why?.0:0;B.wide=h.wob>.3?1.2:.94;B.tilt=clamp(h.vx*.05,-.1,.1)}
    else{const f=this.face,sd=this.cam.az+PI/2;tx=this.pos.x-Math.sin(f)*.30+Math.cos(this.cam.az)*.42;tz=this.pos.z-Math.cos(f)*.30-Math.sin(this.cam.az)*.42;ty=this.y+.98;if(tz<this.A.h0+.18&&tz>this.A.d-.2){ty=Math.min(ty,1.5)}tx=clamp(tx,.2,this.A.w-.2);tz=clamp(tz,.2,this.A.h1-.22);if(this.byteRest<=0){B.pos.x=damp(B.pos.x,tx,3.2,dt);B.pos.z=damp(B.pos.z,tz,3.2,dt);B.pos.y=damp(B.pos.y,ty,3.2,dt)}
      const lk=this.sel?new V3(this.sel.x,.4,this.sel.z):new V3(this.pos.x,this.y+1.2,this.pos.z);const a=Math.atan2(lk.x-B.pos.x,lk.z-B.pos.z);B.yaw+=angle(B.yaw,a)*(1-Math.exp(-4*dt));B.look.set(clamp(-Math.atan2(lk.y-B.pos.y-.3,1)*.8,-.4,.5),0,0);const w=Math.sin(t*2.1+B.ph)*.02;B.hand(0,.235,.085+w,.06);B.hand(1,-.235,.085-w,.06);if(this.talkT>0&&B.talk>0){B.hand(0,.27+.03*Math.sin(t*9),.26+.05*Math.sin(t*7),.12)}B.tilt=0}
    const vx=(B.pos.x-(B.lp?.x??B.pos.x))/Math.max(dt,.004),vz=(B.pos.z-(B.lp?.z??B.pos.z))/Math.max(dt,.004);B.lp=B.pos.clone();const c=Math.cos(-B.yaw),s=Math.sin(-B.yaw);B.lean.x=damp(B.lean.x,clamp((-vx*s+vz*c)*.16,-.35,.35),6,dt);B.lean.z=damp(B.lean.z,clamp(-(vx*c+vz*s)*.16,-.35,.35),6,dt);B.g.position.copy(B.pos);B.g.rotation.y=B.yaw;B.pose(dt,t)}
  camera(dt){const c=this.cam,I=this.inp,V=this.V;if(!this.shot){const lx=I.look.x*2.1*dt-I.touch.lx*.0052,ly=I.look.y*1.3*dt-I.touch.ly*.0036*-1;c.az2-=lx*1;c.el2=clamp(c.el2+ly,.34,1.25);if(I.wheel){c.zoom=clamp(c.zoom*(1+I.wheel*.10),.55,1.25);I.wheel=0}if(I.hit('zoom')){c.zoom=c.zoom>.85?.66:1;this.snd.play('whoosh',{gain:.15})}
      const E=this.eye,room=this.pos.z<this.A.d+.06,f=this.carry?{x:(this.pos.x+this.carry.x)/2,z:(this.pos.z+this.carry.z)/2}:this.pos,w=c.zoom<.85?.85:.42,ax=E.x+(f.x-E.x)*w,az=(room?E.zr:E.zh)+(f.z-(room?E.zr:E.zh))*(w+.1),port=this.V.h>this.V.w;c.d2=(port?E.dp:E.d)*c.zoom;const tg=this._t||(this._t=new V3);tg.set(ax,(port?.10:.55)+(c.zoom<.85?.2:0),az);this.follow(tg,.52,dt)}
    else{const s=this.shot,k=s.k??2.2;c.az2=s.az;c.el2=s.el;c.d2=s.d*(this.V.h>this.V.w?(s.p??1.5):1);this.follow(s,1.7/k,dt)}
    I.touch.lx=I.touch.ly=0;const k=this.shot?(this.shot.k??2.2):9;if(this.shot!==this.sh0){this.sh0=this.shot}const T1=this.shot?1.7/k:.15;glide(c,'az',this.shot?c.az+angle(c.az,c.az2):c.az2,T1,dt);glide(c,'el',c.el2,T1,dt);glide(c,'d',c.d2,this.shot?T1:.38,dt);c.sh=Math.max(0,c.sh-dt*3.4);const s=c.sh*c.sh*.055,t=this.time,C=V.cam;C.position.set(c.tgt.x+Math.sin(c.az)*Math.cos(c.el)*c.d,c.tgt.y+Math.sin(c.el)*c.d,c.tgt.z+Math.cos(c.az)*Math.cos(c.el)*c.d);C.lookAt(c.tgt.x+Math.sin(t*71)*s,c.tgt.y+Math.sin(t*83)*s,c.tgt.z+Math.cos(t*67)*s);V.focus=this.shot?.f<0?c.d+this.shot.f:this.shot?.f??c.d}
  follow(to,t,dt){const c=this.cam,q=c.tgt;glide(q,'x',to.x,t,dt);glide(q,'y',to.y,t,dt);glide(q,'z',to.z,t,dt)}
  snapCam(){const s=this.shot,c=this.cam;if(!s)return;c.az_=c.el_=c.d_=c.tgt.x_=c.tgt.y_=c.tgt.z_=0;c.az=c.az2=s.az;c.el=c.el2=s.el;c.d=c.d2=s.d*(this.V.h>this.V.w?(s.p??1.5):1);c.tgt.set(s.x,s.y,s.z)}
  birdsStep(){const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,t=this.time*.42;for(let i=0;i<16;i++){const a=t+i*.085+Math.sin(i*7.3)*.25,r=9+Math.sin(i*3.1)*1.4+Math.sin(t*.7)*2,x=2+Math.cos(a)*r*1.1,z=-15+Math.sin(a)*r*.62,y=3.3+Math.sin(a*2+i)*.35+Math.sin(i*5.7)*.6;E.set(0,-a+(0),.35,'YXZ');Q.setFromEuler(E);M.compose(new V3(x,y-(this.day>1.05?60:0),z),Q,new V3(1,1,1));this.birds.setMatrixAt(i,M)}this.birds.instanceMatrix.needsUpdate=true}
  hintDone(k){this.hd??={};this.hd[k]=1;this.hintT=0}
  update(dt){dt=Math.min(dt,.05);this.dt=dt;this.time+=dt;this.talkT=Math.max(0,this.talkT-dt);this.steps(dt);const play=this.mode==='play';
    if(play){if(this.hand){this.walkStep(dt);this.handStep(dt)}else if(this.carry)this.carryStep(dt);else{this.walkStep(dt);const s=this.pick();if(s!==this.sel){this.sel=s;if(s)this.snd.play('move',{gain:.10,gap:.12})}
          if(s){const k=this.sizeOf(s,s.up);this.chalk.set(s.x,.014,s.z,s.r*PI/2,k.w/2+.03,k.d/2+.03,{dash:1,a:.85});if(this.inp.hit('act')){if(s.use)this.use(s);else this.grab(s);if(this.carry)this.carryStep(dt)}else if(s.key2&&this.inp.hit('lift'))this.key2(s);else if(this.canSwap&&this.inp.hit('lift')){this.swapTo=this.swapTo?0:1;this.snd.play('move',{gain:.4})}}else this.chalk.ta=0}
      if(this.inp.hit('call'))this.ui.confirmCall?.();this.day=Math.min(1,this.day+dt/this.len);if(this.day>=1){if(!this.carry&&!this.hand)this.finish(true);else if((this.lateT=(this.lateT||0)+dt)>7){this.lateT=0;this.giveBack()}}this.hints(dt)}
    for(const p of[...this.all,...this.uses]){const hi=p===this.sel&&play&&!this.carry?.22+.08*Math.sin(this.time*5):0;if(p.hi!==hi){p.hi=hi;for(const q of p.parts)q.u.uHi.value=hi}}
    this.drops(dt);this.extra(dt,play);this.fun?.update(dt,play);
    this.bodies(dt);this.bits.update(dt);this.birdsStep();this.chalk.update(dt,this.time);day(this.day);this.lights(dt);this.camera(dt);this.W.update(dt,this.V.cam,this.day);this.glow(dt);this.snd.seq();this.snd.air(this.day,dt);this.ui.frame(this)}
  begin(){this.co=[];this.aim=null;this.want=null;this.mode='play';this.shot=null;this.allDone=0;this.hd={};this.hintT=0;this.cam.az2=this.eye.az;this.cam.el2=this.eye.el;this.cam.zoom=1;this.J=this.R.judge(this.all,this);this.ui.wishes(this.J,true);this.ui.hud(true);this.t0=this.time;this.fun?.reset();this.fresh()}
  path(d,to){const W=this.J.W,N=this.R.N,g=W.g,cell=p=>clamp(Math.round(p.z*10),1,N-2)*N+clamp(Math.round(p.x*10),1,N-2),p=d.g.position,N2=W.n2||N,hall=p.z>this.A.d+.06,from=hall?this.door.in:{x:p.x,z:p.z},D=new Int16Array(N*N).fill(-1);
    let s=cell(to);if(g[s]){let b=9e9,m=s;for(let k=0;k<N*N;k++)if(!g[k]&&W.d[k]>=0){const e=Math.hypot((k%N)*.1-to.x,(k/N|0)*.1-to.z);if(e<b){b=e;m=k}}s=m}D[s]=0;const q=[s];for(let h=0;h<q.length;h++){const k=q[h];for(const a of[1,-1,N,-N]){const m=k+a;if(m<0||m>=N*N||g[m]||D[m]>=0)continue;D[m]=D[k]+1;q.push(m)}}
    let k=cell(from);if(D[k]<0){let b=9e9,m=-1;for(let i=0;i<N*N;i++)if(D[i]>=0){const e=Math.hypot((i%N)*.1-from.x,(i/N|0)*.1-from.z);if(e<b){b=e;m=i}}k=m<0?s:m}const o=[];for(let n=0;D[k]>0&&n<400;n++){let m=k;for(const a of[1,-1,N,-N,N+1,N-1,-N+1,-N-1]){const c=k+a;if(c>=0&&c<N*N&&D[c]>=0&&D[c]<D[m])m=c}if(m===k)break;k=m;o.push({x:(k%N)*.1,z:(k/N|0)*.1})}
    const r=o.filter((_,i)=>i%3===2);return[...(hall?this.door.way:[]),...r,to]}
  *go(d,to,sp=1.7){const pts=this.path(d,to);let p=d.g.position,i=0;d.v=0;const g=this;let arrived=false;d.act=(d,dt,t)=>{if(i<pts.length){const q=pts[i],dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz);if(l<(i===pts.length-1?.04:.16)){i++;if(i>=pts.length)arrived=true}else{d.v=damp(d.v,i===pts.length-1&&l<.35?.8:sp,6,dt);const s=Math.min(l,d.v*dt);p.x+=dx/l*s;p.z+=dz/l*s;d.g.rotation.y+=angle(d.g.rotation.y,Math.atan2(dx,dz))*(1-Math.exp(-11*dt))}}else d.v=damp(d.v,0,10,dt);const st=A.stand(d,0,d.v,dt,t);if(st)g.snd.play('bare',{gain:.22,vary:.3});d.p.hip.y+=0;p.y=damp(p.y,0,14,dt);d.mood.smile=1;d.mood.open=.35;A.lookAt(d,new V3(to.x,.7,to.z),dt,.5)};yield()=>arrived}
  *hop(d,to,yaw,h=.35,T_=.42,end){const a=d.g.position.clone(),y0=d.g.rotation.y;let t=0,done=false;d.act=(d,dt,tt)=>{t+=dt;const u=clamp(t/T_,0,1);d.g.position.lerpVectors(a,to,ease(u));d.g.position.y=a.y+(to.y-a.y)*ease(u)+Math.sin(u*PI)*h;d.g.rotation.y=y0+angle(y0,yaw)*ease(u);A.stand(d,0,0,dt,tt);d.p.fL.y+=.10*Math.sin(u*PI);d.p.fR.y+=.16*Math.sin(u*PI);d.p.hL.y+=.3*Math.sin(u*PI);d.p.hR.y+=.3*Math.sin(u*PI);if(u>=1)done=true};yield()=>done;end?.()}
  finish(late){if(this.mode!=='play')return;if(this.carry){const h=this.carry;if(h.why){this.refused(h.p,h.why);return}this.put()}if(this.hand)return;this.mode='finale';this.sel=null;this.chalk.ta=0;this.ui.hud(false);this.light=1-this.day;const g=this;this.vel.set(0,0,0);this.run(this.ending(late))}
  result(){const J=this.J,plan=J.plan,old=this.album[plan],top=this.album.best||0,score=J.n*1000+Math.round(Math.max(0,this.light)*1000)+Math.round(J.free*60)+Math.max(0,300-this.bumps*60)*(J.n>2?1:0);const r={n:J.n,ok:J.ok,plan,light:Math.max(0,this.light)*this.len/60,bumps:this.bumps,free:J.free,score,img:this.photo,newIdea:J.n>=4&&!old,newBest:score>top,best:Math.max(score,top)};if(J.n>=4&&(!old||score>=old.score))this.album[plan]={score,img:this.photo,n:J.n};this.album.best=r.best;if(this.fun)r.medals=this.fun.medals(r);this.saveAlbum();this.mode='result';this.ui.result(r)}
}
