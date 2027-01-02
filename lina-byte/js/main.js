// Puts the pieces together and keeps time.
import {T,G,View,loadPack,freePack,loadTextures,quality,phone,day} from './engine.js';
import {Input,bindTouch} from './input.js';
import {Sound} from './audio.js';
import {UI} from './ui.js';
import {LEVELS,level} from './levels.js';
import {PLAN as KPLAN} from './kitchen-text.js';
import {PLAN as NPLAN} from './narrow-text.js';
import {PLAN as GPLAN} from './guest-text.js';
import {PLAN as TPLAN} from './teta-text.js';
import {PLAN as RPLAN} from './roof-text.js';
const $=s=>document.querySelector(s),canvas=$('#c');
const inp=new Input,snd=new Sound,ui=new UI(inp,snd);ui.plans={fridge:KPLAN,narrow:NPLAN,guest:GPLAN,grandma:TPLAN,roof:RPLAN};
bindTouch(inp,{zone:$('#zone'),stick:$('#stick'),knob:$('#knob'),buttons:document.querySelectorAll('#touch [data-b],#skip'),noStick:()=>!document.body.classList.contains('hud')});
if(phone)inp.use('touch');
for(const e of['pointerdown','keydown','touchend','click'])addEventListener(e,()=>snd.start(),{passive:true});
inp.any=()=>snd.start();
let g=null,packs={},B=null,FN=null,V=null,busy=0;
const last=()=>{try{const l=level(new URLSearchParams(location.search).get('flat')||localStorage.getItem('lb.last'));return l?.mod?l:LEVELS[0]}catch{return LEVELS[0]}};
// bring one flat into the world, and take the one before it away
async function enter(l,add){
  const[K,P,C,D]=await Promise.all([l.mod(),loadPack(`data/${l.P}.bin`,add),l.C?loadPack(`data/${l.C}.bin`,add):null,loadPack(`data/${l.D}.bin`,add),snd.bank(l.id)]);
  if(g){g.close();for(const k in packs)if(packs[k])freePack(packs[k])}packs={P,C,D};
  ui.use(K,l);g=new K(V,{P,C,D,B,F:FN},snd,inp,ui);g.level=l;ui.game=g;window.game=g;
  // passport photos of the people who live here
  const keep=quality.scale;quality.scale=1;const shoot=(k,x,y,z,az,d,el=.05,t=.3,ex=1.7)=>{day(t);V.size(198,240,1);V.cam.position.set(x+Math.sin(az)*d,y+el*d,z+Math.cos(az)*d);V.cam.lookAt(x,y,z);V.focus=d;g.W.update(9,V.cam,t);g.prime?.();V.fx.exposure=ex;V.fx.vig.value=0;V.render(1);ui.faces[k].querySelector('canvas').getContext('2d').drawImage(canvas,0,0,V.W,V.H,0,0,132,160)};
  g.mode='still';g.chalk.g.visible=false;V.fx.stage.value=0;g.portraits(shoot);quality.scale=keep;V.fx.exposure=1.15;V.fx.vig.value=1;V.fx.stage.value=1;fit();
  try{localStorage.setItem('lb.last',l.id)}catch{}}
const LV=phone?[1,.85,.72,.6]:[1,.85,.7,.58];let lv=ui.slow?2:0;const fit=()=>{quality.scale=LV[lv];V.size()};ui.onslow=s=>{lv=s?2:0;fit()};
ui.onplay=async(id,again)=>{const l=level(id);if(busy)return;if(g.level!==l){busy=1;ui.curtain(true,l);await new Promise(r=>setTimeout(r,window.__manual?0:420));let n=0;const T_=(l.mb[0]+l.mb[1]+l.mb[2])*1e6;try{await enter(l,b=>{n+=b;ui.load(n/T_)})}catch(e){busy=0;ui.broke(e);return}V.r.compile(V.scene,V.cam);busy=0;ui.curtain(false)}inp.edge.clear();ui.seen??={};const s=again||ui.seen[id];ui.seen[id]=1;g.start(s)};
try{
  if(ui.slow){quality.msaa=2;quality.ao=false}
  const l0=last(),TOTAL=(l0.mb[0]+l0.mb[1]+l0.mb[2]+.37+.63+1.4+1.5)*1e6;let got=0;const add=n=>{got+=n;ui.load(.04+.9*got/TOTAL)};
  V=new View(canvas);snd.fetchEarly(add);snd.bits().catch(()=>{});
  [B,FN]=await Promise.all([loadPack('data/byte.bin',add),loadPack('data/fun.bin',add),loadTextures('tex/',add),document.fonts.load('400 40px Rakkas','أوضة'),document.fonts.load('500 16px Alexandria','أوضة')]);
  await enter(l0,add);ui.fl=ui.next();
  fit();addEventListener('resize',fit);visualViewport?.addEventListener('resize',fit);
  g.title();ui.load(1);V.r.compile(V.scene,V.cam);
  let last_=0,hold=0,shown=0,even=1/60,owed=0;const ms=[];
  const frame=now=>{
    if(!window.__manual)requestAnimationFrame(frame);let dt;if(window.__manual)dt=now;else{ // the screen ticks evenly, the clock we are given does not: move by the even tick and pay back the difference slowly
      const raw=Math.min(.1,(now-last_)/1000||.016);if(raw>.045||Math.abs(raw-even)>even*.6)dt=raw;else{dt=even+Math.max(-.0015,Math.min(.0015,owed*.12))}owed=Math.max(-.03,Math.min(.03,owed+raw-dt));even+=(Math.min(.045,raw)-even)*.06}last_=now;if(document.hidden&&!window.__manual||busy)return;
    inp.poll(dt);
    if(ui.top)ui.nav(dt);else if(g.mode==='intro'){if(inp.hit('act')||inp.hit('pause')){g.skip();inp.edge.clear()}}else if(inp.hit('pause')&&(g.mode==='play'||g.mode==='finale')){ui.show('pause');snd.pause(true);snd.hush();inp.end()}
    if(busy){inp.end();inp.edge.clear();return}
    if(!ui.frozen){if(ui.top)inp.edge.clear();g.update(dt)}else snd.seq();
    if(!window.__blind)V.render(g.time);
    if(g.wantPhoto){g.wantPhoto=0;const c=document.createElement('canvas');c.width=640;c.height=480;const w=V.W,h=V.H,k=Math.min(w/4,h/3),sw=k*4,sh=k*3;V.fx.flash.value=0;V.render(g.time);c.getContext('2d').drawImage(canvas,(w-sw)/2,(h-sh)/2,sw,sh,0,0,640,480);g.photo=c.toDataURL('image/jpeg',.84);V.fx.flash.value=.85}
    inp.end();if(!shown++){ui.ready();ui.show('title')}
    // keep it smooth: give up sharpness before smoothness
    if(shown>20&&!window.__still){ms.push(dt);if(ms.length>=75){ms.sort((a,b)=>a-b);const m=ms[38];ms.length=0;window.fps=1/m;if(m>1/42&&lv<LV.length-1){if(++hold>1){lv++;hold=0;fit()}}else hold=0}}
  };
  addEventListener('visibilitychange',()=>{if(document.hidden){snd.c?.suspend?.();if(g.mode==='play'&&!ui.top){ui.show('pause');snd.pause(true)}}else snd.c?.resume?.()});
  inp.lost=()=>{if(g.mode==='play'&&!ui.top){ui.show('pause');snd.pause(true)}};
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});
  window.frame=frame;if(!window.__manual)requestAnimationFrame(frame);else frame(.016);window.view=V;window.inp=inp;window.ui=ui;window.G=G;
}catch(e){ui.broke(e);window.err=e.stack||String(e)}
