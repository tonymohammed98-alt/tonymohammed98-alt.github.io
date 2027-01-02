// Level 6, Newlyweds on the Roof: one room that has to be two. A key turns day into night, and everything that folds, folds.
import {T,G,day,setSite,loadPack,freePack,make} from './engine.js';
import {COL as BOYS} from './world.js';
import {World,COL,SITE,LAMP,Mur,Sofa,Scr,simple} from './roof-world.js';
import {Doll} from './dolls.js';
import * as A from './anim.js';
import * as R from './roof-rules.js';
import {Stage,Bits,Chalk,clamp,rnd} from './stage.js';
import {PEOPLE,ICON,PLAN,IDEAS,TEXT} from './roof-text.js';
const V3=T.Vector3,{damp,ease,angle}=A,PI=Math.PI,sm=T.MathUtils.smoothstep,WHO=['hana','ali','mama','sayed'],DOLL={hana:'hana',ali:'ali',mama:'hama',sayed:'sayed'},SEAT=.485,NIGHT=1.62;
const B=([a,b,c,d])=>({x0:a,z0:b,x1:c,z1:d}),STAT=[[-1,-1,0,10],[-1,-1,9,0],[6.2,-1,9,10],[-1,7.4,9,10],[-1,3.5,R.AX0,3.62],[R.AX1,3.5,9,3.62],[3.5,-1,9,3.62]].map(B);
const START=()=>[['mur',4.47,4.46,3],['kit',3.55,7.09,2],['sofa',1.25,6.99,2],['scr',3.05,3.86,0],['bench',.29,5.60,1],['low',2.25,5.75,0],['wic1',.34,3.93,1],['wic2',.34,4.55,1]];
const AIRS={mur:.07,kit:.08,sofa:.08,bench:.10},PACE={mur:1.5,kit:1.5,sofa:1.55,scr:2.0,bench:1.75,low:2.0,wic:2.0},GRIP={mur:.95,kit:.55,sofa:.42,scr:.90,bench:.36,low:.36,wic:.52};
const HOME={hana:[5.965,5.92,-PI/2],ali:[5.965,6.495,-PI/2],mama:[5.965,7.07,-PI/2],sayed:[5.95,5.30,-PI/2]};
const loc=(p,x,y,z)=>{const c=Math.cos(p.r*PI/2),s=Math.sin(p.r*PI/2);return new V3(p.x+x*c+z*s,y,p.z-x*s+z*c)},face=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z),inn=p=>!p.held&&p.z<3.56;
const YEL=new V3(1.03,.86,.42),BLU=new V3(.52,.72,1.16);

export class Roof extends Stage{
  static id='roof';static people=PEOPLE;static icon=ICON;static plan=PLAN;static ideas=IDEAS;static text=TEXT;static col=COL;
  // what hangs, grows, glows and flies about here
  dress(){return{
    vines:[['vineT',-0.1,1.0,4.6,-PI/2,1.1],['vineJ',-0.1,1.0,6.5,-PI/2,1.1],['vineJ',1.2,1.0,7.55,PI,1.15],['vineT',3.2,1.0,7.55,0,1.15],['vineJ',5.2,1.0,7.55,PI,1.15]],perch:[[6.9,-.0,1.0],[7.4,0,2.0],[7.1,0,2.9],[7.8,0,1.4],[-1.2,-2,2.0],[5.8,.02,4.6],[5.2,.02,6.8]],noCat:['scr','kit'],noHide:['scr'],catFirst:'low',flock:[3.1,3.7,7.5,3.0],lit:g=>1}}
  setup({P,C,D},S){setSite(SITE);G.lampR.value=.30;
    Object.assign(this,{R,A:{w:6.2,wr:3.5,d:3.5,h0:3.62,h1:7.4,dx0:R.AX0,dx1:R.AX1},stat:STAT,fixed:[R.BATH,R.STAIR,R.BENCH,R.BOUG],len:10*60,store:'roof.album',eye:{x:2.75,zr:2.0,zh:4.2,d:13.4,dp:21.5,az:-.46,el:.86},door:{in:{x:1.55,z:3.2},way:[]},band:{hana:'oud',ali:'drum',sayed:'qan',mama:'box',byte:'riq'},castRest:5,girth:.16});
    this.W=new World(P,C);S.add(this.W.g);this.bits=new Bits(P,S,PEOPLE,COL);
    this.reg('mur',new Mur(P));this.reg('kit',simple(P,'kit','kit6'));this.reg('sofa',new Sofa(P));this.reg('scr',new Scr(P));this.reg('bench',simple(P,'bench','bench6'));this.reg('low',simple(P,'low','low6'));this.reg('wic1',simple(P,'wic','wic6','wic1'));this.reg('wic2',simple(P,'wic','wic6','wic2'));
    // where the other half of the day will stand
    this.gh=[['mur',0],['mur',1],['sofa',1],['scr',1]].map(([id,n])=>{const c=new Chalk(S);c.u.col.value.copy(n?BLU:YEL);this.V.extra.push(c.g);return{id,n,c}});
    this.boys=WHO.map((k,i)=>{const d=new Doll(D,DOLL[k]);
      if(k==='hana'){const h=d.B.head,w=new V3;h.getWorldPosition(w);const v=this.veil=make(P.veil6,{side:T.DoubleSide,cast:0,defines:{FADE:1}});v.u.uFade.value=.94;v.position.set(d.rig.head[0]-w.x,d.rig.head[1]-w.y,d.rig.head[2]-w.z);v.scale.setScalar(d.rig.head[3]*1.10);h.add(v);v.visible=false}
      d.add(S);d.i=i;d.who=k;d.off=i*1.7;d.st='sit';return d});
    this.drum=make(P.tabla6,{cast:1});this.boyOf('sayed').g.add(this.drum);this.drum.visible=false;this.cake=make(P.cake6,{cast:1});S.add(this.cake);this.cake.visible=false;this.guests=[]}
  who={rwhat:'B',rlist:'B',rkit:'B',rbed:'B',rmum:'B',rroof:'B'};
  boyOf(k){return this.boys[WHO.indexOf(k)]}
  massOf(p){return{mur:1.25,kit:1.25,sofa:1.1,scr:.5,bench:.85,low:.45,wic:.45}[p.kind]||1}
  paceOf(p){return PACE[p.kind]}airOf(p){return AIRS[p.kind]||.13}gripY(p,h){return h.air+GRIP[p.kind]}
  weight(p){return{mur:1.25,kit:1.25,sofa:1.1,bench:.8}[p.kind]||.55}
  solids(){const o=[];for(const p of this.all){if(p.held)continue;o.push({...R.box(p),p});const k=p.kind==='mur'?Math.max(p.bed,p.table):p.k;if(k>.97&&inn(p)){const q=R.open(p,p.kind==='mur'?p.bed>.5?1:0:1);if(q)o.push({...q,p})}}return o}
  carryList(h){const o=[...STAT,...this.fixed];for(const q of this.all)if(q!==h.p&&!q.held)o.push(R.box(q));return o}
  flipLabel(){return this.nt?'to_day':'to_night'}useLabel(){return'call'}
  refused(p,why){this.ui.flash('no_'+(why==='wall'?'full':why))}
  L(a,b,w=.4){const g=this;this.run((function*(){yield w;const d=g.say(a,{once:true});if(b&&d){yield d+.15;g.say(b,{once:true})}})())}
  picked(p){this.hintDone('take');this.unfold();if(p.kind==='mur')this.L('rbed','rfold',.5);if(p.kind==='sofa')this.L('rmum','rsofa',.5)}
  settled(p){this.W.sway=Math.max(this.W.sway,this.weight(p)*.6);this.unfold();const g=this;this.run((function*(){yield .9;if(g.mode==='play')g.wayOut({x:1.55,z:4.4})})())}
  // ---- day and night
  flip(to=this.nt?0:1,quiet){if(to===this.nt)return;this.nt=to;this.flips++;this.hintDone('flip');const S=this.snd;S.play('whoosh',{gain:.35,rate:to?.75:1.05});S.play(to?'nightfall':'morning',{gain:.45});this.inp.rumble(.15,.35,180);if(!quiet)this.ui.flash(to?'to_night':'to_day',.9);this.unfold()}
  // what opens now, how far, and what it hits on the way
  unfold(){const P=this.pc,n=this.nt,busy=!!this.carry,at=(p,k)=>{if(!inn(p)||busy)return[0,0];const b=R.blocked(p,k,this.all);return b?[p.kind==='scr'?.16:p.kind==='sofa'?.22:k?.17:.26,b]:[1,0]};
    const[mb,w1]=n?at(P.mur,1):[0,0],[mt,w0]=n?[0,0]:at(P.mur,0),[so,w2]=n?at(P.sofa,1):[0,0],[sc,w3]=n?at(P.scr,1):[0,0];P.mur.want(mb,mt);P.sofa.want(so);P.scr.want(sc);
    const say=(p,to,why,pre)=>{if(p.goal!==to){p.goal=to;p.hitBy=why;p.pre=pre;p.rang=to===0?2:0}};say(P.mur,mb?mb:mt?-mt:0,w1||w0,w1?'a_':'s_');say(P.sofa,so,w2,'m_');say(P.scr,sc,w3,'c_')}
  // the sound of something arriving, or of something in its way
  arrive(p,v){if(p.rang||!p.goal||Math.abs(v-Math.abs(p.goal))>.02)return;p.rang=1;const[a,b]=R.half(p),f=R.front(p,p.kind==='sofa'?.75:p.goal>0?1.6:.9);if(p.hitBy){this.snd.play('bump',{gain:.6});this.snd.play('wood2',{gain:.4});this.cam.sh=Math.max(this.cam.sh,.3);this.inp.rumble(.5,.4,140);const h=p.hitBy.kind?'hit':p.hitBy,k=p.pre+(p.kind==='mur'&&h==='door'?'hit':h==='out'?'out':h);if(!(p.kind==='scr'&&this.J.ok.mama)){this.talkT=0;this.tell(p.kind==='scr'?'c_hit':k==='m_door'||k==='m_tap'?'m_hit':k==='s_tap'||k==='s_door'?'s_hit':k)}for(const q of(p.hitBy.parts||[]))q.u.uWarn.value=.5;this.warned=p.hitBy.parts?p.hitBy:null;this.warnT=.8}
    else{const bed=p.kind==='mur'&&p.goal>0;this.snd.play(p.kind==='scr'?'flap':bed?'bedown':p.kind==='sofa'?'rollout':'tabdown',{gain:.7});if(bed||p.kind==='sofa')this.snd.play('squish',{gain:.35});this.inp.rumble(.4,.3,110);this.cam.sh=Math.max(this.cam.sh,bed?.28:.12);if(p.kind!=='scr')this.bits.dust(f.x,f.z,.5,.3,8,.04,.8)}}
  ghosts(dt){this.gt=(this.gt||0)-dt;const h=this.carry;if(this.gt<=0){this.gt=.09;let all=this.all,q=null;if(h?.land&&!h.why){q={id:h.p.id,kind:h.p.kind,x:h.land.x,z:h.land.z,r:h.r,held:false};all=all.map(p=>p===h.p?q:p)}
      for(const g of this.gh){const p=q&&q.id===g.id?q:this.pc[g.id];g.o=null;if(!inn(p)||p.held||p.x===undefined)continue;const o=g.id==='mur'&&!g.n?R.ahead(p,.225,1.42,-.60,.60):R.open(p,g.n);if(!o)continue;const bad=!!R.blocked(p,g.n,all)||g.id==='mur'&&!g.n&&!this.seatsOk(p,all);const mine=h?.p===this.pc[g.id]||this.sel===this.pc[g.id];g.o=o;g.bad=bad;g.a=mine?.95:h?.55:bad?.75:g.n===this.nt?0:.42}}
    for(const g of this.gh){const o=g.o;if(o&&this.mode==='play'){const x=(o.x0+o.x1)/2,z=(o.z0+o.z1)/2,w=(o.x1-o.x0)/2,d=(o.z1-o.z0)/2;if(!g.c.g.visible||g.x===undefined)Object.assign(g,{x,z,w,d});for(const[k,v]of[['x',x],['z',z],['w',w],['d',d]])g[k]=damp(g[k],v,20,dt);g.c.set(g.x,.012,g.z,0,g.w,g.d,{a:g.a,bad:g.bad,dash:!g.bad})}else g.c.ta=0;g.c.update(dt,this.time+g.n*3.1)}}
  seatsOk(p,all){const q=R.seats(p);return R.inRoom(q,.03)&&!all.some(o=>o!==p&&o.id!==p.id&&inn(o)&&R.hit(q,R.box(o),.03))}
  judged(J,was,placed){this.W.festT=J.ok.byte?1:0;if(placed&&J.ok.byte&&!was.byte)this.snd.play('fest',{gain:.5});if(J.ok.hana&&!was.hana)this.snd.play('ktl',{gain:.35})}
  joy(k){if(k==='byte'){const g=this,b=this.byte;this.snd.play('byyay',{gain:.5});this.bits.paper(k,b.pos.x,b.pos.y+.5,b.pos.z,24);this.run((function*(){b.happy=1;let t=0;while(t<1.5){t+=g.dt;b.hop=Math.abs(Math.sin(t*9))*.18;yield 0}b.hop=0;b.happy=0})());return}
    const d=this.boyOf(k);if(d.act)return;d.st='cheer';d.t=0;this.snd.play({hana:'yayh',ali:'yaya',sayed:'yays',mama:'zagh1'}[k],{gain:k==='mama'?.4:.5,pan:.4});this.bits.paper(k,d.g.position.x,1.4,d.g.position.z,24)}
  fade(p,on,dt){const lo=this.mode==='play'?.20:0;p.fd=damp(p.fd??1,on?lo:1,7,dt);if(this.hard)p.fd=on?lo:1;const v=p.fd>.985?1:p.fd<.03?0:p.fd;for(const q of p.parts)q.u.uFade.value=v}
  extra(dt,play){const P=this.pc;if(play&&this.inp.hit('lift')&&!this.hand)this.flip();if(!!this.carry!==this.wasC){this.wasC=!!this.carry;this.unfold()}
    for(const p of this.all)p.step(dt);this.arrive(P.mur,P.mur.goal>0?P.mur.bed:P.mur.table);this.arrive(P.sofa,P.sofa.k);this.arrive(P.scr,P.scr.k);if(this.warnT>0&&(this.warnT-=dt)<=0&&this.warned){for(const q of this.warned.parts)q.u.uWarn.value=0;this.warned=null}
    // the sky goes round
    const a=this.nk;this.nk=a<this.nt?Math.min(1,a+dt/1.25):Math.max(0,a-dt/1.25);this.ghosts(dt);
    for(const p of this.all)this.fade(p,!p.held&&(play&&R.KINDS[p.kind].h>.9&&this.hides({...R.box(p),y0:0,h:R.KINDS[p.kind].h})||this.look===p.id),dt);this.hard=0;
    for(const[m,b]of[[this.W.hut,{...R.STAIR,y0:0,h:2.25}],[this.W.junk,{x0:4.7,x1:6.2,z0:2.0,z1:3.5,y0:0,h:2.2}]]){const j=m===this.W.junk,o=play&&this.hides(b)||!j&&this.noHut,off=j&&this.noJunk;m.fd=damp(m.fd??1,off?0:o?.16:1,7,dt);m.visible=m.fd>.03;m.u.uFade.value=m.fd>.985?1:m.fd}}
  get sd(){const k=ease(this.nk);return this.day+(Math.max(this.day,NIGHT)-this.day)*k}
  reset(){const W=this.W;this.co=[];
    for(const[id,x,z,r]of START()){const p=this.pc[id];Object.assign(p,{x,z,r,up:0,u:0,held:false,off:0,yaw:r*PI/2,drop:null,fd:1,goal:0,rang:2,hitBy:0});p.g.position.set(x,0,z);p.g.rotation.set(0,p.yaw,0);p.cast(7);p.warn(0)}
    const P=this.pc;P.mur.bed=P.mur.table=P.mur.bt=P.mur.tt=0;P.mur.lit=0;P.mur.food.visible=false;P.mur.fast=0;P.sofa.k=P.sofa.kt=P.scr.k=P.scr.kt=0;this.nt=this.nk=0;this.flips=0;this.wasC=false;this.sky=null;
    this.carry=null;this.hand=null;this.sel=null;this.day=0;this.look=0;this.noHut=this.noJunk=0;this.bumps=0;this.ok={};this.said={};this.talkT=0;this.hintT=0;this.lampOn=1;this.party=0;this.J=R.judge(this.all);this.pos.set(3.0,0,4.75);this.vel.set(0,0,0);this.face=0;this.y=this.vy=0;this.linaPose=null;this.bytePose=null;this.V.fx.fade.value=0;this.hd={};this.veil.visible=this.drum.visible=this.cake.visible=false;W.door(0);W.festT=W.festK=0;W.bunt.visible=false;for(const d of this.guests)d.show(false);
    this.boys.forEach(d=>{d.st='sit';d.t=0;d.act=null;d.joy=0;d.shut=false;d.start=0;d.show(true);this.home(d);d.to=null;d.mood={smile:.35,open:0,brow:0,ang:0,wide:1,squint:0}});
    this.byte.pos.set(3.5,1.1,4.9);this.byte.shut=false;this.byte.happy=this.byte.sad=0;this.byte.tilt=this.byte.hop=0;this.snd.part={bed:1,oud:0,drum:0,qan:0,box:0,riq:0};this.ui.wishes?.(this.J,true);day(0)}
  home(d){const q=HOME[WHO[d.i]];d.g.position.set(q[0],0,q[1]);d.g.rotation.set(0,q[2],0,'XYZ')}
  foot(st){if(st)this.snd.play('step'+(1+Math.random()*3|0),{gain:.30+.1*Math.min(1,this.vel.length()/2),vary:.14})}
  boy(d,dt){const t=this.time,p=d.p,k=d.k,n=WHO[d.i],ok=this.ok[n],up=n==='sayed';d.t+=dt;d.start=Math.max(0,(d.start||0)-dt);
    if(d.act)d.act(d,dt,t);
    else if(d.st==='cheer'){A.cheer(d,Math.max(0,d.t),up?0:SEAT,dt);if(n==='mama'){const w=Math.sin(t*20)*.02;p.hL.set(.06*k,d.hipY+p.hip.y+.50*k,.16*k+w);p.hR.set(-.30*k,d.hipY+p.hip.y+.60*k,.05*k+w)}d.mood.open=.9;d.mood.smile=1;d.mood.brow=1;if(d.t>1.7)d.st='sit'}
    else{d.joy=damp(d.joy||0,ok?1:0,4,dt);const jj=d.joy*(Math.sin(t*.7+d.i*1.9)>.55?1:0);if(up){A.stand(d,0,0,dt,t,{});p.hL.set(.06*k,.66*k,.155*k);p.hR.set(-.06*k,.68*k,.155*k);if(jj>.5){p.hR.set(-.26*k,1.02*k+Math.sin(t*8)*.03,.10)}}else A.sit(d,SEAT,dt,t,{joy:jj*(n==='mama'?.25:.7)});
      d.mood.smile=ok?1:.35;d.mood.open=ok&&jj>.5?.5:0;d.mood.brow=d.start>0?1:ok?.3:.2;d.mood.ang=d.start>0?-.4:0;d.mood.squint=d.start>0?1:ok?.5:0;
      const near=Math.sin(t*.31+d.i*2.1)>.55&&!this.carry,o=this.boys[n==='hana'?1:n==='ali'?0:(d.i+1)%4];A.lookAt(d,near&&o.st==='sit'?o.g.position.clone().setY(1.0):this.carry?new V3(this.carry.x,.8,this.carry.z):new V3(this.pos.x,1.2,this.pos.z),dt,.9)}
    d.g.updateMatrixWorld(true);d.pose(dt)}
  lights(dt){const t=this.sky??this.sd,W=this.W,P=this.pc;day(t);
    const k=sm(t,.72,1.0)*this.lampOn;const L=LAMP.clone();L.x-=Math.sin(W.globe.rotation.z)*.5;L.z+=Math.sin(W.globe.rotation.x)*.5;G.lampPos.value.copy(L);G.lampCol.value.set(3.2*k,2.05*k,1.05*k);G.glow.value=.10+.90*sm(t,.62,.95);W.shade.u.uGlow.value.set(this.lampOn,0);G.lampSh.value=0;this.V.lampView=null;
    // through the open arch, whatever light the roof has
    const f=W.festK*sm(t,.50,.92);W.lamps(f*(1+.3*this.party));G.bulbPos.value.set(1.55,1.9,3.5);G.bulbCol.value.set(.8*f,.5*f,.26*f);
    const b=P.mur,l=sm(t,1.0,1.4)*b.bed*(this.lampOn>.5?.5:1);b.lit=l;if(l>.02){const a=loc(b,-.50,1.02,.10),e=loc(b,.50,1.02,.10);G.strA.value.copy(a);G.strB.value.copy(e);G.strCol.value.set(.62*l,.38*l,.18*l)}else G.strCol.value.set(0,0,0)}
  hints(dt){const d=this.hd||(this.hd={});this.hintT+=dt;let k=null;const c=this.carry,w=this.J.why,P=this.pc;
    if(c?.p.kind==='mur'&&c.z<3.5)k='h_blue';
    else if(!c){if(!inn(P.mur))k=this.hintT>.6?'h_mur':null;else if(!this.flips)k=this.hintT>1.6?'h_flip':null;else if(this.nt&&this.flips===1&&this.hintT>3.5)k='h_back';else if(!inn(P.kit))k=this.hintT>1?'h_kit':null;else if(!inn(P.sofa))k=this.hintT>1?'h_sofa':null;else if(this.J.n===5)k='h_call';else if(w.mama==='see'&&this.hintT>5)k='h_scr';else if(w.byte&&!w.hana&&!w.ali&&!w.sayed&&!w.mama&&this.hintT>2)k='h_roof'}this.ui.hint(k);
    if(inn(P.mur)&&this.flips&&this.hintT>16&&this.talkT<=0&&!c){this.hintT=6;const S={ali:'a_',sayed:'s_',hana:'h_',mama:'m_',byte:'y_'};for(const n of['ali','sayed','hana','mama','byte'])if(w[n]){this.tell(S[n]+this.code(S[n],w[n]));break}}}
  code(pre,w){const t=TEXT.en;return t[pre+w]!==undefined&&!(pre==='h_'&&w==='mur')?w:'hit'}
  title(){this.mode='title';this.reset();this.snd.mode='title';this.day=.80;this.W.festT=this.W.festK=1;this.shot={az:.5,el:.42,d:21,x:3.0,y:.2,z:3,k:1.2,p:1.3};this.run((function*(g){let t=0;while(g.mode==='title'){t+=g.dt;g.shot.az=.56+Math.sin(t*.10)*.14;g.shot.el=.34+Math.sin(t*.07)*.03;const s=document.documentElement.dir==='rtl'?1:-1,p=g.V.h>g.V.w,o=p?0:3.4*s;g.shot.x=3.0+Math.cos(g.shot.az)*o;g.shot.z=3.6-Math.sin(g.shot.az)*o;g.shot.y=p?-2.0:.5;yield 0}})(this));this.snapCam()}
  // whoever stands on the floor and floats beside her, before and after the work
  mover(at){let pts=null;return(L,dt,t)=>{const P=this.pos;pts??=this.path({g:{position:P}},at);const w=pts[0];let s=0;if(w){const ax=w.x-P.x,az=w.z-P.z,al=Math.hypot(ax,az);if(al<.07)pts.shift();else{s=1.9;P.x+=ax/al*Math.min(al,s*dt);P.z+=az/al*Math.min(al,s*dt);this.face=this.faceTo(Math.atan2(ax,az),dt,12)}}else this.face=this.faceTo(this.lf??-.5,dt,6);this.y=damp(this.y,0,14,dt);L.g.position.set(P.x,this.y,P.z);L.g.rotation.y=this.face;const st=A.stand(L,0,s,dt,t);if(st)this.foot(st);L.mood.smile=1;L.mood.open=0;if(this.lu){const k=L.k;L.p.hR.set(-.26*k,1.16*k,.10*k);L.mood.open=.3}if(this.dancing)this.dance(L,t,0);A.lookAt(L,this.lk||new V3(1.9,.8,2),dt,.8)}}
  float(o){this.bp=o;return(B,dt,t)=>{const p=o.p;B.pos.x=damp(B.pos.x,p.x,2.8,dt);B.pos.y=damp(B.pos.y,p.y,2.8,dt);B.pos.z=damp(B.pos.z,p.z,2.8,dt);B.yaw+=angle(B.yaw,o.yaw)*(1-Math.exp(-4*dt));B.look.set(.08,Math.sin(t*.9)*.2,0);B.hand(0,.23,.10,.07);B.hand(1,-.23,.10,.07);if(o.h===1){B.hand(0,.30,.40+.06*Math.sin(t*9),.1);B.hand(1,-.30,.40-.06*Math.sin(t*9),.1)}if(o.h===3)B.hand(0,.25,.34+Math.sin(t*6)*.05,.16);B.hop=o.h===1&&this.party?Math.abs(Math.sin(t*7.2))*.14:0;B.tilt=this.party?Math.sin(t*3.6)*.12:0}}
  start(skip){const g=this;this.ui.hud(false);this.mode='intro';this.reset();this.snd.mode='play';if(skip){this.begin();return}
    if(!this.gp&&!this.closed)this.gp=loadPack('data/guests.bin').catch(()=>null);
    const o={p:new V3(4.45,1.30,5.35),yaw:PI/2-.3,h:3};this.pos.set(4.85,0,5.72);this.face=PI/2;this.byte.pos.copy(o.p);this.bytePose=this.float(o);this.lk=new V3(5.97,1,6.2);this.lf=PI/2;this.lu=0;
    this.linaPose=(L,dt,t)=>{L.g.position.set(g.pos.x,0,g.pos.z);g.face=g.faceTo(g.lf,dt,7);L.g.rotation.y=g.face;A.stand(L,0,0,dt,t);L.mood.smile=.6;A.lookAt(L,g.lk,dt,.9)};
    const hi=function*(p,a,b){yield a;for(const q of p.parts)q.u.uHi.value=.5;yield b;for(const q of p.parts)q.u.uHi.value=0};
    this.shot={az:-1.50,el:.14,d:5.4,x:5.5,y:.92,z:6.15,k:1.2,p:1.75};this.snapCam();this.shot={az:-1.36,el:.17,d:4.7,x:5.5,y:.92,z:6.15,k:.45,p:1.75};
    this.run((function*(){g.snd.play('zagh1',{gain:.32});yield 1.0;yield g.say('rwhat',{force:1})+.05;
      o.yaw=PI/2-.5;o.p.set(4.5,1.35,5.35);g.lk=g.byte.pos;g.shot={az:-.95,el:.34,d:6.8,x:4.5,y:.75,z:5.8,k:1.6,p:1.6};yield g.say('rneed',{force:1})+.05;
      o.yaw=-PI/2-.2;o.h=1;g.lf=-PI/2-.3;g.shot={az:-.50,el:.74,d:11.4,x:2.9,y:.2,z:4.6,k:1.5,p:1.55};const s=g.say('rlist',{force:1});g.run(hi(g.pc.mur,.55,.5));g.run(hi(g.pc.kit,1.15,.5));g.run(hi(g.pc.mur,2.35,.4));g.run(hi(g.pc.sofa,3.0,.8));yield s+.05;
      o.h=0;g.lk=new V3(3,.6,2.8);g.lf=PI+.3;g.shot={az:-.62,el:.66,d:6.2,x:2.7,y:.4,z:2.6,k:1.6,p:1.6};const b=g.say('rbath',{force:1});let t=0;while(t<b){t+=g.dt;g.W.door(ease((t-.7)/.5)*(1-ease((t-2.3)/.5)));yield 0}g.W.door(0);
      g.lk=new V3(3.5,.4,7);g.lf=-.4;g.shot={az:-.50,el:.62,d:7.6,x:3.2,y:.3,z:5.7,k:1.8,p:1.6};yield g.say('rkit',{force:1})+.05;g.run(hi(g.pc.kit,.2,2.0));yield g.say('rwall',{force:1})+.1;g.begin()})())}
  begin(){this.W.door(0);this.linaPose=this.bytePose=null;this.lk=null;for(const d of this.boys){d.act=null;this.home(d)}this.pos.set(3.0,0,4.75);this.face=PI/2;this.y=0;this.chalk.ta=0;super.begin();if(!this.gp&&!this.closed)this.gp=loadPack('data/guests.bin').catch(()=>null);if(this.V.h>this.V.w){this.cam.az2=-.36;this.cam.el2=.94}}
  skip(){if(this.mode!=='intro')return;this.snd.hush();this.ui.sub(null);this.talkT=0;this.vel.set(0,0,0);for(const p of this.all)for(const q of p.parts)q.u.uHi.value=0;this.begin()}
  close(){this.closed=1;super.close();this.gp?.then(p=>p&&freePack(p));for(const d of this.guests)d.sk.dispose?.();G.roofL.value=0}
  // ---- on foot, room and roof together, in whatever state the furniture is
  grid(){const N=63,M=75,g=new Uint8Array(N*M),S=[...STAT,...this.fixed,...this.solids()],r=.15;for(let j=0;j<M;j++)for(let i=0;i<N;i++){const x=i*.1,z=j*.1;for(const b of S){const dx=x-clamp(x,b.x0,b.x1),dz=z-clamp(z,b.z0,b.z1);if(dx*dx+dz*dz<r*r){g[j*N+i]=1;break}}}return{g,N,M}}
  flood(to){const{g,N,M}=this.M||(this.M=this.grid());let s=-1,bd=9;for(let k=0;k<N*M;k++)if(!g[k]){const d=Math.hypot((k%N)*.1-to.x,(k/N|0)*.1-to.z);if(d<bd){bd=d;s=k}}const D=new Int16Array(N*M).fill(-1);if(s<0)return D;D[s]=0;const q=[s];for(let h=0;h<q.length;h++){const k=q[h];for(const a of[1,-1,N,-N]){const m=k+a;if(m<0||m>=N*M||g[m]||D[m]>=0)continue;D[m]=D[k]+1;q.push(m)}}return D}
  path(d,to){const D=this.flood(to),{N,M}=this.M,p=d.g.position;let k=-1,bd=9;for(let m=0;m<N*M;m++)if(D[m]>=0){const e=Math.hypot((m%N)*.1-p.x,(m/N|0)*.1-p.z);if(e<bd){bd=e;k=m}}if(k<0)return[to];const o=[{x:(k%N)*.1,z:(k/N|0)*.1}];for(let n=0;D[k]>0&&n<400;n++){let m=k;for(const a of[1,-1,N,-N,N+1,N-1,-N+1,-N-1]){const c=k+a;if(c>=0&&c<N*M&&D[c]>=0&&D[c]<D[m])m=c}if(m===k)break;k=m;o.push({x:(k%N)*.1,z:(k/N|0)*.1})}return[...o.filter((_,i)=>i===0||i%3===2),to]}
  place(x,z,sep=.42){const D=this.out||(this.out=this.flood({x:1.55,z:4.5})),{N,M}=this.M;let b=null,bd=9;for(let k=0;k<N*M;k++){if(D[k]<0)continue;const X=(k%N)*.1,Z=(k/N|0)*.1,e=Math.hypot(X-x,Z-z);if(e<bd&&!this.used.some(u=>Math.hypot(u.x-X,u.z-Z)<sep)){bd=e;b={x:X,z:Z}}}b=b||{x,z};this.used.push(b);return b}
  sitAt(d,p,yaw,h,o={}){return(d,dt,t)=>{d.g.position.set(p.x,p.y&&0||0,p.z);d.g.rotation.y+=angle(d.g.rotation.y,yaw)*(1-Math.exp(-9*dt));A.sit(d,h,dt,t,{});o.pose?.(d,d.k,t);d.mood.smile=o.mood??1;d.mood.open=0;d.mood.ang=0;A.lookAt(d,d.to||new V3(1.9,1,3.6),dt,.7)}}
  standAt(d,yaw,pose,mood=1){return(d,dt,t)=>{d.g.rotation.y+=angle(d.g.rotation.y,d.yw??yaw)*(1-Math.exp(-7*dt));A.stand(d,0,0,dt,t,{});d.g.position.y=0;pose?.(d,d.k,t);d.mood.smile=mood;d.mood.ang=mood<0?-.7:0;d.mood.open=0;A.lookAt(d,d.to||new V3(1.9,1,3.6),dt,.7)}}
  // everybody has their own way of dancing
  dance(d,t,i,w=8.6){const k=d.k,p=d.p,s=Math.sin(t*w+i*1.3),c=Math.cos(t*w+i*1.3),b=Math.abs(s);d.mood.smile=1;d.mood.open=.35+.25*s;
    if(i%4===0){p.hL.set(.05*k,1.06*k+.05*s*k,.20*k);p.hR.set(-.05*k,1.06*k-.05*s*k*.2,.20*k);const q=.055*k*(s>.2?1:0);p.hL.x-=q*.6;p.hR.x+=q*.6}
    else if(i%4===1){p.hL.set((.22+.05*c)*k,(1.24+.06*s)*k,.06*k);p.hR.set(-(.22+.05*c)*k,(1.24-.06*s)*k,.06*k)}
    else if(i%4===2){p.hL.set(.34*k,(.98+.12*s)*k,.05*k);p.hR.set(-.34*k,(.98-.12*s)*k,.05*k)}
    else{p.hL.set(.10*k,(.80+.10*c)*k,.22*k);p.hR.set(-.26*k,(1.18+.08*s)*k,.08*k)}
    p.hip.x+=.040*k*s;p.hip.y-=.022*k*b;p.rot.y+=.20*c;p.rot.z+=.07*s;p.spine.z-=.06*s;p.fL.y+=Math.max(0,s)*.06*k;p.fR.y+=Math.max(0,-s)*.06*k}
  get aboutFace(){return true}
  toys(dt){if(this.party)for(const d of this.guests)if(d.mesh.visible&&d.act){d.act(d,dt,this.time);d.g.updateMatrixWorld(true);d.pose(dt)}}
  // the side from which the front of the wardrobe can be seen
  frontAz(p,el=.6){const f=p.r*PI/2;let best=f,bd=9;const q=[loc(p,-.4,.6,.9),loc(p,.4,.6,.9),loc(p,0,.5,1.3)],bx=[{...R.BATH,h:1.05},...this.all.filter(o=>inn(o)&&R.KINDS[o.kind].h>.9).map(o=>({...R.box(o),h:R.KINDS[o.kind].h}))];for(const a of[-.45,.45,-.75,.75,-.2,.2,-1.0,1.0]){const az=f+a,dx=Math.sin(az),dz=Math.cos(az),u=Math.tan(el);let n=0;for(const e of q)for(let t=.15;t<3.5;t+=.1){const X=e.x+dx*t,Z=e.z+dz*t,Y=e.y+u*t;if(bx.some(b=>X>b.x0&&X<b.x1&&Z>b.z0&&Z<b.z1&&Y<b.h)){n++;break}}const v=n*3+Math.abs(a)*.5;if(v<bd){bd=v;best=az}}return best}
  *dip(a,b,T_){let t=0;while(t<T_){t+=this.dt;this.V.fx.fade.value=a+(b-a)*ease(t/T_);yield 0}this.V.fx.fade.value=b}
  *ending(late){const g=this,P=this.pc,W=this.W,S=this.snd;if(late)this.ui.flash('sunset',3);this.used=[];this.M=this.out=null;this.lu=0;this.lf=undefined;this.lk=null;this.party=0;yield .25;const J=this.J=R.judge(this.all),ok=J.ok,pt=this.V.h>this.V.w,K=k=>this.boyOf(k),d0=this.day;
    // noon, wherever the sun really is: lunch on the wardrobe
    this.flip(0,1);this.nk=Math.min(this.nk,1);this.sky=null;const o={p:new V3(2.6,1.5,4.2),yaw:PI,h:0};this.bytePose=this.float(o);this.linaPose=this.mover({x:2.6,z:4.45});this.shot={az:-.50,el:.66,d:12.6,x:2.5,y:.2,z:3.6,k:1.4,p:1.5};
    {let t=0;const s0=this.sd;while(t<1.5){t+=this.dt;this.sky=s0+(.34-s0)*ease(t/1.4);yield 0}}this.M=this.out=null;this.used=[{x:2.6,z:4.45}];
    const m=P.mur,tab=ok.sayed,seat=i=>loc(m,[-.38,0,.38][i],0,1.20),sy=m.r*PI/2+PI;if(tab){m.food.visible=true;S.play('ktl',{gain:.35})}
    const goSit=function*(d,i,pre){const q=loc(m,[-.38,0,.38][i],0,1.50);yield*g.go(d,g.near(q),1.6);yield*g.hop(d,seat(i),sy,.06,.38);S.play('squish',{gain:.25});d.to=loc(m,0,.8,.6);d.act=g.sitAt(d,seat(i),sy,.44,{pose:(d,k,t)=>{const a=.5+.5*Math.sin(t*2.2+i*2);d.p.hR.set(-.12*k,(d.p.hip.y+d.hipY)+(.20+.22*a)*k,(.30-.10*a)*k);d.p.hL.set(.16*k,(d.p.hip.y+d.hipY)+.18*k,.28*k)}})};
    const sad=function*(d,x,z){const q=g.place(x,z);yield*g.go(d,q,1.3);d.act=g.standAt(d,-.4,null,-.35)};
    const todo={
      *ali(d){if(tab)yield*goSit(d,0);else yield*sad(d,1.5,4.9)},*sayed(d){if(tab)yield*goSit(d,1);else yield*sad(d,2.2,5.0)},
      *hana(d){if(ok.hana){const q=R.front(P.kit,.52,.35);yield*g.go(d,g.near(q),1.6);d.to=loc(P.kit,-.3,.9,0);d.act=g.standAt(d,P.kit.r*PI/2+PI,(d,k,t)=>{d.p.hL.set(.12*k,.72*k,.26*k);d.p.hR.set(-.10*k+.03*Math.sin(t*5),.76*k,.27*k+.03*Math.cos(t*5));d.p.spine.x+=.08});yield 2.2}if(tab)yield*goSit(d,2);else if(!ok.hana)yield*sad(d,1.1,5.2)},
      *mama(d){if(inn(P.sofa)){const q=R.front(P.sofa,.62,-.33);yield*g.go(d,g.near(q),1.4);const e=loc(P.sofa,-.33,0,.10);yield*g.hop(d,e,P.sofa.r*PI/2,.05,.42);S.play('squish',{gain:.3});d.to=tab?loc(m,0,.9,1):null;d.act=g.sitAt(d,e,P.sofa.r*PI/2,.43)}else yield*sad(d,1.9,5.5)}};
    const wait={};WHO.forEach((n,i)=>{const d=K(n);wait[n]=0;this.run((function*(){yield[.3,.0,.8,.5][i];yield*todo[n](d);wait[n]=1})())});
    let tm=0;yield()=>{tm+=this.dt;return tm>1.6};const az=inn(m)?this.frontAz(m,.60):-.5,rz=inn(m)?{x:m.x*.5+.9,z:m.z*.5+.95}:{x:2.2,z:4.4};this.noJunk=Math.sin(az)>.2&&Math.cos(az)<.8;this.shot={az,el:.66,d:9.6,x:rz.x,y:.35,z:rz.z,k:1.0,p:1.5};yield()=>{tm+=this.dt;return Object.values(wait).every(Boolean)||tm>13};yield .9;
    // everybody, look here
    const cam=this.V.cam.position;W.globe.visible=false;this.shot={az,el:.52,d:pt?7.6:7.0,x:rz.x,y:.55,z:rz.z,k:2.0,p:1.85};const lp=this.place(rz.x+Math.sin(az)*.9,rz.z+Math.cos(az)*.9,.35);this.linaPose=this.mover(lp);{const d=K('mama'),q=this.place(rz.x+Math.sin(az)*.8+Math.cos(az)*.5,rz.z+Math.cos(az)*.8-Math.sin(az)*.5,.42);let w=0,ok_=0;this.run((function*(){if(d.g.position.y>.05)yield*g.hop(d,new V3(g.near(d.g.position).x,0,g.near(d.g.position).z),d.g.rotation.y,.05,.4);yield*g.go(d,q,1.7);d.act=g.standAt(d,az);ok_=1})());yield()=>{w+=this.dt;return w>1.5&&(ok_||w>6)}}
    this.boys.forEach((d,i)=>{const was=d.act||this.sitAt(d,d.g.position.clone(),d.g.rotation.y,SEAT);let yaw=d.g.rotation.y;const turn=1,y1=Math.atan2(cam.x-d.g.position.x,cam.z-d.g.position.z);d.to=cam.clone();d.act=(d,dt,t)=>{was(d,dt,t);if(turn){yaw+=angle(yaw,y1)*(1-Math.exp(-6*dt));d.g.rotation.y=yaw}const k=d.k;if(d.mood.smile>0){const hi=(d.p.hip.y+d.hipY)+.52*k;d.p.hL.set(.16*k,(d.p.hip.y+d.hipY)+.10*k,.16*k);d.p.hR.set(-.16*k,(d.p.hip.y+d.hipY)+.10*k,.16*k);if(i===0)d.p.hL.set(.25*k,hi,.10*k);else if(i!==3)d.p.hR.set(-.25*k,hi,.10*k);d.mood.open=.35}A.lookAt(d,cam,dt,1)}});
    this.lu=1;this.lk=cam;this.lf=Math.atan2(cam.x-this.pos.x,cam.z-this.pos.z);o.p.set(clamp(lp.x+.5,.3,5.9),1.3,clamp(lp.z-.2,.3,7));o.yaw=face(o.p,cam);o.h=1;yield 1.3;
    this.V.fx.flash.value=.85;S.play('photo',{gain:.8});this.wantPhoto=1;yield .05;let t=0;while(t<.5){t+=this.dt;this.V.fx.flash.value=.85*(1-ease(t/.5));yield 0}this.V.fx.flash.value=0;yield .5;W.globe.visible=true;
    // the sun goes, and one question is left
    this.lu=0;this.lk=null;o.h=0;this.shot={az:.62,el:.30,d:8.6,x:2.6,y:.9,z:4.8,k:1.1,p:1.6};t=0;for(const d of this.boys){d.to=null}yield*this.dip(0,1,.5);for(const d of this.boys)d.show(false);m.food.visible=false;this.noHut=this.noJunk=0;
    this.pos.set(2.25,0,5.0);this.face=this.lf=.75;this.linaPose=(L,dt,t)=>{L.g.position.copy(g.pos);g.face=g.faceTo(g.lf,dt,6);L.g.rotation.y=g.face;A.stand(L,0,0,dt,t);if(g.dancing)g.dance(L,t,1);L.mood.smile=1;if(!g.dancing)L.mood.open=0;A.lookAt(L,g.lk||g.byte.pos,dt,.9)};o.p.set(3.05,1.25,5.15);this.byte.pos.copy(o.p);o.yaw=-.9;this.snapCam();this.shot={az:.52,el:.27,d:7.4,x:2.7,y:.95,z:4.9,k:.5,p:1.6};const fk=W.festT;W.festT=0;W.festK=0;this.sky=.86;
    this.run((function*(){let t=0;while(t<7&&!g.party){t+=g.dt;g.sky=.86+.26*ease(t/7);yield 0}})());yield*this.dip(1,0,.6);yield .25;o.h=3;yield g.say('rroof',{force:1})+.15;o.h=0;this.lk=new V3(3.1,1.6,6.5);if(!ok.byte){this.byte.sad=1;S.play('byno',{gain:.45});yield 1.6;this.byte.sad=0}
    else{this.lf=.3;const q=this.say('rrec',{force:1});yield .7;W.festT=1;W.bunt.visible=true;S.play('fest',{gain:.8});this.inp.rumble(.3,.6,300);yield Math.max(.8,q-.5);
      // everybody from the floors below comes up
      yield*this.dip(0,1,.45);yield*this.feast(o,ok);yield*this.dip(0,1,.9)}
    // late. whoever sleeps, sleeps; and two people look at their city
    S.mode='night';this.party=0;this.dancing=0;W.bunt.visible=ok.byte;for(const d of this.guests)d.show(false);this.veil.visible=this.drum.visible=this.cake.visible=false;this.ui.sub(null);this.nt=1;this.nk=1;this.sky=1.7;this.carry=null;this.unfold();for(const p of[P.mur,P.sofa,P.scr])p.rang=2;m.bed=m.bt;m.table=0;P.sofa.k=P.sofa.kt;P.scr.k=P.scr.kt;this.lampOn=0;for(const p of this.all)p.step(0);
    const ma=K('mama');if(inn(P.sofa)&&P.sofa.kt>.9){ma.show(true);ma.act=(d,dt,t)=>{const s=P.sofa,y=s.r*PI/2+PI/2,h=d.rig.head[1],q=loc(s,-.46+h*.98,.43,.33);d.g.rotation.set(-PI/2,y,0,'YXZ');d.g.position.copy(q);A.lie(d,t,{turn:.25});d.shut=true;d.mood.smile=.6;d.mood.open=d.mood.ang=0}}
    K('sayed').show(false);const ha=K('hana'),al=K('ali'),bn=ok.byte?P.bench:null,sp=bn?[loc(bn,-.24,0,.10),loc(bn,.24,0,.10),bn.r*PI/2]:[new V3(5.965,0,6.10),new V3(5.965,0,6.52),-PI/2];[ha,al].forEach((d,i)=>{d.show(true);d.shut=false;d.g.rotation.set(0,sp[2],0,'XYZ');d.g.position.copy(sp[i]);d.to=null;const s=i?-1:1;d.act=(d,dt,t)=>{d.g.position.set(sp[i].x,0,sp[i].z);A.sit(d,bn?.36:SEAT,dt,t,{});const k=d.k,y=d.p.hip.y+d.hipY;d.p.spine.z+=.10*s*(i?1:1);d.p.hL.set(.07*k,y+.18*k,.22*k);d.p.hR.set(-.07*k,y+.18*k,.22*k);d.mood.smile=.9;d.mood.open=0;d.mood.squint=.4;A.lookAt(d,loc({x:sp[i].x,z:sp[i].z,r:sp[2]/PI*2},.0,1.9,3),dt,.6);d.p.head.z+=.16*s}});
    this.M=this.out=null;this.used=[];const lz=this.place(4.3,4.5);this.linaPose=(L,dt,t)=>{L.g.position.set(lz.x,0,lz.z);L.g.rotation.y=face(lz,ha.g.position);A.stand(L,0,0,dt,t);const k=L.k;L.p.hR.set(-.035*k,.985*k,.17*k);L.mood.smile=.8;A.lookAt(L,ha.g.position.clone().setY(1),dt,.8)};o.p.set(lz.x-.45,1.1,lz.z+.1);this.byte.pos.copy(o.p);o.yaw=face(o.p,ha.g.position);o.h=0;
    const na=-.5;this.shot={az:na,el:.74,d:pt?8.6:8.2,x:2.5,y:.3,z:3.1,k:3,p:1.5};this.snapCam();this.shot={az:na+.05,el:.70,d:pt?8.0:7.4,x:2.4,y:.35,z:2.9,k:.35,p:1.5};yield*this.dip(1,0,.9);yield 3.6;
    const fa=sp[2]+PI+.34,cx=(sp[0].x+sp[1].x)/2,cz=(sp[0].z+sp[1].z)/2;yield*this.dip(0,1,.4);this.shot={az:fa,el:.20,d:5.2,x:cx,y:1.0,z:cz,k:3,p:1.5};this.snapCam();this.shot={az:fa-.05,el:.18,d:5.9,x:cx,y:1.05,z:cz,k:.4,p:1.5};yield*this.dip(1,0,.6);yield 3.0;
    const to=Math.cos(fa-.5)>0?.55:fa;this.shot={az:to,el:.115,d:42,x:-1,y:4.8,z:-1,k:.30,p:1.2,f:-6};t=0;yield()=>{t+=this.dt;return t>6};
    this.result();this.sky=null;this.lampOn=1;this.byte.sad=0}
  near(q){const D=this.out||(this.out=this.flood({x:1.55,z:4.5})),{N,M}=this.M;let b=q,bd=9;for(let k=0;k<N*M;k++)if(D[k]>=0){const X=(k%N)*.1,Z=(k/N|0)*.1,e=Math.hypot(X-q.x,Z-q.z);if(e<bd){bd=e;b={x:X,z:Z}}}return b}
  // the wedding. a drum, a cake with three floors, and every family of the building
  *feast(o,ok){const g=this,W=this.W,S=this.snd,P=this.pc,pt=this.V.h>this.V.w;const pack=this.gp?await0(this.gp):null;if(this.gp){let w=0;yield()=>{w+=this.dt;return pack.done||w>4}}
    if(pack?.v&&!this.guests.length){this.guests=Object.keys(pack.v._.rig).map(k=>new Doll(pack.v,k,BOYS[k]).add(this.S));this.guests.forEach((d,i)=>{d.off=i*1.3;d.gi=i})}
    this.party=1;this.dancing=1;this.sky=1.14;S.mode='party';this.M=this.out=null;this.used=[];
    const all=[...this.guests],C={x:2.9,z:5.5};this.cake.visible=false;const t0=P.low;this.cake.visible=true;this.cake.position.set(t0.x,.400,t0.z);
    const ha=this.boyOf('hana'),al=this.boyOf('ali'),ma=this.boyOf('mama'),sa=this.boyOf('sayed');this.veil.visible=true;this.drum.visible=true;
    // the couple in the middle of whatever floor the chairs have left
    this.fixed.push({x0:0,z0:0,x1:3.5,z1:3.62});const{N,M}=this.M=this.grid();this.fixed.pop();this.out=this.flood({x:3,z:4.9});let mid={x:3,z:4.9},bv=-1;for(let k=0;k<N*M;k++)if(this.out[k]>=0){const x=(k%N)*.1,z=(k/N|0)*.1;if(z<4.1)continue;let n=0;for(let j=0;j<N*M;j++)if(this.out[j]>=0&&Math.hypot((j%N)*.1-x,(j/N|0)*.1-z)<1.0)n++;n-=Math.abs(x-3)*6+Math.abs(z-5.3)*6;if(n>bv){bv=n;mid={x,z}}}
    const put=(d,x,z,i,sep)=>{const q=this.place(x,z,sep);d.show(true);d.shut=false;d.g.rotation.order='XYZ';d.g.position.set(q.x,0,q.z);const yw=face(q,mid);d.g.rotation.set(0,yw,0);d.act=(d,dt,t)=>{A.stand(d,0,0,dt,t);g.dance(d,t,i);d.g.rotation.y=yw+Math.sin(t*1.1+i)*.35;d.g.position.y=d.k<.72?Math.max(0,Math.sin(t*8.6+i))*.10:0;A.lookAt(d,d.to||new V3(mid.x,1,mid.z),dt,.5)}};
    const pair=(d,s)=>{d.show(true);d.shut=false;d.to=null;this.used.push({x:mid.x+s*.24,z:mid.z});d.act=(d,dt,t)=>{const a=t*.7+(s>0?0:PI),x=mid.x+Math.cos(a)*.27,z=mid.z+Math.sin(a)*.27;d.g.position.set(x,0,z);d.g.rotation.set(0,Math.atan2(mid.x-x,mid.z-z),0,'XYZ');A.stand(d,0,0,dt,t);g.dance(d,t,s>0?1:2);d.p.hL.z+=.06;A.lookAt(d,new V3(mid.x*2-x,1.25,mid.z*2-z),dt,.9)}};pair(ha,1);pair(al,-1);
    ma.to=null;put(ma,mid.x+.9,mid.z-.5,0,.5);const mz=ma.act;ma.act=(d,dt,t)=>{mz(d,dt,t);if(g.zg>0){const k=d.k,w=Math.sin(t*24)*.015;d.p.hL.set(.05*k,1.02*k+w,.20*k);d.mood.open=.9}};
    sa.to=null;{const q=this.place(mid.x-1.0,mid.z-.4,.5);sa.show(true);sa.g.position.set(q.x,0,q.z);const yw=face(q,mid);this.drum.position.set(.16*sa.k,.60*sa.k,.20*sa.k);this.drum.rotation.set(0,.35,.0);sa.act=(d,dt,t)=>{d.g.rotation.set(0,yw,0,'XYZ');A.stand(d,0,0,dt,t);const k=d.k,a=Math.sin(t*17.2),b=Math.sin(t*8.6+1);d.p.hL.set(.24*k,(.64+.03*a)*k,(.30+.02*a)*k);d.p.hR.set(-.02*k,(.66+.05*b)*k,(.33+.03*b)*k);d.p.hip.y-=.012*Math.abs(b);d.mood.smile=1;d.mood.open=.4;A.lookAt(d,new V3(mid.x,1.1,mid.z),dt,.7)}}
    all.forEach((d,i)=>{const a=i/all.length*PI*2+.5,r=1.35+.25*(i%2);put(d,mid.x+Math.cos(a)*r*1.25,mid.z+Math.sin(a)*r,i,.44)});
    const lq=this.place(mid.x-1.05,mid.z+.45,.46);this.pos.set(lq.x,0,lq.z);this.face=this.lf=face(lq,mid);this.lk=new V3(mid.x,1.1,mid.z);o.h=1;o.p.set(mid.x+.3,1.9,mid.z-.7);this.byte.pos.copy(o.p);o.yaw=0;this.byte.happy=1;
    const zg=()=>{S.play('zagh'+(1+Math.random()*2|0),{gain:.55});g.zg=1.5};this.run((function*(){while(g.party){g.zg=Math.max(0,(g.zg||0)-g.dt);yield 0}})());
    const pa=()=>{for(const k of['hana','ali','sayed','mama','byte'])g.bits.paper(k,mid.x+rnd(-1,1),1.9,mid.z+rnd(-1,1),16)};
    this.shot={az:-.50,el:.26,d:5.4,x:mid.x+.1,y:.95,z:mid.z,k:3,p:1.7};this.snapCam();this.shot={az:-.60,el:.30,d:6.2,x:mid.x+.1,y:.9,z:mid.z,k:.5,p:1.75};yield*this.dip(1,0,.5);zg();pa();yield 3.4;
    this.shot={az:-.45,el:.46,d:8.2,x:mid.x,y:.7,z:mid.z,k:.7,p:1.7};yield 2.4;zg();yield 1.2;pa();this.shot={az:.62,el:.40,d:9.5,x:mid.x+.1,y:.8,z:mid.z-.3,k:.55,p:1.6};yield 3.2;zg();pa();
    this.shot={az:.56,el:.15,d:36,x:.5,y:3.8,z:0,k:.42,p:1.25,f:-6};yield 5}
  portraits(shoot){this.day=.3;for(let i=0;i<12;i++)this.update(.05);this.boys.forEach(d=>this.home(d));PEOPLE.forEach(k=>{if(k==='byte')return;const i=WHO.indexOf(k),d=this.boys[i];d.g.position.set(3.2,0,5.2);d.g.rotation.y=-.9;d.mood.smile=.8;d.mood.open=d.mood.brow=d.mood.squint=0;d.lx=d.ly=0;d.shut=false;A.stand(d,0,0,.05,1);d.p.head.set(0,0,0);if(k==='hana')this.veil.visible=true;d.g.updateMatrixWorld(true);for(let j=0;j<20;j++)d.pose(.05);this.boys.forEach(q=>q.show(q===d));shoot(k,3.2,d.rig.head[1]+.02+(k==='sayed'?.05:0),5.2,-1.14,k==='sayed'?1.62:1.28,.06,.3,1.35);this.veil.visible=false});this.boys.forEach(d=>{d.show(false);this.home(d)});
    const b=this.byte;b.pos.set(3.2,1.1,5.2);b.yaw=-.9;b.g.position.copy(b.pos);b.g.rotation.y=b.yaw;b.look.set(0,0,0);b.happy=1;b.hand(0,.24,.10,.08);b.hand(1,-.24,.10,.08);for(let i=0;i<20;i++)b.pose(.05,1);shoot('byte',3.2,1.40,5.2,-1.12,1.15,.06,.3,1.35);b.happy=0;this.boys.forEach(d=>d.show(true))}
}
const await0=p=>{const o={done:0,v:null};p.then(v=>{o.v=v;o.done=1},()=>o.done=1);return o};
