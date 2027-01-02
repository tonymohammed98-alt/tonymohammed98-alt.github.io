// Level 4, The Locked Room: open it, sell most of the gold, and turn nine square metres into somebody's own room.
import {T,G,day,setSite,make} from './engine.js';
import {World,COL,SITE,LAMP,LC,YS,Gold,Bed,Ward,Desk,Sofa} from './guest-world.js';
import {Doll} from './dolls.js';
import * as A from './anim.js';
import * as R from './guest-rules.js';
import {Stage,Bits,clamp,rnd} from './stage.js';
import {PEOPLE,ICON,PLAN,IDEAS,TEXT} from './guest-text.js';
const V3=T.Vector3,{damp,ease,angle,back}=A,PI=Math.PI,sm=T.MathUtils.smoothstep,WHO=PEOPLE,SEAT=.485;
const B=([a,b,c,d])=>({x0:a,z0:b,x1:c,z1:d}),WALL=[[-1,-1,0,9],[-1,-1,9,0],[3,-1,9,3.12],[4.66,3,9,9],[-1,3,.26,3.12],[1.18,3,9,3.12]];
const STAT=[...WALL,[-1,6.46,9,9],[-1,6.32,.48,9],[2.62,6.32,9,9]].map(B),CAR=[...WALL,[-1,7.46,9,9],[-1,6.32,.50,9],[2.60,6.32,9,9]].map(B),EDGE=B([-1,6.32,9,9]),NOOK=B([3.34,3.34,4.66,5.40]),CHEST=B([3.98,5.70,4.66,6.32]);
const START=()=>[['gsofa',2.59,1.20,3],['gchair1',2.40,2.58,2],['gchair2',1.62,2.60,2],['gtable',1.62,1.25,1],['niche',.23,1.30,1],['hsofa',.42,5.05,1]],NEW=['bed','desk','ward'],REST={bed:1,ward:0,desk:0};
const AIRS={gsofa:.08,gchair:.12,gtable:.12,niche:.07,bed:.10,ward:.07,desk:.11,hsofa:.07},PACE={gsofa:1.45,gchair:1.75,gtable:1.8,niche:1.45,bed:1.5,ward:1.45,desk:1.75,hsofa:1.45},GRIP={gsofa:.46,gchair:.50,gtable:.34,niche:.92,bed:.40,ward:.92,desk:.62,hsofa:.40};
const HOME={salma:[4.40,4.52,-PI/2],farah:[4.40,5.06,-PI/2],adam:[4.30,6.02,-PI/2-.45],mama:[4.40,3.98,-PI/2],baba:[3.76,3.50,0]};
const val=p=>R.GOLD[p.kind]||R.COST[p.kind]||0,loc=(p,x,y,z)=>{const c=Math.cos(p.r*PI/2),s=Math.sin(p.r*PI/2);return new V3(p.x+x*c+z*s,y,p.z-x*s+z*c)};

export class Guest extends Stage{
  static id='guest';static people=PEOPLE;static icon=ICON;static plan=PLAN;static ideas=IDEAS;static text=TEXT;static col=COL;
  // what hangs, grows, glows and flies about here
  dress(){return{
    curtains:[],vines:[['vineJ',1.5,2.74,-.08,0,1.35,'oN'],['vineT',-0.15,0.02,1.2,-PI/2,1.15],['vineJ',-0.15,0.02,3.7,-PI/2,1.15],['vineT',-0.15,0.02,6.2,-PI/2,1.15]],
    bulbs:[[4.615,2.52,3.2,4.615,2.52,5.2,'pE'],[4.615,2.52,5.2,4.615,2.52,7.3,'pE']],
    deco:[['draws',.015,1.78,4.2,PI/2,'pW',{cast:0}]],planes:[[3.3,2.30,4.2,.6]],
    perch:[[1.1,.96,-.16,1],[1.9,.96,-.16,1]],noCat:['gtable'],noHide:['bed','desk','ward','niche'],catFirst:'gsofa',flock:[2.3,2.6,9,4.0]}}
  setup({P,C,D},S){setSite(SITE);G.lampR.value=.30;
    Object.assign(this,{R,A:{w:4.66,wr:3,d:3,h0:3.12,h1:7.46,dx0:.26,dx1:1.18},stat:STAT,fixed:[NOOK,CHEST],len:9*60,store:'guest.album',eye:{x:1.55,zr:1.9,zh:4.3,d:12.0,dp:19,az:-.62,el:.82},door:{in:{x:.72,z:2.85},way:[]},band:{salma:'oud',farah:'qan',adam:'drum',mama:'box',baba:'riq'},castRest:7,girth:.155});
    this.W=new World(P,C);S.add(this.W.g);this.bits=new Bits(P,S,[...PEOPLE,'gold'],COL);
    for(const[id,k]of[['gsofa','gsofa'],['gchair1','gchair'],['gchair2','gchair'],['gtable','gtable'],['niche','niche']])this.reg(id,new Gold(P,k,id));
    for(const C_ of[Bed,Ward,Desk,Sofa]){const p=new C_(P);this.reg(p.kind,p)}
    const W=this.W;this.uc={id:'curtain',kind:'curtain',use:1,bias:-.05,parts:W.cur,x:1.5,z:.12,r:0,box:()=>({x0:.9,x1:2.1,z0:0,z1:.16})};this.ub={id:'bell',kind:'bell',use:1,bias:.04,parts:[W.bellM],x:3.20,z:6.20,r:0,box:()=>({x0:3.08,x1:3.34,z0:6.14,z1:6.32})};this.uses=[this.uc,this.ub];
    this.boys=WHO.map((k,i)=>{const d=new Doll(D,k,undefined,k==='baba'?'baba4':k).add(S);d.i=i;d.who=k;d.off=i*1.7;d.st='sit';return d});
    this.guests=['khala','khalo'].map((k,i)=>{const d=new Doll(D,k).add(S);d.off=i*2+.6;d.show(false);return d});
    this.lumps={salma:make(P.lump4,{cast:7}),farah:make(P.lumpt,{cast:7}),guests:make(P.lumpg,{cast:7})};for(const k in this.lumps){this.lumps[k].visible=false;S.add(this.lumps[k])}
  }
  who={gsleep:'B',gthree:'B',gguest:'B',ggold:'B',gnine:'B',gcome:'B',gwas:'B',gshh:'B'};
  boyOf(k){return this.boys[WHO.indexOf(k)]}
  close(){R.S.up=1;G.uPaint.value.w=0;super.close()}
  massOf(p){return{gsofa:1.2,niche:1.1,ward:1.15,hsofa:1.2,gchair:.7,gtable:.7,desk:.8}[p.kind]||1}
  paceOf(p){return PACE[p.kind]}airOf(p){return AIRS[p.kind]}gripY(p,h){return h.air+GRIP[p.kind]}
  weight(p){return{gsofa:1.2,niche:1.2,ward:1.25,bed:1.1,hsofa:1.15}[p.kind]||.75}
  sizeOf(p){return p.kind==='curtain'?{w:1.5,d:.14}:p.kind==='bell'?{w:.26,d:.18}:R.KINDS[p.kind]}
  leaf(){return[R.LEAF]}
  solids(){const o=[];for(const p of this.all)if(!p.held)o.push({...R.box(p),p});return o}
  carryList(h){const o=[...CAR,NOOK,CHEST,R.LEAF];if(!R.S.up)o.push(EDGE);for(const q of this.all)if(q!==h.p&&!q.held)o.push(R.box(q));return o}
  standable(x,z,p){if(z>6.42||x>2.98&&z<3.24)return false;if(z>6.3&&(x<.62||x>2.48))return false;return super.standable(x,z,p)}
  useLabel(s){return s===this.uc?'open':'ring'}
  liftLabel(){return null}
  // ---- the window
  use(s){if(s===this.ub){this.ring();return}if(this.opening)return;this.opening=1;this.hintDone('open');const g=this,W=this.W;this.snd.play('rings',{gain:.7});this.snd.play('cloth',{gain:.5});this.inp.rumble(.2,.4,300);this.run((function*(){let t=0;while(t<1.15){t+=g.dt;W.curtain(ease(t/1.05));yield 0}W.curtain(1);g.win=1;g.uc.off=1;g.snd.play('creak1',{gain:.25,rate:1.3});for(let i=0;i<14;i++)g.bits.add('dust',rnd(.9,2.1),rnd(.9,1.9),rnd(.1,.5),rnd(-.3,.3),rnd(.1,.5),rnd(.3,1.2),rnd(.8,1.5),rnd(.3,.6));g.judge()})())}
  // ---- gold, coins and the lift
  grab(p){if(!this.win&&p.z<3.06){this.snd.play('no',{gain:.7});this.inp.rumble(.3,.5,140);this.ui.flash('no_dark');return}
    if(p.sheet){const dx=p.x-this.pos.x,dz=p.z-this.pos.z,l=Math.hypot(dx,dz)||1,[a,b]=R.half(p);p.whip(dx/l,dz/l);this.snd.play('whip',{gain:.75});this.inp.rumble(.5,.5,240);for(let i=0;i<16;i++)this.bits.add('dust',p.x+rnd(-a,a),rnd(.3,.9),p.z+rnd(-b,b),dx/l*rnd(.2,1.1)+rnd(-.3,.3),rnd(.2,.9),dz/l*rnd(.2,1.1)+rnd(-.3,.3),rnd(.7,1.4),rnd(.22,.55))}
    super.grab(p)}
  L(a,b,w=.4){const g=this;this.run((function*(){yield w;const d=g.say(a,{once:true});if(b&&d){yield d+.15;g.say(b,{once:true})}})())}
  picked(p){if(R.GOLD[p.kind])this.L('ggold','gsell',.9);this.hintDone('take')}
  refused(p,why){this.ui.flash('no_'+why);if(why==='keep'&&!this.said.gsofa)this.L('gcome','gsofa',.9)}
  settled(p){const g=this;this.W.sway=Math.max(this.W.sway,this.weight(p)*.6);
    if(p.z>6.41){this.hintDone('ride');this.cycle(p);return}
    if(R.COST[p.kind]&&p.z<3.06)this.hintDone('in');if(p.kind==='hsofa')this.hintDone('sofa');
    if(p.kind==='bed'&&p.z<3.06&&!this.painted)this.paint(p);
    this.wayOut({x:3.2,z:5.9})}
  lifted(){return this.all.find(p=>!p.held&&p.z>6.41)}
  // what could come up now: new things first, then gold that was sold by mistake
  offers(on){const m=this.purse+(on?val(on):0),q=p=>p.off&&p!==on&&val(p)<=m;return[...NEW.map(k=>this.pc[k]).filter(q),...[...this.sold].reverse().filter(q)]}
  ring(){const on=this.lifted();this.W.ring=1;this.snd.play('bell',{gain:.5});this.inp.rumble(.1,.4,120);this.hintDone('bell');this.hintDone('ring');if(this.busy){this.ui.flash('no_busy');return}const o=this.offers(on);if(!o.length&&!on){this.ui.flash(this.all.some(p=>p.off)?'no_money':'no_all');return}
    // each ring sends up the next thing; after the last one the lift comes back empty
    if(!on)this.seen=[];const n=on?o.find(q=>!this.seen.includes(q)):o[0];this.cycle(on,n||null)}
  cycle(p,next){const g=this,W=this.W;this.busy=1;R.S.up=0;if(p){p.off=1;p.held=true;p.drop=null;this.onl=p;this.sel=null}this.run((function*(){
      yield .28;g.snd.play('clank',{gain:.35,rate:1.2});yield*g.ride(1);
      if(p){const gold=R.GOLD[p.kind];g.purse+=val(p);g.snd.play('coins',{gain:.6});g.coin(Math.min(8,val(p)*2));if(gold){g.sold=g.sold.filter(q=>q!==p).concat(p);if(!g.tooted||Math.random()<.35){g.tooted=1;g.run((function*(){yield .35;g.snd.play('tut',{gain:.28})})())}}g.onl=null;g.toss(p,W.slot(p.id),.55);yield .5}
      const o=next&&next.off&&val(next)<=g.purse?next:null;
      if(o){yield .1;g.purse-=val(o);g.last=o;g.seen.push(o);g.sold=g.sold.filter(q=>q!==o);o.r=REST[o.kind]??0;const at={x:W.plat.position.x,y:W.plat.position.y,z:W.plat.position.z,r:o.r*PI/2};g.toss(o,at,.55);yield .6;o.yaw=o.r*PI/2;g.onl=o}
      yield*g.ride(0);g.snd.play('thudS',{gain:.5});g.cam.sh=Math.max(g.cam.sh,.2);
      if(o){g.onl=null;Object.assign(o,{x:LC.x,z:LC.z,off:0,held:false,drop:null});o.g.position.set(o.x,0,o.z);o.g.rotation.set(0,o.yaw,0);o.cast(7);g.hd.in=0;if(R.COST[o.kind])g.L('gnine','gbed',.5)}
      R.S.up=1;g.busy=0;g.judge()})())}
  // 0 up at the window, 1 down in the square
  *ride(to){const W=this.W,a=W.s;let t=0;const D=this.onl||this.mode!=='play'?2.2:1.7;this.snd.play('lift',{gain:.34,rate:to?1.06:1.24});while(t<D){t+=this.dt;const u=clamp(t/D,0,1);W.lift(a+(to-a)*(u*u*(3-2*u)));yield 0}W.lift(to)}
  // from the platform to its place in the square, or the other way
  toss(p,to,T_){const a=p.g.position.clone(),y0=p.g.rotation.y,g=this;this.run((function*(){let t=0;while(t<T_){t+=g.dt;const u=clamp(t/T_,0,1),e=ease(u);p.g.position.set(a.x+(to.x-a.x)*e,a.y+(to.y-a.y)*e+Math.sin(u*PI)*1.1,a.z+(to.z-a.z)*e);p.g.rotation.set(0,y0+angle(y0,to.r)*e,0);yield 0}p.g.position.set(to.x,to.y,to.z);p.g.rotation.set(0,to.r,0)})())}
  coin(n){const g=this;for(let i=0;i<n;i++){const m=this.W.coins[i],x0=LC.x+rnd(-.5,.5),x1=rnd(-.2,1.2),z1=rnd(4.2,5.2),w=rnd(5,11);this.run((function*(){yield .05+i*.07;let t=0;m.visible=true;while(t<1.05){t+=g.dt;const u=clamp(t/1.0,0,1);m.position.set(x0+(x1-x0)*u*u,-2.6+6.3*(1-(1-u)**1.8)-.9*u*u,7.9+(z1-7.9)*ease(u));m.rotation.set(t*w,t*w*.7,0);m.scale.setScalar(u>.82?Math.max(.01,(1-u)/.18):1);yield 0}m.visible=false})())}}
  // ---- her colours run out over the old wallpaper
  paint(b){this.painted=1;const g=this,W=this.W;this.hintDone('bed');this.run((function*(){yield .15;g.snd.play('paint',{gain:.7});g.inp.rumble(.3,.8,900);const o={x:b.x,z:b.z};let t=0;while(t<3.0){t+=g.dt;const u=clamp(t/3.0,0,1);W.age(.25+4.6*(u*u*.35+u*.65),o);if(Math.random()<.35)g.bits.add(['salma','farah','mama'][Math.random()*3|0],rnd(.2,2.8),rnd(1.2,2.3),rnd(.2,2.8),0,.2,0,1.1,rnd(.6,1));yield 0}W.age(9,o);if(!g.said.gcome)g.L('gcome','gsofa',.4)})())}
  judged(J,was,placed){const c=this.pc,ok=J.ok,g=this,b=c.bed,S=this.snd,inn=p=>!p.held&&p.z<3.06;if(J.side&&b.open<.3)b.side=J.side;
    b.ot=ok.farah?(was.farah?b.ot:1):0;if(ok.farah&&!was.farah){S.play('slide',{gain:.45});this.run((function*(){yield 1.9;if(g.ok.farah&&g.mode==='play')b.ot=.10})())}
    c.ward.ot=ok.adam?(was.adam?c.ward.ot:1):0;if(ok.adam&&!was.adam){S.play('creak2',{gain:.4});this.run((function*(){yield 1.7;if(g.ok.adam&&g.mode==='play')c.ward.ot=.14})())}c.ward.ut=inn(c.ward)?1:0;
    const s=c.hsofa;s.ot=ok.baba?(was.baba?s.ot:1):0;if(ok.baba&&!was.baba){S.play('slide',{gain:.5,rate:.9});this.run((function*(){yield 1.9;if(g.mode==='play')s.ot=0})())}
    s.nest=ok.salma?0:1;this.W.toys.visible=!ok.adam;if(ok.mama&&!was.mama&&placed){const k=J.keep==='niche'?c.niche:J.keep==='sofa'?c.gsofa:c.gchair1;this.bits.paper('gold',k.x,1.2,k.z,14)}
    // her pictures keep clear of whatever is tall
    const m=this.W.new[0];let z0=.14,L=0,at=1.5;const T_=[c.ward,c.niche,c.gsofa].filter(p=>inn(p)&&R.box(p).x1>2.78).map(p=>R.box(p)).sort((a,b)=>a.z0-b.z0);for(const q of[...T_,{z0:2.94,z1:9}]){if(q.z0-z0>L){L=q.z0-z0;at=(q.z0+z0)/2}z0=Math.max(z0,q.z1)}const f=Math.min(1,L/2.5);m.fit=f<.42?0:f;m.position.z=at;if(this.painted&&this.W.paintR>=9)this.W.age(9)}
  joy(k){const d=this.boyOf(k);if(d.act)return;d.st='cheer';d.t=0;this.snd.play({salma:'yay3',farah:'yay2',adam:'yay4',mama:'yaym4',baba:'yayb4'}[k],{gain:.5,pan:.4});this.bits.paper(k,d.g.position.x,1.45,d.g.position.z,24)}
  fade(p,on,dt){p.fd=damp(p.fd??1,on?.24:1,7,dt);const v=p.fd>.985?1:p.fd;for(const q of p.parts)if(!(p.off_&&q===p.sh))q.u.uFade.value=v}
  extra(dt,play){const W=this.W,c=this.pc,t=this.day;for(const p of this.all)p.step(dt);
    if(this.onl){const q=W.plat.position,p=this.onl;p.g.position.set(q.x,q.y+.005,q.z);p.g.rotation.set(0,p.yaw,0)}
    for(const p of this.all)this.fade(p,play&&!p.held&&R.KINDS[p.kind].h>1&&p.z<6.4&&this.hides({...R.box(p),y0:0,h:R.KINDS[p.kind].h}),dt);
    const cut=W.walls.oM.cut,f=play&&this.hides({x0:.18,x1:1.24,z0:2.96,z1:3.16,y0:0,h:2.2});W.ff=damp(W.ff??1,f?.15:1,7,dt);for(const m of[W.frame,W.leaf]){m.u.uCut.value=W.dk>.02?2.72:Math.max(cut,m===W.leaf?0:0);m.visible=cut>.24||W.dk>.02;m.u.uFade.value=W.ff>.985?1:W.ff}
    for(const d of this.guests)if(d.g.visible){d.t=(d.t||0)+dt;d.act?.(d,dt,this.time);d.g.updateMatrixWorld(true);d.pose(dt)}
    this.ui.purse?.(this)}
  reset(){const W=this.W;this.co=[];
    for(const[id,x,z,r]of START()){const p=this.pc[id];Object.assign(p,{x,z,r,up:0,u:0,held:false,off:0,yaw:r*PI/2,drop:null,open:0,ot:0,fd:1});p.g.position.set(x,0,z);p.g.rotation.set(0,p.yaw,0);p.cover?.(1);p.cast(7);p.move?.(0)}
    for(const k of NEW){const p=this.pc[k],s=W.slot(k);Object.assign(p,{x:99,z:99,r:0,up:0,u:0,held:true,off:1,yaw:0,drop:null,open:0,ot:0,fd:1,ut:0});p.up_?.(0);p.g.position.set(s.x,s.y,s.z);p.g.rotation.set(0,s.r,0);p.cast(0);p.move?.(0)}
    const H=this.pc.hsofa;H.nest=1;H.made=0;H.move();this.pc.desk.st.position.z=.13;
    R.S.up=1;this.busy=0;this.onl=null;this.purse=0;this.sold=[];this.last=null;this.seen=[];this.painted=0;this.win=0;this.opening=0;this.uc.off=0;this.tooted=0;W.age(0,{x:0,z:0});W.curtain(0);W.freeLock=0;W.shut(0);W.lift(0);W.ext(0);W.toys.visible=true;W.key.visible=false;for(const m of[...W.coins,...W.cases])m.visible=false;for(const k in this.lumps)this.lumps[k].visible=false;
    this.carry=null;this.hand=null;this.sel=null;this.day=0;this.bumps=0;this.ok={};this.said={};this.talkT=0;this.hintT=0;this.J=R.judge(this.all,this);this.pos.set(1.75,0,5.2);this.vel.set(0,0,0);this.face=PI;this.y=this.vy=0;this.linaPose=null;this.bytePose=null;this.V.fx.fade.value=0;this.hd={};
    this.boys.forEach(d=>{d.st='sit';d.t=0;d.act=null;d.joy=0;d.shut=false;d.start=0;d.show(true);this.home(d);d.mood={smile:.35,open:0,brow:0,ang:0,wide:1,squint:0}});for(const d of this.guests){d.show(false);d.act=null}
    this.byte.pos.set(2.2,1.1,5.2);this.byte.shut=false;this.byte.happy=this.byte.sad=0;this.snd.part={bed:1,oud:0,drum:0,qan:0,box:0,riq:0};this.ui.wishes?.(this.J,true);day(0)}
  home(d){const q=HOME[WHO[d.i]];d.g.position.set(q[0],0,q[1]);d.g.rotation.set(0,q[2],0)}
  foot(st){if(st)this.snd.play('step'+(1+Math.random()*3|0),{gain:.30+.1*Math.min(1,this.vel.length()/2),vary:.14})}
  seatOf(n){return n==='adam'?.395:SEAT}
  boy(d,dt){const t=this.time,p=d.p,k=d.k,n=WHO[d.i],ok=this.ok[n],s=this.seatOf(n);d.t+=dt;d.start=Math.max(0,(d.start||0)-dt);
    if(d.act)d.act(d,dt,t);
    else if(d.st==='cheer'){A.cheer(d,Math.max(0,d.t),s,dt);d.mood.open=.9;d.mood.smile=1;d.mood.brow=1;if(d.t>1.6)d.st='sit'}
    else{d.joy=damp(d.joy||0,ok?1:0,4,dt);const jj=d.joy*(Math.sin(t*.7+d.i*1.9)>.55?1:0),big=d.i>2,tb=n!=='adam';A.sit(d,s,dt,t,{joy:big?jj*.3:jj,hands:tb&&jj<.2?[new V3(.13*k,.80,.27),new V3(-.13*k,.80,.27)]:null});
      if(n==='salma'&&!ok){p.spine.x+=.10;p.head.z=.10;d.shut=Math.sin(t*.43)>.93}
      d.mood.smile=ok?1:n==='mama'&&this.win?-.05:.15;d.mood.open=ok&&jj>.5?.5:0;d.mood.brow=d.start>0?1:ok?.3:.2;d.mood.ang=d.start>0?-.4:0;d.mood.squint=d.start>0?1:ok?.5:0;
      const near=Math.sin(t*.31+d.i*2.1)>.72&&!this.carry,o=this.boys[(d.i+1)%5];A.lookAt(d,near&&o.st==='sit'?o.g.position.clone().setY(1.0):this.carry?new V3(this.carry.x,.8,this.carry.z):new V3(this.pos.x,1.2,this.pos.z),dt,.9)}
    d.g.updateMatrixWorld(true);d.pose(dt)}
  lights(){const t=this.day,W=this.W,o=W.open,dk=1-o,mul=(v,r,g,b)=>{v.value.x*=1+(r-1)*dk;v.value.y*=1+(g-1)*dk;v.value.z*=1+(b-1)*dk};
    mul(G.skyCol,.16,.085,.07);mul(G.ambUp,.68,.50,.50);mul(G.ambDn,.66,.46,.46);
    const k=sm(t,.70,.98)*(this.lamp??1)*(.35+.65*o),n=this.night||0;G.lampPos.value.set(LAMP.x-Math.sin(W.naga.rotation.z)*.5,LAMP.y,LAMP.z+Math.sin(W.naga.rotation.x)*.5);G.lampCol.value.set(3.5*k,2.25*k,1.15*k);G.glow.value=.10+.90*Math.max(k,n);G.lampSh.value=0;G.winMix.value=1;this.V.lampView=null;
    const h=sm(t,.50,.95)*(1-.72*n);W.shade.u.uHi.value=.9*h;G.bulbCol.value.set(1.25*h,.84*h,.50*h);
    const m=W.new[0],s=(m.k||0)*(m.fit||0)*(.15+.85*Math.max(sm(t,.6,1),n)),w=1.1*(m.fit||0);G.strA.value.set(2.90,1.95,m.position.z-w);G.strB.value.set(2.90,1.95,m.position.z+w);G.strCol.value.set(.80*s,.46*s,.19*s)}
  hints(dt){const d=this.hd||(this.hd={});this.hintT+=dt;let k=null;const c=this.carry,w=this.J.why,P=this.pc,on=this.lifted(),own=NEW.filter(q=>!P[q].off).length;
    if(!this.win){if(this.hintT>.8)k='h_open'}else if(c){if(R.GOLD[c.p.kind]&&!this.sold.length&&c.t>.8)k='h_ride'}
    else if(!this.hand){if(!this.sold.length&&!this.busy)k=this.hintT>1?'h_take':null;else if(on&&R.COST[on.kind])k='h_up';else if(!this.busy){if(own<3&&this.hintT>(this.last?4:.6))k=this.offers(null).some(p=>R.COST[p.kind])?'h_ring':'h_sell';else if(this.J.n===5)k='h_call';else if(own===3&&w.mama&&this.hintT>4)k=this.all.some(p=>p.off&&R.GOLD[p.kind])&&w.mama==='none'&&!this.all.some(p=>!p.off&&R.GOLD[p.kind])?'h_bell':'h_keep';else if(own===3&&w.baba&&!d.sofa&&this.hintT>4)k='h_sofa'}}this.ui.hint(k);
    if(this.win&&this.sold.length&&this.hintT>20&&this.talkT<=0&&!c&&!this.hand){this.hintT=6;const S={salma:'s_',farah:'f_',adam:'a_',mama:'m_',baba:'b_'};for(const n of['salma','farah','adam','baba','mama'])if(w[n]&&!(n!=='mama'&&n!=='baba'&&/bed|desk|ward/.test(w[n])&&own<3)){this.tell(S[n]+w[n]);break}}}
  title(){this.mode='title';this.reset();this.snd.mode='title';this.shot={az:-.6,el:.5,d:19,x:1.8,y:-1.2,z:4,k:1.2,p:1.3};this.day=.34;this.W.curtain(.9);this.run((function*(g){let t=0;while(g.mode==='title'){t+=g.dt;g.shot.az=-.60+Math.sin(t*.10)*.20;g.shot.el=.50+Math.sin(t*.07)*.05;const s=document.documentElement.dir==='rtl'?1:-1,p=g.V.h>g.V.w,o=p?0:3.2*s;g.shot.x=1.9+Math.cos(g.shot.az)*o;g.shot.z=4.0-Math.sin(g.shot.az)*o;g.shot.y=p?-3.2:-1.2;yield 0}})(this));this.run((function*(g){while(g.mode==='title'){yield 3;yield*g.ride(1);yield 2.4;yield*g.ride(0)}})(this));this.snapCam()}
  // she lies on the hall sofa with everything she owns
  nap(d,p,x,z,y,turn=0){const g=this;return(d,dt,t)=>{const h=d.rig.head[1],q=loc(p,x+h,y,z);d.g.rotation.set(-PI/2,p.r*PI/2+PI/2,0,'YXZ');d.g.position.copy(q);A.lie(d,t,{turn});d.shut=true;d.mood.smile=.15;d.mood.open=0;d.mood.ang=0}}
  start(skip){const g=this,W=this.W;this.ui.hud(false);this.mode='intro';this.reset();this.snd.mode='play';if(skip){this.begin();return}
    W.shut(1);const d=this.boyOf('salma'),s=this.pc.hsofa;d.act=this.nap(d,s,-.56,.05,.50,.25);const pt=this.V.h>this.V.w;this.shot={az:pt?.30:.62,el:.62,d:4.6,x:pt?.85:.95,y:.50,z:pt?5.15:4.95,k:1.2,p:1.75};this.snapCam();this.shot={az:pt?.16:.44,el:.50,d:4.2,x:pt?.95:1.02,y:.62,z:pt?5.0:4.85,k:.5,p:1.75};this.pos.set(2.35,0,4.55);this.face=-PI/2;
    const bp=new V3(1.35,1.05,4.55);let by=-PI/2+.5,bw=0;this.bytePose=(B,dt,t)=>{B.pos.x=damp(B.pos.x,bp.x,3,dt);B.pos.y=damp(B.pos.y,bp.y,3,dt);B.pos.z=damp(B.pos.z,bp.z,3,dt);B.yaw+=angle(B.yaw,by)*(1-Math.exp(-4*dt));B.look.set(.12,Math.sin(t*1.1)*.2,0);const w=Math.sin(t*6)*.05;B.hand(0,.25,bw?.34+w:.16+w,bw?.16:.1);B.hand(1,-.25,.10,.06)};this.byte.pos.copy(bp);
    this.linaPose=(L,dt,t)=>{L.g.position.set(g.pos.x,0,g.pos.z);L.g.rotation.y=g.face;A.stand(L,0,0,dt,t);L.mood.smile=.35;A.lookAt(L,g.byte.pos.clone(),dt,.9)};
    this.run((function*(){
      yield .7;yield g.say('gsleep',{force:1})+.05;
      g.shot={az:-.52,el:.44,d:4.6,x:1.75,y:.85,z:4.55,k:2.4,p:1.4};by=.9;yield .2;yield g.say('ghow',{force:1})+.05;
      // the third one
      bp.set(1.42,1.25,3.62);by=-2.4;bw=1;g.shot={az:-.34,el:.50,d:5.4,x:1.15,y:.95,z:3.5,k:1.5,p:1.45};g.face=PI+.7;yield g.say('gthree',{force:1})+.05;
      g.shot={az:.10,el:.16,d:1.9,x:1.02,y:1.10,z:3.15,k:2.6,p:1.35};g.snd.play('clank',{gain:.2,rate:1.6});yield .15;yield g.say('gwhy',{force:1})+.1;
      // ghosts in the dark
      bw=0;g.shot={az:-.42,el:.84,d:6.5,x:1.5,y:.45,z:1.85,k:1.6,p:1.6};yield .5;yield g.say('gguest',{force:1})+.05;
      // the key
      g.shot={az:-.46,el:.46,d:5.0,x:1.25,y:.85,z:3.65,k:2.0,p:1.45};let to={x:1.16,z:3.66};bp.set(1.80,1.15,3.70);by=-2.2;g.linaPose=(L,dt,t)=>{const P=g.pos,dx=to.x-P.x,dz=to.z-P.z,l=Math.hypot(dx,dz),s=l>.03?Math.min(1.9,l*5):0;if(s){P.x+=dx/l*Math.min(l,s*dt);P.z+=dz/l*Math.min(l,s*dt);g.face=g.faceTo(Math.atan2(dx,dz),dt,12)}else g.face=g.faceTo(to.out?-.4:PI+.08,dt,9);L.g.position.set(P.x,0,P.z);L.g.rotation.y=g.face;const st=A.stand(L,0,s,dt,t);if(st)g.foot(st);if(!s&&!to.out){const k=L.k;L.p.hR.set(-.02*k,.92*k,.33*k);L.p.hrR.set(-1.3,0,0)}L.mood.smile=.9;A.lookAt(L,to.out?d.g.position.clone().setY(.7):new V3(1.1,1.0,3.1),dt,.9)};
      const q=g.say('gevery',{force:1});yield 1.55;const K=W.key;K.visible=true;K.position.set(1.10,1.055,3.20);K.rotation.set(0,0,0);g.snd.play('keyt',{gain:.7});let t=0;while(t<.4){t+=g.dt;K.rotation.z=-1.5*ease(t/.35);yield 0}g.snd.play('padl',{gain:.65});W.freeLock=1;W.lock.visible=true;K.visible=false;g.inp.rumble(.4,.6,200);t=0;while(t<.42){t+=g.dt;W.lock.position.y=1.16-.5*9.8*t*t*1.2;if(W.lock.position.y<.16)W.lock.position.y=.16;W.lock.rotation.z=t*3.4;yield 0}
      to={x:1.72,z:4.25,out:1};yield .30;g.snd.play('creak1',{gain:.7,rate:.8});g.snd.play('creak2',{gain:.4,rate:.9});t=0;while(t<1.1){t+=g.dt;W.shut(1-ease(t/1.05));if(t>.5&&d.act&&!d.up_){d.up_=1}yield 0}d.up_=0;W.shut(0);W.lock.visible=false;for(let i=0;i<12;i++)g.bits.add('dust',rnd(.3,1.1),rnd(.1,1.6),3.2,rnd(-.3,.3),rnd(0,.3),rnd(.3,1),rnd(.7,1.3),rnd(.16,.34));
      // she is awake
      const a=loc(s,-.15,0,.10);d.g.rotation.set(0,s.r*PI/2,0);d.g.position.set(a.x+.12,0,a.z);d.act=(d,dt,t)=>{A.sit(d,.47,dt,t,{joy:.6});d.shut=false;d.mood.smile=1;d.mood.open=.6;d.mood.brow=.8;A.lookAt(d,new V3(.7,1.2,3),dt,.9)};g.snd.play('yay3',{gain:.45});g.shot={az:-.70,el:.60,d:7.2,x:1.2,y:.6,z:3.9,k:1.6,p:1.6};yield Math.max(1.1,q-2.9);g.begin()})())}
  begin(){this.linaPose=this.bytePose=null;const W=this.W;W.shut(0);W.lock.visible=false;W.freeLock=0;W.key.visible=false;for(const d of this.boys){d.act=null;d.g.rotation.set(0,0,0,'XYZ');this.home(d);d.shut=false}this.pos.y=0;super.begin();if(this.V.h>this.V.w){this.cam.az2=-.36;this.cam.el2=.88}}
  skip(){if(this.mode!=='intro')return;this.snd.hush();this.ui.sub(null);this.talkT=0;this.pos.set(1.75,0,4.6);this.vel.set(0,0,0);this.face=PI;this.begin()}
  // the way on foot, from wherever somebody is
  path(d,to){const W=this.J.W,N=R.N,g=W.g,p=d.g.position,cell=(x,z)=>clamp(Math.round(z*10),1,N-2)*N+clamp(Math.round(x*10),1,N-2),near=(x,z,f)=>{let b=-1,bd=9e9;for(let k=0;k<N*N;k++)if(f(k)){const e=Math.hypot((k%N)*.1-x,(k/N|0)*.1-z);if(e<bd){bd=e;b=k}}return b},D=new Int16Array(N*N).fill(-1);
    let s=cell(to.x,to.z);if(g[s]||W.d[s]<0)s=near(to.x,to.z,k=>!g[k]&&W.d[k]>=0);if(s<0)return[to];D[s]=0;const q=[s];for(let h=0;h<q.length;h++){const k=q[h];for(const a of[1,-1,N,-N]){const m=k+a;if(m<0||m>=N*N||g[m]||D[m]>=0)continue;D[m]=D[k]+1;q.push(m)}}
    let k=near(p.x,p.z,k=>D[k]>=0);const o=[{x:(k%N)*.1,z:(k/N|0)*.1}];for(let n=0;D[k]>0&&n<400;n++){let m=k;for(const a of[1,-1,N,-N]){const c=k+a;if(c>=0&&c<N*N&&D[c]>=0&&D[c]<D[m])m=c}if(m===k)break;k=m;o.push({x:(k%N)*.1,z:(k/N|0)*.1})}
    const r=o.filter((_,i)=>i===0||i%3===2);return[...r,to]}
  // a free place to stand near a point, not on top of anybody
  place(x,z,sep=.42){const M=this.J.W,N=R.N;let b=null,bd=9;for(let k=0;k<N*N;k++){if(M.d[k]<0)continue;const X=(k%N)*.1,Z=(k/N|0)*.1,e=Math.hypot(X-x,Z-z);if(e<bd&&!this.used.some(u=>Math.hypot(u.x-X,u.z-Z)<sep)){bd=e;b={x:X,z:Z}}}b=b||{x,z};this.used.push(b);return b}
  sitAt(d,p,yaw,h,hands){return(d,dt,t)=>{d.g.position.set(p.x,0,p.z);d.g.rotation.y+=angle(d.g.rotation.y,yaw)*(1-Math.exp(-9*dt));A.sit(d,h,dt,t,{hands:hands?.(d.k,t)});d.mood.smile=1;d.mood.open=0;d.mood.ang=0;A.lookAt(d,d.to||new V3(1.6,1,3.6),dt,.7)}}
  standAt(d,yaw,pose,mood=1){return(d,dt,t)=>{d.g.rotation.y+=angle(d.g.rotation.y,yaw)*(1-Math.exp(-7*dt));A.stand(d,0,0,dt,t);d.g.position.y=0;pose?.(d,d.k,t);d.mood.smile=mood;d.mood.ang=mood<0?-.7:0;d.mood.open=0;A.lookAt(d,d.to||new V3(1.6,1,3.6),dt,.7)}}
  // from which side can everybody be seen? tall things stand where the player put them
  side(pts,el,open,wide){const c=this.pc,bx=[];for(const p of[c.ward,c.niche])if(!p.off&&!p.held){const b=R.box(p);bx.push({...b,h:p===c.ward?2.5:1.95});if(open&&p===c.ward){const q=R.ahead(p,.28,.80,-.58,.58);bx.push({...q,h:1.95})}}
    let best=-.5,bd=1e9;for(const az of wide?[-.5,-.62,-.38,-.75,-.25,-.95,-1.15,-1.35,-1.55]:[-.5,-.62,-.38,-.75,-.25,-.88,-.1]){let n=0;const dx=Math.sin(az),dz=Math.cos(az),up=Math.tan(el);for(const q of pts)for(const h of[0,.35]){let hit=0;for(let t=.1;t<4&&!hit;t+=.06){const X=q.x+dx*t,Z=q.z+dz*t,Y=q.y+h+up*t;for(const b of bx)if(X>b.x0&&X<b.x1&&Z>b.z0&&Z<b.z1&&Y<b.h){hit=1;break}}n+=hit}const v=n*10+Math.abs(az+.5);if(v<bd){bd=v;best=az}}return best}
  *ending(late){const g=this,c=this.pc,W=this.W,S=this.snd;if(late)this.ui.flash('sunset',3);this.used=[];
    if(this.busy)yield()=>!g.busy;const on=this.lifted();yield .35;const J=this.J=R.judge(this.all,this),ok=J.ok,M=J.W,pt=this.V.h>this.V.w;
    // the truck takes what nobody took; somebody else is waiting down there
    const at=this.place(2.55,5.75);this.linaPose=(L,dt,t)=>{const P=this.pos,dx=at.x-P.x,dz=at.z-P.z;let l=Math.hypot(dx,dz);if(!this.lw){this.lw=this.path({g:{position:P}},at)}const w=this.lw[0];let s=0;if(w){const ax=w.x-P.x,az=w.z-P.z,al=Math.hypot(ax,az);if(al<.07)this.lw.shift();else{s=1.9;P.x+=ax/al*Math.min(al,s*dt);P.z+=az/al*Math.min(al,s*dt);this.face=this.faceTo(Math.atan2(ax,az),dt,12)}}else this.face=this.faceTo(this.lf??-.5,dt,6);this.y=damp(this.y,0,14,dt);L.g.position.set(P.x,this.y,P.z);L.g.rotation.y=this.face;const st=A.stand(L,0,s,dt,t);if(st)this.foot(st);L.mood.smile=1;if(this.lu){const k=L.k;L.p.hR.set(-.26*k,1.16*k,.10*k);L.mood.open=.3}A.lookAt(L,this.lk||new V3(1.5,.8,7),dt,.8)};this.lw=null;this.lu=0;this.lf=undefined;this.lk=null;
    const bp=new V3(1.5,1.55,5.6);let by=0,bh=0;this.bytePose=(B,dt,t)=>{B.pos.x=damp(B.pos.x,bp.x,2.8,dt);B.pos.y=damp(B.pos.y,bp.y,2.8,dt);B.pos.z=damp(B.pos.z,bp.z,2.8,dt);B.yaw+=angle(B.yaw,by)*(1-Math.exp(-4*dt));B.look.set(.08,Math.sin(t*.9)*.2,0);B.hand(0,.23,.10,.07);B.hand(1,-.23,.10,.07);if(bh===1){B.hand(0,.30,.40+.06*Math.sin(t*9),.1);B.hand(1,-.30,.40-.06*Math.sin(t*9),.1)}if(bh===2){B.hand(0,.055,.40,.235);B.hand(1,-.23,.10,.07)}B.sad=0};
    this.busy=1;R.S.up=0;if(on){on.off=1;on.held=true;this.onl=on}S.play('clank',{gain:.35});
    this.shot={az:-.50,el:.60,d:12.4,x:1.7,y:-.2,z:4.9,k:1.4,p:1.5};const d0=this.day;this.run((function*(){let t=0;while(t<5){t+=g.dt;g.day=Math.max(d0,d0+(.96-d0)*ease(t/5));yield 0}})());
    yield*this.ride(1);if(on){this.onl=null;this.toss(on,W.slot(on.id),.5)}
    const[kh,ko]=this.guests;let gr=1;kh.g.rotation.set(0,PI+.1,0);ko.g.rotation.set(0,PI-.1,0);kh.show(true);ko.show(true);for(const[i,d]of this.guests.entries())d.act=(d,dt,t)=>{const q=W.plat.position;d.g.position.set(q.x+(i?.52:-.50),q.y+.005,q.z+.05);A.stand(d,0,0,dt,t);const k=d.k,w=Math.sin(t*9+i)*.06*k;if(i)d.p.hR.set(-.27*k+w,1.20*k,.10*k);else d.p.hL.set(.27*k+w,1.20*k,.10*k);d.mood.smile=1;d.mood.open=.35;d.mood.brow=.5;A.lookAt(d,new V3(1.6,1.1,4.4),dt,.8)};
    for(const[i,m]of W.cases.entries()){m.visible=true;m.rotation.y=.3-i*.5}const cs=()=>{if(gr)for(const[i,m]of W.cases.entries())m.position.set(W.plat.position.x+(i?.05:-.02),W.plat.position.y,W.plat.position.z+(i?.26:-.20))};this.run((function*(){while(gr){cs();yield 0}})());
    S.play('tut',{gain:.35});yield .6;this.shot={az:-.28,el:.50,d:9.4,x:1.55,y:.25,z:5.4,k:1.3,p:1.5};
    this.boys.forEach((d,i)=>{d.start=0});yield*this.ride(0);S.play('thudS',{gain:.5});S.play('bell',{gain:.5});W.ring=1;this.busy=0;
    // everybody to the place they wished for
    const goal={},face=(p,q)=>Math.atan2(q.x-p.x,q.z-p.z);
    if(ok.baba){c.hsofa.made=1;c.hsofa.ot=1;c.hsofa.nest=0;S.play('slide',{gain:.5,rate:.85})}S.play('wood2',{gain:.4});this.run((function*(){let t=0;while(t<1.1){t+=g.dt;W.ext(ease(t/1.0));yield 0}W.ext(1);S.play('thudS',{gain:.4})})());
    c.bed.ot=ok.farah?1:0;c.ward.ot=ok.adam?1:0;if(ok.salma)c.desk.st.position.z=.44;
    const K=J.keep,sit2=K==='chairs'?[loc(c.gchair1,0,0,.10),loc(c.gchair2,0,0,.10)]:K==='sofa'?[loc(c.gsofa,-.44,0,.10),loc(c.gsofa,.44,0,.10)]:null,sy=K==='chairs'?[c.gchair1.r,c.gchair2.r]:[c.gsofa.r,c.gsofa.r];
    const todo={
      *salma(d){if(!ok.salma){const q=g.place(1.2,4.6);yield*g.go(d,q,1.5);d.act=g.standAt(d,-1.2,null,-.6);return}const q=R.gate(M,R.ahead(c.desk,.40,.80,-.3,.3),.16);yield*g.go(d,q,1.9);const s=loc(c.desk,-.10,0,.44),y=c.desk.r*PI/2+PI;yield*g.hop(d,new V3(s.x,0,s.z),y,.16,.32);S.play('thudS',{gain:.3});d.to=loc(c.desk,0,.75,-.4);d.act=g.sitAt(d,s,y,SEAT,(k,t)=>[new V3(.11*k,.80,.30),new V3(-.10*k+Math.sin(t*7)*.012,.80,.31)])},
      *farah(d){if(!ok.farah){const q=g.place(1.6,4.4);yield*g.go(d,q,1.5);d.act=g.standAt(d,-2.6,null,-.5);return}const b=c.bed,s=b.side,q=R.gate(M,R.pull(b,s),.12);yield*g.go(d,q,1.9);const p=loc(b,s*.82,.135,.05);yield*g.hop(d,p,b.r*PI/2+s*PI/2,.28,.45);S.play('squish',{gain:.5});d.act=(d,dt,t)=>{d.g.position.copy(p);A.sit(d,.06,dt,t,{});const k=d.k;d.p.hip.y=.10-d.hipY;d.p.fL.set(.13*k,.07,.22*k);d.p.fR.set(-.13*k,.07,.22*k);d.p.hL.set(.16*k,.25,.16);d.p.hR.set(-.16*k,.25,.16);d.mood.smile=1;d.mood.open=.2;A.lookAt(d,new V3(1.5,1,3.5),dt,.7)}},
      *adam(d){const w=c.ward;if(!ok.adam){const q=g.place(2.2,4.0);yield*g.go(d,q,1.5);d.act=g.standAt(d,-2,null,-.5);return}const q=R.gate(M,R.ahead(w,.46,.78,-.25,.25),.16);yield*g.go(d,q,2.0);d.to=loc(w,.3,.7,0);d.act=g.standAt(d,face(q,w),(d,k,t)=>{const e=Math.max(0,Math.sin(t*1.5));d.p.hR.set(-.12*k,(.84+.18*e)*k,(.26+.05*e)*k);d.p.hL.set(.12*k,(.84+.14*e)*k,.26*k);d.p.hrR.set(-.9,0,0);d.p.hrL.set(-.9,0,0)})},
      *mama(d){if(sit2){const y=sy[0]*PI/2,o=new V3(Math.sin(y),0,Math.cos(y)),q=g.place(sit2[0].x+o.x*.5,sit2[0].z+o.z*.5,.2);yield*g.go(d,q,1.4);yield*g.hop(d,sit2[0],y,.05,.38);S.play('squish',{gain:.3});d.act=g.sitAt(d,sit2[0],y,.52);return}const p=ok.mama?c.niche:null,q=p?R.gate(M,R.ahead(p,.42,.66,-.25,.25),.2):g.place(1.9,4.9);if(p)g.used.push(q);yield*g.go(d,q,1.4);if(p){d.to=loc(p,0,1.15,0);d.act=g.standAt(d,face(q,p),(d,k,t)=>{const e=Math.sin(t*3.2);d.p.hR.set(-.12*k+.06*e*k,1.02*k,.28*k);d.p.hrR.set(-.8,0,0)})}else d.act=g.standAt(d,-.4,null,-.25)},
      *baba(d){const s=c.hsofa,q=ok.baba?g.place(...(()=>{const f=R.front(s,1.30);return[f.x,f.z]})(),.36):g.place(1.5,5.4);yield*g.go(d,q,1.4);d.to=ok.baba?loc(s,0,.4,.3):null;d.act=g.standAt(d,ok.baba?face(q,s)+.5:-.2,ok.baba?(d,k,t)=>{d.p.hL.set(.24*k,(.92+.03*Math.sin(t*3))*k,.24*k);d.p.hrL.set(-.6,0,0)}:null,ok.baba?1:-.2)}};
    const wait={};WHO.forEach((n,i)=>{const d=this.boyOf(n);wait[n]=0;this.run((function*(){yield .15+[.0,.5,.9,.3,.7][i];if(n==='baba'||n==='mama')yield .2;yield*todo[n](d);wait[n]=1})())});
    // the guests come in
    yield .5;gr=0;const gp=[this.place(1.25,5.75,.5),this.place(1.95,5.75,.5)];for(const[i,d]of this.guests.entries()){wait['g'+i]=0;this.run((function*(){yield i*.5;const q=gp[i];yield*g.hop(d,new V3(clamp(d.g.position.x,.9,2.2),0,6.12),PI,.10,.42);S.play('thudS',{gain:.3});yield*g.go(d,q,1.2);d.act=g.standAt(d,PI-.3+i*.5,i?null:(d,k)=>{d.p.hL.set(.06*k,.88*k,.18*k);d.p.hR.set(-.06*k,.88*k,.18*k)});wait['g'+i]=1})())}
    this.run((function*(){yield .2;for(const[i,m]of W.cases.entries()){const a=m.position.clone(),to=new V3(i?2.42:2.10,0,6.16);let t=0;while(t<.45){t+=g.dt;const u=clamp(t/.45,0,1);m.position.lerpVectors(a,to,ease(u));m.position.y=a.y*(1-u)+Math.sin(u*PI)*.25;yield 0}S.play('thudS',{gain:.4})}})());
    this.shot={az:-.58,el:.68,d:10.6,x:1.75,y:.45,z:3.5,k:1.0,p:1.62};this.lk=new V3(1.5,1.0,4.6);this.lf=-1.2;
    let tm=0;yield()=>{tm+=this.dt;return Object.values(wait).every(Boolean)||tm>12};yield .2;
    if(J.n>=3){bp.set(1.25,1.45,3.9);by=-.4;bh=1;this.byte.happy=1;this.shot={az:-.44,el:.60,d:8.6,x:1.6,y:.6,z:2.9,k:1.2,p:1.6};yield g.say('gwas',{force:1})+.15;this.byte.happy=0;bh=0}else yield .8;
    // everybody, look here
    const cam=this.V.cam.position,all=[...this.boys,...this.guests];const az=this.side(all.map(d=>({x:d.g.position.x,y:.75,z:d.g.position.z})),.46,ok.adam);this.shot={az,el:.46,d:pt?8.6:8.4,x:1.75,y:.80,z:3.55,k:2.0,p:2.05};yield 1.0;
    all.forEach((d,i)=>{const was=d.act,up=d.g.position.y<.02&&d.p.hip.y+d.hipY>.5*d.k,y1=Math.atan2(cam.x-d.g.position.x,cam.z-d.g.position.z);let yaw=d.g.rotation.y;d.to=cam.clone();d.act=(d,dt,t)=>{was(d,dt,t);if(up){yaw+=angle(yaw,y1)*(1-Math.exp(-6*dt));d.g.rotation.y=yaw}const k=d.k,y0=d.g.rotation.y;if(d.mood.smile>0){const up=d.g.position.y+(d.p.hip.y+d.hipY),hi=up+.52*k-d.g.position.y;if(i%3===0)d.p.hR.set(-.25*k,hi,.10*k);else if(i%3===1)d.p.hL.set(.25*k,hi,.10*k);d.mood.open=.35}A.lookAt(d,cam,dt,1)}});
    this.lu=1;this.lk=cam;this.lf=Math.atan2(cam.x-this.pos.x,cam.z-this.pos.z);by=Math.atan2(cam.x-bp.x,cam.z-bp.z);yield 1.2;
    this.V.fx.flash.value=.85;S.play('photo',{gain:.8});this.wantPhoto=1;yield .05;let t=0;while(t<.5){t+=this.dt;this.V.fx.flash.value=.85*(1-ease(t/.5));yield 0}this.V.fx.flash.value=0;yield .5;
    // and then it is late, and everybody has somewhere to sleep
    t=0;while(t<.7){t+=this.dt;this.V.fx.fade.value=ease(t/.7);yield 0}S.mode='night';S.play('switch',{gain:.4});this.day=1.62;this.night=1;this.lamp=0;this.lu=0;
    const fin=this.bed_(ok,sit2);this.linaPose=(L,dt,t)=>{L.g.position.set(1.30,0,3.62);this.pos.set(1.30,0,3.62);this.face=PI+.25;L.g.rotation.y=this.face;A.stand(L,0,0,dt,t);const k=L.k;L.p.hR.set(-.035*k,.985*k,.17*k);L.p.hrR.set(-1.6,0,0);L.mood.smile=.8;A.lookAt(L,fin.clone().setY(.5),dt,.9)};bp.set(.95,1.32,3.30);this.byte.pos.copy(bp);by=face(bp,fin);bh=2;
    yield .05;const na=this.side([fin,...(ok.farah?[this.farAt]:[]),...(ok.baba&&ok.salma?[loc(c.hsofa,0,.5,.3)]:[])].map(q=>({x:q.x,y:.5,z:q.z})),.62,0,1);this.shot={az:na-.06,el:.70,d:9.4,x:1.6,y:.5,z:2.9,k:3,p:1.6};this.snapCam();yield .1;this.shot={az:na+.02,el:.62,d:pt?7.4:6.5,x:fin.x*.7+(pt?.25:.45),y:pt?.1:.50,z:pt&&ok.salma?c.bed.z+.12:fin.z*.7+.98,k:.42,p:1.6};t=0;while(t<.8){t+=this.dt;this.V.fx.fade.value=1-ease(t/.8);yield 0}this.V.fx.fade.value=0;yield .7;
    if(ok.salma)yield g.say('gshh',{force:1})+.9;else yield 2.2;this.night=0;this.lamp=undefined;this.result()}
  // night: who sleeps where
  bed_(ok,sit2){const g=this,c=this.pc,b=c.bed,s=c.hsofa,L=this.lumps,d=this.boyOf('salma'),f=this.boyOf('farah'),[kh,ko]=this.guests;let see=loc(s,0,0,0);
    const lie=(d,p,x,y,z,turn)=>{d.g.rotation.order='YXZ';d.act=(d,dt,t)=>{const h=d.rig.head[1],q=loc(p,x,y,z+h);d.g.rotation.set(-PI/2,p.r*PI/2,0,'YXZ');d.g.position.copy(q);A.lie(d,t,{turn});d.shut=true;d.mood.smile=.7;d.mood.open=d.mood.ang=0}},put=(m,p,x)=>{const q=loc(p,x,0,0);m.position.copy(q);m.rotation.y=p.r*PI/2;m.visible=true};
    if(ok.salma){lie(d,b,0,.50,-.685,.25);put(L.salma,b,0);see=loc(b,0,0,-.3)}else{s.nest=1;s.made=0;s.ot=s.open=0;d.g.rotation.order='YXZ';d.act=this.nap(d,s,-.56,.05,.50,.2)}
    if(ok.farah){b.ot=b.open=1;lie(f,b,b.side*.82,.205,-.66,-.25*b.side);this.farAt=loc(b,b.side*.82,.3,-.6);put(L.farah,b,b.side*.82)}else f.show(false);
    if(ok.baba&&ok.salma){s.made=1;s.nest=0;s.ot=s.open=1;lie(kh,s,-.38,.45,-.06,.15);lie(ko,s,.38,.45,-.06,-.15);put(L.guests,s,0)}else for(const[i,q]of this.guests.entries()){q.g.rotation.set(0,0,0,'XYZ');this.sat(q,[3.38,4.1+i*.7,PI/2],SEAT)}
    for(const n of['mama','baba']){const q=this.boyOf(n),h=HOME[n];this.sat(q,h,SEAT)}this.boyOf('adam').show(false);c.ward.ot=0;return see}
  sat(d,h,s){d.g.rotation.set(0,h[2],0);d.g.position.set(h[0],0,h[1]);d.to=new V3(3.7,.9,4.5);d.act=this.sitAt(d,{x:h[0],z:h[1]},h[2],s,k=>[new V3(.13*k,.80,.27),new V3(-.13*k,.80,.27)])}
  bounce(){const F=G.uFlat.value,P=G.uPaint.value;return{key:()=>Math.round(P.w*3),paint:(x,y,z,c)=>{const v=z>F.z?(y>1.12?[.945,.91,.83]:[.60,.715,.60]):Math.hypot(x-P.x,y-P.y,z-P.z)<P.w?(y>1.2?[.965,.935,.875]:[.915,.52,.415]):[.42,.13,.16];c[0]=v[0];c[1]=v[1];c[2]=v[2]}}}
  portraits(shoot){this.day=.3;this.W.curtain(1);for(let i=0;i<12;i++)this.update(.05);this.boys.forEach(d=>this.home(d));WHO.forEach((k,i)=>{const d=this.boys[i];d.mood.smile=.7;d.mood.open=d.mood.brow=0;d.lx=d.ly=0;d.shut=false;d.p.head.set(0,0,0);d.g.updateMatrixWorld(true);for(let j=0;j<20;j++)d.pose(.05);shoot(k,d.g.position.x,d.p.hip.y+d.rig.head[1]+.15*d.k-.02,d.g.position.z,d.g.rotation.y-.24,i>2?1.34:1.2,.06,.3,1.5)})}
}
