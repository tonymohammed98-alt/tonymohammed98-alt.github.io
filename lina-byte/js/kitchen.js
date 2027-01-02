// Level 2, The Fridge in the Doorway: every door has to open, and the school bus is on its way.
import {T,G,make,day,setSite} from './engine.js';
import {World,COL,SITE,LAMP,Fridge,Cooker,Sink,Count,Gas,Cup,Stool,Hose} from './kitchen-world.js';
import {Doll} from './dolls.js';
import * as A from './anim.js';
import * as R from './kitchen-rules.js';
import {Stage,Chalk,Bits,clamp} from './stage.js';
import {PEOPLE,ICON,PLAN,IDEAS,TEXT} from './kitchen-text.js';
const V3=T.Vector3,{damp,ease,back,angle}=A,PI=Math.PI,sm=T.MathUtils.smoothstep;
const WHO=['mama','baba','karim','nour'],RISER=.17,TREAD=.27,FOOT=4.30;
const B=([a,b,c,d])=>({x0:a,z0:b,x1:c,z1:d}),STAT=[[-1,-1,0,7],[3,-1,4,7],[2,-1,4,2.12],[-1,-1,4,0],[-1,4.72,4,7],[-1,2,.70,2.12],[1.50,2,4,2.12]].map(B),STAIRS=B([2.12,2.12,3,FOOT]);
const START=()=>[['fridge',1.10,2.53,0],['cooker',1.50,1.33,3],['gas',.99,.24,0],['stool',.40,.42,0],['sink',.25,3.40,1],['count',.25,4.20,1],['cup',1.02,4.55,2]];
// where each of them waits on the stairs: step, x
const SEAT={mama:[1,2.36],nour:[2,2.74],karim:[3,2.35],baba:[5,2.66]},seatZ=i=>FOOT-i*TREAD-.11,stairY=z=>RISER*Math.max(0,Math.min(16,Math.ceil((FOOT-z)/TREAD)));
const AIRS={fridge:.07,cooker:.10,sink:.10,count:.11,gas:.14},PACE={fridge:1.28,cooker:1.5,sink:1.48,count:1.58,gas:1.8,cup:1.7};

export class Kitchen extends Stage{
  static id='fridge';static people=PEOPLE;static icon=ICON;static plan=PLAN;static ideas=IDEAS;static text=TEXT;static col=COL;rise=1;
  // what hangs, grows, glows and flies about here
  dress(){return{
    vines:[['vineJ',1.0,2.30,.03,0,.62,'kN'],['vineT',-0.15,0.02,1.0,-PI/2,1.05],['vineJ',-0.15,0.02,3.3,-PI/2,1.05],['vineJ',0.9,0.02,4.88,PI,0.95]],
    bulbs:[[.06,2.52,.06,1.94,2.52,.06,'kN'],[2.955,2.56,2.3,2.955,2.56,4.6,'hE']],
    perch:[[.74,1.085,-.12,1],[-3.4,0,1.2],[-3.9,0,2.2],[-3.1,0,3.0],[-4.2,0,3.4]],steam:[[1.9,1.0,.5]],noCat:['cup','gas'],noHide:['cup','count','sink'],catFirst:'fridge',
    flock:[1.5,2.0,8,3.8],lit:g=>1-sm(g.day,.30,.55),dark:g=>g.day<.34}}
  setup({P,C,D},S){setSite(SITE);
    Object.assign(this,{R,A:{w:3,wr:2,d:2,h0:2.12,h1:4.72,dx0:.70,dx1:1.50},stat:STAT,fixed:[STAIRS],len:7*60,store:'fridge.album',eye:{x:1.35,zr:1.3,zh:2.35,d:8.3,dp:14.8,az:-.42,el:.76},door:{in:{x:1.1,z:1.85},way:[{x:1.45,z:3.3},{x:1.1,z:2.6},{x:1.1,z:1.95}]},band:{mama:'oud',baba:'drum',karim:'qan',nour:'box',byte:'riq'},castRest:7,girth:.15});
    this.W=new World(P,C);S.add(this.W.g);this.bits=new Bits(P,S,PEOPLE,COL);
    for(const C_ of[Fridge,Cooker,Sink,Count,Gas,Cup,Stool]){const p=new C_(P);this.reg(p.kind,p)}
    this.hose=new Hose(S);this.zoneA=new Chalk(S);this.zoneB=new Chalk(S);this.V.extra.push(this.zoneA.g,this.zoneB.g,this.hose.m);
    // the kitchen door can be used like anything else
    const W=this.W;this.pd={id:'door',kind:'door',use:1,bias:.10,parts:[W.leaf,...W.wheels],x:1.1,z:2.06,r:0,box:()=>({x0:.42,x1:1.50,z0:2.02,z1:2.10})};this.uses=[this.pd];
    this.boys=WHO.map((k,i)=>{const d=new Doll(D,k).add(S);d.i=i;d.who=k;d.off=i*1.7;d.st='sit';return d});
    this.hold={tray:make(P.tray),cup:make(P.pcup),milk:make(P.milkb),sand:make(P.sand)};for(const k in this.hold){this.hold[k].cast=7;S.add(this.hold[k])}
  }
  who={kin:'B',kwhy:'B',kinside:'B',kfire:'B',kpots:'B',kwhere:'B',kstand:'B',kagain:'B'};
  close(){this.hose.close();super.close()}
  massOf(p){return p.kind==='fridge'?1.35:p.kind==='gas'||p.kind==='cup'?.6:.95}
  paceOf(p){return PACE[p.kind]||1.6}
  airOf(p,h){return p.kind==='cup'?.16*(1-h.u)+.05*h.u:AIRS[p.kind]||.1}
  gripY(p,h){return p.kind==='fridge'?h.air+.86:p.kind==='cup'?R.HANG*h.u+h.air+.30*(1-h.u)+.03:p.kind==='gas'?h.air+.56:h.air+.64}
  weight(p){return p.kind==='fridge'?1.3:p.kind==='cup'?(p.up?.4:.6):p.kind==='gas'?.7:1}
  sizeOf(p){return p.kind==='door'?{w:.80,d:.10}:R.KINDS[p.kind]}
  // the door is a wall of its own
  leaf(){const W=this.W;if(this.rail)return W.slid>.5?[B([0,2.12,.785,2.20])]:[];const o=[],a=W.a;for(let k=.05;k<R.LEAF+.01;k+=.0975){const x=1.5-Math.cos(a)*k,z=2-Math.sin(a)*k;o.push({x0:x-.05,x1:x+.05,z0:z-.04,z1:z+.05})}return o}
  solids(){const o=[];for(const p of this.all)if(!p.held&&!(p.kind==='cup'&&p.up))o.push(p.kind==='stool'?{x0:p.x-.10,x1:p.x+.10,z0:p.z-.10,z1:p.z+.10,p}:{...R.box(p),p});return o}
  carryList(h){const p=h.p,o=[...STAT,STAIRS];for(const q of this.all){if(q===p||q.held)continue;const hung=q.kind==='cup'&&q.up;if(h.up?(hung||R.KINDS[q.kind].h>1.4):(!hung||p.kind==='fridge'))o.push(R.box(q))}if(h.up)o.push(B([.6,2,1.6,2.12]));else o.push(...this.leaf());return o}
  liftLabel(h){return h.p.kind==='cup'?(h.up?'down':'up'):h.p.kind==='fridge'?'flip':null}
  keyLabel(p){return p.kind==='fridge'?'flip':null}
  useLabel(){return this.rail?'tohinge':'torail'}
  liftKey(h){const p=h.p;if(p.kind==='fridge')this.key2(p);else if(p.kind==='cup'){h.up=h.up?0:1;this.snd.play(h.up?'up':'down',{gain:.6});this.snd.play('whoosh',{gain:.35});this.inp.rumble(.3,.3,120);this.hintDone('up')}}
  key2(p){p.hinge*=-1;p.open=Math.max(p.open,.16);p.move();this.snd.play('clank',{gain:.45,rate:1.5});this.snd.play('switch',{gain:.5});this.inp.rumble(.2,.4,90);this.hintDone('flip');this.judge(p.held?undefined:p)}
  // hinges or a rail: both are allowed, and it can always be put back
  use(){const W=this.W,g=this;if(this.doorT)return;if(!this.rail){for(const p of this.all){const b=R.box(p);if(!p.held&&b.z0>2&&b.z0<2.2&&b.x0<.79){this.snd.play('no',{gain:.7});this.ui.flash('no_rail');return}}}
    const to=this.rail?0:1;this.doorT=1;this.hintDone('rail');this.run((function*(){
      if(to){g.snd.play('ratch',{gain:.6});g.inp.rumble(.3,.5,300);let t=0;while(t<.55){t+=g.dt;W.rk=ease(t/.55);yield 0}W.rk=1;g.snd.play('clank',{gain:.5});g.rail=true;R.snap.S.rail=true;t=0;g.snd.play('slide',{gain:.7});while(t<.5){t+=g.dt;W.slid=ease(t/.5);yield 0}W.slid=1;g.snd.play('thudS',{gain:.5});g.cam.sh=.25;W.sway=Math.max(W.sway,.5);g.bits.dust(.05,2.2,.05,.1,6,.04,.7)}
      else{let t=0;g.snd.play('slide',{gain:.6,rate:.9});while(t<.5){t+=g.dt;W.slid=1-ease(t/.5);yield 0}W.slid=0;W.a=0;g.rail=false;R.snap.S.rail=false;t=0;g.snd.play('ratch',{gain:.6,rate:.9});while(t<.45){t+=g.dt;W.rk=1-ease(t/.45);yield 0}W.rk=0;g.snd.play('creak1',{gain:.5})}
      g.doorT=0;g.judge(g.pd)})())}
  picked(p){this.zoneA.ta=this.zoneB.ta=0}
  refused(p,why){this.ui.flash('no_'+why)}
  ouch(){}
  settled(p){const W=this.W;if(p.kind==='fridge')W.sway=Math.max(W.sway,1.1);else W.sway=Math.max(W.sway,.35);if(p.z<2&&!this.doorway(p))this.hintDone('in');if(p.up)this.hintDone('hung');this.hintDone('take');this.wayOut({x:1.7,z:3.2})}
  doorway(p=this.pc.fridge){return!p.held&&R.hit(R.box(p),{...R.ZOUT,z1:2.60})}
  twin(){return null}
  // the space a door needs, drawn on the floor while the piece is in her hands
  showLand(p,h,land){this.zone_({kind:p.kind,x:land.x,z:land.z,r:h.r,hinge:p.hinge,up:h.up},h.t>.12)}
  zone_(q,on){const a=this.zoneA,b=this.zoneB;if(!on||q.up||q.kind==='cup'||q.kind==='gas'||q.kind==='stool'||q.kind==='sink'||q.kind==='door'){a.ta=b.ta=0;return}
    const o=q.kind==='fridge'?R.ahead(q,.34,.93,-.325,.325):q.kind==='cooker'?R.ahead(q,.32,.74,-.28,.28):R.board(q),low=this.all.filter(p=>!p.held&&p.kind!=='stool'&&!(p.kind==='cup'&&p.up)),bad=q.z>2.06?false:(!R.inRoom(o,.03)||low.some(p=>R.hit(o,R.box(p),.02)));
    const put=(c,o,al,d)=>{c.set((o.x0+o.x1)/2,.012,(o.z0+o.z1)/2,0,(o.x1-o.x0)/2,(o.z1-o.z0)/2,{dash:d,a:al,bad})};put(a,o,.55,1);if(q.kind==='fridge')put(b,R.fleaf(q),.9,0);else b.ta=0}
  fresh(){}
  say2(k,who){this.snd.J?.vo?.[k]?this.say(k,{once:true}):this.said[k]||(this.said[k]=1,this.ui.line(who,'v_'+k,2.8),this.talkT=3)}
  judged(J,was,placed){const c=this.pc,ok=J.ok,inn=p=>!p.held&&p.z<2.06,g=this;
    c.cooker.fire=ok.mama?1:0;c.fridge.ot=ok.baba?(was.baba?.26:1):0;if(ok.baba&&!was.baba)this.run((function*(){yield 1.5;if(g.ok.baba)c.fridge.ot=.26})());c.count.ot=ok.karim?1:0;c.cup.ot=ok.nour?.62:0;
    if(ok.karim&&!was.karim)this.snd.play('slide',{gain:.4,rate:1.4});if(ok.nour&&!was.nour)this.snd.play('creak2',{gain:.35});if(ok.mama&&!was.mama){this.snd.play('fire',{gain:.7});this.snd.play('sizz',{gain:.3})}if(ok.baba&&!was.baba)this.snd.play('fopen',{gain:.6});
    const on=ok.byte||(inn(c.gas)&&inn(c.cooker)&&R.gap(R.box(c.gas),R.box(c.cooker))<=.45);if(on){const k=c.cooker,f=R.front(k,-.29,clamp((c.gas.x-k.x)*Math.cos(k.r*PI/2)-(c.gas.z-k.z)*Math.sin(k.r*PI/2),-.22,.22));const e=v=>clamp(v,.03,1.97);this.hose.set(new V3(c.gas.x,.55,c.gas.z),new V3(e(f.x),.40,e(f.z)))}this.hose.m.visible=on;
    if(!placed)return;const L=(a,b,w=.5)=>this.run((function*(){yield w;const d=g.say(a,{once:true});if(b){yield d+.3;g.say(b,{once:true})}})());
    if(placed.kind==='fridge'&&inn(placed))L('kinside','kcorner');else if(J.why.mama==='water'&&!this.said.kfire)L('kfire','kno');else if(placed.kind==='cup'&&placed.up)L('kdraw');else if(ok.karim&&!was.karim)L('kboard');else if(placed.kind==='count'&&inn(placed)&&!ok.karim)L('kwhere');else if(J.n>=3&&!c.cup.up)L('kpots')}
  extra(dt,play){for(const p of this.all)p.step(dt);this.pd.bias=!this.rail&&this.doorway()?-.16:.16;const W=this.W,f=this.pc.fridge;
    if(!this.rail&&!this.doorT&&!this.doorHold){const to=R.swing(this.all);if(Math.abs(to-(this.doorTo??to))>.2&&play)this.snd.play('creak1',{gain:.35,gap:.5});this.doorTo=to;W.a+=(to-W.a)*(1-Math.exp(-5*dt))}
    const see=b=>play&&this.hides(b);f.fd=damp(f.fd??1,!f.held&&see({...R.box(f),h:1.75})?.28:1,7,dt);for(const q of f.parts)q.u.uFade.value=f.fd>.985?1:f.fd;W.ff=damp(W.ff??1,see({x0:.62,x1:1.58,z0:1.96,z1:2.16,h:2.12})?.15:1,7,dt);const lb=this.leaf(),l=lb.length?{x0:Math.min(...lb.map(b=>b.x0)),x1:Math.max(...lb.map(b=>b.x1)),z0:Math.min(...lb.map(b=>b.z0)),z1:Math.max(...lb.map(b=>b.z1)),h:2.05}:null;W.fl=damp(W.fl??1,l&&see(l)?.15:1,7,dt);W.frame.u.uFade.value=W.ff>.985?1:W.ff;{const lo=this.V.cam.position.z>2&&(!play||this.pos.z<2.06)?.115:2.72,lr=this.rail?lo:2.72;W.cf=damp(W.cf??2.72,lo,7,dt);W.cl=damp(W.cl??2.72,lr,7,dt);W.frame.u.uCut.value=W.cf;for(const m of[W.leaf,W.track,...W.wheels])m.u.uCut.value=W.cl;const on=W.cl>.24;W.leaf.visible=W.track.visible=on;for(const m of W.wheels)m.visible=on}W.leaf.u.uFade.value=W.fl>.985?1:W.fl;
    if(play&&!this.carry){const s=this.sel;if(s&&!this.hand&&s.kind!=='door'&&s.z<2)this.zone_(s,true);else this.zoneA.ta=this.zoneB.ta=0}if(!play)this.zoneA.ta=this.zoneB.ta=0;this.zoneA.update(dt,this.time);this.zoneB.update(dt,this.time+3);
    if(play&&!this.freed&&!this.doorway()&&(!this.carry||this.carry.p.kind!=='fridge'||Math.hypot(this.carry.x-1.1,this.carry.z-2.4)>.85)&&(this.rail&&W.slid>.9||W.a>.7))this.rescue();
    if(this.pc.cooker.fire>.5&&(this.simT=(this.simT||0)-dt)<0){this.simT=1.1+Math.random();this.snd.play('sizz',{gain:.05,vary:.3})}
    const H=this.hold,at=(m,d,s,o)=>{const k=d.k;m.visible=true;m.position.set(d.p.hL.x*.5+d.p.hR.x*.5+(o?.[0]||0),(d.p.hL.y+d.p.hR.y)/2+(o?.[1]||0),(d.p.hL.z+d.p.hR.z)/2+(o?.[2]||0)).applyAxisAngle(new V3(0,1,0),d.g.rotation.y).add(d.g.position);m.rotation.y=d.g.rotation.y};for(const k in H)H[k].visible=false;const[m,b,k,n]=this.boys;if(b.has==='tray')at(H.tray,b,1,[0,-.005,.02]);if(b.has==='milk')at(H.milk,b,1,[0,-.10,.02]);if(n.has)at(H.cup,n,1,[0,-.05,.02]);if(k.has)at(H.sand,k,1,[0,0,.02])}
  // Mama gets out
  rescue(){this.freed=1;this.hintDone('out');const d=this.boys[0],g=this;this.snd.play('yaym',{gain:.5});this.run((function*(){d.st='walk';const P=[{x:1.05,z:1.72},{x:1.10,z:2.55},{x:1.75,z:3.5},{x:2.2,z:4.45}];yield*g.line_(d,P,1.5);yield*g.hop(d,g.seat('mama'),0,.14,.45);d.act=null;d.st='sit';d.start=0;for(const q of g.boys.slice(1)){q.st='cheer';q.t=-.1*q.i}g.snd.play('yay4',{gain:.35});g.bits.paper('mama',2.4,1.5,4.0,16)})())}
  *line_(d,pts,sp){let i=0,done=false;const p=d.g.position,g=this;d.v=0;d.act=(d,dt,t)=>{if(i<pts.length){const q=pts[i],dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz);if(l<(i===pts.length-1?.05:.14)){i++;if(i>=pts.length)done=true}else{d.v=damp(d.v,sp,6,dt);const s=Math.min(l,d.v*dt);p.x+=dx/l*s;p.z+=dz/l*s;d.g.rotation.y+=angle(d.g.rotation.y,Math.atan2(dx,dz))*(1-Math.exp(-10*dt))}}else d.v=damp(d.v,0,10,dt);p.y=damp(p.y,0,14,dt);if(A.stand(d,0,d.v,dt,t))g.snd.play('bare',{gain:.2,vary:.3});d.mood.smile=1;d.mood.open=.3;A.lookAt(d,new V3(2.5,.8,4),dt,.5)};yield()=>done}
  seat(n){const[i,x]=SEAT[n];return new V3(x,RISER*(i+1)-.34,seatZ(i))}
  reset(){
    for(const[id,x,z,r]of START()){const p=this.pc[id];Object.assign(p,{x,z,r,up:0,u:0,held:false,yaw:r*PI/2,drop:null,open:0,ot:0});p.g.position.set(x,0,z);p.g.rotation.set(0,p.yaw,0);if(p.lift){p.lift.rotation.set(0,0,0);p.pose(0,0)}p.move?.(0)}
    this.pc.fridge.hinge=1;this.pc.fridge.move();this.pc.cooker.fire=0;const W=this.W;this.rail=false;R.snap.S.rail=false;W.rk=W.slid=0;W.a=.1;this.doorT=0;this.doorHold=0;this.doorTo=undefined;this.freed=0;this.hose.m.visible=false;this.zoneA.ta=this.zoneB.ta=0;this.W.busX(-60);
    this.carry=null;this.hand=null;this.sel=null;this.day=0;this.bumps=0;this.ok={};this.said={};this.talkT=0;this.hintT=0;this.J=R.judge(this.all,this);this.co=[];this.pos.set(1.72,0,3.15);this.vel.set(0,0,0);this.face=PI+.6;this.y=this.vy=0;this.linaPose=this.bytePose=null;
    this.boys.forEach(d=>{const n=WHO[d.i];d.st='sit';d.t=0;d.act=null;d.joy=0;d.shut=false;d.start=0;d.has=n==='baba'?'tray':null;d.g.rotation.set(0,0,0);d.g.position.copy(this.seat(n));d.mood={smile:.35,open:0,brow:0,ang:0,wide:1,squint:0}});
    const m=this.boys[0];m.st='in';m.g.position.set(.60,0,1.28);m.g.rotation.y=.35;
    this.byte.pos.set(1.35,1.15,3.3);this.byte.shut=false;this.byte.happy=this.byte.sad=0;this.snd.part={bed:1,oud:0,drum:0,qan:0,box:0,riq:0};this.ui.wishes?.(this.J,true);day(0)}
  foot(st){if(st)this.snd.play('step'+(1+Math.random()*3|0),{gain:.30+.1*Math.min(1,this.vel.length()/2),vary:.14})}
  joy(k){this.ui.pop?.(k);if(k==='byte'){const b=this.byte,g=this;this.bits.paper(k,b.pos.x,b.pos.y+.3,b.pos.z,22);this.run((function*(){b.happy=1;g.snd.play('byyay',{gain:.4});yield 1.6;b.happy=0})());return}
    const d=this.boys[WHO.indexOf(k)];if(d.st!=='sit')return;d.st='cheer';d.t=0;this.snd.play({mama:'yaym',baba:'yayb',karim:'yay2',nour:'yay4'}[k],{gain:.5,pan:.4});this.bits.paper(k,d.g.position.x,1.2+d.g.position.y,d.g.position.z,24)}
  boy(d,dt){const t=this.time,p=d.p,k=d.k,n=WHO[d.i],ok=this.ok[n];d.t+=dt;d.start=Math.max(0,(d.start||0)-dt);
    if(d.act)d.act(d,dt,t);
    else if(d.st==='in'){ // shut in, and waving over the cooker
      A.stand(d,0,0,dt,t);const w=Math.sin(t*.9)>.1?1:0;d.wv=damp(d.wv||0,w,5,dt);p.hR.set(-.24*k,(.69+.62*d.wv)*k,.06*k);p.hR.x+=Math.sin(t*11)*.05*d.wv;p.hL.set(.16*k,.80*k,.14*k);d.mood.smile=-.35;d.mood.open=.35*d.wv;d.mood.brow=.9;A.lookAt(d,new V3(this.pos.x,1.25,this.pos.z),dt,.9)}
    else if(d.st==='cheer'){A.cheer(d,Math.max(0,d.t),.34,dt);d.mood.open=.9;d.mood.smile=1;d.mood.brow=1;if(d.t>1.6)d.st='sit'}
    else{d.joy=damp(d.joy||0,ok?1:0,4,dt);const jj=d.joy*(Math.sin(t*.7+d.i*1.9)>.55?1:0),tr=d.has==='tray';A.sit(d,.34,dt,t,{joy:tr?0:jj,hands:tr?[new V3(.13*k,.34+.27*k,.27*k),new V3(-.13*k,.34+.27*k,.27*k)]:null});
      if(n==='karim'&&!ok){p.hL.set(.05*k,.34+.20*k,.17*k);p.hR.set(-.05*k,.34+.20*k,.17*k);p.spine.x+=.10} // holding an empty stomach
      d.mood.smile=ok?1:.15;d.mood.open=ok&&jj>.5?.5:0;d.mood.brow=d.start>0?1:ok?.3:.2;d.mood.ang=d.start>0?-.4:0;d.mood.squint=d.start>0?1:ok?.5:0;
      const near=Math.sin(t*.31+d.i*2.1)>.72&&!this.carry,o=this.boys[(d.i+1)%4];A.lookAt(d,near&&o.st==='sit'?o.g.position.clone().setY(o.g.position.y+.9):(this.carry?new V3(this.carry.x,.8,this.carry.z):new V3(this.pos.x,1.2,this.pos.z)),dt,.9)}
    d.g.updateMatrixWorld(true);d.pose(dt)}
  lights(){const t=this.day,k=1-sm(t,.26,.50),W=this.W,sh=t<.35;const p=LAMP.clone();p.x+=-Math.sin(W.bulb.rotation.z)*.62;p.z+=Math.sin(W.bulb.rotation.x)*.62;G.lampPos.value.copy(p);G.lampCol.value.set(4.1*k,2.45*k,1.12*k);G.glow.value=k;W.shade.u.uHi.value=1.8*k;
    G.lampSh.value=sh?1-sm(t,.29,.35):0;G.winMix.value=sh?0:sm(t,.35,.42);this.V.lampView=sh?{p:new V3(p.x,p.y+.04,p.z),to:new V3(p.x+.001,0,p.z-.25)}:null;
    const b=(this.hallLight??1)*(1-sm(t,.20,.55));G.bulbCol.value.set(.62*b,.40*b,.24*b)}
  hints(dt){const d=this.hd||(this.hd={});this.hintT+=dt;let k=null;const c=this.carry,w=this.J.why,swing=this.rail?2:R.swing(this.all);
    if(c){if(c.p.kind==='cup'&&!d.up&&c.t>1&&this.pos.z<2.1)k='h_up';else if(c.p.kind==='fridge'&&!d.flip&&c.t>2&&c.z<2)k='h_flip'}
    else if(!this.hand){if(!d.rail&&swing<1.45&&this.doorway())k=this.hintT>.8?'h_door':null;else if(this.doorway())k='h_out';else if(!d.take&&this.hintT>1)k='h_take';else if(this.J.n===5)k='h_call'}this.ui.hint(k);
    if(this.hintT>20&&this.talkT<=0&&!c&&!this.hand){this.hintT=6;const S={mama:'a_',baba:'b_',karim:'k_',nour:'n_',byte:'y_'};for(const n of['mama','baba','byte','karim','nour'])if(w[n]){this.tell(S[n]+w[n]);break}}}
  title(){this.mode='title';this.reset();this.snd.mode='title';this.shot={az:-.5,el:.5,d:14,x:1.4,y:.0,z:1.8,k:1.2,p:1.3};this.day=.12;this.hallLight=1;this.run((function*(g){let t=0;while(g.mode==='title'){t+=g.dt;g.shot.az=-.46+Math.sin(t*.11)*.22;g.shot.el=.53+Math.sin(t*.07)*.05;const s=document.documentElement.dir==='rtl'?1:-1,p=g.V.h>g.V.w,o=p?0:2.3*s;g.shot.x=1.4+Math.cos(g.shot.az)*o;g.shot.z=1.9-Math.sin(g.shot.az)*o;g.shot.y=p?-1.9:-.1;yield 0}})(this));this.snapCam()}
  start(skip){const g=this,W=this.W;this.ui.hud(false);this.mode='intro';this.reset();this.snd.mode='play';if(skip){this.begin();return}
    this.doorHold=1;W.a=.02;this.shot={az:-.12,el:.95,d:7.2,x:1.3,y:.4,z:1.5,k:2,p:1.55};this.snapCam();this.pos.set(1.78,0,3.28);this.run((function*(){
      yield .5;g.bytePose=(B,dt,t)=>{B.pos.x=damp(B.pos.x,1.1,2,dt);B.pos.z=damp(B.pos.z,3.15,2,dt);B.pos.y=damp(B.pos.y,1.62,2,dt);B.yaw=damp(B.yaw,PI+Math.sin(t*.8)*.5,2,dt);B.look.set(.35,Math.sin(t*1.2)*.3,0);B.hand(0,.25,.16+.05*Math.sin(t*6),.1);B.hand(1,-.25,.1,.06)};
      yield g.say('kin',{force:1})+.1;
      // 65 through 75
      g.shot={az:-.30,el:.52,d:4.3,x:1.15,y:.75,z:2.55,k:2.6,p:1.35};g.linaPose=(L,dt,t)=>{L.g.position.set(1.66,0,3.02);g.pos.set(1.66,0,3.02);g.face=PI+.5;L.g.rotation.y=g.face;A.stand(L,0,0,dt,t);const k=L.k;L.p.hL.set(.20*k,.84*k,.30*k);L.p.hR.set(-.20*k,.84*k,.30*k);L.mood.smile=.7;A.lookAt(L,new V3(1.1,1.0,2.5),dt,.9)};
      yield g.say('kfit',{force:1})+.1;g.byte.happy=0;yield g.say('kwhy',{force:1})+.05;g.linaPose=null;
      // the door, from inside
      g.shot={az:-.75,el:.66,d:4.9,x:1.05,y:.7,z:1.55,k:2.8,p:1.4};const m=g.boys[0];m.g.position.set(.78,0,1.50);m.act=(d,dt,t)=>{A.stand(d,0,0,dt,t);d.g.rotation.y=angle(0,.75);const k=d.k;d.p.hL.set(.05*k,.86*k,.30*k);d.p.hR.set(-.12*k,.80*k,.26*k);d.mood.smile=-.4;d.mood.ang=.5;d.p.spine.x=-.06;A.lookAt(d,new V3(1.3,1,1.7),dt,.8)};yield .5;const d=g.say('krail',{force:1});let T0=0;
      for(let i=0;i<3;i++){let t=0;const a1=R.swing(g.all);g.snd.play('creak1',{gain:.4,rate:1.1});while(t<.34){t+=g.dt;W.a=.06+(a1-.06)*ease(t/.34);yield 0}T0+=.34;g.snd.play('bump',{gain:.7});g.snd.play('clank',{gain:.35,rate:.8});g.cam.sh=.5;g.inp.rumble(.5,.3,110);if(i<2){t=0;while(t<.34){t+=g.dt;W.a=a1+(.06-a1)*ease(t/.34);yield 0}yield .12;T0+=.46}}
      yield Math.max(.4,d-T0+.1);m.act=null;m.g.position.set(.60,0,1.28);m.g.rotation.y=.35;g.begin()})())}
  begin(){this.doorHold=0;this.linaPose=this.bytePose=null;super.begin()}
  skip(){if(this.mode!=='intro')return;this.snd.hush();this.ui.sub(null);this.talkT=0;const m=this.boys[0];m.act=null;m.g.position.set(.60,0,1.28);m.g.rotation.y=.35;this.pos.set(1.72,0,3.15);this.vel.set(0,0,0);this.begin()}
  *ending(late){const g=this,c=this.pc,W=this.W;if(late){this.ui.flash('sunset',3);this.snd.play('bus',{gain:.5})}yield .5;const J=this.J=R.judge(this.all,this),ok=J.ok,inn=p=>p.z<2.06;
    const f=c.fridge,top=inn(f),side=this.side=(top&&f.z>1.1&&f.x<1)?1:-1;
    // Lina waits beside the doorway, in the hall
    const at=side<0?{x:1.78,z:2.62}:{x:.42,z:2.75},fy=side<0?PI+.62:PI-.55;this.pos.set(at.x,0,at.z);this.y=0;this.linaPose=(L,dt,t)=>{this.pos.set(at.x,0,at.z);this.face=fy;L.g.position.set(at.x,0,at.z);L.g.rotation.y=fy;A.stand(L,0,0,dt,t);const k=L.k;L.p.hL.set(.075*k,.86*k,.155);L.p.hR.set(-.075*k,.86*k,.155);L.mood.smile=1;A.lookAt(L,new V3(1,.7,1),dt,.8)};
    let bp=new V3(at.x-.36*-side*-1,1.35,at.z+.1),by=fy,sit=0;this.bytePose=(B,dt,t)=>{B.pos.x=damp(B.pos.x,bp.x,3.2,dt);B.pos.y=damp(B.pos.y,bp.y,3.2,dt);B.pos.z=damp(B.pos.z,bp.z,3.2,dt);B.yaw+=angle(B.yaw,by)*(1-Math.exp(-4*dt));B.look.set(sit?.25:.1,Math.sin(t*.9)*.3,0);B.hand(0,.23,.10,.07);B.hand(1,-.23,.10,.07);if(sit>1){B.hand(0,.28,.20+.08*Math.sin(t*8),.12)}};
    this.shot={az:.40*side,el:.80,d:7.6,x:1.15,y:.50,z:1.45,k:1.6,p:1.6};
    const M=J.W,far=[],spot=b=>R.gate(M,b,.34),goal={};if(J.cook||ok.mama)goal.mama=R.gate(M,R.ahead(c.cooker,.50,.66,-.12,.12),.2);else if(J.wash)goal.mama=R.gate(M,R.ahead(c.sink,.44,.60,-.2,.2),.2);
    if(ok.baba)goal.baba=J.fr;if(ok.karim)goal.karim={x:c.stool.x,z:c.stool.z};
    if(ok.nour){let b=null,bd=-9;const k=c.cup;for(let j=2;j<19;j++)for(let i=2;i<19;i++){if(M.d[j*R.N+i]<0)continue;const x=i*.1,z=j*.1,e=Math.min(...['mama','baba','karim'].map(n=>goal[n]?Math.hypot(goal[n].x-x,goal[n].z-z):.6)),q=Math.min(e,.46)*3-Math.hypot(k.x-x,k.z-z)*.5;if(e>.36&&q>bd){bd=q;b={x,z}}}goal.nour=b||{x:1.08,z:2.42}}
    const wait=[0,0,0,0];this.boys.forEach((d,i)=>{const n=WHO[i],to=goal[n];this.run((function*(){if(d.st==='in'){d.g.position.set(.6,0,1.28);if(!to){wait[i]=1;d.st='in';return}}else{yield i*.45;d.st='fin';d.has=null;if(n==='baba')d.has=null;yield*g.stairs(d,i<2?1.25:1.75)}
      if(!to){const q=new V3(.55+i*.33,0,3.05+.1*(i%2));yield*g.line_(d,[{x:2.0,z:4.3},q],1.5);d.act=(d,dt,t)=>{A.stand(d,0,0,dt,t);d.g.rotation.y+=angle(d.g.rotation.y,PI+.2)*(1-Math.exp(-6*dt));d.mood.smile=-.7;d.mood.ang=-.7;d.mood.open=0;A.lookAt(d,new V3(1,.6,1),dt,.7)};wait[i]=1;return}
      yield*g.go(d,to,i<2?1.5:1.8);const face=q=>Math.atan2(q.x-to.x,q.z-to.z);
      if(n==='mama'){const q=J.cook?c.cooker:c.sink,y=face(q);c.cooker.fire=J.cook?2:0;if(J.cook){g.snd.play('fire',{gain:.6});g.snd.play('sizz',{gain:.35})}d.act=(d,dt,t)=>{d.g.rotation.y+=angle(d.g.rotation.y,y)*(1-Math.exp(-7*dt));A.stand(d,0,0,dt,t);d.g.position.y=0;const k=d.k;d.p.hR.set(-.10*k+.04*Math.sin(t*5),.93*k,.34*k+.03*Math.cos(t*5));d.p.hL.set(.17*k,.90*k,.27*k);d.p.head.set(.28,.1*Math.sin(t*.7),0);d.mood.smile=ok.mama?1:.1;d.mood.open=0}}
      else if(n==='baba'){const y=face(f);f.ot=1;f.top=0;g.snd.play('fopen',{gain:.6});yield .5;d.has='milk';d.act=(d,dt,t)=>{d.g.rotation.y+=angle(d.g.rotation.y,y+.35)*(1-Math.exp(-6*dt));A.stand(d,0,0,dt,t);d.g.position.y=0;const k=d.k;d.p.hL.set(.07*k,.86*k,.27*k);d.p.hR.set(-.07*k,.82*k,.27*k);d.mood.smile=1;d.mood.open=.1;A.lookAt(d,new V3(1,1,1),dt,.5)}}
      else if(n==='karim'){const b=R.front(c.count,.52),y=Math.atan2(b.x-to.x,b.z-to.z);c.count.ot=1;yield*g.hop(d,new V3(to.x,0,to.z),y,.18,.32);g.snd.play('thudS',{gain:.3});d.act=(d,dt,t)=>{const k=d.k,e=Math.sin(t*2.6);A.sit(d,.46,dt,t,{hands:[new V3(.10*k,.88,.24),new V3(-.09*k,.90+.16*Math.max(0,e),.24-.07*Math.max(0,e))]});d.g.position.y=0;d.p.spine.x=.10;d.p.head.set(.20,0,0);d.mood.smile=1;d.mood.open=Math.max(0,e)*.5}}
      else{const y=Math.atan2(1-to.x+.01,1.1-to.z);c.cup.ot=1;g.snd.play('creak2',{gain:.3});yield .35;d.has='cup';d.act=(d,dt,t)=>{d.g.rotation.y+=angle(d.g.rotation.y,y)*(1-Math.exp(-6*dt));A.stand(d,0,0,dt,t);d.g.position.y=0;const k=d.k,e=Math.max(0,Math.sin(t*1.3));d.p.hL.set(.045*k,(.70+.16*e)*k,.22*k);d.p.hR.set(-.045*k,(.70+.16*e)*k,.22*k);d.p.head.set(-.12*e,0,0);d.mood.smile=1;d.mood.squint=e>.5?1:.3;d.mood.open=0}}
      wait[i]=1})())});
    let tm=0;yield()=>{tm+=this.dt;return wait.every(Boolean)||tm>13};yield .5;
    this.shot={az:.34*side,el:.74,d:6.9,x:1.08,y:.62,z:1.25,k:1.1,p:1.62};yield g.say('kstand',{force:1})+.1;if(top){const d=g.say('kontop',{force:1});yield .7;bp=new V3(f.x,1.74+.02,f.z);by=f.z>1?PI*(f.x>1?-.75:.75):0;by=Math.atan2(1-f.x,2.4-f.z);yield .9;sit=2;this.byte.happy=1;this.snd.play('byyay',{gain:.5});this.snd.play('thudS',{gain:.3});yield Math.max(.3,d-1.6)}
    // everybody, look here
    const d0=this.day;let t=0;this.shot={az:.34*side,el:side>0?.86:.66,d:6.5,x:1.10,y:.72,z:1.20,k:2.4,p:1.62};while(t<1.3){t+=this.dt;this.day=d0+(1.25-d0)*ease(t/1.3);yield 0}
    const cam=this.V.cam.position,look=(d,i)=>{const n=WHO[i],sat=n==='karim'&&ok.karim,off=!goal[n];d.act=(d,dt,t)=>{const p=d.g.position,y=Math.atan2(cam.x-p.x,cam.z-p.z),k=d.k;if(!(d.st==='in'&&!this.freed))d.g.rotation.y+=angle(d.g.rotation.y,sat?clamp(angle(0,y),-3,3):y)*(1-Math.exp(-7*dt));if(sat)A.sit(d,.46,dt,t,{});else A.stand(d,0,0,dt,t);p.y=0;if(!off){if(n==='mama'){d.p.hR.set(-.24*k,1.18*k,.10*k)}else if(n==='baba'){d.p.hL.set(.07*k,.86*k,.27*k);d.p.hR.set(-.07*k,.82*k,.27*k)}else if(n==='karim'){d.p.hL.set(.24*k,1.22*k+(sat?.0:0),.06*k);d.p.hR.set(-.24*k,1.22*k,.06*k)}else{d.p.hL.set(.045*k,.72*k,.22*k);d.p.hR.set(-.045*k,.72*k,.22*k)}}d.mood.smile=off?-.1:1;d.mood.open=off?0:.35;d.mood.brow=.4;d.mood.ang=0;A.lookAt(d,cam,dt,1)}};
    this.boys.forEach((d,i)=>this.run((function*(){yield i*.14;look(d,i)})()));const sl=this.linaPose;this.linaPose=(L,dt,t)=>{L.g.position.set(at.x,0,at.z);this.face=this.faceTo(Math.atan2(cam.x-at.x,cam.z-at.z)+(side<0?.55:-.55),dt,6);L.g.rotation.y=this.face;A.stand(L,0,0,dt,t);const k=L.k;L.p.hR.set(-.26*k,1.18*k,.08*k);L.mood.smile=1;L.mood.open=.3;A.lookAt(L,cam,dt,1)};by=Math.atan2(cam.x-bp.x,cam.z-bp.z);if(top)sit=1;
    yield 1.5;this.V.fx.flash.value=.85;this.snd.play('photo',{gain:.8});this.wantPhoto=1;yield .05;t=0;while(t<.5){t+=this.dt;this.V.fx.flash.value=.85*(1-ease(t/.5));yield 0}this.V.fx.flash.value=0;
    // down in the street, the bus
    const pt=this.V.h>this.V.w;this.shot={az:pt?-.9:-.62,el:.60,d:15.6,x:pt?-.5:.1,y:pt?-2.6:-1.7,z:pt?-.6:.2,k:1.5,p:pt?1.6:1.25};let bx=-15;this.snd.play('bus',{gain:.5});this.snd.play('motor',{gain:.5});t=0;while(t<2.6){t+=this.dt;bx=-15+13.2*(1-(1-Math.min(1,t/2.4))**2.2);W.busX(bx);yield 0}this.snd.play('bus',{gain:.7});for(const d of this.boys)d.start=.5;yield .6;
    if(J.n===5)yield g.say('kagain',{force:1})+.4;else yield .8;this.result()}
  // down the stairs on foot
  *stairs(d,sp){const p=d.g.position;let done=false;const ez=4.48;d.act=(d,dt,t)=>{d.g.rotation.y+=angle(d.g.rotation.y,0)*(1-Math.exp(-9*dt));if(p.z<ez){p.z+=sp*.62*dt;const y=stairY(p.z+.04);p.y=damp(p.y,y,16,dt);A.stand(d,0,sp*.62,dt,t);d.p.head.x+=.1}else{p.y=damp(p.y,0,16,dt);A.stand(d,0,0,dt,t);done=true}d.mood.smile=.8;d.mood.open=.2};let t=0;const z0=p.z+.16,y0=p.y+.34;p.y=stairY(z0);p.z=z0;yield()=>done}
  // passport pictures, on the stairs
  bounce(){const F=G.uFlat.value;return{paint:(x,y,z,c)=>{const v=x>2.06||z>F.z?(y>1.12?[0.93, 0.9, 0.84]:[0.5, 0.66, 0.74]):(y>1.5?[0.955, 0.915, 0.8]:[0.86, 0.9, 0.85]);c[0]=v[0];c[1]=v[1];c[2]=v[2]}}}
  portraits(shoot){const[m]=this.boys;m.st='sit';m.g.position.copy(this.seat('mama'));m.g.rotation.y=0;this.day=.9;for(let i=0;i<12;i++)this.update(.05);WHO.forEach((k,i)=>{const d=this.boys[i];d.mood.smile=.7;d.mood.open=d.mood.brow=0;d.lx=d.ly=0;d.p.head.set(0,0,0);d.g.updateMatrixWorld(true);for(let j=0;j<20;j++)d.pose(.05);shoot(k,d.g.position.x,d.g.position.y+.34+(d.rig.head[1]-d.hipY)+.15*d.k,d.g.position.z+.05,-.22,i<2?1.35:1.16,.06,.9)});
    const b=this.byte;b.pos.set(1.1,1.2,3.6);this.bytePose=(B,dt,t)=>{B.pos.set(1.1,1.2,3.6);B.yaw=0;B.look.set(0,0,0);B.hand(0,.23,.10,.07);B.hand(1,-.23,.10,.07)};for(let i=0;i<4;i++)this.update(.03);b.happy=0;shoot('byte',1.1,1.36,3.6,-.25,1.25,.05,.9);this.bytePose=null}
}
