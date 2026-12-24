/* Golden Bag admin. Built by MT Bokra by Mohamed Tony.
   Works on the shop's one catalogue row and its orders list. Database rules let only the shop's admin account read orders or save. */
(function(){
'use strict';
const API='https://gokpaapkrkiwdsrlmfhm.supabase.co',KEY='sb_publishable_0L8eWw9hD-6kWw-2SkUEZg_obIc-Ndu';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const SEED=window.GB_DEFAULT,LOOK=window.GB_LOOK,COL=window.GB_COLORS,DEMO=new URLSearchParams(location.search).get('demo')==='1';
const CATS={handbag:'هاند باج',crossbody:'كروس',shoulder:'شولدر',tote:'توت',mini:'ميني',clutch:'كلاتش',set:'أطقم',acc:'إكسسوارات'};
const BADGES={'':'بدون',new:'جديد',best:'مطلوبة',set:'طقم',sale:'عرض',soon:'قريبًا'};
const ST=['جديد','مؤكد','بيتجهز','اتشحن','اتسلم','ملغي','مرتجع/استبدال'],LOST=['ملغي','مرتجع/استبدال'],stc=s=>s==='جديد'?'new':s==='اتسلم'?'ok':LOST.includes(s)?'bad':'mid';
const SRC=['واتساب','إنستجرام','المحل','تليفون'],PAY=['كاش عند الاستلام','إنستاباي','محفظة موبايل'];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o)),num=n=>Number(n||0).toLocaleString('en-US'),money=n=>num(n)+' ج.م';
const nval=v=>{v=String(v==null?'':v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d.]/g,'');return v===''?null:Math.round(Number(v))||(Number(v)===0?0:null)};
const norm=s=>String(s||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const tel=p=>{let d=norm(p).replace(/\D/g,'').replace(/^00/,'');if(d.startsWith('20')&&d.length>=12)d='0'+d.slice(2);return d},wa=(p,t)=>`https://wa.me/${tel(p).replace(/^0/,'20')}?text=${encodeURIComponent(t)}`;
const day=d=>{d=new Date(d);return new Date(d.getFullYear(),d.getMonth(),d.getDate())},fd=(d,o={day:'numeric',month:'short'})=>new Date(d).toLocaleDateString('ar-EG-u-nu-latn',o),ft=d=>new Date(d).toLocaleTimeString('ar-EG-u-nu-latn',{hour:'numeric',minute:'2-digit'});
const ago=d=>{const m=Math.round((Date.now()-new Date(d))/6e4);return m<1?'دلوقتي':m<60?`من ${m} دقيقة`:m<90?"من ساعة":m<150?"من ساعتين":m<1440?`من ${Math.round(m/60)} ${Math.round(m/60)<11?"ساعات":"ساعة"}`:fd(d)+'، '+ft(d)};
const bags=n=>n===1?'شنطة واحدة':n===2?'شنطتين':n<11&&n>2?n+' شنط':n+' شنطة',ords=n=>n===1?'طلب واحد':n===2?'طلبين':n<11&&n>2?n+' طلبات':n+' طلب';
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const ico=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`,GO=ico('<path d="M15 6l-6 6 6 6"/>'),X=ico('<path d="M6 6l12 12M18 6L6 18"/>');

let D=null,AT=null,O=[],E={},sel=new Set(),known=null,busy=false;
const ui={range:30,met:'n',ost:'',oq:'',osrc:'',cq:'',crep:false,bq:'',bcat:'',bst:'',off:'offers'};

/* ---------- photos ---------- */
function pic(img){const m=/^img\/(p\d+)\.jpg$/.exec(img||'');if(m&&LOOK[m[1]])return LOOK[m[1]].cut?{s:`img/${m[1]}-cut-s.webp`,c:'cut'}:{s:`img/${m[1]}.webp`,c:''};const r=/^img\/(r\d)\.jpg$/.exec(img||'');if(r)return {s:`img/${r[1]}.webp`,c:''};return /^(data:image\/|https:\/\/)/.test(img||'')?{s:img,c:''}:{s:'img/logo.webp',c:'cut'}}
const pimg=img=>{const p=pic(img);return `<img class="pp ${p.c}" src="${esc(p.s)}" alt="" loading="lazy">`};
const bag=id=>D.products.find(p=>p.id===id);

/* ---------- database ---------- */
const db={
 ses(){return load('gbn_admin',null)||(()=>{try{return JSON.parse(sessionStorage.getItem('gbn_admin'))}catch(e){return null}})()},
 put(j,keep){const v=j?JSON.stringify({access_token:j.access_token,refresh_token:j.refresh_token}):'null';try{(keep?localStorage:sessionStorage).setItem('gbn_admin',v)}catch(e){}},
 out(){try{localStorage.setItem('gbn_admin','null');sessionStorage.setItem('gbn_admin','null')}catch(e){}},
 async token(type,body){const r=await fetch(`${API}/auth/v1/token?grant_type=${type}`,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw Object.assign(new Error('auth'),{code:r.status});return r.json()},
 async call(path,opt={},again=true){
  const s=this.ses(),r=await fetch(`${API}/rest/v1/${path}`,{...opt,headers:{apikey:KEY,Authorization:'Bearer '+(s?s.access_token:KEY),'Content-Type':'application/json',...(opt.headers||{})}});
  if(r.status===401&&s&&again){try{const keep=!!load('gbn_admin',null);this.put(await this.token('refresh_token',{refresh_token:s.refresh_token}),keep)}catch(e){this.out();gate('الدخول انتهى. ادخل تاني.');throw new Error('signed out')}return this.call(path,opt,false)}
  if(!r.ok)throw new Error(r.status);const t=await r.text();return t?JSON.parse(t):null},
 catalog(){return this.call('store_data?id=eq.1&select=data,updated_at').then(r=>r&&r[0])},
 orders(){return this.call('orders?select=*&order=date.desc&limit=1000')},
 /* saves only if nobody else saved since we read */
 write(data,at){return this.call(`store_data?id=eq.1&updated_at=eq.${encodeURIComponent(at)}&select=updated_at`,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({data,updated_at:new Date().toISOString()})}).then(r=>r&&r[0]?r[0].updated_at:null)}
};
/* every catalogue change goes through here: it is applied to the newest copy, so two people can work at once */
async function save(label,fn,quiet){
 if(busy)return false;busy=true;const old=clone(D);
 try{
  if(DEMO){fn(D);past(old,label)}
  else{let done=false;for(let i=0;i<4&&!done;i++){const r=await db.catalog();if(!r)throw new Error('empty');const next=clone(r.data);fn(next);const at=await db.write(next,r.updated_at);if(at){past(r.data,label);D=next;AT=at;done=true}}if(!done)throw new Error('busy')}
  busy=false;draw();if(!quiet)toast(label,'تراجع',()=>undo(0));return true;
 }catch(e){busy=false;if(DEMO)D=old;if(e.message!=='signed out')toast('ماتحفظش. اتأكد من النت وجرب تاني.');return false}
}
function past(data,label){const h=load('gbn_admin_past',[]);h.unshift({t:Date.now(),label,data,demo:DEMO});let l=h.slice(0,12);while(l.length&&!store('gbn_admin_past',l))l=l.slice(0,-1)}
const pastList=()=>load('gbn_admin_past',[]).filter(x=>!!x.demo===DEMO);
async function undo(i){const h=pastList()[i];if(!h)return;const back=h.data;if(await save('رجعت النسخة اللي قبل: '+h.label,d=>{for(const k of Object.keys(d))if(!(k in back))d[k]=undefined;Object.assign(d,clone(back))},true))toast('رجعت زي ما كانت')}
async function patchOrders(ids,f,msg){
 try{if(!DEMO){const r=await db.call(`orders?id=in.(${encodeURIComponent(ids.map(i=>'"'+i.replace(/["\\]/g,'')+'"').join(','))})&select=id`,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(f)});if(!r||r.length!==ids.length)throw new Error('count')}
  O.forEach(o=>{if(ids.includes(o.id))Object.assign(o,f)});draw();toast(msg);return true}catch(e){if(e.message!=='signed out')toast('ماتحفظش. اتأكد من النت وجرب تاني.');return false}
}

/* ---------- small pieces ---------- */
let tt,tf;function toast(m,btn,fn){const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>${btn?`<button type="button">${esc(btn)}</button>`:''}`;tf=fn;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),btn?8000:3500)}
$('#toast').onclick=e=>{if(e.target.closest('button')){$('#toast').classList.remove('on');tf&&tf()}};
function ask(h,p,yes,cls=''){return new Promise(ok=>{const d=$('#ask');d.innerHTML=`<h2>${esc(h)}</h2><p>${esc(p)}</p><div><button class="b ${cls}" value="1" type="button">${esc(yes)}</button><button class="b" value="" type="button" autofocus>رجوع</button></div>`;let v=false;d.onclick=e=>{const b=e.target.closest('button');if(b){v=!!b.value;d.close()}};d.onclose=()=>ok(v);d.showModal()})}
let guard=null;function pane(title,body,foot=''){const d=$('#pane');d.innerHTML=`<div class="ph"><h2>${title}</h2><button class="ic" type="button" data-do="close" aria-label="إقفال">${X}</button></div><div class="pb">${body}</div>${foot?`<div class="pf">${foot}</div>`:''}`;guard=null;if(!d.open)d.showModal();$('.pb',d).scrollTop=0}
async function closePane(force){if(!force&&guard&&guard()&&!await ask('فيه تعديلات ماتحفظتش','لو قفلت دلوقتي هتضيع.','اقفل من غير حفظ','no'))return;guard=null;$('#pane').close();if(/\//.test(location.hash))history.replaceState(null,'',location.hash.split('/')[0]+'')}
$('#pane').addEventListener('cancel',e=>{e.preventDefault();closePane()});$('#pane').addEventListener('click',e=>{if(e.target===e.currentTarget)closePane()});
const head=(t,s,b='')=>`${DEMO?`<div class="demo"><span>بيانات تجريبية: الطلبات والعميلات دي مش حقيقية، ومفيش حاجة بتتحفظ.</span><a class="lnk" href="admin.html">دخول اللوحة الحقيقية</a></div>`:''}<div class="hd"><h1>${t}</h1>${b}${s?`<p>${s}</p>`:''}</div>`;
const opt=(l,v)=>l.map(([k,t])=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(t)}</option>`).join('');
const none=(t,b='')=>`<div class="none card">${t}${b?`<br>${b}`:''}</div>`;
const seg=(k,l)=>`<div class="seg" role="group">${l.map(([v,t])=>`<button type="button" data-do="seg" data-k="${k}" data-v="${v}" aria-pressed="${String(ui[k])===String(v)}">${t}</button>`).join('')}</div>`;

/* ---------- navigation ---------- */
const PAGES={home:['الرئيسية','<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'],orders:['الطلبات','<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>'],customers:['العميلات','<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5c2.2.8 3.5 2.8 3.5 5.5"/>'],bags:['الشنط','<path d="M4.5 9h15l1 11h-17zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>'],offers:['العروض والأطقم','<path d="M4 4h8l8 8-8 8-8-8z"/><path d="M8 8h.01"/>'],content:['كلام الموقع','<path d="M4 5h16M4 10h16M4 15h10M4 20h7"/>'],settings:['الإعدادات','<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>']};
const here=()=>{const [p,id]=decodeURIComponent(location.hash.slice(1)).split('/');return [PAGES[p]?p:'home',id]};
const fresh=()=>O.filter(o=>o.status==='جديد').length;
function nav(){const [p]=here(),n=fresh();$('#nav').innerHTML=Object.entries(PAGES).map(([k,[t,i]])=>`<a href="#${k}" ${k===p?'aria-current="page"':''}>${ico(i.replace(/(\.\d)00/g,'$1'))}${t}${k==='orders'&&n?`<b aria-label="${n} جديد">${n}</b>`:''}</a>`).join('');$('#topT').textContent=PAGES[p][0];document.title=(n?`(${n}) `:'')+PAGES[p][0]+' | لوحة Golden Bag';
 $('#live').innerHTML=n?`<span class="tag new">${n} جديد</span>`:'';
 $('#foot').innerHTML=`<button type="button" data-do="bell">${ico('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 21h4"/>'.replace('500','5'))}صوت الطلبات: ${load('gbn_bell',false)?'شغال':'مقفول'}</button><button type="button" data-do="theme">${ico('<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'.replace(/500/g,'5'))}${document.documentElement.dataset.theme==='dark'?'وضع النهار':'وضع الليل'}</button><a href="index.html" target="_blank" rel="noopener">${ico('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>')}فتح المتجر</a><button type="button" data-do="logout">${ico('<path d="M10 4H4v16h6M15 8l-4 4 4 4M11 12h9"/>')}خروج</button>`}
function draw(){if(!D)return;const [p]=here(),y=scrollY;nav();$('#main').innerHTML=V[p]();bar();scrollTo(0,y)}
addEventListener('hashchange',()=>{$('#side').classList.remove('on');sel.clear();draw();scrollTo(0,0);if(!here()[1]&&$('#pane').open)closePane();open_()});
function open_(){const [p,id]=here();if(!id)return;if(p==='orders'&&O.some(o=>o.id===id))order(id);if(p==='bags'&&bag(id))editBag(id);if(p==='customers')person(id)}

/* ---------- numbers ---------- */
const good=o=>!LOST.includes(o.status),sum=l=>l.reduce((s,o)=>s+Number(o.total||0),0);
function span(n){const e=day(Date.now()),s=new Date(e);s.setDate(s.getDate()-n+1);const p=new Date(s);p.setDate(p.getDate()-n);return {now:O.filter(o=>!n||new Date(o.date)>=s),was:n?O.filter(o=>new Date(o.date)>=p&&new Date(o.date)<s):null,s}}
const diff=(a,b)=>b==null?'':b===0?(a?'مفيش قبلها للمقارنة':'زي اللي قبلها'):a===b?'زي اللي قبلها':`<span class="${a>b?'up':'down'}"><bdi>${a>b?'+':'−'}${Math.abs(Math.round((a-b)/b*100))}%</bdi></span> عن اللي قبلها`;
function columns(l,n){
 const out=[],e=day(Date.now()),val=x=>ui.met==='n'?x.length:sum(x.filter(good));let first=l.length?day(l[l.length-1].date):e;
 if(n&&n<=30)for(let i=n-1;i>=0;i--){const d=new Date(e);d.setDate(d.getDate()-i);out.push([fd(d,{weekday:'short',day:'numeric',month:'short'}),val(l.filter(o=>+day(o.date)===+d))])}
 else if(n){for(let i=12;i>=0;i--){const b=new Date(e);b.setDate(b.getDate()-i*7+1);const a=new Date(b);a.setDate(a.getDate()-7);const z=new Date(b);z.setDate(z.getDate()-1);out.push([`${fd(a)} لحد ${fd(z)}`,val(l.filter(o=>new Date(o.date)>=a&&new Date(o.date)<b))])}}
 else{const m=new Date(first.getFullYear(),first.getMonth(),1);const min=new Date(e.getFullYear(),e.getMonth()-5,1);if(m>min)m.setTime(+min);for(;m<=e;m.setMonth(m.getMonth()+1)){const a=new Date(m),b=new Date(m.getFullYear(),m.getMonth()+1,1);out.push([fd(a,{month:'long',year:'numeric'}),val(l.filter(o=>new Date(o.date)>=a&&new Date(o.date)<b))])}}
 return out}
function chart(l,n){const c=columns(l,n),mx=Math.max(1,...c.map(x=>x[1])),step=ui.met==='n'?Math.max(1,Math.ceil(mx/4)):(()=>{const r=mx/4,p=10**Math.floor(Math.log10(r));return Math.ceil(r/p)*p})(),top=Math.ceil(mx/step)*step,f=v=>ui.met==='n'?ords(v):money(v);
 return `<div class="chart" role="img" aria-label="${c.filter(x=>x[1]).map(x=>`${x[0]}: ${f(x[1])}`).join('، ')||'مفيش طلبات'}">${[1,.5].map(k=>`<i style="bottom:calc((100% - 26px)*${k})"><span>${Number.isInteger(top*k)?num(top*k):''}</span></i>`).join('')}${c.map(([t,v])=>`<div class="col" tabindex="0" data-v="${v}" style="height:calc(100% - 0px)"><span style="height:calc((100%)*${v/top})"></span><em>${t}: ${v?f(v):'مفيش'}</em></div>`).join('')}</div><div class="xax" aria-hidden="true"><span>${c[0][0]}</span>${c.length>2?`<span>${c[Math.floor(c.length/2)][0]}</span>`:''}<span>${n?'النهارده':c[c.length-1][0]}</span></div>`}
function count(l,key){const m=new Map();l.forEach(o=>{const k=key(o);if(k)m.set(k,(m.get(k)||0)+1)});return [...m].sort((a,b)=>b[1]-a[1])}
const real=o=>(o.items||[]).filter(i=>i&&i.id!=='fee'&&i.id!=='disc');
const rank=l=>{const mx=l[0]?l[0][1]:1;return l.length?`<ul class="rank no">${l.slice(0,5).map(([k,n])=>`<li><span>${esc(k)}</span><b>${n}</b><div class="tr"><i style="width:${n/mx*100}%"></i></div></li>`).join('')}</ul>`:'<p class="mut">هيظهر هنا أول ما يبقى فيه طلبات.</p>'};
const visible=()=>D.products.filter(p=>!p.hidden);
const BST={noprice:['من غير سعر',p=>!p.price&&!p.hidden],low:['قربت تخلص',p=>!p.soldout&&p.stock!=null&&p.stock!==''&&p.stock<=2],sold:['خلصت',p=>p.soldout],sale:['عليها خصم',p=>p.old&&p.price&&p.old>p.price],feat:['مميزة',p=>p.featured],hid:['مخفية',p=>p.hidden],nodata:['ناقصها مقاس أو خامة',p=>!p.hidden&&(!p.size||!p.material)]};

const V={
home(){
 const n=+ui.range,{now,was}=span(n),g=now.filter(good),gw=was&&was.filter(good),del=now.filter(o=>o.status==='اتسلم'),wait=O.filter(o=>o.status==='جديد'),late=wait.filter(o=>Date.now()-new Date(o.date)>864e5);
 const todo=[[late.length,'طلبات جديدة عدى عليها أكتر من يوم','#orders','hot',()=>'new'],[O.filter(o=>good(o)&&o.status!=='جديد'&&!Number(o.total)).length,'طلبات مؤكدة من غير إجمالي','#orders','hot','zero'],...['noprice','low','nodata','hid'].map(k=>[D.products.filter(BST[k][1]).length,{noprice:'شنط من غير سعر',low:'شنط قربت تخلص',nodata:'شنط ناقصها مقاس أو خامة',hid:'شنط مخفية من المتجر'}[k],'#bags',k==='noprice'?'hot':'',k])].filter(x=>x[0]);
 const top=new Map();g.forEach(o=>real(o).forEach(i=>{const t=top.get(i.id)||{n:0,name:i.name,id:i.id};t.n+=Number(i.q)||1;top.set(i.id,t)}));const tops=[...top.values()].sort((a,b)=>b.n-a.n).slice(0,5);
 return head('الرئيسية','',seg('range',[[7,'7 أيام'],[30,'30 يوم'],[90,'3 شهور'],[0,'الكل']]))+
 `<div class="kpis"><a class="kpi ${wait.length?'hot':''}" href="#orders" data-do="goto" data-v="جديد"><span>مستنية رد</span><strong>${wait.length}</strong><small>${wait.length?'أقدمها '+ago(wait[wait.length-1].date):'كله اترد عليه'}</small></a><div class="kpi"><span>الطلبات</span><strong>${now.length}</strong><small>${diff(now.length,was&&was.length)}</small></div><div class="kpi"><span>قيمة الطلبات</span><strong>${num(sum(g))}</strong><small>${sum(g)||gw&&sum(gw)?diff(sum(g),gw&&sum(gw)):'جنيه، من غير الملغي'}</small></div><div class="kpi"><span>اتسلم</span><strong>${num(sum(del))}</strong><small>جنيه من ${ords(del.length)}</small></div></div>
 <div class="g"><section class="card"><header><h2>${ui.met==='n'?'عدد الطلبات':'قيمة الطلبات بالجنيه'}</h2>${seg('met',[['n','عدد'],['m','قيمة']])}</header>${now.length?chart(now,n):'<p class="none">مفيش طلبات في الفترة دي.</p>'}</section>
 <section class="card"><header><h2>محتاج متابعة</h2></header>${todo.length?`<ul class="todo">${todo.map(([c,t,h,k,f])=>`<li class="${k}"><a href="${h}" data-do="todo" data-v="${typeof f==='function'?f():f}"><b>${c}</b><span>${t}</span>${GO}</a></li>`).join('')}</ul>`:'<p class="mut">كله تمام.</p>'}</section>
 <section class="card"><header><h2>آخر الطلبات</h2><a class="lnk" href="#orders">كل الطلبات</a></header>${O.length?`<ul class="todo">${O.slice(0,6).map(o=>`<li><a href="#orders/${encodeURIComponent(o.id)}"><span>${esc(o.name)}<br><small class="mut">${esc(real(o).map(i=>i.name).join('، ')).slice(0,60)} · ${ago(o.date)}</small></span><span class="tag ${stc(o.status)}" style="margin-inline-start:auto">${esc(o.status)}</span></a></li>`).join('')}</ul>`:'<p class="mut">أول طلب من المتجر هيظهر هنا.</p>'}</section>
 <section class="card"><header><h2>الأكتر طلبًا</h2></header>${tops.length?`<ul class="rank">${tops.map(t=>{const p=bag(t.id);return `<li>${pimg(p&&p.img)}<span>${esc(p?p.name:t.name)}</span><b>${t.n}</b><div class="tr"><i style="width:${t.n/tops[0].n*100}%"></i></div></li>`}).join('')}</ul>`:'<p class="mut">هيظهر هنا أول ما يبقى فيه طلبات.</p>'}</section>
 <section class="card"><header><h2>الطلبات جاية منين</h2></header>${rank(count(now,o=>String(o.area||'').split(' - ')[0].trim()))}</section><section class="card"><header><h2>طريقة الطلب</h2></header>${rank(count(now,o=>o.source))}</section></div>`},

orders(){
 const q=norm(ui.oq),base=O.filter(o=>(!ui.osrc||o.source===ui.osrc)&&(!q||norm([o.id,o.name,o.area,o.addr,...real(o).map(i=>i.name)].join(' ')).includes(q)||(tel(q)&&tel(o.phone).includes(tel(q))))),l=base.filter(o=>!ui.ost||(ui.ost==='zero'?good(o)&&o.status!=='جديد'&&!Number(o.total):o.status===ui.ost)),src=[...new Set(O.map(o=>o.source).filter(Boolean))];
 return head('الطلبات','',`<button class="b" type="button" data-do="csvO">تنزيل Excel</button><button class="b main" type="button" data-do="newOrder">طلب جديد</button>`)+
 `<div class="flt"><input type="search" data-f="oq" value="${esc(ui.oq)}" placeholder="اسم، موبايل، رقم الطلب أو شنطة" aria-label="بحث في الطلبات">${src.length>1?`<select data-f="osrc" aria-label="مصدر الطلب">${opt([['','كل المصادر'],...src.map(s=>[s,s])],ui.osrc)}</select>`:''}</div>
 <div class="tabs" role="group" aria-label="حالة الطلب">${[['','الكل'],...ST.map(s=>[s,s]),...(ui.ost==='zero'?[['zero','من غير إجمالي']]:[])].map(([k,t])=>`<button type="button" data-do="ost" data-v="${esc(k)}" aria-pressed="${ui.ost===k}">${t}<b>${k==='zero'?l.length:base.filter(o=>!k||o.status===k).length}</b></button>`).join('')}</div>
 ${l.length?`<div class="tb cards ord"><table><thead><tr><th><span hidden>اختيار</span></th><th>الطلب</th><th>العميلة</th><th>الشنط</th><th>الإجمالي</th><th>الحالة</th></tr></thead><tbody>${l.slice(0,300).map(o=>`<tr data-do="order" data-id="${esc(o.id)}"><td class="c0"><input type="checkbox" data-sel="${esc(o.id)}" ${sel.has(o.id)?'checked':''} aria-label="اختيار طلب ${esc(o.name)}"></td><td class="c1"><a href="#orders/${encodeURIComponent(o.id)}"><bdi>${esc(o.id)}</bdi></a><small>${ago(o.date)}</small></td><td class="c2">${esc(o.name)}<small><bdi>${esc(tel(o.phone))}</bdi> · ${esc(o.area||'')}</small></td><td class="c3">${real(o).slice(0,2).map(i=>`${esc(i.name)}${i.q>1?` × ${esc(i.q)}`:''}`).join('<br>')}${real(o).length>2?`<small>و${bags(real(o).length-2)} كمان</small>`:''}</td><td class="c4 num">${Number(o.total)?money(o.total):'<span class="mut">لسه</span>'}</td><td class="c5"><span class="tag ${stc(o.status)}">${esc(o.status)}</span></td></tr>`).join('')}</tbody></table></div>${l.length>300?`<p class="mut">ظاهر أحدث 300 من ${l.length}. البحث بيدور في الكل.</p>`:''}`:none(O.length?'مفيش طلبات بالبحث ده.':'لسه مفيش طلبات. طلبات المتجر بتوصل هنا لوحدها، وطلبات واتساب وإنستجرام تتضاف من زرار «طلب جديد».',O.length?'<button class="b" type="button" data-do="clearO">كل الطلبات</button>':'')}`},

customers(){
 const all=people(),q=norm(ui.cq),l=all.filter(c=>(!ui.crep||c.n>1)&&(!q||norm(c.name+' '+c.area).includes(q)||(tel(q)&&c.tel.includes(tel(q)))));
 return head('العميلات',all.length?`${num(all.length)} رقم موبايل، منهم ${num(all.filter(c=>c.n>1).length)} طلبوا أكتر من مرة.`:'',`<button class="b" type="button" data-do="csvC">تنزيل Excel</button>`)+
 `<div class="flt"><input type="search" data-f="cq" value="${esc(ui.cq)}" placeholder="اسم، موبايل أو منطقة" aria-label="بحث في العميلات"><label class="ck"><input type="checkbox" data-f="crep" ${ui.crep?'checked':''}> طلبوا أكتر من مرة</label></div>
 ${l.length?`<div class="tb cards cus"><table><thead><tr><th>العميلة</th><th>الموبايل</th><th>الطلبات</th><th>القيمة</th><th></th></tr></thead><tbody>${l.slice(0,300).map(c=>`<tr data-do="person" data-id="${esc(c.tel)}"><td class="c1"><a href="#customers/${esc(c.tel)}">${esc(c.name)}</a><small>${esc(c.area)}</small></td><td class="c2"><bdi>${esc(c.tel)}</bdi><small>آخر طلب ${ago(c.last)}</small></td><td class="c3">${ords(c.n)}</td><td class="c4 num">${c.sum?money(c.sum):'<span class="mut">لسه</span>'}</td><td class="c5"><a class="b" target="_blank" rel="noopener" href="${wa(c.tel,`أهلًا ${c.name}، معاكي Golden Bag.`)}">واتساب</a></td></tr>`).join('')}</tbody></table></div>`:none(all.length?'مفيش حد بالبحث ده.':'القايمة بتتعمل لوحدها من الطلبات.')}`},

bags(){
 const q=norm(ui.bq),l=D.products.filter(p=>(!q||norm([p.name,p.en,LOOK[p.id]&&LOOK[p.id].en,p.code,p.colors].join(' ')).includes(q))&&(!ui.bcat||p.cat===ui.bcat)&&(!ui.bst||BST[ui.bst][1](p)||E[p.id])),v=(p,k)=>E[p.id]&&k in E[p.id]?E[p.id][k]:p[k],f=(p,k,t,c)=>`<input class="${c||''} ${E[p.id]&&k in E[p.id]?'ch':''}" inputmode="numeric" data-e="${k}" data-id="${esc(p.id)}" value="${esc(v(p,k)??'')}" placeholder="${t}" aria-label="${{price:'سعر',old:'السعر قبل الخصم',stock:'المتاح من'}[k]} ${esc(p.name)}">`;
 return head('الشنط',`${bags(visible().length)} ظاهرة في المتجر. السعر والكمية يتكتبوا هنا على طول، ويتحفظوا مرة واحدة.`,`<button class="b" type="button" data-do="sort">ترتيب العرض</button><button class="b main" type="button" data-do="newBag">شنطة جديدة</button>`)+
 `<div class="flt"><input type="search" data-f="bq" value="${esc(ui.bq)}" placeholder="اسم، لون أو كود" aria-label="بحث في الشنط"><select data-f="bcat" aria-label="النوع">${opt([['','كل الأنواع'],...Object.entries(CATS)],ui.bcat)}</select></div>
 <div class="tabs" role="group" aria-label="تصفية"><button type="button" data-do="bst" data-v="" aria-pressed="${!ui.bst}">الكل<b>${D.products.length}</b></button>${Object.entries(BST).map(([k,[t,g]])=>{const n=D.products.filter(g).length;return n||ui.bst===k?`<button type="button" data-do="bst" data-v="${k}" aria-pressed="${ui.bst===k}">${t}<b>${n}</b></button>`:''}).join('')}</div>
 ${l.length?`<div class="tb cards" id="bags"><table><thead><tr><th><input type="checkbox" data-do="all" aria-label="اختيار الكل" ${l.every(p=>sel.has(p.id))?'checked':''}></th><th></th><th>الشنطة</th><th>السعر</th><th>قبل الخصم</th><th>المتاح</th><th>في المتجر</th></tr></thead><tbody>${l.map(p=>`<tr><td class="c0"><input type="checkbox" data-sel="${esc(p.id)}" ${sel.has(p.id)?'checked':''} aria-label="اختيار ${esc(p.name)}"></td><td class="c1">${pimg(p.img)}</td><td class="nm"><button type="button" data-do="bag" data-id="${esc(p.id)}">${esc(p.name)}</button><small>${esc(CATS[p.cat]||'')}${p.code?` · كود ${esc(p.code)}`:''}</small></td><td class="c3">${f(p,'price','بدون')}</td><td class="c4">${f(p,'old','')}</td><td class="c5">${f(p,'stock','','st')}</td><td class="c6"><span class="tg"><button type="button" class="x" data-do="flip" data-k="hidden" data-id="${esc(p.id)}" aria-pressed="${!!p.hidden}">${p.hidden?'مخفية':'ظاهرة'}</button><button type="button" class="x" data-do="flip" data-k="soldout" data-id="${esc(p.id)}" aria-pressed="${!!p.soldout}">خلصت</button><button type="button" data-do="flip" data-k="featured" data-id="${esc(p.id)}" aria-pressed="${!!p.featured}">مميزة</button></span></td></tr>`).join('')}</tbody></table></div>`:none('مفيش شنط بالبحث ده.','<button class="b" type="button" data-do="clearB">كل الشنط</button>')}`},

offers(){
 const isO=ui.off==='offers',l=D[ui.off]||[],seed=new Set(SEED.offers.map(o=>o.title+o.text));
 return head('العروض والأطقم','',`${seg('off',[['offers','العروض'],['bundles','الأطقم']])}<button class="b main" type="button" data-do="item" data-id="">${isO?'عرض جديد':'طقم جديد'}</button>`)+
 (l.length?`<div class="two">${l.map(x=>`<article class="item ${x.active?'':'off'}"><img src="${esc(pic(x.img).s.replace('-cut-s',''))}" alt=""><div><h2>${esc(x.title)}</h2><p>${esc(isO?x.text:x.items)}</p>${isO?'':`<p><b>${x.price?money(x.price):'من غير سعر'}</b>${x.old?` <s>${money(x.old)}</s>`:''}</p>`}${isO&&x.active&&seed.has(x.title+x.text)?'<p class="warn">عرض قديم. مش بيظهر في المتجر الجديد غير لما كلامه يتعدل.</p>':''}<div class="ac"><button class="b" type="button" data-do="item" data-id="${esc(x.id)}">تعديل</button><button class="b" type="button" data-do="itemOn" data-id="${esc(x.id)}">${x.active?'إخفاء':'إظهار'}</button></div></div></article>`).join('')}</div>`:none(isO?'مفيش عروض. خصم على شنط معينة بيتعمل من صفحة الشنط: اختيار الشنط، بعدها نسبة الخصم.':'مفيش أطقم.'))},

content(){
 const s=D.settings,ch=JSON.stringify(D.announcements)!==JSON.stringify(SEED.announcements),t=(k,l,ph,a='')=>`<label ${a}>${l}<input name="${k}" value="${esc(s[k]||'')}" placeholder="${esc(ph)}" ${/En$/.test(k)?'dir="ltr"':''}></label>`;
 return head('كلام الموقع','الخانة الفاضية بتسيب كلام التصميم زي ما هو.')+
 `<form id="words" class="card"><div class="fm"><h2 class="all">أول الصفحة الرئيسية</h2>${t('titleAr','العنوان','شنطة تليق على لبسك')}${t('titleEn','العنوان بالإنجليزي','A bag to match your outfit')}${t('textAr','السطر اللي تحته','اختاري لون لبسك، وشوفي الشنط عليه.')}${t('textEn','السطر بالإنجليزي','Pick a colour and see the bags on it.')}<h3>الشريط الأسود فوق</h3><label>سطر لكل جملة، لحد 3<textarea name="note" rows="3">${esc((D.announcements||[]).join('\n'))}</textarea></label><label>بالإنجليزي<textarea name="noteEn" rows="3" dir="ltr" placeholder="Delivery to your door">${esc((s.noteEn||[]).join('\n'))}</textarea></label></div><p class="mut sm" style="margin-block:10px">الشريط العربي بيظهر في المتجر القديم كمان.</p><button class="b main">حفظ الكلام</button></form>
 <section class="card" style="margin-top:16px"><header><h2>رسايل العميلات</h2><label class="b">إضافة صورة رسالة<input type="file" accept="image/*" data-up="review" hidden></label></header><p class="mut sm" style="margin-bottom:12px">قبل الرفع: الاسم والرقم يتغطوا في الصورة.</p>${(D.reviews||[]).length?`<div class="shots">${D.reviews.map((r,i)=>`<figure><img src="${esc(pic(r).s)}" alt="رسالة عميلة ${i+1}" loading="lazy"><button class="b no" type="button" data-do="delReview" data-id="${i}">حذف</button></figure>`).join('')}</div>`:'<p class="mut">مفيش رسايل.</p>'}</section>`},

settings(){
 const s=D.settings,t=(k,l,x='')=>`<label>${l}<input name="${k}" value="${esc(s[k]??'')}" ${x}></label>`,h=pastList(),size=JSON.stringify(D).length;
 return head('الإعدادات','')+`<form id="set" class="card"><div class="fm"><h2 class="all">التواصل والتوصيل</h2>${t('whatsapp','رقم واتساب الطلبات، بكود مصر 20','dir="ltr" inputmode="tel" required')}${t('instagram','حساب إنستجرام','dir="ltr"')}${t('address','العنوان')}${t('deliveryText','جملة التوصيل')}${t('feeCairoGiza','مصاريف القاهرة والجيزة','inputmode="numeric" placeholder="فاضي: يتأكد على واتساب"')}${t('feeOther','مصاريف باقي المحافظات','inputmode="numeric" placeholder="فاضي: يتأكد على واتساب"')}</div><p style="margin-top:14px"><button class="b main">حفظ الإعدادات</button></p></form>
 <div class="g"><section class="card"><header><h2>آخر التعديلات</h2></header>${h.length?`<ul class="todo">${h.map((x,i)=>`<li><span style="padding-block:9px">${esc(x.label)}<br><small class="mut">${ago(x.t)}</small></span><button class="b" style="margin-inline-start:auto" type="button" data-do="undo" data-id="${i}">رجوع لقبلها</button></li>`).join('')}</ul>`:'<p class="mut">كل تعديل من الجهاز ده هيتسجل هنا، ويترجع فيه.</p>'}</section>
 <section class="card"><header><h2>نسخة احتياطية</h2></header><p class="mut sm">الشنط والعروض والإعدادات والطلبات في ملف واحد. الملف فيه أرقام عميلات، فيتحفظ في مكان أمان.</p><p style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px"><button class="b" type="button" data-do="backup">تنزيل نسخة</button><label class="b">استرجاع الشنط من نسخة<input type="file" accept=".json,application/json" data-up="restore" hidden></label></p>${size>15e5?`<p class="warn" style="margin-top:12px">الصور المرفوعة وصلت ${(size/1e6).toFixed(1)} ميجا، وده بيبطأ فتح المتجر.</p>`:''}</section></div>`}
};

/* ---------- customers ---------- */
function people(){const m=new Map();O.forEach(o=>{const t=tel(o.phone);if(!t)return;const c=m.get(t)||{tel:t,name:o.name,area:o.area||'',last:o.date,n:0,sum:0,l:[]};c.n++;if(good(o))c.sum+=Number(o.total)||0;c.l.push(o);m.set(t,c)});return [...m.values()].sort((a,b)=>new Date(b.last)-new Date(a.last))}
function person(t){const c=people().find(x=>x.tel===t);if(!c)return;const a=c.l.find(o=>o.addr);
 pane(esc(c.name),`<div><p><bdi>${esc(c.tel)}</bdi> · ${esc(c.area)}</p>${a?`<p class="mut">${esc(a.addr)}</p>`:''}<p>${ords(c.n)}${c.sum?`، قيمتهم ${money(c.sum)}`:''}</p></div><ul class="todo">${c.l.map(o=>`<li><a href="#orders/${encodeURIComponent(o.id)}"><span>${esc(real(o).map(i=>i.name).join('، '))}<br><small class="mut">${ago(o.date)}${Number(o.total)?' · '+money(o.total):''}</small></span><span class="tag ${stc(o.status)}" style="margin-inline-start:auto">${esc(o.status)}</span></a></li>`).join('')}</ul>`,`<a class="b wa main" target="_blank" rel="noopener" href="${wa(c.tel,`أهلًا ${c.name}، معاكي Golden Bag.`)}">رسالة على واتساب</a><a class="b" href="tel:${esc(c.tel)}">اتصال</a>`)}

/* ---------- one order ---------- */
let cur=null;
const lineSum=o=>real(o).reduce((s,i)=>s+(Number(i.price)||0)*(Number(i.q)||1),0),xtra=(o,id)=>{const i=(o.items||[]).find(x=>x.id===id);return i?Math.abs(Number(i.price)||0):0};
function order(id){const o=O.find(x=>x.id===id);if(!o)return;cur={is:'old',o:clone(o)};orderPane()}
function newOrder(){cur={is:'new',o:{id:'GB'+Date.now().toString().slice(-8),date:new Date().toISOString(),name:'',phone:'',area:'',addr:'',pay:PAY[0],note:'',items:[],total:0,status:'مؤكد',source:'واتساب'}};orderPane()}
function calc(){const o=cur.o;const t=Math.max(0,lineSum(o)+(cur.fee??xtra(o,'fee'))-(cur.disc??xtra(o,'disc')));const e=$('#oTot');if(e)e.textContent=t?money(t):'لسه';return t}
function orderPane(){
 const o=cur.o,isN=cur.is==='new';cur.fee=cur.fee??xtra(o,'fee');cur.disc=cur.disc??xtra(o,'disc');cur.was=cur.was??JSON.stringify([o,cur.fee,cur.disc]);
 const y=$('#pane').open?$('.pb').scrollTop:0,F=(k,l,x='')=>`<label ${/all/.test(x)?'class="all"':''}>${l}<input data-o="${k}" value="${esc(o[k]||'')}" ${x.replace('all','')}></label>`;
 pane(isN?'طلب جديد':`طلب <bdi>${esc(o.id)}</bdi>`,`${isN?'':`<div><p class="mut sm" style="margin-bottom:8px">${fd(o.date,{weekday:'long',day:'numeric',month:'long'})}، ${ft(o.date)}${o.source?` · ${esc(o.source)}`:''}</p><div class="sts" role="group" aria-label="حالة الطلب">${ST.map(s=>`<button type="button" data-do="setSt" data-v="${esc(s)}" aria-pressed="${o.status===s}">${s}</button>`).join('')}</div></div>
 <div style="display:flex;flex-wrap:wrap;gap:8px"><a class="b wa" target="_blank" rel="noopener" data-msg="1" href="#">${{'جديد':'تأكيد الطلب على واتساب','مؤكد':'تأكيد الطلب على واتساب','بيتجهز':'رسالة: طلبك بيتجهز','اتشحن':'رسالة: طلبك في الطريق','اتسلم':'رسالة شكر'}[o.status]||'رسالة على واتساب'}</a><a class="b" href="tel:${esc(tel(o.phone))}">اتصال</a><button class="b" type="button" data-do="print">طباعة</button></div>`}
 <section>${real(o).map(i=>{const p=bag(i.id),n=o.items.indexOf(i);return `<div class="li">${pimg(p&&p.img)}<div>${esc(i.name)}<div class="q"><button type="button" data-do="q" data-n="${n}" data-v="-1" aria-label="أقل">−</button><output>${esc(i.q||1)}</output><button type="button" data-do="q" data-n="${n}" data-v="1" aria-label="أكتر">+</button><button type="button" class="rm" data-do="rm" data-n="${n}">شيل</button></div></div><label>سعر الواحدة<input inputmode="numeric" data-p="${n}" value="${esc(i.price||'')}" placeholder="لسه"></label></div>`}).join('')||'<p class="mut">مفيش شنط في الطلب لسه.</p>'}
 <label style="margin-top:8px">إضافة شنطة<select data-add>${opt([['','اختيار'],...D.products.map(p=>[p.id,p.name+(p.price?` (${num(p.price)})`:'')]),...(D.bundles||[]).map(b=>['bundle:'+b.id,'طقم: '+b.title])],'')}</select></label></section>
 <div class="fm"><label>مصاريف التوصيل<input inputmode="numeric" data-x="fee" value="${cur.fee||''}" placeholder="0"></label><label>خصم<input inputmode="numeric" data-x="disc" value="${cur.disc||''}" placeholder="0"></label></div>
 <div class="sum"><span>الإجمالي</span><b id="oTot"></b></div>
 <div class="fm">${F('name','اسم العميلة','maxlength="80"')}${F('phone','الموبايل','dir="ltr" inputmode="tel" maxlength="20"')}${F('area','المحافظة والمنطقة','maxlength="120"')}<label>الدفع<select data-o="pay">${opt([...new Set([...PAY,o.pay].filter(Boolean))].map(x=>[x,x]),o.pay)}</select></label>${F('addr','العنوان','all maxlength="300"')}<label class="all">ملاحظات<textarea data-o="note" rows="2" maxlength="500">${esc(o.note||'')}</textarea></label>${isN?`<label>المصدر<select data-o="source">${opt(SRC.map(x=>[x,x]),o.source)}</select></label>`:''}</div>`,
 `<button class="b main" type="button" data-do="saveO">${isN?'تسجيل الطلب':'حفظ التعديلات'}</button>`);
 $('.pb').scrollTop=y;calc();msg();guard=()=>JSON.stringify([cur.o,cur.fee,cur.disc])!==cur.was}
function msg(){const a=$('[data-msg]');if(!a)return;const o=cur.o,t=calc(),l=real(o).map(i=>`• ${i.name}${i.q>1?` × ${i.q}`:''}${i.price?`: ${money(i.price*(i.q||1))}`:''}`).join('\n'),n=o.name,b={'بيتجهز':`أهلًا ${n}، طلبك رقم ${o.id} من Golden Bag بيتجهز دلوقتي. هنبعتلك أول ما يخرج.`,'اتشحن':`أهلًا ${n}، طلبك رقم ${o.id} من Golden Bag خرج وفي الطريق ليكي.${t?`\nالإجمالي: ${money(t)}، ${o.pay||''}`:''}`,'اتسلم':`أهلًا ${n}، يارب الشنطة تكون عجبتك. لو حابة تبعتيلنا رأيك أو صورة، هنفرح جدًا.`}[o.status]||(LOST.includes(o.status)?`أهلًا ${n}، بخصوص طلبك رقم ${o.id} من Golden Bag.`:`أهلًا ${n}، معاكي Golden Bag بخصوص طلبك رقم ${o.id}:\n${l}${cur.fee?`\nالتوصيل: ${money(cur.fee)}`:''}${cur.disc?`\nخصم: ${money(cur.disc)}`:''}${t?`\nالإجمالي: ${money(t)}`:''}${o.addr?`\nالعنوان: ${[o.area,o.addr].filter(Boolean).join('، ')}`:''}\nنأكد الطلب؟`);a.href=wa(o.phone,b)}
async function saveOrder(){
 const o=cur.o,isN=cur.is==='new';o.name=String(o.name||'').trim();if(!o.name)return toast('ناقص اسم العميلة');if(tel(o.phone).length<8)return toast('رقم الموبايل مش كامل');if(!real(o).length)return toast('ناقص اختيار شنطة');
 const items=real(o).slice(0,28).map(i=>({...i,q:Number(i.q)||1}));if(cur.fee)items.push({id:'fee',name:'التوصيل',q:1,price:cur.fee});if(cur.disc)items.push({id:'disc',name:'خصم',q:1,price:-cur.disc});
 const f={name:o.name,phone:tel(o.phone),area:o.area||'',addr:o.addr||'',pay:o.pay||'',note:o.note||'',items,total:calc()},b=$('[data-do=saveO]');b.disabled=true;let ok;
 if(isN){const row={...f,id:o.id,date:o.date,status:o.status,source:o.source};try{if(!DEMO)await db.call('orders',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(row)});O.unshift(row);known&&known.add(row.id);ok=true;draw();toast('الطلب اتسجل')}catch(e){toast('ماتسجلش. اتأكد من النت وجرب تاني.')}}
 else ok=await patchOrders([o.id],f,'التعديلات اتحفظت');
 if(ok)closePane(true);else b.disabled=false}
function slip(){const o=cur.o;$('#slip').innerHTML=`<h1>Golden Bag</h1><p>طلب <bdi>${esc(o.id)}</bdi> · ${fd(o.date,{day:'numeric',month:'long',year:'numeric'})}</p><p><b>${esc(o.name)}</b> · <bdi>${esc(tel(o.phone))}</bdi><br>${esc([o.area,o.addr].filter(Boolean).join('، '))}</p><table><tr><th>الشنطة</th><th>العدد</th><th>السعر</th></tr>${real(o).map(i=>`<tr><td>${esc(i.name)}</td><td>${esc(i.q||1)}</td><td>${i.price?money(i.price*(i.q||1)):''}</td></tr>`).join('')}${cur.fee?`<tr><td>التوصيل</td><td></td><td>${money(cur.fee)}</td></tr>`:''}${cur.disc?`<tr><td>خصم</td><td></td><td>${money(cur.disc)}</td></tr>`:''}</table><p><b>الإجمالي: ${calc()?money(calc()):''}</b> · ${esc(o.pay||'')}</p>${o.note?`<p>${esc(o.note)}</p>`:''}<p>${esc(D.settings.address)} · <bdi>0${esc(String(D.settings.whatsapp).slice(2))}</bdi></p>`;print()}

/* ---------- one bag ---------- */
let eb=null;
function editBag(id){const p=bag(id);eb={isNew:!p,p:p?clone(p):{id:'n'+Date.now(),name:'',cat:ui.bcat||'handbag',price:null,old:null,badge:'new',desc:'',img:'',featured:false,soldout:false}};bagPane()}
const tones=p=>p.tone&&p.tone.length?p.tone:LOOK[p.id]&&SEED.products.some(s=>s.id===p.id&&s.img===p.img)?LOOK[p.id].c:[];
function bagPane(){
 const p=eb.p,l=LOOK[p.id]||{},I=(k,t,x='')=>`<label ${/all/.test(x)?'class="all"':''}>${t}<input data-b="${k}" value="${esc(p[k]??'')}" ${x.replace('all','')}></label>`,y=$('#pane').open?$('.pb').scrollTop:0,pc=pic(p.img);eb.was=eb.was??JSON.stringify(p);
 pane(eb.isNew?'شنطة جديدة':esc(p.name),`<div class="pic"><img src="${esc(pc.s.replace('-cut-s',''))}" alt=""><div><label class="b">${p.img?'تغيير الصورة':'اختيار صورة'}<input type="file" accept="image/*" data-up="bag" hidden></label><p class="mut sm" style="margin-top:8px">أحسن صورة: الشنطة لوحدها على خلفية فاتحة، بالطول.</p>${eb.warn?`<p class="warn">${eb.warn}</p>`:''}</div></div>
 <div class="fm">${I('name','اسم الشنطة','all maxlength="90"')}${I('en','الاسم بالإنجليزي',`all dir="ltr" placeholder="${esc(l.en||'')}"`)}<label>النوع<select data-b="cat">${opt(Object.entries(CATS),p.cat)}</select></label><label>العلامة<select data-b="badge">${opt(Object.entries(BADGES),p.badge||'')}</select></label>
 ${I('price','السعر','inputmode="numeric" data-n="1" placeholder="فاضي: السعر على واتساب"')}${I('old','السعر قبل الخصم','inputmode="numeric" data-n="1"')}<p class="all mut sm" id="off"></p>
 <div class="all"><span class="mut sm">لون الشنطة، الأساسي الأول. بيه الشنطة بتطلع مع لون اللبس المناسب.</span><div class="tones" style="margin-top:6px">${Object.entries(COL).map(([k,c])=>`<button type="button" data-do="tone" data-v="${k}" aria-pressed="${tones(p).includes(k)}"><i style="background:${c[2]}"></i>${c[0]}</button>`).join('')}</div></div>
 <h3>التفاصيل</h3>${I('size','المقاس','placeholder="28 × 16 سم"')}${I('material','الخامة')}${I('colors','الألوان المتاحة')}${I('code','الكود','dir="ltr"')}${I('stock','المتاح','inputmode="numeric" data-n="1" placeholder="فاضي: من غير متابعة"')}<label class="all">الوصف<textarea data-b="desc" rows="3">${esc(p.desc||'')}</textarea></label><label class="all">الوصف بالإنجليزي<textarea data-b="descEn" rows="2" dir="ltr" placeholder="${esc(l.dEn||'')}">${esc(p.descEn||'')}</textarea></label></div>
 <div>${[['featured','مميزة: تظهر في الأول'],['soldout','خلصت'],['hidden','مخفية من المتجر']].map(([k,t])=>`<label class="ck"><input type="checkbox" data-b="${k}" ${p[k]?'checked':''}> ${t}</label>`).join('')}</div>`,
 `<button class="b main" type="button" data-do="saveB">${eb.isNew?'إضافة الشنطة':'حفظ'}</button>${eb.isNew?'':`<button class="b" type="button" data-do="dupB">نسخة منها</button><button class="b no" type="button" data-do="delB">حذف</button>`}`);
 $('.pb').scrollTop=y;off();guard=()=>JSON.stringify(eb.p)!==eb.was}
function off(){const p=eb.p,e=$('#off');if(e)e.textContent=p.old&&p.price?p.old>p.price?`خصم ${Math.round((1-p.price/p.old)*100)}%، يوفر ${money(p.old-p.price)}.`:'السعر قبل الخصم لازم يكون أكبر من السعر، وإلا مش هيظهر.':''}
async function saveBag(){const p=eb.p,isN=eb.isNew;p.name=String(p.name||'').trim();if(!p.name)return toast('ناقص اسم الشنطة');if(!p.img)return toast('ناقص صورة الشنطة');const b=$('[data-do=saveB]');b.disabled=true;
 const ok=await save(isN?`اتضافت: ${p.name}`:`اتعدلت: ${p.name}`,d=>{const x=d.products.find(y=>y.id===p.id);if(x)Object.assign(x,p);else d.products.unshift(p)});if(ok)closePane(true);else b.disabled=false}
function photo(file,max,ok){const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{const s=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);let r=c.toDataURL('image/webp',.82);if(!r.startsWith('data:image/webp'))r=c.toDataURL('image/jpeg',.82);URL.revokeObjectURL(u);ok(r,i.width,i.height)};i.onerror=()=>toast('الصورة دي مش بتفتح. جرب صورة JPG.');i.src=u}

/* ---------- offers and sets ---------- */
let it=null;
function item(id){const k=ui.off,isO=k==='offers',x=(D[k]||[]).find(y=>y.id===id);it={k,isNew:!x,x:x?clone(x):{id:k[0]+Date.now(),title:'',[isO?'text':'items']:'',img:'',active:true,...(isO?{}:{price:null,old:null})}};itemPane()}
function itemPane(){const {k,x,isNew}=it,isO=k==='offers';it.was=it.was??JSON.stringify(x);pane(isNew?(isO?'عرض جديد':'طقم جديد'):esc(x.title),`<div class="pic"><img src="${esc(pic(x.img).s.replace('-cut-s',''))}" alt=""><div><label class="b">صورة من الجهاز<input type="file" accept="image/*" data-up="item" hidden></label><label style="margin-top:10px">أو صورة شنطة<select data-i="img">${opt([['','اختيار'],...D.products.filter(p=>!/^data:/.test(p.img)).map(p=>[p.img,p.name])],x.img)}</select></label></div></div>
 <div class="fm"><label class="all">العنوان<input data-i="title" value="${esc(x.title)}" maxlength="80"></label><label class="all">${isO?'تفاصيل العرض':'الطقم فيه إيه'}<textarea data-i="${isO?'text':'items'}" rows="3">${esc(isO?x.text:x.items)}</textarea></label>${isO?'':`<label>سعر الطقم<input data-i="price" data-n="1" inputmode="numeric" value="${x.price??''}"></label><label>قبل الخصم<input data-i="old" data-n="1" inputmode="numeric" value="${x.old??''}"></label>`}</div><label class="ck"><input type="checkbox" data-i="active" ${x.active?'checked':''}> ظاهر في المتجر</label>`,`<button class="b main" type="button" data-do="saveI">حفظ</button>${isNew?'':'<button class="b no" type="button" data-do="delI">حذف</button>'}`);guard=()=>JSON.stringify(it.x)!==it.was}

/* ---------- order of bags in the shop ---------- */
function sortPane(){const l=D.products;pane('ترتيب العرض',`<p class="mut">المميزة بتظهر الأول، وبعدها الترتيب ده.</p><ul class="todo">${l.map((p,i)=>`<li>${pimg(p.img)}<span style="flex:1">${esc(p.name)}</span><button class="b" type="button" data-do="mv" data-id="${esc(p.id)}" data-v="top" ${i?'':'disabled'}>للأول</button><button class="ic" type="button" data-do="mv" data-id="${esc(p.id)}" data-v="-1" aria-label="${esc(p.name)} لفوق" ${i?'':'disabled'}>${ico('<path d="M6 14l6-6 6 6"/>')}</button></li>`).join('')}</ul>`)}

/* ---------- bottom bar: unsaved prices, or actions on what is ticked ---------- */
function bar(){const [p]=here(),b=$('#bar'),n=Object.keys(E).length;sel.forEach(i=>{if(!(p==='orders'?O.some(o=>o.id===i):bag(i)))sel.delete(i)});
 if(p==='bags'&&n)b.innerHTML=`<b>${bags(n)} اتعدلت ولسه ماتحفظتش</b><button class="b main" type="button" data-do="saveE">حفظ الكل</button><button class="b" type="button" data-do="dropE">تراجع</button>`;
 else if(p==='bags'&&sel.size)b.innerHTML=`<b>${bags(sel.size)}</b><input id="pct" inputmode="numeric" placeholder="خصم %" aria-label="نسبة الخصم"><button class="b main" type="button" data-do="pct">خصم</button><button class="b" type="button" data-do="nopct">شيل الخصم</button><button class="b" type="button" data-do="many" data-k="hidden" data-v="1">إخفاء</button><button class="b" type="button" data-do="many" data-k="hidden" data-v="">إظهار</button><button class="b" type="button" data-do="many" data-k="soldout" data-v="1">خلصت</button><button class="b" type="button" data-do="many" data-k="soldout" data-v="">رجعت</button><button class="b" type="button" data-do="unsel" aria-label="إلغاء الاختيار">إلغاء</button>`;
 else if(p==='orders'&&sel.size)b.innerHTML=`<b>${ords(sel.size)}</b>${ST.slice(1,5).map(s=>`<button class="b" type="button" data-do="manySt" data-v="${s}">${s}</button>`).join('')}<button class="b" type="button" data-do="unsel">إلغاء</button>`;
 else{b.hidden=true;return}b.hidden=false}

/* ---------- files ---------- */
function down(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const cell=v=>{v=String(v==null?'':v);if(/^[=+\-@\t]/.test(v)&&!/^-?\d+$/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'},phoneCell=p=>`"=""${tel(p)}"""`;
const csv=(name,h,rows)=>down(name+'-'+new Date().toLocaleDateString('en-CA')+'.csv','\ufeff'+[h.map(cell).join(','),...rows.map(r=>r.join(','))].join('\r\n'),'text/csv');

/* ---------- actions ---------- */
const flipT={hidden:['اتخفت','رجعت تظهر'],soldout:['اتعلمت خلصت','رجعت متاحة'],featured:['بقت مميزة','مابقتش مميزة']};
const A={
 menu(){const o=$('#side').classList.toggle('on');$('[data-do=menu]').setAttribute('aria-expanded',o)},
 close:()=>closePane(),seg(b){ui[b.dataset.k]=b.dataset.v;draw()},
 goto(b){ui.ost=b.dataset.v;ui.oq='';ui.osrc=''},todo(b){const v=b.dataset.v;if(b.getAttribute('href')==='#orders'){ui.ost=v==='new'?'جديد':v;ui.oq='';ui.osrc=''}else{ui.bst=v;ui.bq='';ui.bcat=''}},
 ost(b){ui.ost=b.dataset.v;sel.clear();draw()},bst(b){ui.bst=b.dataset.v;draw()},clearO(){ui.ost=ui.oq=ui.osrc='';draw()},clearB(){ui.bst=ui.bq=ui.bcat='';draw()},
 theme(){const d=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=d;store('gbn_theme',d);nav()},
 bell(){const v=!load('gbn_bell',false);store('gbn_bell',v);nav();if(v)ding();toast(v?'هيرن مع كل طلب جديد طول ما اللوحة مفتوحة':'الصوت اتقفل')},
 async logout(){if(DEMO){location.href='admin.html';return}try{await fetch(API+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+(db.ses()||{}).access_token}})}catch(e){}db.out();store('gbn_admin_past',[]);location.replace('admin.html')},
 order(b,e){if(e.target.closest('input,a'))return;location.hash='orders/'+encodeURIComponent(b.dataset.id)},person(b,e){if(e.target.closest('a'))return;location.hash='customers/'+b.dataset.id},bag(b){editBag(b.dataset.id)},
 newOrder,newBag(){editBag('')},print:slip,saveO:saveOrder,
 async setSt(b){const s=b.dataset.v,o=cur.o;if(o.status===s)return;if(s==='ملغي'&&!await ask('إلغاء الطلب؟','الطلب هيفضل في القايمة ومش هيتحسب في المبيعات.','إلغاء الطلب','no'))return;const w=o.status;if(await patchOrders([o.id],{status:s},'الحالة: '+s)){o.status=s;const v=JSON.parse(cur.was);v[0].status=s;cur.was=JSON.stringify(v);orderPane()}else o.status=w},
 q(b){const i=cur.o.items[b.dataset.n];i.q=Math.min(99,Math.max(1,(Number(i.q)||1)+Number(b.dataset.v)));orderPane()},rm(b){cur.o.items=cur.o.items.filter((x,n)=>n!==Number(b.dataset.n));orderPane()},
 async manySt(b){const l=[...sel];if(await patchOrders(l,{status:b.dataset.v},`${ords(l.length)}: ${b.dataset.v}`)){sel.clear();draw()}},unsel(){sel.clear();draw()},
 all(b){const l=$$('[data-sel]').map(x=>x.dataset.sel);l.every(i=>sel.has(i))?l.forEach(i=>sel.delete(i)):l.forEach(i=>sel.add(i));draw()},
 flip(b){const {k,id}=b.dataset,p=bag(id),v=!p[k];save(`${p.name}: ${flipT[k][v?0:1]}`,d=>{const x=d.products.find(y=>y.id===id);if(x)x[k]=v})},
 async many(b){const l=[...sel],{k,v}=b.dataset;if(await save(`${bags(l.length)}: ${flipT[k][v?0:1]}`,d=>d.products.forEach(p=>{if(l.includes(p.id))p[k]=!!v}))){sel.clear();draw()}},
 pct(){const n=nval($('#pct').value);if(!n||n>90)return toast('النسبة من 1 لحد 90');let c=0,skip=0;sel.forEach(i=>{const p=bag(i);if(!p.price){skip++;return}const base=p.old&&p.old>p.price?p.old:p.price;E[i]={...E[i],old:base,price:Math.round(base*(1-n/100)/5)*5};c++});if(!c)return toast('الشنط دي لسه من غير سعر');sel.clear();draw();toast(skip?`${bags(skip)} من غير سعر اتسابت. راجع الأسعار واحفظ.`:'راجع الأسعار الجديدة واحفظ')},
 nopct(){let c=0;sel.forEach(i=>{const p=bag(i);if(p.old&&p.old>p.price){E[i]={...E[i],price:p.old,old:null};c++}});if(!c)return toast('مفيش خصم على الشنط دي');sel.clear();draw()},
 async saveE(){const e=clone(E),n=Object.keys(e).length;const bad=Object.entries(e).find(([i,v])=>{const p={...bag(i),...v};return p.old&&p.price&&p.old<=p.price});if(bad)return toast(`${bag(bad[0]).name}: السعر قبل الخصم لازم يكون أكبر من السعر`);const keep=E;E={};if(!await save(`أسعار وكميات: ${bags(n)}`,d=>d.products.forEach(p=>{if(e[p.id])Object.assign(p,e[p.id])}))){E=keep;draw()}},dropE(){E={};draw()},
 saveB:saveBag,dupB(){const c=clone(eb.p);c.id='n'+Date.now();c.name+=' (نسخة)';c.code='';eb={isNew:true,p:c,was:''};bagPane()},
 async delB(){const p=eb.p;if(!await ask(`حذف ${p.name}؟`,'هتختفي من المتجرين. الإخفاء أحسن لو هترجع. الحذف يترجع فيه من الإعدادات.','حذف','no'))return;if(await save('اتحذفت: '+p.name,d=>{d.products=d.products.filter(x=>x.id!==p.id)}))closePane(true)},
 tone(b){const l=[...tones(eb.p)],v=b.dataset.v;eb.p.tone=l.includes(v)?l.filter(x=>x!==v):[...l,v].slice(0,3);bagPane()},
 item(b){item(b.dataset.id)},itemOn(b){const id=b.dataset.id,k=ui.off,x=D[k].find(y=>y.id===id),v=!x.active;save(`${x.title}: ${v?'ظهر':'اتخفى'}`,d=>{const y=d[k].find(z=>z.id===id);if(y)y.active=v})},
 async saveI(){const {k,x}=it;x.title=String(x.title||'').trim();if(!x.title)return toast('ناقص العنوان');if(!x.img)return toast('ناقص صورة');if(await save('اتحفظ: '+x.title,d=>{d[k]=d[k]||[];const y=d[k].find(z=>z.id===x.id);y?Object.assign(y,x):d[k].unshift(x)}))closePane(true)},
 async delI(){const {k,x}=it;if(!await ask(`حذف ${x.title}؟`,'يترجع فيه من الإعدادات.','حذف','no'))return;if(await save('اتحذف: '+x.title,d=>{d[k]=d[k].filter(z=>z.id!==x.id)}))closePane(true)},
 sort:sortPane,async mv(b){const {id,v}=b.dataset;if(await save('الترتيب اتغير',d=>{const l=d.products,i=l.findIndex(p=>p.id===id);if(i<1)return;const [p]=l.splice(i,1);l.splice(v==='top'?0:i-1,0,p)})){const y=$('.pb').scrollTop;sortPane();$('.pb').scrollTop=y}},
 async delReview(b){const r=D.reviews[b.dataset.id];if(await ask('حذف الرسالة؟','هتختفي من المتجرين. يترجع فيها من الإعدادات.','حذف','no'))save('رسالة عميلة اتحذفت',d=>{d.reviews=d.reviews.filter(x=>x!==r)})},
 async undo(b){const i=Number(b.dataset.id);if(await ask('رجوع لنسخة قديمة؟','كل اللي اتغير بعدها في الشنط والعروض والكلام هيرجع. الطلبات مش بتتأثر.','رجوع','main'))undo(i)},
 backup(){down('golden-bag-'+new Date().toLocaleDateString('en-CA')+'.json',JSON.stringify({data:D,orders:O},null,1),'application/json')},
 csvO(){csv('orders',['الرقم','التاريخ','الحالة','الاسم','الموبايل','المنطقة','العنوان','الشنط','الإجمالي','الدفع','المصدر','ملاحظات'],O.map(o=>[cell(o.id),cell(new Date(o.date).toLocaleString('en-CA',{hour12:false})),cell(o.status),cell(o.name),phoneCell(o.phone),cell(o.area),cell(o.addr),cell(real(o).map(i=>`${i.name} x${i.q||1}`).join(' | ')),Number(o.total)||0,cell(o.pay),cell(o.source),cell(o.note)]))},
 csvC(){csv('customers',['الاسم','الموبايل','المنطقة','عدد الطلبات','القيمة','آخر طلب'],people().map(c=>[cell(c.name),phoneCell(c.tel),cell(c.area),c.n,c.sum,cell(new Date(c.last).toLocaleDateString('en-CA'))]))}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&A[b.dataset.do]&&!b.disabled)A[b.dataset.do](b,e);if(!e.target.closest('#side,[data-do=menu]'))$('#side').classList.remove('on')});
let ft_;document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
 if(d.f&&t.type==='search'){ui[d.f]=t.value;clearTimeout(ft_);ft_=setTimeout(()=>{const p=t.selectionStart;draw();const n=$(`[data-f=${d.f}]`);if(n){n.focus();n.setSelectionRange(p,p)}},160)}
 if(d.e){const p=bag(d.id),v=nval(t.value),e0=E[d.id]||{};if((p[d.e]??null)===v)delete e0[d.e];else e0[d.e]=v;if(Object.keys(e0).length)E[d.id]=e0;else delete E[d.id];t.classList.toggle('ch',d.e in e0);bar()}
 if(d.o){cur.o[d.o]=t.value;msg()}if(d.p!==undefined){cur.o.items[d.p].price=nval(t.value);msg()}if(d.x){cur[d.x]=nval(t.value)||0;msg()}
 if(d.b&&t.type!=='checkbox'){eb.p[d.b]=d.n?nval(t.value):t.value;off()}if(d.i&&t.type!=='checkbox'){it.x[d.i]=d.n?nval(t.value):t.value;if(d.i==='img')itemPane()}});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
 if(d.f&&t.type!=='search'){ui[d.f]=t.type==='checkbox'?t.checked:t.value;draw()}
 if(d.sel){t.checked?sel.add(d.sel):sel.delete(d.sel);bar()}
 if(d.b&&t.type==='checkbox')eb.p[d.b]=t.checked;if(d.i&&t.type==='checkbox')it.x[d.i]=t.checked;
 if('add' in d&&t.value){const v=t.value,ex=cur.o.items.find(i=>i.id===v);if(ex)ex.q=(Number(ex.q)||1)+1;else if(v.startsWith('bundle:')){const b=D.bundles.find(x=>'bundle:'+x.id===v);cur.o.items.push({id:v,q:1,name:'طقم: '+b.title,price:b.price||null})}else{const p=bag(v);cur.o.items.push({id:p.id,q:1,name:p.name,price:p.price||null,code:p.code||undefined})}orderPane()}
 if(d.up&&t.files[0]){const f=t.files[0];t.value='';
  if(d.up==='restore'){const r=new FileReader();r.onload=async()=>{let j;try{j=JSON.parse(r.result);j=j.data||j}catch(x){}if(!j||!Array.isArray(j.products)||!j.settings)return toast('الملف ده مش نسخة من اللوحة');if(await ask('استرجاع النسخة؟',`فيها ${bags(j.products.length)}. هتحل محل الشنط والعروض والكلام الحالي. الطلبات مش بتتأثر.`,'استرجاع','main'))save('استرجاع نسخة احتياطية',x=>Object.assign(x,clone(j)))};r.readAsText(f)}
  else photo(f,d.up==='review'?1100:1000,(u,w)=>{if(d.up==='bag'){eb.p.img=u;eb.warn=w<700?'الصورة دي صغيرة وممكن تبان مش واضحة. الأحسن 1000 بكسل أو أكتر.':'';bagPane()}else if(d.up==='item'){it.x.img=u;itemPane()}else save('رسالة عميلة جديدة',x=>{x.reviews=[u,...(x.reviews||[])]})})}});
document.addEventListener('submit',async e=>{const f=e.target;e.preventDefault();const v=k=>f.elements[k].value.trim();
 if(f.id==='login')return login(f);
 if(f.id==='words')save('كلام الموقع اتحفظ',d=>{['titleAr','titleEn','textAr','textEn'].forEach(k=>d.settings[k]=v(k));d.announcements=v('note').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,3);d.settings.noteEn=v('noteEn').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,3)});
 if(f.id==='set'){const w=norm(v('whatsapp')).replace(/\D/g,'').replace(/^0(?=1)/,'20');if(!/^201\d{9}$/.test(w))return toast('رقم واتساب مش مظبوط. مثال: 201012345678');if(w!==String(D.settings.whatsapp)&&!await ask('تغيير رقم واتساب الطلبات؟',`كل الطلبات الجديدة هتروح على ${w}.`,'تغيير الرقم','main'))return;const x={whatsapp:w,instagram:v('instagram').replace(/^@/,''),address:v('address'),deliveryText:v('deliveryText'),feeCairoGiza:nval(v('feeCairoGiza')),feeOther:nval(v('feeOther'))};save('الإعدادات اتحفظت',d=>Object.assign(d.settings,x))}});
addEventListener('beforeunload',e=>{if(Object.keys(E).length||(guard&&guard()))e.preventDefault()});
addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!$('dialog[open]')){const s=$('main input[type=search]');if(s){e.preventDefault();s.focus()}}});

/* ---------- new orders arriving ---------- */
function ding(){try{const c=new (window.AudioContext||window.webkitAudioContext)(),g=c.createGain();g.connect(c.destination);g.gain.setValueAtTime(.15,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.9);[880,1175].forEach((f,i)=>{const o=c.createOscillator();o.frequency.value=f;o.connect(g);o.start(c.currentTime+i*.16);o.stop(c.currentTime+.9)})}catch(e){}}
async function poll(){if(DEMO||!D||document.hidden||busy)return;try{const l=await db.orders(),neu=l.filter(o=>!known.has(o.id));const ch=JSON.stringify(l)!==JSON.stringify(O);O=l;l.forEach(o=>known.add(o.id));if(ch&&!$('dialog[open]')&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))draw();else nav();if(neu.length){toast(neu.length===1?`طلب جديد من ${neu[0].name}`:`${ords(neu.length)} جديدة`,'فتح',()=>{location.hash=neu.length===1?'orders/'+encodeURIComponent(neu[0].id):'orders'});if(load('gbn_bell',false))ding()}}catch(e){}}
setInterval(poll,45000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});

/* ---------- start ---------- */
function gate(m){$('#app').hidden=true;$('#gate').hidden=false;$$('dialog[open]').forEach(d=>d.close());const e=$('#loginErr');e.hidden=!m;e.textContent=m||''}
async function login(f){const b=$('button',f);b.disabled=true;b.textContent='لحظة';const keep=f.elements.keep.checked;
 try{const j=await db.token('password',{email:f.elements.email.value.trim(),password:f.elements.password.value});f.elements.password.value='';db.out();db.put(j,keep);const a=await db.call('admins?select=user_id');if(!a||!a.length){db.out();gate('الحساب ده مالوش صلاحية على اللوحة.')}else await start()}
 catch(e){gate(e.code===400||e.code===401?'الإيميل أو كلمة السر غلط.':e.code===429?'محاولات كتير. استنى شوية وجرب تاني.':'مفيش اتصال. جرب تاني.')}
 b.disabled=false;b.textContent='دخول'}
async function start(){$('#gate').hidden=true;$('#app').hidden=false;$('#main').innerHTML='<div class="sk" style="margin-bottom:16px"></div><div class="sk" style="height:300px"></div>';
 try{const [c,o]=await Promise.all([db.catalog(),DEMO?sample():db.orders()]);if(!c)throw new Error('empty');D=c.data;AT=c.updated_at;D.settings=D.settings||{};O=typeof o==='function'?o():o;known=new Set(O.map(x=>x.id));draw();open_()}
 catch(e){if(e.message!=='signed out')$('#main').innerHTML=none('البيانات ماوصلتش. اتأكد من النت.','<button class="b" type="button" onclick="location.reload()">جرب تاني</button>')}}
/* made-up orders for the tour; nothing here is a real person or sale */
async function sample(){return ()=>{let s=7;const r=n=>{s=(s*16807)%2147483647;return s%n},N=['سارة','منى','نورهان','هبة','ياسمين','دينا','مريم','رنا','آية','ندى','شيماء','هنا'],G=['الجيزة - الشيخ زايد','الجيزة - أكتوبر','القاهرة - مدينة نصر','القاهرة - المعادي','الإسكندرية - سموحة','الجيزة - الدقي','الدقهلية - المنصورة'],l=[];
 for(let i=0;i<190;i++){const c=r(34),h=i<3?i*3+1:Math.floor(Math.pow(i/190,1.15)*24*118)+r(9),st=i<4?0:h<72?[1,2,3][r(3)]:r(12)===0?5:h<170?[3,4][r(2)]:4,items=[...Array(1+(r(5)===0))].map(()=>{const p=D.products[Math.floor(Math.pow(r(1000)/1000,1.6)*D.products.length)];return {id:p.id,name:p.name,q:1,price:st?900+r(18)*100:p.price||null}}),fee=st?[60,90][r(2)]:0,g=G[c%G.length];if(fee)items.push({id:'fee',name:'التوصيل',q:1,price:fee});
  l.push({id:'GB'+(100000+i*37),date:new Date(Date.now()-h*36e5-r(50)*6e4).toISOString(),name:`${N[c%N.length]} (تجربة)`,phone:'0100000'+String(1000+c),area:g,addr:'عنوان تجريبي، شارع 1',pay:PAY[r(3)],note:'',items,total:st?items.reduce((a,x)=>a+x.price,0):0,status:ST[st],source:['الموقع الجديد','الموقع','واتساب','إنستجرام','المحل'][r(5)]})}
 return l.sort((a,b)=>new Date(b.date)-new Date(a.date))}}
document.documentElement.dataset.theme=load('gbn_theme',matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
if(DEMO||db.ses())start();
})();
