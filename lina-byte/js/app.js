// The game as an app: its own icon, the whole screen, and every file kept on the phone.
import {lang} from './text.js';
const W={ar:{get:'نزّلها على موبايلك',head:'لينا وبايت على شاشة موبايلك',
  ios:['افتح الصفحة دي في Safari.','دوس على زرار المشاركة، المربع اللي فيه سهم لفوق. لو مش باين، هتلاقيه جوه التلات نقط.','اختار «إضافة إلى الشاشة الرئيسية»، وبعدها «إضافة».','افتحها من الأيقونة مرة والنت شغال، واستنى لحد ما يتكتب «جاهزة من غير نت».'],
  and:['افتح الصفحة دي في Chrome.','افتح قائمة التلات نقط.','اختار «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».','افتحها من الأيقونة مرة والنت شغال، واستنى لحد ما يتكتب «جاهزة من غير نت».'],
  back:'رجوع',down:p=>`بنحفظها على موبايلك ${p}٪`,ready:'جاهزة من غير نت',wait:'وصّل النت عشان نكمّل حفظها',full:'مفيش مساحة كفاية على الموبايل',fresh:'فيه نسخة أحدث، هتفتح المرة الجاية'},
 en:{get:'Put it on your phone',head:'Lina and Byte on your home screen',
  ios:['Open this page in Safari.','Tap Share, the square with an arrow pointing up. If you don’t see it, it’s inside the three dots.','Choose Add to Home Screen, then Add.','Open it from its icon once while you have internet, and wait for “Ready without internet”.'],
  and:['Open this page in Chrome.','Open the three-dot menu.','Choose Add to Home screen or Install app.','Open it from its icon once while you have internet, and wait for “Ready without internet”.'],
  back:'Back',down:p=>`Saving it on your phone ${p}%`,ready:'Ready without internet',wait:'Connect to the internet to finish saving it',full:'Not enough space on the phone',fresh:'There is a newer version, it opens next time'}};
const $=s=>document.querySelector(s),w=()=>W[lang()==='en'?'en':'ar'],alone=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
export const state={s:'',p:0};let prompt_=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt_=e});
const until=f=>new Promise(r=>{const k=()=>f()?r():setTimeout(k,200);k()});
// ---- the page that says how, and the line that says how far
function paint(){const n=$('#offline');if(n){n.textContent=state.s==='down'?w().down(state.p):state.s?w()[state.s]:'';n.classList.toggle('ok',state.s==='ready')}
  const b=$('#s-title [data-a=install]');if(b)b.textContent=w().get;const c=$('#s-install .card');if(c){c.querySelector('h2').textContent=w().head;c.querySelector('ol').innerHTML=w()[ios?'ios':'and'].map(x=>`<li>${x}</li>`).join('');c.querySelector('button').textContent=w().back}}
async function dress(){await until(()=>window.ui&&$('#s-title'));const T=$('#s-title');const n=document.createElement('p');n.id='offline';T.append(n);
  if(!alone){const b=document.createElement('button');b.className='it';b.dataset.a='install';T.querySelector('.menu .first').after(b);
    const s=document.createElement('section');s.className='scr dim';s.id='s-install';s.innerHTML='<div class="card"><h2></h2><ol></ol><div class="menu"><button class="it" data-a="back"></button></div></div>';$('#screens').append(s);
    const act=ui.act.bind(ui);ui.act=a=>{if(a==='install'&&prompt_){const p=prompt_;prompt_=null;p.prompt();return}act(a)}}
  const was=ui.words.bind(ui);ui.words=()=>{was();paint()};paint()}
// ---- keep every file. Nothing is swapped while she is carrying a bed: a new version waits for the next start
const C='lina-byte',hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16);
async function keep(){if(!('serviceWorker'in navigator)||!('caches'in window)||!window.isSecureContext)return;
  await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready;
  const c=await caches.open(C),key=(p,h)=>new URL(p+'?h='+h,document.baseURI).href,act=new URL('__active',document.baseURI).href,nxt=new URL('__next',document.baseURI).href;const now=await c.match(act).then(r=>r?.json()).catch(()=>null);
  if(now){state.s='ready';paint()}
  let list;try{list=await(await fetch('files.json?net=1',{cache:'no-store'})).json()}catch{if(!now){state.s='wait';paint()}return'offline'}
  const good=new Set([act,nxt,...Object.entries(list.f).map(([p,[h]])=>key(p,h))]);
  if(now?.v===list.v){for(const r of await c.keys())if(!good.has(r.url))await c.delete(r);return'same'}
  try{if(alone||now)await navigator.storage?.persist?.()}catch{}
  const have=new Set((await c.keys()).map(r=>r.url)),todo=Object.entries(list.f).filter(([p,[h]])=>!have.has(key(p,h))),all=Object.values(list.f).reduce((a,[,n])=>a+n,0);let done=all-todo.reduce((a,[,[,n]])=>a+n,0);
  const say=()=>{if(!now){state.s='down';state.p=Math.min(99,Math.floor(done/all*100));paint()}};say();
  const one=async([p,[h,n]])=>{for(let k=0;k<4;k++){try{const r=await fetch(p+'?net=1',{cache:k?'reload':'no-cache'});if(!r.ok)throw 0;const b=await r.arrayBuffer();if(hex(await crypto.subtle.digest('SHA-256',b))!==h)throw 1;await c.put(key(p,h),new Response(b,{headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream','Content-Length':''+b.byteLength}}));done+=n;say();return}catch(e){if(e?.name==='QuotaExceededError')throw e;await new Promise(r=>setTimeout(r,600*(k+1)))}}throw new Error('net')};
  const q=[...todo];try{await Promise.all([0,1,2].map(async()=>{while(q.length)await one(q.shift())}))}catch(e){state.s=now?'ready':e?.name==='QuotaExceededError'?'full':'wait';paint();return'stopped'}
  await c.put(now?nxt:act,new Response(JSON.stringify(list),{headers:{'Content-Type':'application/json'}}));
  state.s=now?'fresh':'ready';paint();return'kept'}
const go=()=>keep().then(r=>{state.r=r;if(r==='stopped'||r==='offline')addEventListener('online',go,{once:true})}).catch(()=>{});
// the screen stays awake while she thinks
let lock=null;const wake=async()=>{try{if(!document.hidden&&!lock){lock=await navigator.wakeLock?.request('screen');lock?.addEventListener('release',()=>lock=null)}}catch{}};
addEventListener('pointerdown',wake,{passive:true});document.addEventListener('visibilitychange',wake);
for(const e of['gesturestart','dblclick','contextmenu'])document.addEventListener(e,x=>x.preventDefault(),{passive:false});
window.pwa=state;dress();until(()=>window.ui&&!document.body.classList.contains('loading')).then(go);
