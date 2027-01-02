// What makes a flat feel lived in, and the play feel like play: the cat, Byte's lost socks, birds, wind, jokes and medals.
import {T,G,make,phone,quality} from './engine.js';
import * as A from './anim.js';
import {t as word,num,lang} from './text.js';
const V3=T.Vector3,PI=Math.PI,{damp,ease,angle}=A,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const _v=new V3,_m=new T.Matrix4,_q=new T.Quaternion,_e=new T.Euler,_s=new V3;

// ---------------------------------------------------------------- bits that fly: hearts, stars, feathers
class Fly{
  constructor(F,S){this.sets={};for(const[n,c]of[['heart',14],['star',48],['feather',44]]){const m=make(F[n],{defines:{INST:1},count:c,cast:0,side:T.DoubleSide});const a=[...Array(c)].map(()=>({l:0,p:new V3,v:new V3,r:new V3,w:new V3,s:1}));m.visible=false;m.u.uHi.value=n==='feather'?.1:.35;S.add(m);this.sets[n]={m,a,i:0,on:0}}}
  add(n,x,y,z,vx,vy,vz,life,s=1){const S=this.sets[n],b=S.a[S.i++%S.a.length];b.p.set(x,y,z);b.v.set(vx,vy,vz);b.l=b.L=life;b.s=s;b.r.set(n==='feather'?rnd(0,6):0,rnd(0,6),n==='heart'?0:rnd(0,6));b.w.set(rnd(-3,3),rnd(-4,4),rnd(-3,3));S.on=1;S.m.visible=true}
  hearts(x,y,z,n=4){for(let i=0;i<n;i++)this.add('heart',x+rnd(-.12,.12),y+rnd(0,.1),z+rnd(-.12,.12),rnd(-.12,.12),rnd(.35,.6),rnd(-.12,.12),rnd(1,1.5),rnd(.7,1.15))}
  stars(x,y,z,n=10,k=1){for(let i=0;i<n;i++){const a=i/n*6.28+rnd(-.2,.2),v=rnd(.7,1.4)*k;this.add('star',x,y,z,Math.cos(a)*v,rnd(1.3,2.4)*Math.sqrt(k),Math.sin(a)*v,rnd(.7,1.1),rnd(.55,1.0))}}
  feathers(x,y,z,n=16){for(let i=0;i<n;i++)this.add('feather',x+rnd(-.35,.35),y+rnd(0,.15),z+rnd(-.5,.5),rnd(-.7,.7),rnd(1.1,2.3),rnd(-.7,.7),rnd(2.2,3.8),rnd(.9,1.5))}
  update(dt,t){for(const n in this.sets){const S=this.sets[n];if(!S.on)continue;let on=0;S.a.forEach((b,i)=>{let s=0;if(b.l>0){on=1;b.l-=dt;const u=1-b.l/b.L;b.p.addScaledVector(b.v,dt);
      if(n==='heart'){b.v.x+=Math.sin(t*4+i)*.5*dt;b.r.y=Math.sin(t*3+i)*.7;s=b.s*Math.sin(PI*Math.pow(clamp(u,0,1),.5))}
      else if(n==='star'){b.v.y-=5.2*dt;b.v.multiplyScalar(Math.exp(-1.1*dt));if(b.p.y<.03&&b.v.y<0){b.p.y=.03;b.v.y*=-.45}b.r.y+=b.w.y*2*dt;b.r.z+=b.w.z*dt;s=b.s*Math.min(1,b.l*4)}
      else{b.v.multiplyScalar(Math.exp(-2.2*dt));b.v.y=Math.max(-.42,b.v.y-2.1*dt);b.v.x+=Math.sin(t*2.6+i*1.7)*1.3*dt;b.v.z+=Math.cos(t*2.1+i*2.3)*1.1*dt;if(b.p.y<.02){b.p.y=.02;b.v.set(0,0,0)}else{b.r.x+=b.w.x*.5*dt;b.r.y+=b.w.y*.4*dt;b.r.z=Math.sin(t*2.2+i)*.6}s=b.s*Math.min(1,b.l*2)}}
      _e.set(b.r.x,b.r.y,b.r.z);_m.compose(b.p,_q.setFromEuler(_e),_s.setScalar(Math.max(s,.0001)));S.m.setMatrixAt(i,_m)});S.m.instanceMatrix.needsUpdate=true;S.on=on;S.m.visible=!!on}}
}
// ---------------------------------------------------------------- dust in the sunbeam, steam over the tea
class Motes{
  constructor(S,box,n,steam=[]){const g=new T.BufferGeometry,k=steam.length*9,N=n+k,p=new Float32Array(N*16),c=new Float32Array(N*12),q=new Float32Array(N*8),ix=[];for(let i=0;i<N;i++){const r=i<n?[Math.random(),Math.random(),Math.random(),Math.random()]:[2+Math.random(),(i-n)/9%1,Math.random(),Math.random()];for(let j=0;j<4;j++){p.set(r,i*16+j*4);if(i>=n)c.set(steam[(i-n)/9|0],i*12+j*3);q.set([j&1?1:-1,j&2?1:-1],i*8+j*2)}ix.push(i*4,i*4+1,i*4+3,i*4,i*4+3,i*4+2)}
    g.setAttribute('position',new T.BufferAttribute(c,3));g.setAttribute('s',new T.BufferAttribute(p,4));g.setAttribute('q',new T.BufferAttribute(q,2));g.setIndex(ix.length>65535?new T.BufferAttribute(new Uint32Array(ix),1):new T.BufferAttribute(new Uint16Array(ix),1));
    this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{time:G.time,wind:G.wind,sunMap:G.sunMap,sunM:G.sunM,sunCol:G.sunCol,skyCol:G.skyCol,lo:{value:new V3(box[0],.05,box[1])},sz:{value:new V3(box[2],2.5,box[3])},px:{value:1}},
      vertexShader:`attribute vec4 s;attribute vec2 q;varying vec2 k2;uniform float time,wind,px;uniform vec3 lo,sz,sunCol,skyCol;uniform mat4 sunM;uniform highp sampler2DShadow sunMap;varying vec4 c;varying float soft;
        void main(){ vec3 w;float a;float r;
          if(s.x<1.5){ vec3 q3=fract(s.xyz+vec3(.010,-.006,.014)*time*(.6+s.w)); w=lo+q3*sz+vec3(sin(time*.5+s.w*40.),sin(time*.7+s.w*70.)*.6,cos(time*.43+s.w*50.))*.07; vec4 l=sunM*vec4(w,1.);vec3 k=l.xyz*.5+.5;float lit=texture(sunMap,vec3(k.xy,k.z-.002)); float e=min(min(q3.x,1.-q3.x),min(min(q3.y,1.-q3.y),min(q3.z,1.-q3.z)));a=smoothstep(0.,.08,e)*(.5+.5*sin(time*(1.+s.w*2.)+s.w*90.));c=vec4(sunCol*.24*lit+skyCol*.006,0.)*a;r=.0045+.0055*s.w;soft=.0; }
          else{ float u=fract(s.y+time*.22);w=position+vec3(sin(time*1.3+s.y*9.+u*4.)*.05*u+wind*.10*u,u*.34,cos(time*1.1+s.y*7.)*.04*u);a=sin(3.1416*u);c=vec4(vec3(.85)*(skyCol*.16+sunCol*.07),.0)*a*.34;c.a=.10*a;r=.022+.060*u;soft=1.; }
          vec4 v=viewMatrix*vec4(w,1.);float mn=1.3*(-v.z)/(projectionMatrix[1][1]*px);v.xy+=q*max(r,mn);k2=q;gl_Position=projectionMatrix*v; }`,
      fragmentShader:'precision highp float;varying vec4 c;varying vec2 k2;varying float soft;void main(){float d=length(k2);float k=mix(smoothstep(1.,.2,d),exp(-d*d*3.)*step(d,1.),soft);if(k<.01)discard;gl_FragColor=c*k;}'}));
    this.m.frustumCulled=false;this.m.renderOrder=60;S.add(this.m)}
}
// ---------------------------------------------------------------- the cat
class Cat{
  constructor(F,S){const g=this.g=new T.Group;this.s=1.42;g.scale.setScalar(this.s);S.add(g);const mk=(n,to,x=0,y=0,z=0)=>{const m=make(F[n]);m.position.set(x,y,z);to.add(m);return m};
    this.b=new T.Group;g.add(this.b);mk('c_body',this.b);mk('c_bell',this.b);this.h=new T.Group;this.h.position.set(0,.086,.140);this.b.add(this.h);mk('c_head',this.h);mk('c_eyes',this.h);this.lids=mk('c_lids',this.h);this.lids.visible=false;
    this.legs=[[.034,.080],[-.034,.080],[.040,-.105],[-.040,-.105]].map(([x,z])=>mk('c_leg',this.b,x,-.032,z));this.tail=[];let at=this.b;for(let i=0;i<6;i++){const q=new T.Group;q.position.set(0,i?0:.034,i?-.050:-.145);at.add(q);mk(i===5?'c_tip':'c_tail',q);this.tail.push(q);at=q}
    this.pos=new V3;this.yaw=0;this.mode='off';this.k={h:.146,pitch:0,curl:0,hx:0,hy:0,leg:1,lift:0};this.ph=0;this.v=0;this.blink=2;this.t=0;this.on=null;this.off=new V3;this.job=[];this.show(false)}
  show(v){this.g.visible=v}
  // pose: run, sit, loaf, sleep, leap
  pose(dt,t){const k=this.k,m=this.mode,P={run:[.146,0,0,1],stand:[.146,0,0,1],sit:[.150,-.78,.8,1],loaf:[.074,0,1,0],sleep:[.066,0,1.25,0],ride:[.074,-.05,1,0],leap:[.150,-.25,0,1]}[m]||[.146,0,0,1];
    k.h=damp(k.h,P[0],9,dt);k.pitch=damp(k.pitch,P[1],9,dt);k.curl=damp(k.curl,P[2],6,dt);k.leg=damp(k.leg,P[3],10,dt);const br=Math.sin(t*(m==='sleep'?1.5:2.4))*.5+.5,run=m==='run'||m==='stand'?clamp(this.v/1.2,0,1):0;this.ph+=dt*(5+this.v*9)*run;
    this.g.position.copy(this.pos);this.g.rotation.y=this.yaw;const b=this.b;b.position.set(0,k.h+Math.abs(Math.sin(this.ph))*.020*run-(m==='sit'?0:0),0);b.rotation.set(k.pitch+Math.sin(this.ph*2)*.06*run,0,(this.tilt||0));b.scale.set(1+.02*br,1+.03*br,1);
    const L=this.legs;L.forEach((l,i)=>{const fr=i<2,a=this.ph+(i===0||i===3?0:PI)+(fr?0:.5);l.visible=k.leg>.12;l.scale.y=Math.max(.1,k.leg);let rx=Math.sin(a)*.75*run;if(m==='leap')rx=fr?-1.0:1.0;if(m==='sit'){rx=fr?-k.pitch:-1.35-k.pitch*.2}l.rotation.x=damp(l.rotation.x,rx,m==='run'?30:12,dt);l.position.y=-.032+(m==='sit'&&!fr?-.012:0)});
    this.tail.forEach((q,i)=>{const c=k.curl,w=Math.sin(t*(m==='sit'?2.2:1.4)-i*.7)*(m==='sleep'?.03:.16);q.rotation.set((1-c)*(i===0?.95:.16-.10*run)+(c>.3&&i===0?-.1-k.pitch*.9:0)+w*(1-c)*.4,c*(.62+(i===0?.5:0))+w*(c>.5?.35:1),0)});
    k.hx=damp(k.hx,this.hx||0,8,dt);k.hy=damp(k.hy,this.hy||0,8,dt);const sl=m==='sleep';this.h.position.set(0,sl?.030:.086,sl?.150:.140);this.h.rotation.set(-k.pitch+k.hx+(sl?.35:0)+(m==='run'?.05:0),k.hy+(sl?.55:0),sl?.30:0,'YXZ');
    this.blink-=dt;if(this.blink<-.12)this.blink=rnd(1.5,4.5);this.lids.visible=sl||this.blink<0||this.happy>0;this.happy=Math.max(0,(this.happy||0)-dt)}
}
// ================================================================ the whole of it
export const PRAISE=5;
export class Fun{
  constructor(g,F){this.g=g;this.F=F;const S=g.S,c=this.c={curtains:[],vines:[],bulbs:[],deco:[],perch:[],steam:[],noCat:[],flock:[g.A.w/2,g.A.h1/2,7,3.2],...(g.dress?.()||{})};
    this.fly=new Fly(F,S);this.cat=new Cat(F,S);this.things=[];
    const put=(n,x,y,z,ry=0,o={},wall)=>{const m=make(F[n],{cast:3,side:T.DoubleSide,...o});m.position.set(x,y,z);m.rotation.y=ry;S.add(m);if(wall&&g.W.deco)g.W.deco.push([m,wall,2.1]);this.things.push(m);return m};this.put=put;
    for(const[n,x,y,z,ry=0,sx=1,wall]of c.curtains)put(n,x,y,z,ry,{defines:{CURT:1},cast:1},wall).scale.set(sx,1,1);
    for(const[n,x,y,z,ry=0,s=1,wall]of c.vines)put(n,x,y,z,ry,{defines:{WIND:n==='boug'?'-.2':'-.3'}},wall).scale.setScalar(s);
    this.lamps=c.bulbs.map(([x0,y0,z0,x1,y1,z1,wall])=>{const l=Math.hypot(x1-x0,z1-z0),m=put('bulbs',(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,-Math.atan2(z1-z0,x1-x0),{cast:0,defines:{WIND:'-9.'}},wall);m.scale.set(l/2.4,1,1);m.M.m.defines.WIND='9.';m.u.uGlow.value.set(0,0);return m});
    for(const[n,x,y,z,ry=0,wall,o={}]of c.deco)this[n]=put(n,x,y,z,ry,o,wall);
    this.planes=(c.planes||[]).map(([x,y,z,r])=>{const m=put('planeA',x,y,z,r,{cast:1});m.r0=r;return m});
    this.socks=[0,1,2].map(()=>{const m=put('sock',0,-9,0,0,{cast:3});m.visible=false;return m});
    this.dz=[0,1,2,3].map(()=>{const m=put('star',0,-9,0,0,{cast:0});m.u.uHi.value=.5;m.visible=false;return m});
    const N=phone?9:12;this.nF=N;this.dove=make(F.dove,{defines:{INST:1,FLAP:1},count:N+c.perch.length,side:T.DoubleSide,cast:0});S.add(this.dove);this.doveAt=[...Array(N)].map(()=>({a:rnd(-.5,.5),r:rnd(-.9,.9),y:rnd(-.5,.5)}));
    this.pig=c.perch.map(([x,y,z,still],i)=>{const m=put('pigeon',x,y,z,rnd(0,6));return{m,x,y,z,still,yaw:rnd(0,6),t:rnd(0,3),st:'walk',ph:rnd(0,6),hx:x,hz:z}});
    this.motes=new Motes(S,[0,0,g.A.w,g.A.h1],phone?60:150,c.steam);g.V.extra.push(this.motes.m);
    this.pops=document.getElementById('pops')||(()=>{const d=document.createElement('div');d.id='pops';document.body.append(d);return d})();this.tray=document.getElementById('socks')||(()=>{const d=document.createElement('div');d.id='socks';document.getElementById('sun').append(d);return d})();
    this.reset()}
  get people(){return this.g.boys}
  reset(){const g=this.g;this.found=0;this.streak=0;this.bn=0;this.bt=9;this.idle=0;this.flip=0;this.lastB=0;this.wave=0;this.met=0;this.lifted={};this.nextG=2.5;this.cat.mode='off';this.cat.show(false);this.cat.job=[];this.cat.on=null;this.petT=0;this.dizzy=0;this.pops.innerHTML='';
    for(const s of this.socks){s.visible=false;s.st=0}for(const d of g.boys)d.ge=null;g.lina.ge=null;
    // who hides where changes every time
    const ids=Object.values(g.pc).filter(p=>!p.light&&!this.c.noHide?.includes(p.id)).map(p=>p.id);for(let i=ids.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[ids[i],ids[j]]=[ids[j],ids[i]]}
    const first=this.c.catFirst,at=this.c.catAt;this.hide={};const order=ids.slice();const catAt=at?null:first&&Math.random()<.35?first:order[0];if(catAt)this.hide[catAt]='cat';else this.bedCat(new V3(at[0],at[1],at[2]),at[3],1);let n=0;for(const k of order)if(k!==catAt&&n<3){this.hide[k]='sock';n++}this.total=Math.min(3,n);this.drawTray()}
  // a cat with a favourite place: asleep there until somebody makes a noise
  bedCat(p,yaw=this.cat.yaw,soft=0){const c=this.cat;c.show(true);c.pos.copy(p);c.yaw=yaw;c.on=null;c.mode='sleep';c.v=0;c.job=[{do:'sleep',d:soft?40+Math.random()*30:999}];this.napping=soft}
  drawTray(){const T_=this.tray;T_.innerHTML=[...Array(this.total)].map((_,i)=>`<svg viewBox="0 0 32 32" class="${i<this.found?'f':''}"><path d="M11 3h9v13c0 1.500 1 2.500 2.500 3l4 1.500c3 1 3 7.500-1 7.500h-9c-3 0-5.500-2-5.500-5z"/><path class="l" d="M11 8h9M11 12h9"/></svg>`).join('')}
  pop(key,x,y,z,big=0){const c=this.g.V.cam;_v.set(x,y,z).project(c);if(_v.z>1)return;const d=document.createElement('b');d.className=big?'big':'';d.textContent=key;d.style.left=clamp((_v.x*.5+.5)*100,12,88)+'%';d.style.top=clamp((.5-_v.y*.5)*100,16,78)+'%';d.style.setProperty('--r',rnd(-5,5).toFixed(1)+'deg');this.pops.append(d);setTimeout(()=>d.remove(),1500)}
  glowAt(x,z){G.mood.value.set(x,z,1)}
  someone(n,d,o){const a=this.people.filter(b=>!b.ge&&b.mesh.visible&&!b.act);if(!a.length)return;const b=pick(a);b.gesture(n,d,o);return b}
  all(n,d,o={}){this.people.forEach((b,i)=>{if(b.mesh.visible&&!b.act)b.gesture(n,d+rnd(-.2,.3),{wait:i*.07+rnd(0,.1),...o})})}
  // ---- what the game tells us
  grabbed(p){const g=this.g,k=this.hide[p.id];if(this.cat.on===p){this.cat.mode='ride';g.snd.play('meow2',{gain:.35});this.someone('point',1.3,{at:p.g.position})}
    if(k&&!this.lifted[p.id]){this.lifted[p.id]=1;const x=p.x,z=p.z;g.run((function*(f){yield .28;if(k==='cat')f.burst(x,z);else f.drop(x,z)})(this))}
    else if(!p.light&&!this.lifted[p.id]){this.lifted[p.id]=1;const x=p.x,z=p.z;if(Math.random()<.8)g.run((function*(f){yield .3;g.bits.dust(x,z,.3,.5,18,.06,1.5);yield .45;if(Math.random()<.6){g.snd.play('sneeze',{gain:.5,rate:1.25});const b=f.someone('sneeze',.9);g.byte.hop=0}})(this))}}
  burst(x,z){const g=this.g,c=this.cat;c.show(true);c.pos.set(x,0,z);c.on=null;c.mode='run';g.snd.play('meow',{gain:.6});g.bits.dust(x,z,.2,.3,14,.05,1.2);this.all('startle',.7);g.byte.ge='jump';if(!this.saidCat){this.saidCat=1;g.run((function*(){yield .7;g.tell('fun_cat','L')})())}g.run((function*(f){yield .8;f.all('laugh',1.4);g.snd.play('laugh',{gain:.5,pan:.3})})(this));this.plan('far')}
  drop(x,z){const g=this.g,s=this.socks.find(s=>!s.st);if(!s)return;s.st=1;s.t=0;s.x=clamp(x,.2,g.A.w-.2);s.z=z;s.visible=true;s.position.set(s.x,.02,s.z);s.rotation.y=rnd(0,6);g.snd.play('pop1',{gain:.5});this.fly.stars(s.x,.15,s.z,7,.6)}
  take(s){const g=this.g;s.st=2;s.t=0;s.from=s.position.clone();this.found++;g.snd.play('spark',{gain:.55,rate:1+.12*(this.found-1)});g.inp.rumble(.2,.5,120);this.pop(word('sock')+' '+num(this.found)+'/'+num(this.total),s.x,.5,s.z);this.drawTray();g.byte.ge='spin';if(this.found===1&&!this.saidS){this.saidS=1;g.run((function*(){yield .8;g.tell('fun_sock1','L')})())}else if(this.found===this.total){this.all('clap',1.6);g.run((function*(){yield .6;g.tell('fun_sock3','B')})())}}
  // a piece has landed: how well, and who noticed
  landed(p){const g=this.g,calm=g.bumps===this.lastB;this.lastB=g.bumps;this.streak=calm?this.streak+1:0;const big=g.weight(p),n=this.streak;this.scare(p.x,p.z);
    if(g.mode!=='play')return;if(calm){const w=word('praise').split('|'),i=Math.min(w.length-1,n>=5?4:n-1);g.run((function*(f){yield .22;f.pop(n>1?w[i]+' ×'+num(n):w[i],p.x,.9,p.z,n>=3);g.snd.play('pop1',{gain:.35,rate:1+Math.min(8,n)*.09});f.fly.stars(p.x,.45,p.z,Math.min(16,4+n*2),.8);if(n>=3&&n%3===0){f.all('clap',1.5);g.snd.play('gig'+(1+Math.random()*3|0),{gain:.4})}})(this))}
    const c=this.cat;if(c.g.visible&&!c.on){const b=g.R.box(p);if(c.pos.y<.3&&c.pos.x>b.x0-.05&&c.pos.x<b.x1+.05&&c.pos.z>b.z0-.05&&c.pos.z<b.z1+.05&&!p.light){c.job=[];g.snd.play('meow2',{gain:.5});this.plan('floor')}}
    if(c.mode==='ride'){c.mode='loaf';c.wait=rnd(3,6)}
    g.lina.gesture(big>=1?'phew':'dust',1.0)}
  // wood meets wall
  knock(v,side){const g=this.g;this.streak=0;if(this.napping&&v>.7){this.napping=0;g.snd.play('meow2',{gain:.45});this.plan('floor')}if(v>.9&&g.carry?.byte&&this.dizzy<=0){const h=g.carry,q=h.byte,wall=q.x<.24||q.x>g.A.w-.24||Math.hypot(h.vx,h.vz)>0;if(Math.random()<.55&&wall){this.dizzy=2.2;g.snd.play('boing',{gain:.5});g.snd.play('dizzy',{gain:.5});this.someone('laugh',1.5);g.snd.play('gig'+(1+Math.random()*3|0),{gain:.35,pan:.3});this.pop(word('bonk'),q.x,1.2,q.z)}}
    if(this.cat.mode==='ride'&&v>.9){this.cat.on=null;g.snd.play('meow',{gain:.5});this.plan('floor')}this.scare(g.pos.x,g.pos.z,.4)}
  refused(p){const g=this.g;this.someone('no',1.2);if(Math.random()<.5)this.someone('palm',1.4);g.byte.ge='no';g.snd.play('pop2',{gain:.3})}
  joy(k){const g=this.g;this.met++;const d=g.boys.find(b=>b.name===k||b.who===k)||null,p=d?.g.position||g.pos;this.glowAt(p.x,p.z);this.fly.hearts(p.x,1.3,p.z,5);for(const b of this.people)if(b!==d&&!b.act)b.gesture('clap',1.5,{wait:.2+rnd(0,.25)});g.lina.gesture('tada',1.2);if(g.J.n===5)g.run((function*(f){yield 1.2;f.fly.stars(g.pos.x,1.4,g.pos.z,18,1.3);f.all('dance',3.2);g.byte.ge='spin';g.lina.gesture('dance',2.6)})(this))}
  bounced(bed,v){const g=this.g;this.bn=this.bt<1.5?this.bn+1:1;this.bt=0;if(this.bn===2)this.someone('clap',1);if(this.bn>=3&&v>2.2){this.flip=.0001;this.fly.feathers(bed.x,.5,bed.z,10+this.bn*2);g.snd.play('wee',{gain:.45});this.pop(word('flip')+(this.bn>3?' ×'+num(this.bn-2):''),g.pos.x,1.7,g.pos.z,1);this.all('clap',1.1);if(this.cat.on===bed){this.cat.on=null;this.plan('floor')}}}
  scare(x,z,k=1){for(const q of this.pig)if(q.st==='walk'&&Math.random()<.75*k){q.st='fly';q.t=-rnd(0,.25);q.a=rnd(0,6.28)}if(this.pig.length&&!(this.flapT>0)){this.flapT=4;this.g.snd.play('flap2',{gain:.25})}}
  // ---- the cat makes up its mind
  top(p,x,z){let y=0;const r2=.16*.16;for(const o of p.parts||[]){if(!o.visible||!o.geometry?.attributes.aP)continue;o.updateWorldMatrix(true,false);const P=o.geometry.attributes.aP.array,l=o.u.uLo.value,s=o.u.uSz.value,e=o.matrixWorld.elements;for(let i=0;i<P.length;i+=4){const a=l.x+P[i]/65535*s.x,b=l.y+P[i+1]/65535*s.y,c=l.z+P[i+2]/65535*s.z,X=e[0]*a+e[4]*b+e[8]*c+e[12]-x,Z=e[2]*a+e[6]*b+e[10]*c+e[14]-z;if(X*X+Z*Z<r2){const Y=e[1]*a+e[5]*b+e[9]*c+e[13];if(Y>y)y=Y}}}return y}
  plan(how){const g=this.g,c=this.cat,S=g.all.filter(p=>!p.held&&!p.off&&!p.hung&&!this.c.noCat.includes(p.id)&&!this.c.noCat.includes(p.kind));c.job=[];
    if(how!=='floor'&&how!=='far'&&S.length&&Math.random()<.75||how==='top'){const p=pick(S),y=p.light?.03:this.top(p,p.x,p.z);if(y<2.35&&!(p.light&&!p.flat)){this.route(p.x,p.z,.55);c.job.push({do:'leap',x:p.x,y,z:p.z,p});c.job.push({do:Math.random()<.5?'sleep':'loaf',d:rnd(8,18)});return}}
    for(let i=0;i<40;i++){const x=rnd(.25,g.A.w-.25),z=rnd(.3,g.A.h1-.3);if(!g.open(x,z,[...g.stat,...g.fixed,...g.solids()],.16)||(how==='far'&&Math.hypot(x-c.pos.x,z-c.pos.z)<1.2))continue;this.route(x,z,0);c.job.push({do:'sit',d:rnd(3,7)});return}c.job.push({do:'sit',d:2})}
  route(x,z){const g=this.g,c=this.cat,A_=g.A,a=c.pos.z<A_.d+.06,b=z<A_.d+.06;if(c.pos.y>.1)c.job.push({do:'down'});if(a!==b){const dx=(A_.dx0+A_.dx1)/2;c.job.push({do:'run',x:dx,z:a?A_.d-.12:A_.h0+.12},{do:'run',x:dx,z:a?A_.h0+.15:A_.d-.15})}c.job.push({do:'run',x,z})}
  catStep(dt,t){const c=this.cat,g=this.g;if(!c.g.visible)return;const j=c.job[0];c.tilt=0;
    if(c.on){const p=c.on,o=p.lift||p.g;if(p.off){c.on=null;this.plan('floor')}else{_v.copy(c.off);o.updateWorldMatrix(true,false);o.localToWorld(_v);c.pos.copy(_v);if(p.held){c.mode='ride';c.yaw=p.g.rotation.y+c.yo;c.hy=Math.sin(t*2.6)*.7;c.hx=-.1;c.tilt=clamp((g.carry?.vx||0)*.12,-.2,.2)}else if(c.mode==='ride')c.mode='loaf'}}
    if(j&&!(c.on&&c.on.held)){j.t=(j.t||0)+dt;
      if(j.do==='down'){c.on=null;c.mode='leap';j.y0??=c.pos.y;j.tx??=(()=>{const S=[...g.stat,...g.fixed,...g.solids()];for(let r=.3;r<1.4;r+=.15)for(let i=0;i<12;i++){const a=i/12*6.28+j.y0*9,x=c.pos.x+Math.cos(a)*r,z=c.pos.z+Math.sin(a)*r;if((z<g.A.d+.06)===(c.pos.z<g.A.d+.06)&&g.open(x,z,S,.12))return[x,z]}return[c.pos.x,c.pos.z]})();j.x0??=c.pos.x;j.z0??=c.pos.z;const u=clamp(j.t/.42,0,1),e=ease(u);c.pos.set(j.x0+(j.tx[0]-j.x0)*e,j.y0*(1-u*u)+Math.sin(u*PI)*.12,j.z0+(j.tx[1]-j.z0)*e);if(Math.hypot(j.tx[0]-j.x0,j.tx[1]-j.z0)>.05)c.yaw+=angle(c.yaw,Math.atan2(j.tx[0]-j.x0,j.tx[1]-j.z0))*(1-Math.exp(-14*dt));if(u>=1){c.pos.y=0;g.snd.play('soft2',{gain:.2});c.job.shift()}}
      else if(j.do==='run'){c.mode='run';const dx=j.x-c.pos.x,dz=j.z-c.pos.z,l=Math.hypot(dx,dz),sp=j.slow?.6:1.9;c.v=damp(c.v,l<.3?.9:sp,8,dt);if(l<.07||j.t>4){c.job.shift()}else{const s=Math.min(l,c.v*dt);c.pos.x+=dx/l*s;c.pos.z+=dz/l*s;c.yaw+=angle(c.yaw,Math.atan2(dx,dz))*(1-Math.exp(-12*dt));let y=0;const last=c.job[1]?.do==='leap'?c.job[1].p:null;for(const b of g.solids()){if(b.p===last||!b.p||b.p.held)continue;if(c.pos.x>b.x0&&c.pos.x<b.x1&&c.pos.z>b.z0&&c.pos.z<b.z1){const h=b.p.kind==='bed'?.40:g.R.KINDS[b.p.kind]?.h||.5;if(h<1)y=Math.max(y,h)}}if(last&&l<.75){c.job.shift()}c.pos.y=damp(c.pos.y,y,y>c.pos.y?22:12,dt)}c.hx=0;c.hy=0}
      else if(j.do==='leap'){c.mode='leap';j.f??=c.pos.clone();const d=.34+.10*j.y,u=clamp(j.t/d,0,1),e=ease(u);if(j.p.held){c.job=[];this.plan('floor');return}c.pos.set(j.f.x+(j.x-j.f.x)*e,j.f.y+(j.y-j.f.y)*Math.min(1,u*1.15)+Math.sin(u*PI)*.28,j.f.z+(j.z-j.f.z)*e);c.yaw+=angle(c.yaw,Math.atan2(j.x-j.f.x,j.z-j.f.z))*(1-Math.exp(-14*dt));if(u>=1){c.pos.set(j.x,j.y,j.z);c.on=j.p;const o=j.p.lift||j.p.g;o.updateWorldMatrix(true,false);c.off.copy(o.worldToLocal(_v.copy(c.pos)));c.yo=c.yaw-j.p.g.rotation.y;if(j.p.kind==='bed')j.p.sqV=(j.p.sqV||0)+.6;g.snd.play('soft1',{gain:.25});c.job.shift()}}
      else{c.mode=j.do;c.v=0;if(j.do==='sit'){const p=g.pos;c.hy=clamp(angle(c.yaw,Math.atan2(p.x-c.pos.x,p.z-c.pos.z)),-1,1);c.hx=-.25}else{c.hy=0;c.hx=0}if(j.do==='sleep'&&j.t%1.9<dt&&Math.hypot(g.pos.x-c.pos.x,g.pos.z-c.pos.z)<1.1)g.snd.play('purr',{gain:.22});if(j.t>j.d)c.job.shift()}}
    else if(!j&&!c.on?.held)this.plan(Math.random()<.5?'top':'floor');
    // she stops beside it, and it knows
    const near=Math.hypot(g.pos.x-c.pos.x,g.pos.z-c.pos.z)<.62&&!g.carry&&g.mode==='play'&&g.vel.lengthSq()<.02&&c.mode!=='run'&&c.mode!=='leap';this.petT=near?this.petT+dt:0;if(this.petT>.7&&!(this.petC>0)){this.petC=5;c.happy=2;this.fly.hearts(c.pos.x,c.pos.y+.35,c.pos.z,4);g.snd.play('purr',{gain:.5});g.lina.gesture('pet',1.5,{at:c.pos});}this.petC=Math.max(0,(this.petC||0)-dt);
    c.pose(dt,t)}
  // ---- every frame
  update(dt,play){const g=this.g,t=g.time,W=G.wind;this.gust=(this.gust??6)-dt;if(this.gust<0){this.gust=rnd(7,15);this.gu=1}this.gu=Math.max(0,(this.gu||0)-dt*.35);W.value=damp(W.value,clamp(.20+.13*Math.sin(t*.37)+.09*Math.sin(t*.91+1)+.55*Math.sin(Math.min(1,this.gu)*PI),0,1),2.5,dt);
    const m=G.mood.value;if(m.z>0)m.z=Math.max(0,m.z-dt*.8);
    this.motes.m.material.uniforms.px.value=g.V.H*.5*1;
    this.fly.update(dt,t);this.catStep(dt,t);this.bt+=dt;this.flapT=Math.max(0,(this.flapT||0)-dt);
    for(const s of this.socks){if(!s.st)continue;s.t+=dt;if(s.st===1){const p={x:s.x,z:s.z};g.push(p,.12,g.solids().filter(b=>!b.p?.light));s.x=clamp(p.x,.14,g.A.w-.14);s.z=clamp(p.z,.14,g.A.h1-.14);const q=Math.min(1,s.t*3);s.position.set(s.x,.02+Math.abs(Math.sin(t*3.4))*.05+Math.sin(q*PI)*.35,s.z);s.rotation.y+=dt*1.6;s.scale.setScalar(1.25*A.back(q));s.u.uHi.value=.18+.18*Math.sin(t*6);if(play&&Math.hypot(g.pos.x-s.x,g.pos.z-s.z)<.44&&s.t>.35)this.take(s)}else if(s.st===2){const u=clamp(s.t/.55,0,1),b=g.byte.pos;s.position.lerpVectors(s.from,_v.copy(b).setY(b.y+.1),ease(u));s.position.y+=Math.sin(u*PI)*.5;s.rotation.y+=dt*14;s.scale.setScalar(1.25*(1-u*.8));if(u>=1){s.st=3;s.visible=false}}}
    // Byte, when a wall has met him
    const B=g.byte;this.dizzy=Math.max(0,this.dizzy-dt);B.dz=this.dizzy>0?1:0;this.dz.forEach((q,i)=>{q.visible=this.dizzy>.15;if(q.visible){const a=t*5+i*PI/2;q.position.set(B.pos.x+Math.cos(a)*.24,B.pos.y+.72+Math.sin(t*9+i)*.02,B.pos.z+Math.sin(a)*.24);q.rotation.y=-a;q.scale.setScalar(.75)}});
    // planes on their threads
    for(const q of this.planes){q.rotation.y=q.r0+Math.sin(t*.35+q.r0)*.9+W.value*.8*Math.sin(t*.8+q.r0);q.rotation.x=Math.sin(t*.9+q.r0)*.08}
    // birds: a flock that turns over the roofs, and a few that walk about near the house
    const[fx,fz,fr,fy]=this.c.flock,ta=t*.34,M=_m,low=(this.c.dark?this.c.dark(g):g.day>1.05)?60:0;for(let i=0;i<this.nF;i++){const q=this.doveAt[i],a=ta+q.a+Math.sin(t*.21+i)*.10,r=fr+q.r+Math.sin(ta*.9)*1.6;_e.set(-.06,-a+PI*1.0,.42,'YXZ');_q.setFromEuler(_e);M.compose(_v.set(fx+Math.cos(a)*r*1.12,fy+q.y+Math.sin(a*2)*.5-low,fz+Math.sin(a)*r),_q,_s.set(1.25,1.25,1.25));this.dove.setMatrixAt(i,M)}
    this.pig.forEach((q,i)=>{q.t+=dt;q.m.visible=q.st==='walk'&&!low;let hide=1;if(q.st==='walk'){const c=Math.floor(q.t/1.7+q.ph),peck=Math.max(0,Math.sin(q.t*7+q.ph))*(c%3===0?1:0),mv=c%3===1&&!q.still?1:0;if(q.still)q.yaw+=Math.sin(q.t*.5+q.ph)*.006;q.m.rotation.set(peck*.55,q.yaw,0,'YXZ');if(mv){q.hx+=Math.sin(q.yaw)*.16*dt;q.hz+=Math.cos(q.yaw)*.16*dt;if(Math.hypot(q.hx-q.x,q.hz-q.z)>.3)q.yaw+=angle(q.yaw,Math.atan2(q.x-q.hx,q.z-q.hz))*(1-Math.exp(-5*dt))}q.m.position.set(q.hx,q.y+Math.abs(Math.sin(q.t*9))*.008*mv,q.hz)}
      else if(q.t>0){const d=7.5,u=q.t/d;if(u>=1){q.st='walk';q.t=0}else{hide=0;const rr=Math.sin(Math.min(1,u)*PI)*4.5,a=q.a+u*4.2;_v.set(q.x+Math.cos(a)*rr-Math.cos(q.a)*0,q.y+.1+Math.sin(Math.min(1,u)*PI)*3.4,q.z+Math.sin(a)*rr);const b=u<.5?1:-1;_e.set(u<.15?-.5:0,Math.atan2(-Math.sin(a)*4.2*rr+Math.cos(a)*b*9,Math.cos(a)*4.2*rr+Math.sin(a)*b*9),.3,'YXZ');M.compose(_v,_q.setFromEuler(_e),_s.set(1.1,1.1,1.1));this.dove.setMatrixAt(this.nF+i,M)}}
      if(hide){M.makeTranslation(0,-60,0);this.dove.setMatrixAt(this.nF+i,M)}});this.dove.instanceMatrix.needsUpdate=true;
    // the string of lights comes on with the evening
    const ev=this.c.lit?this.c.lit(g):T.MathUtils.smoothstep(g.day,.62,.95);for(const l of this.lamps)l.u.uGlow.value.set(0,ev*(.85+.15*Math.sin(t*2.1+l.position.x)));
    // people fidget. whoever is happy moves with the music
    const beat=g.snd.beat?.()??t*1.6;for(const d of g.boys){d.groove=damp(d.groove||0,(g.ok?.[d.name]||g.ok?.[d.who])&&!d.act?1:0,2,dt);d.beat=beat}
    if(play){this.nextG-=dt;if(this.nextG<0){this.nextG=rnd(1.6,3.6);const c=g.carry;if(c&&Math.random()<.5)this.someone('point',1.3,{at:new V3(c.x,.8,c.z)});else{const r=Math.random();if(r<.28){const b=this.someone('wave',1.7);if(b&&!c&&!g.hand&&g.vel.lengthSq()<.05&&Math.random()<.7)g.run((function*(){yield .6;g.lina.gesture('wave',1.3)})())}else if(r<.42)this.someone('yawn',1.9);else if(r<.56)this.someone('scratch',1.5);else if(r<.72){this.someone('laugh',1.4);g.snd.play('gig'+(1+Math.random()*3|0),{gain:.22,pan:.3})}else if(r<.86)this.someone('stretch',1.9);else this.someone('whisper',1.6)}}
      const still=g.vel.lengthSq()<.02&&!g.carry&&!g.hand;this.idle=still?this.idle+dt:0;if(this.idle>4.5){this.idle=-rnd(1,4);g.lina.gesture(pick(['stretch','look','phew','scratch']),1.8)}}
  }
  // Lina in the air, over her own head
  body(L,dt){const g=this.g;if(this.flip>0){this.flip+=dt/.62;const u=Math.min(1,this.flip),h=.60,a=-2*PI*ease(u),f=g.face;L.g.rotation.set(a,f,0,'YXZ');const dy=h-h*Math.cos(a),dz=-h*Math.sin(a);L.g.position.x+=Math.sin(f)*dz;L.g.position.z+=Math.cos(f)*dz;L.g.position.y+=dy;if(u>=1||(g.y<=.40&&g.vy<=0&&u>.5)){this.flip=0;L.g.rotation.set(0,f,0)}}else if(L.g.rotation.x)L.g.rotation.set(0,g.face,0)}
  medals(r){const m={calm:r.bumps===0&&r.n>=4,early:r.n===5&&this.g.light>(this.c.early??.35),socks:this.total>0&&this.found>=this.total},a=this.g.album,o=a.medals||{},fresh={};for(const k in m)if(m[k]&&!o[k]){o[k]=1;fresh[k]=1}a.medals=o;return{have:o,now:m,fresh,found:this.found,total:this.total}}
}
