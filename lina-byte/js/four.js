// Level 1, A Room for Four: four brothers, three metres by three, from afternoon to night.
import {T,G,make,day,setSite} from './engine.js';
import {World,COL} from './world.js';
import {Bed,Ward,Desk,Lamp,Rug,RISE} from './beds.js';
import {Doll} from './dolls.js';
import * as A from './anim.js';
import * as R from './rules.js';
import {Stage,Bits,clamp} from './stage.js';
const V3=T.Vector3,{damp,ease,back,angle}=A,PI=Math.PI;
const BOYS=['yassin','mazen','seif','ziad'],AIR={bed:.50,ward:.10,desk:.13},SEATX=2.60;
const STAT=[[-1,-1,0,7],[3,-1,4,7],[-1,-1,4,0],[-1,5.72,4,7],[-1,3,2.08,3.12],[2.92,3,4,3.12]].map(([a,b,c,d])=>({x0:a,z0:b,x1:c,z1:d}));
const SOFA={x0:2.28,z0:4.13,x1:3,z1:5.72},LEAF={x0:2.85,z0:2.19,x1:2.95,z1:3.03};
const START=()=>[['bed_seif','bed',.46,.98,0],['bed_mazen','bed',1.36,.98,0],['bed_ziad','bed',2.27,.98,0],['bed_yassin','bed',1.97,2.50,1],['ward','ward',.265,5.22,1],['desk','desk',.245,4.20,1],['lamp','lamp',.24,3.42,0],['rug','rug',1.36,5.54,0]];


export class Four extends Stage{
  static id='four';
  setup({P,C,D},S){setSite();
    Object.assign(this,{R,A:{w:3,d:3,h0:3.12,h1:5.72,dx0:2.08,dx1:2.92},stat:STAT,fixed:[SOFA],len:7*60,store:'room4.album',eye:{x:1.5,zr:1.75,zh:3.9,d:9.5,dp:17.2,az:-.40,el:.74},door:{in:{x:2.5,z:2.9},way:[{x:2.1,z:4.0},{x:2.45,z:3.55},{x:2.48,z:2.85}]},band:{yassin:'oud',mazen:'drum',seif:'qan',ziad:'box',mama:'riq'}});
    this.W=new World(P,C);S.add(this.W.g);this.bits=new Bits(P,S,BOYS,COL);
    for(const k of['seif','mazen','ziad','yassin'])this.reg('bed_'+k,new Bed(P,k));this.reg('ward',new Ward(P));this.reg('desk',new Desk(P));this.reg('lamp',new Lamp(P));this.reg('rug',new Rug(P));
    for(const k of BOYS){const b=this.pc['bed_'+k];b.lump=make(P.lump,{tint:COL[k]});b.lump.position.set(0,.375,.17);b.lump.visible=false;b.lift.add(b.lump)}
    // Seif's curtain and flags, and the handrail of light
    this.den=new T.Group;this.curt=make(P.den,{side:T.DoubleSide});this.flags=make(P.bunting,{side:T.DoubleSide});this.den.add(this.curt,this.flags);this.den.visible=false;S.add(this.den);this.denK=0;
    this.boys=BOYS.map((k,i)=>{const d=new Doll(D,k,COL[k]).add(S);d.i=i;d.off=i*1.7;d.st='sit';return d});
    this.ball=make(P.ball);S.add(this.ball);this.ballV=new V3;this.ballFree=false;
  }
  bounce(){return{paint:(x,y,z,c)=>{const h=z>3.06,u=y>1.12;const v=h?(u?[.945,.895,.80]:[.855,.655,.52]):(u?[.95,.915,.83]:[.60,.765,.665]);c[0]=v[0];c[1]=v[1];c[2]=v[2]}}}
  massOf(p){return p.kind==='bed'?1:p.kind==='ward'?1.35:.7}
  paceOf(p){return p.kind==='bed'?1.5:p.kind==='ward'?1.25:1.75}
  airOf(p,h){return p.kind==='bed'?(AIR.bed*(1-h.u)+.07*h.u):AIR[p.kind]}
  gripY(p,h){return p.kind==='bed'?(RISE*h.u+h.air+.20):(p.kind==='ward'?h.air+.86:h.air+.58)}
  weight(p){return p.kind==='ward'?1.25:p.kind==='bed'?1:.6}
  sizeOf(p,up){return p.kind==='bed'&&up?R.HIGH:p.kind==='rug'&&!p.flat&&p!==this.hand?.p?{w:1.05,d:.24}:R.KINDS[p.kind]}
  leaf(){return[LEAF]}
  liftLabel(h){return h.p.kind==='bed'&&h.p.who!=='ziad'?(h.up?'down':'up'):null}
  liftKey(h){const p=h.p,I=this.inp;if(p.kind!=='bed')return;if(p.who==='ziad'&&!h.up){this.snd.play('no',{gain:.7});h.wob=1;this.say('under6',{})||this.ui.flash('no_low')}else{h.up=h.up?0:1;this.snd.play(h.up?'up':'down',{gain:.6});this.snd.play('whoosh',{gain:.35});I.rumble(.3,.3,120);this.hintDone('up')}}
  picked(p){if(p.id==='ward')this.say('laundry',{once:true});else if(p.id==='desk')this.say('desk',{once:true})}
  settled(p){if(p.kind==='bed'&&p.up)this.hintDone('raised');if(p.kind==='bed'&&this.twin(p)){this.run((function*(g){yield .35;g.say('half',{once:true})})(this));this.hintDone('under')}}
  refused(p,why,hand){if(why==='window'){this.say('danger',{})||this.ui.flash('no_window')}else this.ui.flash('no_'+why)}
  ouch(){this.say('head',{once:true})}
  toys(dt){this.ballStep(dt)}
  fresh(){this.W.doorA=-1.5;this.lampLit=0;this.lampForce=0;this.curtain=.30;this.wardOpen=.42;this.hallLight=undefined}
  judged(J,was,placed){
    if(J.ok.ziad&&!this.lampLit){this.lampLit=1;this.snd.play('switch',{gain:.7})}else if(!J.ok.ziad&&this.lampLit){this.lampLit=0;this.snd.play('switch',{gain:.4})}
    if(J.ok.mama!==!!was.mama)this.snd.play('creak1',{gain:.3});if(placed&&J.winBlocked&&!this.wb){this.run((function*(g){yield .5;const d=g.say('look',{});yield d+.3;if(g.J.winBlocked)g.say('dark',{})})(this))}this.wb=J.winBlocked;
    const highs=this.all.filter(p=>p.kind==='bed'&&p.up&&!p.held);if(placed&&highs.length===2&&!J.winBlocked&&highs.every(h=>this.twin(h)))this.run((function*(g){yield .9;g.say('light',{once:true})})(this))}
  extra(dt,play){const wd=this.pc.ward;wd.open=damp(wd.open,(this.ok.mama&&!wd.held)?(this.wardOpen??.42):0,5,dt);wd.pose();{const see=b=>this.hides(b),f=play&&!wd.held&&see({...R.box(wd),h:2.35})?.30:1;wd.fd=damp(wd.fd??1,f,7,dt);const W=this.W,da=W.doorA,lx=2.915-.84*Math.cos(da),lz=3.03+.84*Math.sin(da),fr=play&&see({x0:1.98,x1:3,z0:2.96,z1:3.16,h:2.2})?.15:1,dr=play&&see({x0:Math.min(lx,2.915)-.09,x1:Math.max(lx,2.915)+.09,z0:Math.min(lz,3.03)-.09,z1:Math.max(lz,3.03)+.09,h:2.1})?.15:1;W.ff=damp(W.ff??1,fr,7,dt);W.fl=damp(W.fl??1,dr,7,dt);W.frame.u.uFade.value=W.ff>.985?1:W.ff;W.door.u.uFade.value=W.fl>.985?1:W.fl;for(const q of wd.parts)q.u.uFade.value=wd.fd>.985?1:wd.fd}
    this.denStep(dt)}
  reset(){this.pc.ward.g.visible=true;
    for(const[id,kind,x,z,r]of START()){const p=this.pc[id];Object.assign(p,{kind,x,z,r,up:0,u:0,leg:0,held:false,flat:false,yaw:r*PI/2,drop:null,air:0,anim:0});p.g.position.set(x,0,z);p.g.rotation.y=p.yaw;if(kind==='bed'){p.squash=0;p.pose(0,0,0);p.lump.visible=false}if(kind==='rug'){p.roll=0;p.m.position.z=.80;p.pose()}if(kind==='ward'){p.open=0;p.pose()}}
    this.carry=null;this.hand=null;this.sel=null;this.day=0;this.bumps=0;this.neigh=0;this.ok={};this.said={};this.talkT=0;this.hint=0;this.hintT=0;this.J=R.judge(this.all);this.lampOn=0;this.nightK=0;this.co=[];this.pos.set(1.3,0,4.55);this.vel.set(0,0,0);this.face=PI;this.y=0;this.vy=0;this.swayX=0;this.swayZ=0;
    this.boys.forEach((d,i)=>{d.st='sit';d.t=0;d.joy=0;d.shut=false;d.g.rotation.set(0,-PI/2,0);d.g.position.set(SEATX,0,4.345+i*.385);d.mood={smile:.35,open:0,brow:0,ang:0,wide:1,squint:0};d.look2=null});
    this.byte.pos.set(.75,.95,4.1);this.byte.shut=false;this.byte.happy=this.byte.sad=0;this.ballFree=false;this.den.visible=false;this.denK=0;this.snd.part={bed:1,oud:0,drum:0,qan:0,box:0,riq:0};this.W.doorA=-1.5;this.ui.wishes?.(this.J,true);day(0);
  }
  solids(free){const o=[];for(const p of this.all){if(p.held||p.kind==='rug')continue;const b=R.box(p);if(p.kind==='bed'){if(p.up){for(const x of[b.x0,b.x1-.045])for(const z of[b.z0,b.z1-.045])o.push({x0:x,z0:z,x1:x+.045,z1:z+.045,p});if(this.all.some(q=>q.kind==='bed'&&!q.up&&!q.held&&q!==p&&Math.abs(q.x-p.x)<.3&&Math.abs(q.z-p.z)<.3))o.push({...b,p})}}else o.push({...b,p})}return o}
  ground(x,z){let y=0,b=null;for(const p of this.all){if(p.kind!=='bed'||p.held||p.up)continue;const q=R.box(p);if(x>q.x0+.03&&x<q.x1-.03&&z>q.z0+.03&&z<q.z1-.03&&!this.all.some(h=>h.kind==='bed'&&h.up&&!h.held&&Math.abs(h.x-p.x)<.5&&Math.abs(h.z-p.z)<.5)){y=.385;b=p}}return[y,b]}
  under(x,z){for(const p of this.all)if(p.kind==='bed'&&p.up&&!p.held){const q=R.box(p);if(x>q.x0-.08&&x<q.x1+.08&&z>q.z0-.08&&z<q.z1+.08)return 1}return 0}
  twin(p){return this.all.find(q=>q!==p&&q.kind==='bed'&&!q.held&&!!q.up!==!!p.up&&Math.abs(q.x-p.x)<.3&&Math.abs(q.z-p.z)<.3)}
  carryList(h){const p=h.p,o=[...STAT];if(!h.up)o.push(SOFA);const lo=p.kind==='bed'?(h.up?1.25:.55):.1,hi=p.kind==='bed'?lo+.6:p.kind==='ward'?2.2:.9;for(const q of this.all){if(q===p||q.held||q.kind==='rug')continue;const b=R.box(q);if(q.kind==='lamp'){if(p.kind!=='bed')o.push(b);continue}if(q.kind==='bed'){if(q.up){if(h.up)o.push(b);else if(p.kind==='ward')o.push(b)}else if(lo<.5)o.push(b)}else if((q.kind==='ward'?2.0:.74)>lo)o.push(b)}if(h.up)o.push({x0:2,z0:3,x1:3,z1:3.12});return o}
  ladder(p){for(const q of this.all)if(q.kind==='bed'){const u=q.up;if(!u)continue;const c=Math.cos(q.r*PI/2),s=Math.sin(q.r*PI/2);let best=1,bs=-9;for(const k of[1,-1]){const lx=k*.66,lz=.62,x=q.x+lx*c+lz*s,z=q.z-lx*s+lz*c;let v=(x>.1&&x<2.9&&z>.1&&z<2.9)?1:-5;for(const o of this.all)if(o!==q&&o.kind!=='rug'&&!(o.kind==='bed'&&o.up)){const b=R.box(o);if(x>b.x0-.05&&x<b.x1+.05&&z>b.z0-.05&&z<b.z1+.05)v-=2}if(v>bs){bs=v;best=k}}q.side=best}}
  joy(k){const i=BOYS.indexOf(k);if(i<0){this.bits.paper('plain',this.pc.ward.x,1.9,this.pc.ward.z,20);return}const d=this.boys[i];this.ui.pop?.(k);if(d.st!=='sit')return;d.st='cheer';d.t=0;this.snd.play('yay'+(i+1),{gain:.5,pan:.4});this.bits.paper(k,d.g.position.x-.1,1.25,d.g.position.z,24);
    if(k==='mazen'&&!this.ballFree){const g=this,r=this.pc.rug,a=this.ball.position,P=[[1.95,4.2],[2.48,3.35],[2.42,2.7],[r.x+.1,r.z+.1]];this.run((function*(){yield .35;g.ballFree=true;g.snd.play('kick',{gain:.6});let x0=a.x,y0=a.y,z0=a.z;for(const[x,z]of P){const T_=Math.max(.24,Math.hypot(x-x0,z-z0)/2.6);let t=0;g.ballHold=b=>{const k=Math.min(1,t/T_),h=.10+.9*T_*1.1;b.set(x0+(x-x0)*k,Math.max(.105,y0+(.105-y0)*k+Math.sin(k*PI)*h*.55),z0+(z-z0)*k);g.ball.rotation.x-=.18};while(t<T_){t+=g.dt;yield 0}g.snd.play('bounce',{gain:.3});x0=x;y0=.105;z0=z}g.ballHold=null;g.ballV.set(-.35,1.1,-.3)})())}}
  foot(st){if(!st)return;const[gy,b]=this.ground(this.pos.x,this.pos.z);if(gy>.1&&this.y>.3){this.snd.play(st>0?'soft1':'soft2',{gain:.28});if(b)b.sqV=(b.sqV||0)+.28}else{const r=this.pc.rug,f=r.flat&&!r.held&&r.z<3&&Math.abs(this.pos.x-r.x)<R.half(r)[0]&&Math.abs(this.pos.z-r.z)<R.half(r)[1];this.snd.play(f?(st>0?'soft1':'soft2'):'step'+(1+Math.random()*3|0),{gain:f?.3:.30+.1*Math.min(1,this.vel.length()/2),vary:.14})}}
  boy(d,dt){const t=this.time,p=d.p,k=d.k;d.t+=dt;d.start=Math.max(0,(d.start||0)-dt);const name=BOYS[d.i],ok=this.ok[name];
    if(d.act){d.act(d,dt,t)}
    else if(d.st==='cheer'){A.cheer(d,d.t,.46,dt);d.g.position.x=SEATX+.02;d.mood.open=.9;d.mood.smile=1;d.mood.brow=1;if(d.t>1.75){d.st='sit'}}
    else{d.joy=damp(d.joy||0,ok?1:0,4,dt);d.g.position.x=SEATX;A.sit(d,.46,dt,t,{joy:d.joy*(Math.sin(t*.7+d.i*1.9)>.55?1:.0),hands:name==='mazen'&&!this.ballFree?[new V3(.105,.46+.235*k,.255),new V3(-.105,.46+.235*k,.255)]:null});d.mood.smile=ok?1:.30;d.mood.open=ok&&d.joy>.5&&Math.sin(t*.7+d.i*1.9)>.55?.5:0;d.mood.brow=d.start>0?1:ok?.3:0;d.mood.ang=d.start>0?-.4:0;if(d.start>0){p.hL.set(.16*k,d.hipY+p.hip.y+.50*k,.04);p.hR.set(-.16*k,d.hipY+p.hip.y+.50*k,.04);p.chest.x+=.08;d.mood.squint=1}else d.mood.squint=ok?.5:0;
      const near=Math.sin(t*.31+d.i*2.1)>.72&&!this.carry;A.lookAt(d,near?this.boys[(d.i+(d.i===3?3:1))%4].g.position.clone().setY(.8):(this.carry?new V3(this.carry.x,.8,this.carry.z):new V3(this.pos.x,1.25+this.y,this.pos.z)),dt,.9)}
    d.g.updateMatrixWorld(true);d.pose(dt)}
  ballStep(dt){const b=this.ball.position,v=this.ballV,r=.105;if(!this.ballFree){const d=this.boys[1];b.set(d.g.position.x-.255,.46+.235*d.k+.03+d.p.hip.y*0,d.g.position.z);this.ball.rotation.set(.3,0,.2);return}
    if(this.ballHold){this.ballHold(b,dt);return}
    v.y-=9*dt;b.addScaledVector(v,dt);let gy=0;for(const p of this.all)if(p.kind==='bed'&&!p.up&&!p.held){const q=R.box(p);if(b.x>q.x0&&b.x<q.x1&&b.z>q.z0&&b.z<q.z1&&b.y>.3)gy=.40}if(b.y<gy+r){b.y=gy+r;if(v.y<-.5){this.snd.play('bounce',{gain:Math.min(.5,-v.y*.12),gap:.05});v.y*=-.58}else v.y=0;v.x*=Math.exp(-1.0*dt);v.z*=Math.exp(-1.0*dt)}
    const o=[...STAT,SOFA,...this.solids()];for(const p of this.all)if(p.kind==='bed'&&!p.up&&!p.held&&b.y<.40)o.push(R.box(p));if(this.carry&&!this.carry.up)0;const x=b.x,z=b.z;this.push(b,r,o);if(Math.abs(b.x-x)>1e-4){v.x=Math.abs(v.x)*Math.sign(b.x-x)*.55}if(Math.abs(b.z-z)>1e-4){v.z=Math.abs(v.z)*Math.sign(b.z-z)*.55}
    const dx=b.x-this.pos.x,dz=b.z-this.pos.z,d=Math.hypot(dx,dz);if(d<r+.16&&b.y<this.y+.5&&!this.linaPose){const s=Math.hypot(this.vel.x,this.vel.z);if(s>.3){const k=1.0+s*1.15;v.x=dx/d*k*.6+this.vel.x*.9;v.z=dz/d*k*.6+this.vel.z*.9;v.y=.5+s*.55;this.snd.play('kick',{gain:.25+.15*s,gap:.15})}else{b.x=this.pos.x+dx/d*(r+.16);b.z=this.pos.z+dz/d*(r+.16)}}
    const s=Math.hypot(v.x,v.z);if(s>.01){const q=new T.Quaternion().setFromAxisAngle(new V3(v.z/s,0,-v.x/s),s*dt/r);this.ball.quaternion.premultiply(q)}}
  lights(dt){const l=this.pc.lamp,on=this.lampLit||this.lampForce?1:0;this.lampOn=damp(this.lampOn,on,on?14:9,dt);const dark=T.MathUtils.smoothstep(this.day,.72,1.3),p=l.g.position,k=this.lampOn*(.30+.95*dark);G.lampPos.value.set(p.x,p.y+.80,p.z);G.lampCol.value.set(1.5*k,.88*k,.40*k);G.glow.value=this.lampOn*(.55+.45*dark);const n=this.day>1.02&&this.lampOn>.5&&l.z<3.06;G.lampSh.value=n?1:0;this.V.lampView=n?{p:new V3(p.x,p.y+.95,p.z),to:new V3(1.5,.1,1.5)}:null;if(n){const a=Math.atan2(1.5-p.x,1.5-p.z);this.V.lampView.to.set(p.x+Math.sin(a),p.y+.35,p.z+Math.cos(a))}
    const b=this.hallLight??T.MathUtils.smoothstep(this.day,.80,1.02);G.bulbCol.value.set(1.15*b,.74*b,.40*b)}
  denStep(dt){const p=this.pc.bed_seif,on=this.ok.seif&&!p.held;this.denK=damp(this.denK,on?1:0,on?3:12,dt);this.den.visible=this.denK>.03;if(on){const hi=this.twin(p);if(hi){const s=hi.side||1,c=Math.cos(p.r*PI/2),q=Math.sin(p.r*PI/2);this.den.position.set(p.x+s*.452*c,0,p.z-s*.452*q);this.den.rotation.y=p.r*PI/2;this.dside=s}}const sh=this.curtain??.30,w=.16+.84*sh;this.curtK=damp(this.curtK??.3,w,4,dt);this.curt.scale.set(1+(1-this.curtK)*1.1,1,this.curtK*Math.max(.05,this.denK));this.curt.position.set(0,.13,-.94*(1-this.curtK));this.flags.position.set((this.dside||1)*.045,1.17-.0*(1-this.denK),0);this.flags.scale.set(1,back(this.denK),1)}
  hints(dt){const d=this.hd||(this.hd={});this.hintT+=dt;let k=null;if(this.hand||this.carry){if(this.carry?.p.kind==='bed'&&!d.up&&this.carry.t>1.2)k='h_up';else k=null}else if(!d.take)k=this.hintT>1?'h_take':null;else if(d.raised&&!d.under&&this.hintT>5)k='h_under';else if(d.under&&!d.hall&&this.J.n<4&&this.hintT>7&&this.pos.z<3)k='h_hall';else if(this.J.n===5)k='h_call';if(this.pos.z>3.2&&d.under)d.hall=1;this.ui.hint(k);
    if(this.hintT>22&&this.talkT<=0&&!this.carry&&!this.hand){this.hintT=6;const w=this.J.why,o=[['seif',{open:'s_open',way:'s_way'}],['mazen',{none:'m_none',low:'m_low',full:'m_full',way:'m_way'}],['yassin',{none:'y_none',seat:'y_seat',dark:'y_dark'}],['ziad',{dark:'z_dark',way:'z_way'}],['mama',{none:'c_none',way:'c_way'}]];for(const[n,m]of o)if(w[n]&&m[w[n]]){this.tell(m[w[n]]);break}}}
  title(){this.mode='title';this.reset();this.snd.mode='title';const sd=document.documentElement.dir==='rtl'?1:-1,pt=this.V.h>this.V.w;this.shot={az:-.55,el:.50,d:10.8,x:1.5,y:.9,z:2.7,k:1.2,p:1.6};this.snapCam();this.day=.55;this.run((function*(g){let t=0;while(g.mode==='title'){t+=g.dt;g.shot.az=-.48+Math.sin(t*.11)*.30;g.shot.el=.52+Math.sin(t*.07)*.05;{const s=document.documentElement.dir==='rtl'?1:-1,p=g.V.h>g.V.w,o=p?0:1.55*s;g.shot.x=1.5+Math.cos(g.shot.az)*o;g.shot.z=2.5-Math.sin(g.shot.az)*o;g.shot.y=p?-1.5:.75}yield 0}})(this));
    this.W.doorA=-.18;this.linaPose=null;this.pc.ward.g.visible=false}
  start(skip){this.ui.hud(false);this.mode='intro';this.reset();this.linaPose=null;this.bytePose=null;this.snd.mode='play';this.W.doorA=-.10;const g=this;this.pos.set(2.5,0,3.62);this.face=PI;this.byte.pos.set(1.9,1.15,3.72);if(skip){this.pc.bed_yassin.x=1.03;this.pc.bed_yassin.g.position.x=1.03;this.W.doorA=-1.5;this.begin();return}
    this.shot={az:-.10,el:1.02,d:8.8,x:1.5,y:.4,z:1.6,k:2,p:1.5};this.snapCam();this.intro=this.run((function*(){
      yield .5;g.bytePose=(B,dt,t)=>{B.pos.x=damp(B.pos.x,1.5,2,dt);B.pos.z=damp(B.pos.z,1.35,2,dt);B.pos.y=damp(B.pos.y,1.35,2,dt);B.yaw=damp(B.yaw,Math.sin(t*.8)*.7,2,dt);B.look.set(.45,Math.sin(t*1.2)*.4,0);B.hand(0,.25,.16+.05*Math.sin(t*6),.1);B.hand(1,-.25,.1,.06)};
      yield g.say('impossible',{force:1})+.1;
      // along the sofa: who they are
      g.shot={az:-1.12,el:.24,d:3.1,x:2.55,y:.82,z:4.50,k:3.2,p:1.25};yield .7;g.boys[0].t=0;g.boys[0].act=g.wave;yield g.say('yassin',{force:1})+.1;g.boys[0].act=null;g.shot={...g.shot,z:4.90};g.boys[1].t=0;g.boys[1].act=g.wave;yield g.say('mazen',{force:1})+.1;g.boys[1].act=null;g.shot={...g.shot,z:5.28,d:2.6,y:.70};g.boys[3].t=0;g.boys[3].act=g.wave;yield g.say('ziad',{force:1})+.1;g.boys[3].act=null;
      // the door hits the bed
      g.bytePose=null;g.byte.pos.set(1.95,1.15,3.75);g.shot={az:-.10,el:.74,d:5.9,x:1.95,y:.5,z:2.75,k:3,p:1.5};yield .75;const b=g.pc.bed_yassin;
      for(let i=0;i<3;i++){const last=i===2;let t=0;g.snd.play('door',{gain:.3,rate:1.3});while(t<.24){t+=g.dt;g.W.doorA=-.10-.14*ease(t/.24)*(1);g.pos.z=3.62-.12*ease(t/.24);yield 0}g.snd.play('bump',{gain:.8});g.snd.play('thudM',{gain:.5});g.inp.rumble(.6,.3,120);g.cam.sh=.6;b.sqV=1.2;
        if(!last){t=0;while(t<.3){t+=g.dt;g.W.doorA=-.24+.14*ease(t/.3);g.pos.z=3.50+.10*ease(t/.3);yield 0}yield .12}
        else{g.snd.play('creak1',{gain:.7,rate:.8});t=0;while(t<1.05){t+=g.dt;const u=ease(t/1.05);b.x=1.97-.94*u;b.g.position.x=b.x;g.W.doorA=-.24-1.26*u;g.pos.z=3.50-.62*u;g.vel.z=-.6;if(Math.random()<.2)g.bits.dust(b.x+.95,2.5,.04,.4,2,.03,.6);yield 0}g.vel.z=0;g.snd.play('thudL',{gain:.6})}}
      yield .25;yield g.say('tape',{force:1})-.1;yield g.say('wontgrow',{force:1});g.begin()})())}
  wave(d,dt,t){A.sit(d,.46,dt,t,{joy:.75});d.mood.smile=1;d.mood.open=.25;d.mood.brow=.5;d.joy=0;const n=Math.sin(d.t*6)*Math.exp(-d.t%3*.8);d.p.head.set(.05+.10*n,-.16,.10);d.p.hip.y+=.012*Math.max(0,n);d.lx=-.2;d.ly=0}
  skip(){if(this.mode!=='intro')return;this.snd.hush();this.ui.sub(null);this.talkT=0;for(const d of this.boys)d.act=null;this.bytePose=null;const b=this.pc.bed_yassin;b.x=1.03;b.g.position.x=1.03;this.W.doorA=-1.5;this.pos.set(2.5,0,2.88);this.vel.set(0,0,0);this.co=[];this.begin()}
  bedLocal(b,x,y,z){const c=Math.cos(b.r*PI/2),s=Math.sin(b.r*PI/2);return new V3(b.x+x*c+z*s,y+(b.up?RISE:0),b.z-x*s+z*c)}
  // passport photos, taken on the sofa
  portraits(shoot){for(let i=0;i<12;i++)this.update(.05);BOYS.forEach((k,i)=>{const d=this.boys[i];d.mood.smile=.7;d.mood.open=0;d.lx=d.ly=0;d.p.head.set(0,0,0);d.g.updateMatrixWorld(true);for(let j=0;j<20;j++)d.pose(.05);G.lampCol.value.set(0,0,0);shoot(k,d.g.position.x-.05,.46+(d.rig.head[1]-d.hipY)+.13*d.k+.02,d.g.position.z,-PI/2+.16,1.16)});shoot('mama',.45,1.50,5.22,PI/2+.3,3.5,.16,.3,1.25)}
  *ending(late){const g=this;if(late){this.ui.flash('sunset',3)}yield .6;const J=this.J=R.judge(this.all),ok=J.ok,pc=this.pc,boys=this.boys;
    const wd=pc.ward,side=this.side=(wd.z<3&&wd.z>1.5&&wd.x<1.9)?-1:1;
    // Lina and Byte step to the side of the door
    const at=side<0?{x:2.80,z:3.84}:{x:2.62,z:3.42};this.pos.set(at.x,0,at.z);this.y=0;this.face=PI+.35;this.linaPose=(L,dt,t)=>{this.pos.set(at.x,0,at.z);this.face=PI+.35;L.g.position.set(at.x,0,at.z);L.g.rotation.y=this.face;A.stand(L,0,0,dt,t);const k=L.k;L.p.hL.set(.075*k,.86*k,.155);L.p.hR.set(-.075*k,.86*k,.155);L.mood.smile=1;L.mood.open=0;A.lookAt(L,new V3(1.4,.5,1.4),dt,.8)};this.bytePose=(B,dt,t)=>{B.pos.x=damp(B.pos.x,at.x-.38,4,dt);B.pos.y=damp(B.pos.y,1.10,4,dt);B.pos.z=damp(B.pos.z,at.z+.03,4,dt);B.yaw+=angle(B.yaw,side>0?-1.05:-.75)*(1-Math.exp(-4*dt));B.look.set(.10,-.25+Math.sin(t*.9)*.35,0);B.happy=this.J.n>=4?1:0;B.hand(0,.23,.10,.07);B.hand(1,-.23,.10,.07)};
    this.shot={az:-.36*side,el:.70,d:8.7,x:1.55,y:.72,z:1.85,k:1.6,p:1.5};this.snd.play('door',{gain:.3});
    const goal={};const sp=(x,z)=>({x,z});
    if(ok.yassin){goal.yassin=J.seat}else goal.yassin=J.beds.yassin;const rg=pc.rug,rb=R.box(rg);goal.mazen=ok.mazen?sp(rg.x,clamp(rg.z,rb.z0+.2,rb.z1-.2)):J.beds.mazen;goal.seif=J.beds.seif;goal.ziad=J.beds.ziad;
    const wait=[];boys.forEach((d,i)=>{const n=BOYS[i],to=goal[n];wait[i]=0;this.run((function*(){yield i*.32;d.st='fin';d.g.position.y=0;
      yield*g.hop(d,new V3(2.02,0,d.g.position.z),-PI/2,.15,.3);
      if(!to){d.act=(d,dt,t)=>{A.stand(d,0,0,dt,t);d.g.position.y=0;d.mood.smile=-.7;d.mood.ang=-.8;A.lookAt(d,new V3(1.5,.5,1.5),dt,.7)};const p=d.g.position;let t=0;const a=p.clone(),b=new V3(2.18-i*.02,0,3.45+i*.16);wait[i]=1;return}
      yield*g.go(d,to);
      if(n==='yassin'&&ok.yassin){const k=pc.desk,f=R.front(k,.16),yaw=k.r*PI/2+PI;yield*g.hop(d,new V3(f.x,0,f.z),yaw,.12,.3);d.act=(d,dt,t)=>{A.sit(d,.455,dt,t,{hands:[new V3(.16*d.k,.79,.30),new V3(-.10*d.k,.79,.29+.02*Math.sin(t*7))]});d.g.position.y=0;d.p.spine.x=.18;d.p.head.set(.38,Math.sin(t*.8)*.1,0);d.lx=Math.sin(t*2.4)*.5;d.ly=-.5;d.mood.smile=.7;d.mood.open=0}}
      else if(n==='mazen'&&ok.mazen){g.ballFree=true;let y=.55,v=0;g.ballHold=(b,dt)=>{v-=9*dt;y+=v*dt;if(y<.34&&v<0){v=2.55+Math.random()*.35;g.snd.play('kick',{gain:.35})}const s=Math.sin(g.time*2.2)*.06,yw=d.g.rotation.y;b.set(d.g.position.x+Math.sin(yw)*.26+s,y,d.g.position.z+Math.cos(yw)*.26);g.ball.rotation.x+=dt*6};d.act=(d,dt,t)=>{d.g.rotation.y+=angle(d.g.rotation.y,-.35)*(1-Math.exp(-5*dt));A.stand(d,0,0,dt,t);d.g.position.y=0;const q=clamp((.62-y)/.3,0,1)*(Math.sin(t*3)>0?1:1);d.p.fR.set(-.06*d.k,d.ank+.15*q,.20*q);d.p.ftR=-.3*q;d.p.hL.x+=.10*q;d.p.hR.x-=.10*q;d.p.hL.y+=.1;d.p.hR.y+=.1;d.mood.smile=1;d.mood.open=.5;A.lookAt(d,g.ball.position,dt)}}
      else if(n==='seif'&&ok.seif){const b=pc.bed_seif;g.curtain=.30;yield*g.hop(d,g.bedLocal(b,0,.34,.25),b.r*PI/2+(g.dside||1)*PI/2,.12,.45);g.snd.play('squish',{gain:.5});b.sqV=1.5;d.act=(d,dt,t)=>{A.sit(d,.06,dt,t,{joy:0});const k=d.k;d.p.fL.set(.15*k,d.ank*.6+.03,.20*k);d.p.fR.set(-.15*k,d.ank*.6+.03,.20*k);d.p.hip.y=.10-d.hipY;d.p.hL.set(.17*k,.26,.14);d.p.hR.set(-.17*k,.26,.14);d.p.head.set(-.05,Math.sin(t*1.3)*.35,Math.sin(t*2.1)*.12);d.mood.smile=1;d.mood.open=.3}}
      else{const b=pc['bed_'+n];yield*g.hop(d,g.bedLocal(b,0,.34,.1),b.r*PI/2+(b.up?0:PI/2),b.up?.25:.15,b.up?.75:.45);g.snd.play('squish',{gain:.5});b.sqV=1.5;const sad=!ok[n];d.act=(d,dt,t)=>{A.sit(d,.06,dt,t,{});const k=d.k;d.p.hip.y=.10-d.hipY;d.p.fL.set(.13*k,.07,.22*k);d.p.fR.set(-.13*k,.07,.22*k);d.p.hL.set(.16*k,.25,.16);d.p.hR.set(-.16*k,.25,.16);d.mood.smile=sad?-.7:1;d.mood.ang=sad?-.9:0;d.mood.brow=sad?.4:.3;d.mood.open=0;d.p.head.set(sad?.25:-.05,Math.sin(t+d.i)*.25,0)};if(n==='ziad'&&ok.ziad){yield .3;g.snd.play('yay4',{gain:.4})}}
      wait[i]=1})())});
    let tm=0;yield()=>{tm+=this.dt;return wait.every(Boolean)||tm>11};yield .5;if(ok.yassin&&ok.mazen)yield this.say('turns',{force:1})+.5;else yield 2.2;
    // the hardest test: the light goes out
    this.say('test',{force:1});const d0=this.day;let t=0;this.lampForce=ok.ziad?1:0;this.shot={az:-.30*side,el:.66,d:8.3,x:1.5,y:.80,z:1.65,k:.9,p:1.55};while(t<4.2){t+=this.dt;this.day=d0+(1.5-d0)*ease(t/4.2);yield 0}this.snd.mode='night';
    const fin=[];boys.forEach((d,i)=>{const n=BOYS[i],b=pc['bed_'+n],r=J.beds[n];fin[i]=0;this.run((function*(){yield .25+i*.45;if(n==='mazen')g.ballHold=null;
      const lying=(G_)=>{const ly=b.r*PI/2;return(d,dt,t)=>{d.g.rotation.set(-PI/2,ly,0,'YXZ');const h=d.rig.head[1],p=g.bedLocal(b,0,.425,h-.685);d.g.position.copy(p);A.lie(d,t,{turn:i%2?.25:-.2});d.shut=ok[n]||n!=='ziad';d.mood.smile=ok[n]?.7:-.2;d.mood.open=0;d.mood.ang=ok[n]?0:-.6}};
      if(!r){const p=new V3(SEATX,0,4.3+i*.4);yield*g.hop(d,p,-PI/2,.1,.6);d.act=(d,dt,t)=>{A.sit(d,.46,dt,t,{});d.shut=Math.sin(t*.9+i)>-.2;d.p.head.set(.4,0,.35);d.mood.smile=-.3;d.mood.ang=-.5};fin[i]=1;return}
      const on=d.g.position.y>.2;if(!on){yield*g.go(d,r,1.3)}yield*g.hop(d,g.bedLocal(b,0,.40,.25),b.r*PI/2,b.up?.30:.18,b.up?.8:.45);g.snd.play('squish',{gain:.5});b.sqV=1.8;d.act=lying();b.lump.visible=true;let u=0;while(u<1){u=Math.min(1,u+g.dt*3);b.lump.scale.set(1.04,Math.max(.01,1.22*back(u)),d.H>1.2?1:.85);yield 0}g.snd.play('cloth',{gain:.5});if(n==='seif'&&ok.seif){g.curtain=.86;g.snd.play('rings',{gain:.4})}fin[i]=1})())});
    tm=0;yield()=>{tm+=this.dt;return fin.every(Boolean)||tm>12};if(J.n<3)yield this.say('impos2',{force:1})+.2;yield .5;this.bytePose=(B,dt,t)=>{B.pos.x=damp(B.pos.x,at.x-.38,4,dt);B.pos.y=damp(B.pos.y,1.08,4,dt);B.pos.z=damp(B.pos.z,at.z,4,dt);B.yaw+=angle(B.yaw,side>0?-.80:-.55)*(1-Math.exp(-4*dt));B.look.set(.05,-.1,0);B.hand(0,.10,.47,.20);B.hand(1,-.23,.10,.07);B.happy=0;B.wide=.8};yield this.say('sleep',{force:1})+.5;
    t=0;while(t<1.6){t+=this.dt;this.day=1.5+.35*ease(t/1.6);yield 0}
    // the photograph
    this.shot={az:-.34*side,el:.62,d:7.9,x:1.5,y:.85,z:1.62,k:3,p:1.6};yield 1.1;this.V.fx.flash.value=.85;this.snd.play('photo',{gain:.8});this.wantPhoto=1;yield .05;t=0;while(t<.5){t+=this.dt;this.V.fx.flash.value=.85*(1-ease(t/.5));yield 0}this.V.fx.flash.value=0;
    if(J.n===5){yield this.say('sayit',{force:1})+.1;this.byte.sad=0;yield this.say('forget',{force:1})}
    this.result()}
}
