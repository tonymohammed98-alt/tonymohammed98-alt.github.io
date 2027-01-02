// Level 3, One Metre and a Half: nothing can pass anything, until one of them is up in the air.
import {T,G,day,setSite} from './engine.js';
import {World,COL,SITE,LAMP,Loft,Ward,Desk,Steps,Mirror,Chair} from './narrow-world.js';
import {Doll} from './dolls.js';
import * as A from './anim.js';
import * as R from './narrow-rules.js';
import {Stage,Bits,Chalk,clamp,rnd} from './stage.js';
import {make,phone} from './engine.js';
import {PEOPLE,ICON,PLAN,IDEAS,TEXT} from './narrow-text.js';
const V3=T.Vector3,{damp,ease,angle}=A,PI=Math.PI,sm=T.MathUtils.smoothstep,WHO=PEOPLE,TOP=R.RISE+.40;
const B=([a,b,c,d])=>({x0:a,z0:b,x1:c,z1:d}),STAT=[[-1,-1,0,8],[3,-1,4,8],[1.5,-1,4,4.12],[-1,-1,4,0],[-1,6.72,4,8],[-1,4,.36,4.12],[1.16,4,4,4.12]].map(B),WET=B([0,6.02,.74,6.72]),HOST=B([1.72,6.22,2.34,6.72]),SHOES=B([.98,6.50,1.60,6.72]),SIT=B([R.BENCH.x0,R.BENCH.z0,3,R.BENCH.z1]);
const START=()=>[['bed',.765,2.50,0],['ward',.75,.25,0],['desk',1.25,1.02,3],['steps',1.40,5.45,1],['mirror',.03,5.45,1],['chair',2.02,5.25,2]];
const AIRS={bed:.11,ward:.07,desk:.11,steps:.08,mirror:.12},PACE={bed:1.5,ward:1.4,desk:1.75,steps:1.45,mirror:1.7};

export class Narrow extends Stage{
  static id='narrow';static people=PEOPLE;static icon=ICON;static plan=PLAN;static ideas=IDEAS;static text=TEXT;static col=COL;rise=1;
  // what hangs, grows, glows and flies about here
  dress(){return{
    curtains:[['curtB',.28,2.27,.05,0,.72,'nN'],['curtB',1.22,2.27,.05,0,.72,'nN']],vines:[['vineT',.75,2.74,-.07,0,.9,'nN'],['vineT',-0.15,0.02,1.1,-PI/2,1.05],['vineJ',-0.15,0.02,3.1,-PI/2,1.05],['vineT',-0.15,0.02,5.4,-PI/2,1.05],['vineJ',1.6,0.02,6.87,PI,1.1]],
    bulbs:[[1.455,2.52,.10,1.455,2.52,1.95,'nE'],[1.455,2.52,1.95,1.455,2.52,3.9,'nE']],
    deco:[['rod',.75,2.275,.05,0,'nN'],['scarf',2.985,2.15,4.75,-PI/2,'mE',{cast:0}]],planes:[[1.05,2.25,1.3,.4],[.55,2.36,2.3,2.0]],
    perch:[[.62,1.03,-.13,1],[.98,1.03,-.13,1]],noCat:['mirror'],noHide:['mirror','chair'],catFirst:'bed',flock:[.8,2.5,8,3.8],lit:g=>1,dark:g=>g.day<.92}}
  setup({P,C,D},S){setSite(SITE);G.wet.value=1;G.lampR.value=.45;
    Object.assign(this,{R,A:{w:3,wr:1.5,d:4,h0:4.12,h1:6.72,dx0:.36,dx1:1.16},stat:STAT,fixed:[SIT,WET,HOST,SHOES],len:7*60,store:'narrow.album',eye:{x:.95,zr:2.3,zh:3.75,d:10.2,dp:16.8,az:-.80,el:.78},door:{in:{x:.76,z:3.8},way:[{x:1.5,z:5.1},{x:.76,z:4.7},{x:.76,z:3.95}]},band:{omar:'oud',yassin:'qan',mazen:'drum',seif:'box',ziad:'riq'},castRest:7,girth:.15});
    this.W=new World(P,C);S.add(this.W.g);this.bits=new Bits(P,S,PEOPLE,COL);this.V.extra.push(this.W.rain.g,this.W.bow.m);
    for(const C_ of[Loft,Ward,Desk,Steps,Mirror,Chair]){const p=new C_(P);this.reg(p.kind,p)}this.V.extra.push(this.pc.mirror.glass);
    const hide=[this.chalk.g,this.W.c_far].filter(Boolean);this.V.pre=(r,cam,sc)=>this.pc.mirror.draw(r,cam,sc,hide);
    for(const[i,q]of R.SEATS.entries())this.W.seats[i].position.set(q.x+.02,0,q.z);
    this.boys=WHO.map((k,i)=>{const d=new Doll(D,k,COL[k]).add(S);d.i=i;d.who=k;d.off=i*1.7;d.st=i?'sit':'host';return d});
    this.legs=[0,1,2,3].map(()=>{const c=new Chalk(S);this.V.extra.push(c.g);return c});
    this.ball=make(P.ball);this.ball.cast=3;S.add(this.ball);
  }
  who={nhelp:'B',nhalf:'B',njump:'B',nunder:'B',npass:'B'};
  close(){this.V.pre=null;this.pc.mirror.close();this.snd.rain?.(0);super.close()}
  massOf(p){return this.wedge&&p.kind==='bed'?2.6:p.kind==='ward'||p.kind==='steps'?1.15:p.kind==='mirror'?.6:.95}
  paceOf(p){return this.wedge&&p.kind==='bed'?.62:PACE[p.kind]||1.6}
  airOf(p,h){return this.wedge&&p.kind==='bed'?.02:p.kind==='bed'?.11*(1-h.u)+.05*h.u:AIRS[p.kind]||.1}
  gripY(p,h){return p.kind==='bed'?h.air+.24+1.25*h.u:p.kind==='mirror'?h.air+.78:p.kind==='steps'?h.air+.55:h.air+.66}
  weight(p){return p.kind==='bed'?1.1:p.kind==='mirror'?.5:p.kind==='ward'?1.15:.9}
  sizeOf(p,up){return p.kind==='bed'&&up?R.HIGH:R.KINDS[p.kind]}
  solids(){const o=[];for(const p of this.all){if(p.held)continue;if(p.kind==='bed'&&p.up){for(const m of R.posts(p))o.push({...m,p})}else if(p.kind==='chair')o.push({x0:p.x-.12,x1:p.x+.12,z0:p.z-.12,z1:p.z+.12,p});else o.push({...R.box(p),p})}return o}
  carryList(h){const p=h.p,bed=p.kind==='bed',o=[...STAT,SIT,WET,HOST,SHOES];if(bed)o.push(B([.3,3.98,1.2,4.2]));
    for(const q of this.all){if(q===p||q.held)continue;if(bed&&h.up){if(q.kind==='mirror')o.push(R.box(q));continue}if(q.kind==='bed'&&q.up&&p.kind!=='mirror')o.push(...R.posts(q));else o.push(R.box(q))}return o}
  dashOf(h){return h.p.kind==='bed'&&!!h.up}
  // four crosses on the floor: only the legs of a raised bed touch the ground
  showLand(p,h,land){const up=p.kind==='bed'&&h.up;this.legT=up?1:0;if(!up)return;const P=R.posts({...p,r:h.r,up:1},R.box(p,land.x,land.z,h.r,1));for(const[i,m]of P.entries()){const x=(m.x0+m.x1)/2,z=(m.z0+m.z1)/2,bad=this.all.some(q=>q!==p&&!q.held&&R.hit(m,R.box(q),.002));this.legs[i].set(x,.013,z,0,.045,.045,{a:1,bad})}}
  liftLabel(h){return h.p.kind==='bed'?(h.up?'down':'up'):null}
  liftKey(h){if(h.p.kind!=='bed')return;if(this.wedge){this.snd.play('no',{gain:.7});h.wob=1;this.ui.flash('no_solo');return}h.up=h.up?0:1;this.snd.play(h.up?'up':'down',{gain:.7});this.snd.play('whoosh',{gain:.4});this.inp.rumble(.4,.4,160);this.hintDone('up')}
  turn(d){if(this.wedge&&this.carry){this.snd.play('no',{gain:.7});this.carry.wob=1;this.ui.flash('no_solo');return}super.turn(d)}
  // one pair of hands can only push the bed
  grab(p){if(this.wedge&&p.kind!=='bed'&&p.kind!=='chair'){this.snd.play('no',{gain:.7});this.inp.rumble(.3,.5,140);this.ui.flash('no_solo');return}super.grab(p)}
  pick(){return super.pick()}
  settled(p){this.W.sway=Math.max(this.W.sway,p.kind==='bed'?1:.45);if(p.kind==='bed'&&p.up){this.hintDone('up');this.up1=1}if(p.kind!=='bed')this.hintDone('take');
    // what came to rest under the bed without touching a leg
    this.wayOut({x:1.2,z:5.1})}
  free_(){this.wedge=0;this.bytePose=null;this.hintDone('push');const b=this.byte,g=this;this.snd.play('pop',{gain:.5});this.snd.play('byyay',{gain:.5});this.bits.paper('plain',b.pos.x,1.0,b.pos.z,16);this.inp.rumble(.3,.6,260);b.happy=1;this.run((function*(){yield .9;b.happy=0;const d=g.say('nbed',{once:1});yield d+.2})())}
  joy(k){this.ui.pop?.(k);const d=this.boys[WHO.indexOf(k)];if(d.act)return;d.st0=k==='omar'?'host':'sit';d.st='cheer';d.t=0;this.snd.play({omar:'yayo',yassin:'yay1',mazen:'yay2',seif:'yay3',ziad:'yay4'}[k],{gain:.5,pan:.4});this.bits.paper(k,d.g.position.x,1.35,d.g.position.z,24)}
  judged(J,was,placed){const c=this.pc,ok=J.ok,in_=p=>!p.held&&p.z<4.06;
    c.ward.ot=ok.omar?(was.omar?.22:1):0;if(ok.omar&&!was.omar){this.snd.play('creak2',{gain:.4});this.run((function*(g){yield 1.5;if(g.ok.omar)c.ward.ot=.22})(this))}
    const s=c.steps;if(ok.ziad){const f=(x0,x1)=>{const b=R.ahead(s,-.44,.44,x0,x1);return R.inRoom(b,.02)&&!this.all.some(p=>p!==s&&!p.held&&!(p.kind==='bed'&&p.up)&&R.hit(b,R.box(p),.02))};const a=f(.23,.52);s.sd=a?1:-1;{const q=R.front(s,0,.4),w=R.front(s,0,-.4);if(!a&&!f(-.52,-.23))s.sd=q.x>w.x?1:-1}}s.ot=ok.ziad?(was.ziad?s.ot:1):0;if(ok.ziad&&!was.ziad){this.snd.play('slide',{gain:.45});this.run((function*(g){yield 1.7;if(g.ok.ziad)s.ot=.30})(this))}
    if(ok.mazen&&!was.mazen&&placed)this.roll=1;if(ok.seif&&!was.seif)this.snd.play('shim',{gain:.5});
    if(!placed)return;const L=(a,b,w=.5)=>this.run((function*(g){yield w;const d=g.say(a,{once:true});if(b&&d){yield d+.25;g.say(b,{once:true})}})(this));
    if(placed.kind==='bed'&&placed.up)L('nunder','ndesk');else if(ok.seif&&!was.seif)L('nmir')}
  fade(p,on,dt){p.fd=damp(p.fd??1,on?.26:1,7,dt);const v=p.fd>.985?1:p.fd;for(const q of p.parts)q.u.uFade.value=v;if(p.glass)p.gu.f.value=v}
  extra(dt,play){for(const p of this.all)p.step(dt);const c=this.pc,W=this.W,bed=c.bed;bed.bias=bed.up?.34:0;const h=this.carry,cam=this.V.cam.position;
    const see=(p,y0,y1)=>play&&!p.held&&this.hides({...R.box(p),y0,h:y1});this.fade(bed,bed.up&&see(bed,1.50,2.05),dt);this.fade(c.ward,see(c.ward,0,1.4),dt);this.fade(c.steps,see(c.steps,0,1.3),dt);{const m=c.mirror,n=R.front(m,1),to=(cam.x-m.x)*(n.x-m.x)+(cam.z-m.z)*(n.z-m.z);this.fade(m,play&&!m.held&&to<0&&this.hides({...R.box(m),y0:0,h:1.7}),dt);const on=!m.held&&m.z<4.06&&to>.2&&!phone?1:0;m.real=damp(m.real,on,5,dt)}
    for(const l of this.legs){l.ta=h?.p===bed&&h.up?1:0;l.update(dt,this.time)}
    const cut=W.walls.nM.cut,f=play&&this.hides({x0:.28,x1:1.24,z0:3.96,z1:4.16,y0:0,h:2.2});W.ff=damp(W.ff??1,f?.15:1,7,dt);for(const m of[W.frame,W.door]){m.u.uCut.value=cut;m.visible=cut>.24;m.u.uFade.value=W.ff>.985?1:W.ff}
    if(this.wedge){const x=h?.p===bed?h.x:bed.x;if(x<.545&&play)this.free_()}
    // rain, and now and then a light in the clouds
    const t=this.day,rain=(1-sm(t,.80,1.12))*(.75+.25*sm(Math.abs(t-.42),.5,0));W.rain.set(rain);this.snd.rain?.(rain);G.wet.value=.35+.65*(1-sm(t,1,1.5));
    if(play&&t<.72){this.bolt=(this.bolt??14)-dt;if(this.bolt<0){this.bolt=rnd(24,40);this.fl=1;this.run((function*(g){yield rnd(.5,1.1);g.snd.play('thunder',{gain:.55,vary:.2})})(this))}}this.fl=Math.max(0,(this.fl||0)-dt*1.7);
    // the ball tries the lane
    const q=this.ball,p=q.position;if(this.roll===1&&this.J.lane!=null){this.roll=2;q.rt=0;this.snd.play('kick',{gain:.4});this.bx=this.J.lane}if(this.roll===2){q.rt+=dt;const u=clamp(q.rt/2.4,0,1),z=u<.5?3.7-3.45*(1-(1-u*2)**1.6):.25+3.45*(u*2-1)**1.25;p.set(this.bx,.108,z);q.rotation.x=(3.7-z)/-.108;q.visible=true;if(u>=.5&&!q.hit){q.hit=1;this.snd.play('bounce',{gain:.5})}if(u>=1){this.roll=0;q.hit=0;this.run((function*(g){let k=0;const a=p.clone();while(k<.45&&!g.roll){k+=g.dt;const e=ease(k/.45);p.set(a.x+(2.10-a.x)*e,.108+Math.sin(e*PI)*.8,a.z+(5.66-a.z)*e);yield 0}})(this))}}
  }
  reset(){
    for(const[id,x,z,r]of START()){const p=this.pc[id];Object.assign(p,{x,z,r,up:0,u:0,held:false,yaw:r*PI/2,drop:null,open:0,ot:0,fd:1});p.g.position.set(x,0,z);p.g.rotation.set(0,p.yaw,0);if(p.lift){p.lift.rotation.set(0,0,0);p.squash=p.sqV=0;p.glow=0;p.pose(0,0)}p.move?.(0)}
    this.wedge=1;this.up1=0;this.carry=null;this.hand=null;this.sel=null;this.day=0;this.bumps=0;this.ok={};this.said={};this.talkT=0;this.hintT=0;this.bolt=9;this.fl=0;this.J=R.judge(this.all);this.co=[];this.pos.set(.95,0,4.95);this.vel.set(0,0,0);this.face=PI;this.y=this.vy=0;this.linaPose=null;this.W.bow.set(0);this.roll=0;this.ball.position.set(2.10,.108,5.66);this.ball.visible=true;
    this.boys.forEach(d=>{const n=WHO[d.i];d.st=d.i?'sit':'host';d.t=0;d.act=null;d.joy=0;d.shut=false;d.start=0;this.home(d);d.mood={smile:.35,open:0,brow:0,ang:0,wide:1,squint:0}});
    this.byte.pos.set(1.36,.36,R.WEDGE.z+.1);this.byte.shut=false;this.byte.happy=this.byte.sad=0;this.stuck_();this.snd.part={bed:1,oud:0,drum:0,qan:0,box:0,riq:0};this.ui.wishes?.(this.J,true);day(0)}
  home(d){if(d.i){const q=R.SEATS[d.i-1];d.g.position.set(q.x,0,q.z);d.g.rotation.set(0,-PI/2,0)}else{d.g.position.set(2.05,0,6.46);d.g.rotation.set(0,PI+.55,0)}}
  // squeezed between the mattress and the wall
  stuck_(){this.bytePose=(B,dt,t)=>{const b=this.pc.bed,x=(R.box(b,this.carry?.p===b?this.carry.x:b.x,b.z,0,0).x1+1.5)/2,w=Math.sin(t*2.2)>.35?1:0;B.pos.set(x+Math.sin(t*31)*.004*w,.22+.03*w*Math.abs(Math.sin(t*9)),R.WEDGE.z+.1);B.yaw+=angle(B.yaw,-.55+Math.sin(t*.7)*.3)*(1-Math.exp(-4*dt));B.look.set(-.28,Math.sin(t*1.3)*.3,0);B.tilt=.16+Math.sin(t*9)*.07*w;B.hand(0,.17,.40+.07*Math.sin(t*12)*w,.13);B.hand(1,-.17,.40-.07*Math.sin(t*12)*w,.13);B.sad=1;B.wide=1.12}}
  foot(st){if(st)this.snd.play('step'+(1+Math.random()*3|0),{gain:.30+.1*Math.min(1,this.vel.length()/2),vary:.14})}
  ground(x,z){return[0,null]}
  boy(d,dt){const t=this.time,p=d.p,k=d.k,n=WHO[d.i],ok=this.ok[n];d.t+=dt;d.start=Math.max(0,(d.start||0)-dt);
    const look=()=>A.lookAt(d,this.carry?new V3(this.carry.x,.8,this.carry.z):new V3(this.pos.x,1.2,this.pos.z),dt,.9);
    if(d.act)d.act(d,dt,t);
    else if(d.st==='cheer'){A.cheer(d,Math.max(0,d.t),d.st0==='host'?0:.46,dt);d.mood.open=.9;d.mood.smile=1;d.mood.brow=1;if(d.t>1.6)d.st=d.st0}
    else if(d.st==='host'){A.stand(d,0,0,dt,t);d.joy=damp(d.joy||0,ok?1:0,4,dt);if(!ok){const w=sm(Math.sin(t*.55),-.2,.3);p.hL.lerp(new V3(.10*k,.86*k,.155*k),w);p.hR.lerp(new V3(-.10*k,.84*k,.165*k),w);p.hrL.set(-.6*w,.3,0);p.hrR.copy(p.hrL);p.el=.3*w}d.mood.smile=ok?1:.05;d.mood.open=0;d.mood.brow=ok?.3:.15;d.mood.ang=d.start>0?-.4:0;d.mood.squint=ok?.5:0;look()}
    else{d.joy=damp(d.joy||0,ok?1:0,4,dt);const jj=d.joy*(Math.sin(t*.7+d.i*1.9)>.55?1:0);A.sit(d,.46,dt,t,{joy:jj,hands:n==='seif'&&!ok?[new V3(.05*k,.46+.42*k,.16*k),new V3(-.13*k,.46+.15*k,.22*k)]:null});
      if(n==='seif'&&!ok)p.spine.x+=.14;d.mood.smile=ok?1:.15;d.mood.open=ok&&jj>.5?.5:0;d.mood.brow=d.start>0?1:ok?.3:.2;d.mood.ang=d.start>0?-.4:0;d.mood.squint=d.start>0?1:ok?.5:0;
      const near=Math.sin(t*.31+d.i*2.1)>.72&&!this.carry,o=this.boys[d.i%4+1];if(near&&o.st==='sit')A.lookAt(d,o.g.position.clone().setY(1.0),dt,.9);else look()}
    d.g.updateMatrixWorld(true);d.pose(dt)}
  lights(){const t=this.day,W=this.W,b=this.pc.bed,k=1-sm(t,.95,1.3),f=this.fl>0?Math.sin(Math.min(1,(1-this.fl)*3)*PI/2)*this.fl:0;const p=LAMP.clone();p.x+=Math.sin(W.globe.rotation.z)*.5;p.z-=Math.sin(W.globe.rotation.x)*.5;G.lampPos.value.copy(p);G.lampCol.value.set(3.1*k,2.05*k,1.15*k);G.glow.value=.25+.75*k;W.shade.u.uHi.value=.9*k;G.lampSh.value=0;G.winMix.value=1;this.V.lampView=null;
    const h=.55+.45*k;G.bulbCol.value.set(.62*h,.42*h,.27*h);if(f>0){G.skyCol.value.addScaledVector(new V3(2.2,2.6,3.2),f);G.ambUp.value.addScaledVector(new V3(.10,.12,.16),f);G.haze.value.addScaledVector(new V3(.30,.34,.42),f);G.zen.value.addScaledVector(new V3(.22,.26,.36),f);G.outSky.value.addScaledVector(new V3(.3,.34,.42),f)}
    const s=b.glow||0,x=b.x+(b.x<.75?.18:-.18);G.strA.value.set(x,1.50,b.z-.92);G.strB.value.set(x,1.50,b.z+.92);G.strCol.value.set(.62*s,.37*s,.16*s)}
  hints(dt){const d=this.hd||(this.hd={});this.hintT+=dt;let k=null;const c=this.carry,w=this.J.why;
    if(this.wedge){if(this.hintT>.8)k='h_push'}else if(c){if(c.p.kind==='bed'&&!c.up&&c.t>.5&&!this.up1)k='h_up'}else if(!this.hand){if(!this.pc.bed.up&&!this.up1)k=this.hintT>1?'h_up':null;else if(!d.take&&this.hintT>1)k='h_under';else if(this.J.n===5)k='h_call'}this.ui.hint(k);
    if(!this.wedge&&this.hintT>20&&this.talkT<=0&&!c&&!this.hand){this.hintT=6;const S={omar:'o_',yassin:'y_',mazen:'m_',seif:'s_',ziad:'z_'};for(const n of['omar','ziad','yassin','seif','mazen'])if(w[n]){this.tell(S[n]+w[n]);break}}}
  title(){this.mode='title';this.reset();this.snd.mode='title';this.shot={az:-.9,el:.44,d:16,x:.9,y:.2,z:2.8,k:1.2,p:1.3};this.day=.05;this.run((function*(g){let t=0;while(g.mode==='title'){t+=g.dt;g.shot.az=-.86+Math.sin(t*.10)*.20;g.shot.el=.50+Math.sin(t*.07)*.05;const s=document.documentElement.dir==='rtl'?1:-1,p=g.V.h>g.V.w,o=p?0:2.5*s;g.shot.x=.9+Math.cos(g.shot.az)*o;g.shot.z=2.9-Math.sin(g.shot.az)*o;g.shot.y=p?-1.9:.1;yield 0}})(this));this.snapCam()}
  start(skip){const g=this;this.ui.hud(false);this.mode='intro';this.reset();this.snd.mode='play';if(skip){this.begin();return}
    const d=this.boys[0];d.g.position.set(.40,0,1.05);d.g.rotation.y=.2;d.act=(d,dt,t)=>{A.stand(d,0,0,dt,t);d.mood.smile=-.1;d.mood.brow=.5;A.lookAt(d,g.byte.pos.clone(),dt,.8)};
    this.shot={az:-.46,el:.74,d:4.9,x:.98,y:.62,z:2.0,k:2,p:1.5};this.snapCam();this.pos.set(1.25,0,5.2);this.face=PI;this.run((function*(){
      yield .6;yield g.say('nhelp',{force:1})+.05;
      // she comes running to the door
      g.shot={az:-.86,el:.62,d:6.6,x:.95,y:.55,z:3.3,k:2.2,p:1.45};let arr=0;const to={x:.76,z:3.78};g.linaPose=(L,dt,t)=>{const P=g.pos,w=P.z>4.5?{x:.76,z:4.45}:to,dx=w.x-P.x,dz=w.z-P.z,l=Math.hypot(dx,dz),s=arr?0:Math.min(1.9,l*5);if(l>.03&&!arr){P.x+=dx/l*Math.min(l,s*dt);P.z+=dz/l*Math.min(l,s*dt);g.face=g.faceTo(Math.atan2(dx,dz),dt,12)}else{arr=1;g.face=g.faceTo(PI-.25,dt,8)}L.g.position.set(P.x,0,P.z);L.g.rotation.y=g.face;const st=A.stand(L,0,arr?0:s,dt,t);if(st)g.foot(st);if(arr){const k=L.k;L.p.hR.set(-.10*k,.98*k,.32*k);L.p.hrR.set(-1.2,0,0);L.mood.smile=.3}A.lookAt(L,g.byte.pos.clone().setY(.8),dt,.9)};
      const w=g.say('nwait',{force:1});yield w+.05;
      // Byte measures the room with his arms
      g.shot={az:-.52,el:.60,d:3.9,x:.98,y:.68,z:2.15,k:2.6,p:1.4};g.bytePose=(B,dt,t)=>{B.pos.set(1.36,damp(B.pos.y,.40,4,dt),R.WEDGE.z+.1);B.yaw+=angle(B.yaw,-.25)*(1-Math.exp(-5*dt));const e=Math.sin(t*3.2);B.look.set(0,e*.45,0);B.tilt=Math.sin(t*6)*.04;B.hand(0,.34,.30+.05*e,.12);B.hand(1,-.34,.30-.05*e,.12);B.sad=0;B.wide=1.25};yield g.say('nhalf',{force:1})+.05;g.stuck_();
      // along the whole length
      const pt=g.V.h>g.V.w;g.shot={az:-1.25,el:.64,d:8.2,x:.75,y:.5,z:2.3,k:1.5,p:1.7};yield g.say('nlong',{force:1})+.05;
      // over the bed he goes
      g.shot={az:-.95,el:.55,d:6.6,x:.75,y:.6,z:2.6,k:2.4,p:1.5};const q=g.say('njump',{force:1});yield 1.0;const up=new V3(.55,.42,1.95),bed=g.pc.bed;g.pos.set(.76,0,3.78);
      yield*g.hop(d,up,0,.42,.44);bed.sqV=3.4;g.snd.play('squish',{gain:.5});g.snd.play('creak2',{gain:.3});yield*g.hop(d,new V3(.55,.42,2.75),0,.34,.38);bed.sqV=3.4;g.snd.play('squish',{gain:.5});
      // she steps out of his way
      let away=0;g.linaPose=(L,dt,t)=>{const P=g.pos,to={x:1.42,z:4.95},w=P.z<4.4?{x:.80,z:4.6}:to,dx=w.x-P.x,dz=w.z-P.z,l=Math.hypot(dx,dz);if(l>.04&&!away){const s=Math.min(l,2.6*dt);P.x+=dx/l*s;P.z+=dz/l*s}else away=1;g.face=g.faceTo(away?PI+.5:Math.atan2(dx,dz)+PI,dt,10);L.g.position.set(P.x,0,P.z);L.g.rotation.y=g.face;A.stand(L,0,away?0:-1.6,dt,t);L.mood.smile=.8;L.mood.open=.3;A.lookAt(L,d.g.position.clone().setY(1),dt,.9)};
      yield .12;yield*g.hop(d,new V3(.70,0,3.72),0,.30,.46);g.snd.play('thudM',{gain:.5});g.cam.sh=.3;g.bits.dust(.7,3.72,.12,.12,8,.03,.8);yield .1;yield*g.trot(d,[{x:.76,z:4.5},{x:1.15,z:5.0},{x:1.95,z:6.0},{x:2.05,z:6.46}],2.0);d.act=null;yield Math.max(.1,q-5.2);g.begin()})())}
  *trot(d,pts,sp){let i=0,done=false;const p=d.g.position,g=this;d.v=0;d.act=(d,dt,t)=>{if(i<pts.length){const q=pts[i],dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz);if(l<(i===pts.length-1?.05:.14)){i++;if(i>=pts.length)done=true}else{d.v=damp(d.v,sp,6,dt);const s=Math.min(l,d.v*dt);p.x+=dx/l*s;p.z+=dz/l*s;d.g.rotation.y+=angle(d.g.rotation.y,Math.atan2(dx,dz))*(1-Math.exp(-10*dt))}}else d.v=damp(d.v,0,10,dt);p.y=damp(p.y,0,14,dt);if(A.stand(d,0,d.v,dt,t))g.snd.play('bare',{gain:.2,vary:.3});d.mood.smile=1;d.mood.open=.3};yield()=>done}
  begin(){this.linaPose=null;const d=this.boys[0];d.act=null;this.home(d);if(this.wedge)this.stuck_();super.begin();if(this.V.h>this.V.w){this.cam.az2=-.34;this.cam.el2=.84}}
  skip(){if(this.mode!=='intro')return;this.snd.hush();this.ui.sub(null);this.talkT=0;this.pos.set(.95,0,4.95);this.vel.set(0,0,0);this.face=PI;const b=this.pc.bed;b.squash=b.sqV=0;b.pose(0,0,1);this.begin()}
  // up the drawers, one foot after the other, and along the mattress to a place by the rail
  *climb(d,x,z,side){const s=this.pc.steps,b=this.pc.bed,g=this,P=[[.32,.46],[0,.92],[-.32,1.38]].map(([f,h])=>{const q=R.front(s,f);return new V3(q.x,h,q.z)}),yaw=Math.atan2(-Math.sin(s.r*PI/2),-Math.cos(s.r*PI/2));
    for(const[i,q]of P.entries()){yield*this.hop(d,q,yaw,.07,.25);g.snd.play('wood'+(i+1),{gain:.3,rate:1.1+i*.08})}
    const bb=R.box(b),q=P[2],m=new V3(clamp(q.x,bb.x0+.22,bb.x1-.22),TOP,clamp(q.z,bb.z0+.28,bb.z1-.28));yield*this.hop(d,m,Math.atan2(m.x-q.x,m.z-q.z),.10,.28);b.sqV=1.6;g.snd.play('squish',{gain:.35});const e=new V3(b.x,TOP,z),l=Math.abs(m.z-z);if(l>.2)yield*this.crawl(d,e,l);yield*this.hop(d,new V3(x,TOP-.46,z),side*PI/2,.10,.30);b.sqV=1.6}
  *crawl(d,to,l){const a=d.g.position.clone(),T_=l/1.1;let t=0,done=false;const y=Math.atan2(to.x-a.x,to.z-a.z);d.act=(d,dt,tt)=>{t+=dt;const u=clamp(t/T_,0,1);d.g.position.lerpVectors(a,to,u);d.g.rotation.y+=angle(d.g.rotation.y,y)*(1-Math.exp(-12*dt));A.stand(d,0,1.0,dt,tt,{crouch:.35});if(u>=1)done=true};yield()=>done}
  *ending(late){const g=this,c=this.pc,W=this.W,b=c.bed;if(late)this.ui.flash('sunset',3);yield .4;const J=this.J=R.judge(this.all),ok=J.ok,M=J.W,high=J.high,side=high?(b.x<.75?1:-1):1,bz=b.z,goal={};
    const at={x:.76,z:4.02};const walk=this.pos.z<3.9||this.pos.z>4.3;
    {let arr=0;const from=this.pos.clone();const P=from.z<3.9?[{x:.76,z:3.6},{x:.76,z:4.45},{x:1.72,z:4.86}]:[{x:1.72,z:4.86}];let i=0;this.linaPose=(L,dt,t)=>{const p=this.pos;let s=0;if(i<P.length){const w=P[i],dx=w.x-p.x,dz=w.z-p.z,l=Math.hypot(dx,dz);if(l<.06)i++;else{s=1.8;p.x+=dx/l*Math.min(l,s*dt);p.z+=dz/l*Math.min(l,s*dt);this.face=this.faceTo(Math.atan2(dx,dz),dt,12)}}else this.face=this.faceTo(PI+.7,dt,6);this.y=damp(this.y,0,14,dt);L.g.position.set(p.x,this.y,p.z);L.g.rotation.y=this.face;A.stand(L,0,s,dt,t);L.mood.smile=1;A.lookAt(L,new V3(.8,.9,3),dt,.7)}}
    let bp=new V3(1.15,1.5,4.75),by=PI+.5,bh=0;this.bytePose=(B,dt,t)=>{const k=bh===2?9:3.0;B.pos.x=damp(B.pos.x,bp.x,k,dt);B.pos.y=damp(B.pos.y,bp.y,k,dt);B.pos.z=damp(B.pos.z,bp.z,k,dt);B.yaw+=angle(B.yaw,by)*(1-Math.exp(-4*dt));B.look.set(.08,Math.sin(t*.9)*.2,0);B.hand(0,.23,.10,.07);B.hand(1,-.23,.10,.07);if(bh===1){B.hand(0,.30,.40+.06*Math.sin(t*9),.1);B.hand(1,-.30,.40-.06*Math.sin(t*9),.1)}B.sad=0};
    const pt=this.V.h>this.V.w;this.shot={az:.86*side,el:.62,d:9.6,x:.80,y:.85,z:2.35,k:1.5,p:1.62};
    // where everybody goes
    const ex=b.x+side*.36,up=ok.ziad,cl=high;if(ok.omar)goal.omar=up?'bed':'jump';if(ok.ziad)goal.ziad='bed';if(ok.yassin)goal.yassin='desk';if(ok.seif)goal.seif=R.gate(M,R.ahead(c.mirror,.34,.60,-.12,.12),.16)||R.front(c.mirror,.42);if(ok.mazen)goal.mazen={x:J.lane,z:3.34};
    const order=['omar','ziad','yassin','seif','mazen'],wait={};let n=0;const foot=up?(R.gate(M,R.ahead(c.steps,.52,.66,-.12,.12),.2)||R.front(c.steps,.60)):null;
    for(const k of order){const d=this.boys[WHO.indexOf(k)],to=goal[k];wait[k]=0;if(!to){wait[k]=1;d.act=(d,dt,t)=>{if(d.i)A.sit(d,.46,dt,t,{});else A.stand(d,0,0,dt,t);d.mood.smile=-.7;d.mood.ang=-.7;d.mood.open=0;A.lookAt(d,new V3(.8,.6,3),dt,.6)};continue}const delay=.1+.95*n++;
      this.run((function*(){yield delay;if(d.i)yield*g.hop(d,new V3(2.05,0,d.g.position.z*.6+5.1*.4),-PI/2,.14,.34);
        if(to==='bed'){yield*g.go(d,foot,1.9);yield*g.climb(d,ex,bz+(k==='omar'?-.38:.38),side);g.sit_(d,side)}
        else if(to==='jump'){const f=R.gate(M,R.ahead({...b,r:side>0?1:3},.50,.72,-.5,.5),.25)||{x:b.x+side*.8,z:bz};yield*g.go(d,f,1.9);yield*g.hop(d,new V3(ex,TOP-.46,clamp(f.z,bz-.6,bz+.6)),side*PI/2,.5,.62);b.sqV=3;g.snd.play('squish',{gain:.5});g.sit_(d,side)}
        else if(to==='desk'){const ch=c.chair,q=R.gate(M,R.box(ch),.28)||ch;yield*g.go(d,q,1.8);const y=Math.atan2(c.desk.x-ch.x,c.desk.z-ch.z),f=Math.round(y/(PI/2))*PI/2;yield*g.hop(d,new V3(ch.x,0,ch.z),f,.16,.32);g.snd.play('thudS',{gain:.3});d.act=(d,dt,t)=>{const k=d.k,w=Math.sin(t*7)*.012;A.sit(d,.47,dt,t,{hands:[new V3(.11*k,.80,.30),new V3(-.10*k+w,.80,.31+w)]});d.g.position.y=0;d.p.spine.x=.12;d.p.head.set(.24,0,0);d.mood.smile=.8;d.mood.open=0}}
        else if(k==='seif'){yield*g.go(d,to,1.8);const y=Math.atan2(c.mirror.x-d.g.position.x,0);d.act=(d,dt,t)=>{d.g.rotation.y+=angle(d.g.rotation.y,y)*(1-Math.exp(-7*dt));A.stand(d,0,0,dt,t);d.g.position.y=0;const k=d.k,e=sm(Math.sin(t*1.2),-.2,.4);d.p.hR.set(-.15*k,(.80+.42*e)*k,(.10+.06*e)*k);d.p.hL.set(.20*k,.80*k,.02*k);d.p.hrR.set(-.4,0,.5);d.p.rot.y+=.12*Math.sin(t*1.2);d.p.head.set(0,.14*Math.sin(t*1.2),.05);d.mood.smile=1;d.mood.squint=.4}}
        else{yield*g.go(d,to,2.0);g.ball.visible=true;const q=g.ball.position,a=q.clone();let t=0;d.act=(d,dt,t)=>{d.g.rotation.y+=angle(d.g.rotation.y,PI)*(1-Math.exp(-9*dt));A.stand(d,0,0,dt,t);d.mood.smile=1;A.lookAt(d,g.ball.position,dt,.9)};while(t<.5){t+=g.dt;const e=ease(t/.5);q.set(a.x+(J.lane-a.x)*e,.108+Math.sin(e*PI)*.7,a.z+(3.02-a.z)*e);yield 0}g.snd.play('bounce',{gain:.3})}
        wait[k]=1})())}
    let tm=0;yield()=>{tm+=this.dt;return order.every(k=>wait[k])||tm>15};yield .35;
    // the rain stops
    const d0=this.day;let t=0;this.shot={az:.07*side,el:.36,d:8.9,x:.76,y:1.0,z:2.0,k:.9,p:1.2};const sun=function*(){let t=0;while(t<3.4){t+=g.dt;g.day=d0+(1.32-d0)*ease(t/3.4);yield 0}};this.run(sun());
    if(ok.seif&&!this.said.nmir)yield g.say('nmir',{force:1})+.1;else yield 1.4;yield 1.2;
    if(ok.mazen){ // the ball goes first, and Byte after it
      const d=this.boys[2],q=this.ball.position,z0=q.z;let kt=0;d.act=(d,dt,t)=>{kt+=dt;d.g.rotation.y+=angle(d.g.rotation.y,PI)*(1-Math.exp(-9*dt));A.stand(d,0,0,dt,t);const k=d.k,e=kt<.25?-kt/.25:Math.max(0,1-Math.abs(kt-.40)*5);d.p.fR.z+=e*.22*k;d.p.fR.y+=Math.abs(e)*.10*k;d.mood.smile=1;d.mood.open=kt>.4?.5:0;A.lookAt(d,g.ball.position,dt,.9)};yield .34;this.snd.play('kick',{gain:.5});this.run((function*(){let t=0;while(t<1.15){t+=g.dt;const u=clamp(t/1.15,0,1);q.z=z0+(.24-z0)*(1-(1-u)**1.5);g.ball.rotation.x=(z0-q.z)/-.108;yield 0}g.snd.play('bounce',{gain:.5})})());
      bp=new V3(J.lane,1.42,3.75);by=PI;yield .55;this.snd.play('whoosh',{gain:.5,rate:.9});bh=0;bp=new V3(J.lane,1.72,.50);const s=g.say('npass',{force:1});yield 1.1;by=0;bh=1;this.byte.happy=1;this.snd.play('byyay',{gain:.4});yield Math.max(.3,s-1.1)}else yield .6;
    // everybody, look here
    const cam=this.V.cam.position;this.shot={az:.62*side,el:.47,d:8.0,x:.80,y:pt?1.12:1.0,z:2.42,k:2.0,p:2.4};yield .9;
    for(const k of order)if(goal[k]){const d=this.boys[WHO.indexOf(k)],bedy=goal[k]==='bed'||goal[k]==='jump',desk=k==='yassin',y0=d.g.rotation.y;d.act=(d,dt,t)=>{const p=d.g.position,y=Math.atan2(cam.x-p.x,cam.z-p.z),k_=d.k,far=clamp(angle(y0,y),-(desk?1.5:9),desk?1.5:9);if(!bedy)d.g.rotation.y+=angle(d.g.rotation.y,desk?y0+far*.55:y)*(1-Math.exp(-7*dt));if(bedy||desk)A.sit(d,desk?.47:.46,dt,t,{});else A.stand(d,0,0,dt,t);if(bedy)d.p.hip.y+=.0;if(k==='omar'||k==='mazen'){d.p.hL.set(.25*k_,(bedy?.46-.72*0:0)+(bedy?.95:1.20)*k_,.10*k_);d.p.hR.set(-.25*k_,(bedy?.46:0)+(bedy?.95:1.20)*k_,.10*k_)}else if(k==='seif')d.p.hR.set(-.24*k_,1.18*k_,.10*k_);else if(k==='ziad')d.p.hL.set(.24*k_,(.46+.88*k_),.12*k_);else d.p.hL.set(.25*k_,(.46+.85*k_),.10*k_);d.mood.smile=1;d.mood.open=.35;d.mood.brow=.4;d.mood.ang=0;A.lookAt(d,cam,dt,1)}}
    by=Math.atan2(cam.x-bp.x,cam.z-bp.z);{const tg={x:.76,z:4.10};let i=0;const P=[{x:.80,z:4.75},tg];this.linaPose=(L,dt,t)=>{const p=this.pos;let s=0;if(i<2){const w=P[i],dx=w.x-p.x,dz=w.z-p.z,l=Math.hypot(dx,dz);if(l<.05)i++;else{s=2;p.x+=dx/l*Math.min(l,s*dt);p.z+=dz/l*Math.min(l,s*dt);this.face=this.faceTo(Math.atan2(dx,dz),dt,12)}}else this.face=this.faceTo(Math.atan2(cam.x-p.x,cam.z-p.z)+.25*side,dt,7);L.g.position.set(p.x,0,p.z);L.g.rotation.y=this.face;A.stand(L,0,s,dt,t);const k=L.k;if(i>=2)L.p.hR.set(-.26*k,1.16*k,.10*k);L.mood.smile=1;L.mood.open=.3;A.lookAt(L,cam,dt,1)}}
    yield 1.9;this.V.fx.flash.value=.85;this.snd.play('photo',{gain:.8});this.wantPhoto=1;yield .05;t=0;while(t<.5){t+=this.dt;this.V.fx.flash.value=.85*(1-ease(t/.5));yield 0}this.V.fx.flash.value=0;
    // over the roofs, seven colours
    this.shot={az:-.20,el:.115,d:17.5,f:15.5,x:pt?.9:.2,y:pt?1.3:1.75,z:1.6,k:1.15,p:pt?1.55:1.2};t=0;while(t<3.4){t+=this.dt;W.bow.set(ease((t-.8)/2.4)*.95);yield 0}yield .5;this.result()}
  // on the edge of the high bed, legs in the air
  sit_(d,side){d.act=(d,dt,t)=>{d.g.rotation.y+=angle(d.g.rotation.y,side*PI/2)*(1-Math.exp(-8*dt));const k=d.k;A.sit(d,.46,dt,t,{joy:.0,hands:[new V3(.15*k,.46+.33*k,.17*k),new V3(-.15*k,.46+.33*k,.17*k)]});d.mood.smile=1;d.mood.open=.15+.15*Math.sin(t+d.i);A.lookAt(d,new V3(.8+side*.3,.6,1.6+Math.sin(t*.4+d.i)*1.2),dt,.9)}}
  bounce(){const F=G.uFlat.value;return{paint:(x,y,z,c)=>{const v=z>F.z?(y>1.12?[0.95, 0.9, 0.84]:[0.8, 0.545, 0.5]):(y>1.42?[0.945, 0.925, 0.865]:[0.885, 0.665, 0.31]);c[0]=v[0];c[1]=v[1];c[2]=v[2]}}}
  portraits(shoot){this.day=.9;for(let i=0;i<12;i++)this.update(.05);const r=this.W.rain;r.set(0);WHO.forEach((k,i)=>{const d=this.boys[i];d.mood.smile=.7;d.mood.open=d.mood.brow=0;d.lx=d.ly=0;if(!i){A.stand(d,0,0,.1,0)}d.p.head.set(0,0,0);d.g.updateMatrixWorld(true);for(let j=0;j<20;j++)d.pose(.05);const y=i?d.p.hip.y+d.rig.head[1]:d.rig.head[1];shoot(k,d.g.position.x,y+.15*d.k-.02,d.g.position.z,d.g.rotation.y-.24,1.24,.06,.9)})}
}
