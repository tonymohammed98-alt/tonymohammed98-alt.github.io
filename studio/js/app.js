/* MT Bokra Studio by Mohamed Tony. The app: projects, toolbar, devices, dialogs, keyboard. */
(function(){
const MTB = window.MTB = window.MTB || {};
const T=(k,v)=>MTB.T(k,v), C=MTB.canvas, esc=s=>MTB.esc(s);
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const L=()=>MTB.uiLang()==='en';
MTB.isArtifact = /claudeusercontent\.com$|claude\.ai$/.test(location.hostname) || !!(window.claude && window.claude.use);
const SAMPLE = {id:'golden-bag', path:'samples/golden-bag/index.html', slug:'golden-bag-copy', wa:'201069164662'};
const app = MTB.app = {project:null, device:MTB.pref.get('device','desktop')};

/* ---------- small UI helpers ---------- */
let toastT=null;
MTB.toast = function(msg, action, ms){
  const t=$('#toast'); t.innerHTML=''; const s=document.createElement('span'); s.textContent=msg; t.appendChild(s);
  if(action){ const b=document.createElement('button'); b.type='button'; b.className='lnkbtn'; b.textContent=action.label; b.onclick=()=>{ t.classList.remove('on'); action.fn(); }; t.appendChild(b); }
  t.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('on'), ms||2600);
};
MTB.dialog = function(o){
  const dlg=$('#dlg');
  const btns = o.buttons || [{label:T('close'),value:null}];
  dlg.className='dlg'+(o.wide?' wide':'')+(o.cls?' '+o.cls:'');
  dlg.innerHTML = `<form method="dialog" class="dlg-in"><div class="dlg-head"><h2>${esc(o.title||'')}</h2><button type="button" class="ib" data-x aria-label="${T('close')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="dlg-body">${o.body||''}</div>${btns.length?`<div class="dlg-foot">${btns.map((b,i)=>`<button type="button" class="btn ${b.primary?'primary':b.danger?'danger':'ghost'}" data-b="${i}">${esc(b.label)}</button>`).join('')}</div>`:''}</form>`;
  let closed=false; const close=()=>{ if(closed) return; closed=true; dlg.close(); o.onClose && o.onClose(); };
  dlg.querySelector('[data-x]').onclick=()=>{ if(o.onButton) o.onButton(null,dlg,close); close(); };
  dlg.querySelectorAll('[data-b]').forEach(b=>b.onclick=async()=>{ const v=btns[+b.dataset.b].value; if(o.onButton){ const keep=await o.onButton(v,dlg,close); if(!keep) close(); } else close(); });
  dlg.onkeydown=e=>{ if(e.key==='Escape'){ e.preventDefault(); if(o.onButton) o.onButton(null,dlg,close); close(); } };
  dlg.onclick=e=>{ if(e.target===dlg){ if(o.onButton) o.onButton(null,dlg,close); close(); } };
  if(dlg.open) dlg.close();
  dlg.showModal(); o.onMount && o.onMount(dlg,close);
  return {dlg,close};
};
/* a second, small dialog on top of the first */
function mini(title, inner, btns){
  return new Promise(res=>{
    const d=document.createElement('dialog'); d.className='dlg mini'; document.body.appendChild(d);
    d.innerHTML=`<div class="dlg-in"><div class="dlg-head"><h2>${esc(title)}</h2></div><div class="dlg-body">${inner}</div><div class="dlg-foot">${btns.map((b,i)=>`<button type="button" class="btn ${b.primary?'primary':b.danger?'danger':'ghost'}" data-b="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
    const done=v=>{ d.close(); d.remove(); res(v); };
    d.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{ const bt=btns[+b.dataset.b]; done(bt.value==='__input'? d.querySelector('input').value : bt.value); });
    d.onkeydown=e=>{ if(e.key==='Escape'){ e.preventDefault(); done(null);} if(e.key==='Enter' && d.querySelector('input')){ e.preventDefault(); done(d.querySelector('input').value); } };
    d.showModal(); const i=d.querySelector('input'); i&&i.focus();
  });
}
MTB.ask = (title,label,def)=>mini(title, `<label class="fld"><span>${esc(label)}</span><input class="in" value="${esc(def||'')}"></label>`, [{label:T('cancel'),value:null},{label:T('ok'),value:'__input',primary:true}]);
MTB.choose = (title,text,btns)=>mini(title, `<p>${text}</p>`, btns);
MTB.confirm = (text)=>mini(text,'',[{label:T('cancel'),value:false},{label:T('yes'),value:true,danger:true}]);
MTB.pickFile = function(accept, cb){ const f=$('#fileIn'); f.value=''; f.accept=accept||''; f.onchange=()=>{ const x=f.files[0]; if(x) cb(x); }; f.click(); };
MTB.mobile = ()=>window.matchMedia('(max-width: 999px)').matches;
MTB.mobileClose = ()=>{ if(MTB.mobile()) $('#app').classList.remove('sheet-open','insp-open'); };

/* pictures are resized before they go into the page */
MTB.compress = function(file, maxSide){
  return new Promise((res,rej)=>{
    if(/svg|gif/.test(file.type)){ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=rej; r.readAsDataURL(file); return; }
    const url=URL.createObjectURL(file); const im=new Image();
    im.onload=()=>{ const max=maxSide||1800; let w=im.naturalWidth, h=im.naturalHeight; const k=Math.min(1,max/Math.max(w,h)); w=Math.round(w*k); h=Math.round(h*k);
      const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const ctx=cv.getContext('2d'); ctx.drawImage(im,0,0,w,h); URL.revokeObjectURL(url);
      const png = file.type==='image/png' && file.size<700000;
      res(png? cv.toDataURL('image/png') : cv.toDataURL('image/jpeg',0.85)); };
    im.onerror=()=>{ URL.revokeObjectURL(url); rej(new Error('image')); }; im.src=url;
  });
};
/* HTML from Claude or a paste is cleaned with DOMPurify: no scripts, no event handlers, iframes only for maps and videos */
MTB.clean = function(html){
  if(!window.DOMPurify) return '';
  if(!MTB._purifyHook){ MTB._purifyHook=true; DOMPurify.addHook('uponSanitizeElement',(node,data)=>{ if(data.tagName==='iframe'){ const s=node.getAttribute('src')||''; if(!/^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|youtube(-nocookie)?\.com\/embed\/|player\.vimeo\.com\/video\/|open\.spotify\.com\/embed\/)/.test(s)) node.remove(); } }); }
  return DOMPurify.sanitize(html,{ADD_TAGS:['iframe'],ADD_ATTR:['target','allow','allowfullscreen','loading','referrerpolicy','data-mtb-section','frameborder'],FORBID_TAGS:['script','object','embed','base','meta','link'],FORCE_BODY:true});
};

/* ---------- photo dialogs ---------- */
MTB.pickPageImage = async function(cb){
  const d=C.doc; const imgs=[...new Set([...d.querySelectorAll('img')].filter(i=>!i.closest('mtb-ui')).map(i=>i.currentSrc||i.src))];
  const lib=(await MTB.store.get('library'))||[];
  MTB.dialog({title:T('fromPage'), wide:true, body:`<div class="thumbs big">${[...imgs,...lib].map((s,i)=>`<button type="button" class="thumb" data-i="${i}"><img src="${esc(s)}" alt="" loading="lazy"></button>`).join('')}</div>`,
    onMount:(dlg,close)=>dlg.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{ close(); cb([...imgs,...lib][+b.dataset.i]); })});
};
MTB.crop = function(el){
  const src = el.currentSrc || el.src;
  let cropper=null;
  MTB.dialog({title:T('cropTitle'), wide:true, cls:'crop', body:`<div class="cropbox"><img id="cropImg" alt=""></div>
    <div class="row wrap"><div class="seg" id="cropAr">${[[NaN,T('free')],[1,'1:1'],[4/3,'4:3'],[3/4,'3:4'],[16/9,'16:9'],[4/5,'4:5']].map(([v,l],i)=>`<button type="button" data-ar="${v}" class="${i===0?'on':''}">${l}</button>`).join('')}</div>
    <button type="button" class="ib" data-rot title="Rotate"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg></button>
    <button type="button" class="ib" data-flip title="Flip"><svg viewBox="0 0 24 24"><path d="M12 3v18M8 7l-5 5 5 5V7ZM16 7l5 5-5 5V7Z"/></svg></button></div>`,
    buttons:[{label:T('cancel'),value:null},{label:T('apply'),value:'ok',primary:true}],
    onMount:(dlg)=>{
      const im=dlg.querySelector('#cropImg'); im.crossOrigin='anonymous';
      im.onload=()=>{ cropper=new Cropper(im,{viewMode:1,autoCropArea:1,background:false}); };
      im.onerror=()=>MTB.toast(T('cropFail'));
      im.src=src;
      dlg.querySelectorAll('[data-ar]').forEach(b=>b.onclick=()=>{ dlg.querySelectorAll('[data-ar]').forEach(x=>x.classList.toggle('on',x===b)); cropper && cropper.setAspectRatio(parseFloat(b.dataset.ar)); });
      dlg.querySelector('[data-rot]').onclick=()=>cropper&&cropper.rotate(90);
      let fx=1; dlg.querySelector('[data-flip]').onclick=()=>{ fx=-fx; cropper&&cropper.scaleX(fx); };
    },
    onButton:(v)=>{
      if(v==='ok' && cropper){ try{ const cv=cropper.getCroppedCanvas({maxWidth:1800,maxHeight:1800,imageSmoothingQuality:'high'}); MTB.setImage(el, cv.toDataURL('image/jpeg',0.86)); }catch(e){ MTB.toast(T('cropFail')); } }
      cropper && cropper.destroy();
    }
  });
};
MTB.iconPicker = async function(){
  if(!window.lucide){ await new Promise((res,rej)=>{ const s=document.createElement('script'); s.src='vendor/lucide.min.js'; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
  const icons=window.lucide.icons; const names=Object.keys(icons);
  const toSvg=(n,size)=>{ const [tag,attrs,kids]=icons[n]; const a=Object.assign({},attrs,{width:size,height:size,'aria-hidden':'true'}); const at=Object.entries(a).map(([k,v])=>`${k}="${esc(v)}"`).join(' '); return `<svg ${at}>${(kids||[]).map(([t,ka])=>`<${t} ${Object.entries(ka).map(([k,v])=>`${k}="${esc(v)}"`).join(' ')}/>`).join('')}</svg>`; };
  const draw=(q,dlg)=>{ const list=(q?names.filter(n=>n.toLowerCase().includes(q.toLowerCase())):['Phone','MapPin','Clock','Truck','CreditCard','ShieldCheck','Star','Heart','ShoppingBag','Scissors','Coffee','Utensils','Dumbbell','Sparkles','Gift','Store','MessageCircle','Instagram','Facebook','Mail','Calendar','Award','Leaf','Baby','Car','Stethoscope','Camera','Music','Wifi','Smile']).slice(0,140);
    dlg.querySelector('.icongrid').innerHTML=list.filter(n=>icons[n]).map(n=>`<button type="button" class="ico" data-n="${n}" title="${n}">${toSvg(n,24)}</button>`).join('');
    dlg.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{ MTB.dialogClose(); C.insert(toSvg(b.dataset.n,32).replace('<svg','<svg class="mtb-icon" style="color:var(--c-accent,currentColor)"'),'inside'); }); };
  const h=MTB.dialog({title:L()?'Icons (Lucide)':'أيقونات (Lucide)', wide:true, body:`<input class="in" id="icQ" type="search" placeholder="${T('search')} (English)"><div class="icongrid"></div><p class="hint">Lucide, ISC licence.</p>`, onMount:(dlg)=>{ draw('',dlg); dlg.querySelector('#icQ').oninput=e=>draw(e.target.value,dlg); }});
  MTB.dialogClose=h.close;
};
const TOUR = [
  ['tourT1','tourB1','<path d="m5 3 14 8-6 2-3 6Z"/>'],
  ['tourT2','tourB2','<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/>'],
  ['tourT3','tourB3','<path d="M12 5v14M5 12h14"/>'],
  ['tourT4','tourB4','<path d="M12 3c.4 3.7 2.3 5.6 6 6-3.7.4-5.6 2.3-6 6-.4-3.7-2.3-5.6-6-6 3.7-.4 5.6-2.3 6-6Z"/>']
];
const tourCard = (t,i)=>`<div class="tour"><div class="tour-ic"><svg viewBox="0 0 24 24">${t[2]}</svg></div><div><b>${i+1}. ${T(t[0])}</b><p>${T(t[1])}</p></div></div>`;
MTB.tour = function(i){
  const last = i===TOUR.length-1;
  MTB.dialog({title:T('helpTitle'), cls:'tourdlg', body: tourCard(TOUR[i],i)+`<div class="dots">${TOUR.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div>`,
    buttons:[{label:T('skip'),value:'skip'},{label:last?T('letsGo'):T('next'),value:'next',primary:true}],
    onButton:(v)=>{ if(v==='next' && !last){ setTimeout(()=>MTB.tour(i+1),0); return false; } MTB.pref.set('tour1',1); return false; } });
};
MTB.help = function(){
  MTB.dialog({title:T('helpTitle'), body: TOUR.map(tourCard).join('')+`<p class="hint">${L()?'Tip: on a computer, double-click any text to type on it.':'نصيحة: على الكمبيوتر دوس دبل كليك على أي كلام عشان تكتب عليه.'}</p>`,
    buttons:[{label:T('shortcuts'),value:'k'},{label:T('close'),value:null,primary:true}], onButton:v=>{ if(v==='k') setTimeout(MTB.shortcuts,0); return false; } });
};
MTB.shortcuts = function(){
  const k=(keys,label)=>`<div class="kb"><span>${keys.map(x=>`<kbd>${x}</kbd>`).join(' ')}</span><span>${T(label)}</span></div>`;
  MTB.dialog({title:T('shortcuts'), body: k(['Ctrl','Z'],'kb_undo')+k(['Ctrl','Y'],'kb_redo')+k(['Ctrl','D'],'kb_dup')+k(['Delete'],'kb_del')+k(['Esc'],'kb_esc')+k(['Enter'],'kb_enter')+k(['Alt','↑/↓'],'kb_move')+k(['Ctrl','C / V'],'kb_copy')+k(['Ctrl','S'],'kb_save')+k(['Ctrl','↑'],'kb_parent')});
};

/* ---------- projects ---------- */
app.newProject = async function(o){
  const p = Object.assign({id:MTB.uid(), name:T('untitled'), html:'', base:null, slug:'', wa:'', source:{type:'template'}, created:Date.now()}, o);
  await MTB.store.saveProject(p); return p;
};
app.open = async function(id){
  const p = await MTB.store.getProject(id); if(!p) return false;
  app.project = p; MTB.pref.set('last', id);
  $('#projName').value = p.name||'';
  await app.load(p.html);
  return true;
};
app.load = async function(html){
  const p=app.project;
  $('#empty').hidden=true;
  await C.mount(html, {base:p.base, runScripts:!!p.runScripts});
  app.refreshAll(); app.applyDevice();
};
let saveT=null;
app.dirty = function(){ $('#saveState').textContent=T('saving'); clearTimeout(saveT); saveT=setTimeout(()=>app.saveNow(), 700); };
app.saveNow = async function(){
  clearTimeout(saveT); const p=app.project; if(!p||!C.doc) return;
  p.html = C.serialize(); p.name = $('#projName').value.trim()||p.name;
  if(p.pages && p.pages[p.cur||0]) p.pages[p.cur||0].html = p.html;
  try{ await MTB.store.saveProject(p); $('#saveState').textContent=T('saved'); }catch(e){ $('#saveState').textContent=''; MTB.toast(T('storageFull'),null,6000); }
};
app.saveVersion = async function(label){ await app.saveNow(); await MTB.store.addVersion(app.project.id, app.project.html, label||''); MTB.toast(T('saved')); };
app.pullFromGitHub = async function(){
  const p=app.project; if(!p.slug) return MTB.toast(T('aiNoFolder'));
  if(!MTB.gh.ready()){ const ok=await MTB.ghSetup(); if(!ok) return; }
  MTB.toast(T('loading'));
  try{
    const html = await MTB.gh.read(p.slug+'/index.html'); if(!html) throw new Error('404');
    const l = await MTB.gh.latest(p.slug+'/index.html');
    await app.saveVersion(L()?'Before loading from GitHub':'قبل التحميل من جيتهب');
    p.base = MTB.gh.pagesBase()+p.slug+'/'; p.ghSha = l&&l.sha; p.source=Object.assign({},p.source,{foreign: !/id="mtb-base"/.test(html)||/data-mtb-foreign/.test(html)});
    await app.load(html); await app.saveNow(); MTB.toast(T('html_import_done'));
  }catch(e){ MTB.toast(T('loadFail')+' '+(e.message||'')); }
};

/* ---------- home ---------- */
app.home = async function(){
  const list = await MTB.store.listProjects();
  const tplCard = t=>{ const p=MTB.palettes.find(x=>x.id===t.palette); return `<button type="button" class="tpl" data-tpl="${t.id}"><span class="tpl-art pvbox">${MTB.previewFrame(MTB.buildPage(t.id,{lang:MTB.uiLang()==='en'?'en':'ar'}), 1100, 0.2)}</span><b>${esc(L()?t.en:t.ar)}</b><small>${esc(L()?t.desc[1]:t.desc[0])}</small></button>`; };
  const body = `<p class="lead">${T('welcomeSub')}</p>
   <div class="home-top">
    ${MTB.isArtifact?`<div class="opt"><b>${T('sample')}</b><span>${L()?'Export it as a project file from the GitHub studio, then open it here.':'نزّله كملف مشروع من الاستوديو اللي على جيتهب، وافتحه هنا.'}</span></div>`:`<button type="button" class="tpl sample" data-sample><span class="tpl-art gb"><img src="samples/golden-bag/img/p39.jpg" alt=""></span><b>${T('sample')}</b><small>${T('sampleDesc')}</small></button>`}
    <div class="home-acts">
      <button type="button" class="opt" data-open><b>${T('openSite')}</b><span>${esc(MTB.gh.pagesBase())}…</span></button>
      <button type="button" class="opt" data-import><b>${T('importFile')}</b><span>HTML · ${T('projFile')}</span></button>
    </div></div>
   <h3>${T('fromTemplate')}</h3><div class="tpls">${MTB.templates.map(tplCard).join('')}</div>
   <h3>${T('recent')}</h3>${list.length?`<div class="plist">${list.map(p=>`<div class="prow"><button type="button" class="grow" data-p="${p.id}"><b>${esc(p.name||T('untitled'))}</b><small>${new Date(p.updated).toLocaleString(L()?'en-GB':'ar-EG',{dateStyle:'medium',timeStyle:'short'})}${p.slug?' · '+esc(p.slug):''}</small></button><button type="button" class="ib" data-dup="${p.id}" title="${T('dupProject')}"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></button><button type="button" class="ib danger" data-del="${p.id}" title="${T('delete')}"><svg viewBox="0 0 24 24"><path d="M4 7h16M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div>`).join('')}</div>`:`<p class="hint">${T('empty')}</p>`}
   <p class="credit">MT Bokra Studio · Mohamed Tony · <a href="vendor/LICENSES.txt" target="_blank" rel="noopener">${L()?'Open-source licences':'رخص المكتبات المفتوحة'}</a></p>`;
  const h = MTB.dialog({title:T('welcome'), wide:true, cls:'home', body, buttons:[], onMount:(dlg,close)=>{
    MTB.fitPreviews(dlg); setTimeout(()=>MTB.fitPreviews(dlg),300);
    dlg.querySelectorAll('[data-tpl]').forEach(b=>b.onclick=async()=>{ close(); const t=MTB.templates.find(x=>x.id===b.dataset.tpl); const lang=MTB.uiLang()==='en'?'en':'ar'; const p=await app.newProject({name:L()?t.en:t.ar, html:MTB.buildPage(t.id,{lang}), source:{type:'template',id:t.id}}); await app.open(p.id); });
    const sb=dlg.querySelector('[data-sample]'); if(sb) sb.onclick=async()=>{ close(); await app.openSample(); };
    dlg.querySelector('[data-open]').onclick=()=>{ close(); app.openSiteDialog(); };
    dlg.querySelector('[data-import]').onclick=()=>{ close(); app.importFile(); };
    dlg.querySelectorAll('[data-p]').forEach(b=>b.onclick=async()=>{ close(); await app.open(b.dataset.p); });
    dlg.querySelectorAll('[data-dup]').forEach(b=>b.onclick=async()=>{ const src=await MTB.store.getProject(b.dataset.dup); const p=await app.newProject(Object.assign({},src,{id:MTB.uid(),name:T('copyOf',{n:src.name}),slug:'',ghSha:null,suggest:src.slug||src.suggest})); close(); await app.open(p.id); });
    dlg.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{ const p=list.find(x=>x.id===b.dataset.del); if(await MTB.confirm(T('confirmDelete',{n:p.name}))){ await MTB.store.deleteProject(p.id); if(app.project&&app.project.id===p.id){ app.project=null; MTB.pref.set('last',null); } close(); app.home(); } });
  }, onClose:()=>{ if(!app.project) $('#empty').hidden=false; }});
  return h;
};
app.openSample = async function(){
  try{
    const r = await fetch(SAMPLE.path,{cache:'no-store'}); const html = await r.text();
    const p = await app.newProject({name:T('sample'), html, base:new URL('samples/golden-bag/', location.href).href, suggest:SAMPLE.slug, wa:SAMPLE.wa, source:{type:'sample',id:SAMPLE.id,foreign:true}});
    await app.open(p.id);
  }catch(e){ MTB.toast(T('loadFail')); }
};
app.openSiteDialog = async function(){
  if(MTB.isArtifact){ MTB.toast(T('artifactPublish'),null,6000); return app.importFile(); }
  let dirs=[]; if(MTB.gh.ready()){ try{ dirs=await MTB.gh.listDirs(); }catch(e){} }
  const base=MTB.gh.pagesBase();
  MTB.dialog({title:T('openSite'), body:`<label class="fld"><span>${T('siteUrl')}</span><input class="in" id="osU" dir="ltr" value="${esc(base)}"></label><p class="hint">${T('openHint',{u:base+'barber-king/'})}</p>
    ${dirs.length?`<label class="fld"><span>${T('folder')}</span><select class="in" id="osD"><option value="">—</option>${dirs.map(d=>`<option>${esc(d)}</option>`).join('')}</select></label>`:''}
    <label class="chk"><input type="checkbox" id="osS"><span>${T('snapshot')}</span></label><p class="hint">${T('snapshotHint')}</p><p class="hint" id="osM"></p>`,
    buttons:[{label:T('cancel'),value:null},{label:T('open'),value:'go',primary:true}],
    onMount:(dlg)=>{ const s=dlg.querySelector('#osD'); if(s) s.onchange=()=>{ if(s.value) dlg.querySelector('#osU').value=base+s.value+'/'; }; },
    onButton:async(v,dlg,close)=>{
      if(!v) return;
      let url=dlg.querySelector('#osU').value.trim(); const snap=dlg.querySelector('#osS').checked; const m=dlg.querySelector('#osM'); m.textContent=T('loading');
      try{
        if(!/^https?:/.test(url)) url=new URL(url,location.href).href;
        let u=new URL(url); if(!u.pathname.endsWith('/') && !/\.html?$/.test(u.pathname)) u=new URL(u.href+'/');
        const pageUrl=u.href, dir=new URL('.',pageUrl).href;
        if(u.origin!==location.origin) throw new Error('origin');
        const folder = dir.startsWith(base) ? dir.slice(base.length).replace(/\/$/,'').split('/')[0] : '';
        let html=null;
        if(snap) html = await app.snapshot(pageUrl);
        else {
          if(folder && MTB.gh.ready()){ try{ html=await MTB.gh.read(folder+'/'+(/\.html?$/.test(u.pathname)?u.pathname.split('/').pop():'index.html')); }catch(e){} }
          if(!html){ const r=await fetch(pageUrl,{cache:'no-store'}); if(!r.ok) throw new Error(r.status); html=await r.text(); }
        }
        const p=await app.newProject({name:folder||u.pathname, html, base:dir, suggest:folder, source:{type:'site',url:pageUrl,foreign:!/id="mtb-base"/.test(html)}});
        close(); await app.open(p.id);
      }catch(e){ m.textContent=T('loadFail'); return true; }
    }});
};
app.snapshot = function(url){
  return new Promise((res,rej)=>{
    const f=document.createElement('iframe'); f.style.cssText='position:fixed;left:-9999px;top:0;width:1280px;height:900px;opacity:0'; f.src=url;
    const to=setTimeout(()=>{ f.remove(); rej(new Error('timeout')); },15000);
    f.onload=()=>setTimeout(()=>{ try{ const d=f.contentDocument; d.querySelectorAll('script').forEach(s=>{ if(!/json/.test(s.type||'')) s.remove(); }); d.querySelectorAll('dialog[open]').forEach(x=>x.removeAttribute('open')); const html='<!DOCTYPE html>\n'+d.documentElement.outerHTML; clearTimeout(to); f.remove(); res(html); }catch(e){ clearTimeout(to); f.remove(); rej(e); } },2200);
    document.body.appendChild(f);
  });
};
app.importFile = function(){
  MTB.pickFile('.html,.htm,.json,text/html,application/json', async f=>{
    const text = await f.text();
    try{
      if(/\.json$/i.test(f.name)){ const j=JSON.parse(text); if(j.kind!=='mtb-studio-project'||!j.html) throw 0; const p=await app.newProject({name:j.name||f.name, html:j.html, suggest:j.slug||'', wa:j.wa||'', pages:Array.isArray(j.pages)&&j.pages.length?j.pages:undefined, cur:0, source:{type:'file',foreign:!/id="mtb-base"/.test(j.html)}}); if(p.pages) { p.html=p.pages[0].html; await MTB.store.saveProject(p); } return app.open(p.id); }
      if(!/<html|<body|<!doctype/i.test(text)) throw 0;
      const p=await app.newProject({name:f.name.replace(/\.\w+$/,''), html:text, source:{type:'file',foreign:!/id="mtb-base"/.test(text)}}); app.open(p.id);
    }catch(e){ MTB.toast(T('fileBad')); }
  });
};


/* ---------- pages: one site can have several pages ---------- */
app.pages = function(){
  const p=app.project; if(!p) return [];
  if(!p.pages || !p.pages.length){ p.pages=[{id:'home', name:T('homePage'), file:'index.html', html:p.html}]; p.cur=0; }
  if(p.cur==null || !p.pages[p.cur]) p.cur=0;
  return p.pages;
};
app.curPage = ()=>{ const ps=app.pages(); return ps[app.project.cur||0]; };
app.switchPage = async function(i){
  const p=app.project; const ps=app.pages(); if(!ps[i] || i===p.cur) return;
  await app.saveNow(); p.cur=i; p.html=ps[i].html; await MTB.store.saveProject(p);
  await app.load(p.html); MTB.toast(T('onPage',{n:ps[i].name}));
};
const navOf = d=>d.querySelector('header nav, .mtb-nav, nav');
function addNavLink(html, file, name){
  const d=new DOMParser().parseFromString(html,'text/html'); const nav=navOf(d); if(!nav) return html;
  if([...nav.querySelectorAll('a')].some(a=>(a.getAttribute('href')||'')===file)) return html;
  const model=nav.querySelector('a'); const a=d.createElement('a'); a.setAttribute('href',file); a.textContent=name; if(model && model.className) a.className=model.className;
  (model && model.parentElement && model.parentElement.tagName==='LI') ? (()=>{ const li=d.createElement('li'); li.appendChild(a); model.parentElement.parentElement.appendChild(li); })() : nav.appendChild(a);
  return '<!DOCTYPE html>\n'+d.documentElement.outerHTML;
}
function removeNavLink(html, file){
  const d=new DOMParser().parseFromString(html,'text/html'); let hit=false;
  d.querySelectorAll('a[href="'+file+'"]').forEach(a=>{ const li=a.parentElement; if(li && li.tagName==='LI' && li.children.length===1) li.remove(); else a.remove(); hit=true; });
  return hit ? '<!DOCTYPE html>\n'+d.documentElement.outerHTML : html;
}
app.addPage = async function(name, how){
  const p=app.project; const ps=app.pages(); await app.saveNow();
  let base=MTB.slugify(name)||'page'; if(base==='index') base='page';
  let file=base+'.html', n=2; while(ps.some(x=>x.file===file)) file=base+'-'+(n++)+'.html';
  const lang = (C.doc.documentElement.getAttribute('lang')||'ar').startsWith('en')?'en':'ar';
  const d=new DOMParser().parseFromString(p.html,'text/html');
  if(how!=='copy'){
    const starter = MTB.sectionHtml('text', lang, p.wa) || `<section><h1>${MTB.esc(name)}</h1></section>`;
    const main=d.querySelector('main');
    if(main){ main.innerHTML=starter; }
    else { [...d.body.children].forEach(ch=>{ if(!/^(HEADER|FOOTER|NAV|SCRIPT|STYLE|LINK|NOSCRIPT)$/.test(ch.tagName) && !ch.classList.contains('mtb-float') && !ch.querySelector('header,nav')) ch.remove(); }); const m=d.createElement('main'); m.innerHTML=starter; const f=d.body.querySelector('footer'); f? f.before(m) : d.body.appendChild(m); }
    const h=d.querySelector('main h1, main h2'); if(h) h.textContent=name;
    if(!d.body.classList.contains('mtb')) d.querySelectorAll('main [data-mtb-section]').forEach(x=>x.classList.add('mtb'));
    d.querySelectorAll('a[href^="#"]').forEach(a=>{ const h=a.getAttribute('href'); if(h.length>1 && h!=='#top' && !a.closest('main') && !d.getElementById(h.slice(1))) a.setAttribute('href','index.html'+h); });
  }
  d.title = name + (d.title ? ' | '+d.title.split('|').pop().trim() : '');
  let html='<!DOCTYPE html>\n'+d.documentElement.outerHTML;
  ps.push({id:MTB.uid(), name, file, html});
  ps.forEach(pg=>{ pg.html = addNavLink(pg.html, file, name); });
  p.cur = ps.length-1; p.html = ps[p.cur].html;
  await MTB.store.saveProject(p); await app.load(p.html);
  if(how!=='copy' && C.doc && !C.doc.getElementById('mtb-base')){ MTB.ensureBase(); await app.saveNow(); }
  MTB.toast(T('pageAdded'));
};
app.renamePage = async function(i, name){ const ps=app.pages(); if(!ps[i]||!name) return; await app.saveNow(); const old=ps[i].name; ps[i].name=name;
  ps.forEach(pg=>{ const d=new DOMParser().parseFromString(pg.html,'text/html'); let hit=false; d.querySelectorAll('a[href="'+ps[i].file+'"]').forEach(a=>{ if(a.textContent.trim()===old){ a.textContent=name; hit=true; } }); if(hit) pg.html='<!DOCTYPE html>\n'+d.documentElement.outerHTML; });
  app.project.html=ps[app.project.cur].html; await MTB.store.saveProject(app.project); await app.load(app.project.html); };
app.deletePage = async function(i){
  const p=app.project; const ps=app.pages(); if(i===0 || !ps[i]) return;
  await app.saveNow(); const file=ps[i].file; ps.splice(i,1);
  ps.forEach(pg=>{ pg.html=removeNavLink(pg.html, file); });
  if(p.cur>=i) p.cur=Math.max(0,p.cur-1); p.html=ps[p.cur].html;
  await MTB.store.saveProject(p); await app.load(p.html);
};
app.movePage = async function(i, dir){ const ps=app.pages(); const j=i+dir; if(i===0||j<=0||j>=ps.length) return; await app.saveNow(); const cur=ps[app.project.cur]; [ps[i],ps[j]]=[ps[j],ps[i]]; app.project.cur=ps.indexOf(cur); await MTB.store.saveProject(app.project); MTB.panels.refresh(); };

/* ---------- views ---------- */
app.refreshAll = function(){ MTB.inspector.render(); MTB.panels.refresh(); app.refreshTop(); };
app.refreshTop = function(){
  $('#undoBtn').disabled=!C.canUndo(); $('#redoBtn').disabled=!C.canRedo(); $('#cbUndo').disabled=!C.canUndo();
  const p=app.project; const pub=$('#publishBtn'); pub.title = p&&p.publishedAt ? T('lastPub',{d:new Date(p.publishedAt).toLocaleString()}) : '';
  pub.classList.toggle('pub', !!(p&&p.slug));
};
let panelT=null;
app.afterChange = function(){ clearTimeout(panelT); panelT=setTimeout(()=>{ MTB.panels.refresh(); MTB.inspector.render(); app.refreshTop(); },160); };
const SIZES={phone:390,tablet:820,desktop:1280};
app.applyDevice = function(){
  const w=$('#wrap'), dv=$('#device'), f=$('#frame'); const want=SIZES[app.device]||0;
  $$('[data-device]').forEach(b=>b.classList.toggle('on',b.dataset.device===app.device));
  dv.dataset.device=app.device;
  if(!want || MTB.mobile()){ dv.style.width='100%'; dv.style.height='100%'; f.style.transform=''; f.style.width='100%'; f.style.height='100%'; return; }
  const pad = $('#app').dataset.mode==='client'?0:48; const avail=w.clientWidth-pad; const k=Math.min(1, avail/want);
  dv.style.width=(want*k)+'px'; dv.style.height='100%';
  f.style.width=want+'px'; f.style.height=(dv.clientHeight/k)+'px'; f.style.transform = k<1?`scale(${k})`:''; f.style.transformOrigin='0 0';
};
app.setPanel = function(id){
  const appEl=$('#app');
  const railOn = x=>$$('.rail [data-panel]').forEach(b=>b.classList.toggle('on',b.dataset.panel===x));
  if(id==='ai'){ if(MTB.mobile()){ appEl.classList.toggle('insp-open',false); appEl.classList.toggle('sheet-open',false); railOn('ai'); } app.toggleAI(true); return; }
  if(MTB.mobile() && !$('#ai').hidden) app.toggleAI(false);
  if(id==='inspect'){ appEl.classList.add('insp-open'); appEl.classList.remove('sheet-open'); $$('.rail [data-panel]').forEach(b=>b.classList.toggle('on',b.dataset.panel===id)); return; }
  appEl.classList.remove('insp-open');
  const same = $('#p-'+id).classList.contains('on') && appEl.classList.contains('sheet-open');
  $$('.panel').forEach(p=>p.classList.toggle('on',p.id==='p-'+id));
  $$('.rail [data-panel]').forEach(b=>b.classList.toggle('on',b.dataset.panel===id));
  if(MTB.mobile()) appEl.classList.toggle('sheet-open', !same); else appEl.classList.remove('side-closed');
  MTB.panels.refresh(id); setTimeout(()=>MTB.fitPreviews($('#p-'+id)),350);
};
app.toggleAI = function(on){
  const a=$('#ai'); const show = on===undefined ? a.hidden : on;
  a.hidden=!show; $('#app').classList.toggle('ai-open',show); $('#aiBtn').classList.toggle('on',show);
  if(!show) $$('.rail [data-panel="ai"]').forEach(b=>b.classList.toggle('on',false));
  if(show) MTB.ai.render();
  setTimeout(app.applyDevice,30);
};
app.setMode = function(m){
  const el=$('#app'); el.dataset.mode=m; C.setMode(m==='client'?app.clientEdit?'edit':'preview':m);
  $('#previewBtn').classList.toggle('on',m==='preview');
  $('#clientBar').hidden = m!=='client';
  if(m==='client'){ try{ document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(()=>{}); }catch(e){} }
  else if(document.fullscreenElement){ document.exitFullscreen().catch(()=>{}); }
  setTimeout(app.applyDevice,60);
};

/* ---------- keyboard ---------- */
let elClip=null;
function onKey(e){
  const tgt=e.target; const typing = tgt && (/INPUT|TEXTAREA|SELECT/.test(tgt.tagName) || tgt.isContentEditable) && tgt.ownerDocument===document;
  if(typing) return;
  const mod=e.ctrlKey||e.metaKey, k=e.key.toLowerCase();
  if(mod && k==='z' && !e.shiftKey){ e.preventDefault(); C.undo(); }
  else if(mod && (k==='y' || (k==='z'&&e.shiftKey))){ e.preventDefault(); C.redo(); }
  else if(mod && k==='s'){ e.preventDefault(); app.saveVersion(); }
  else if(C.mode!=='edit') return;
  else if(mod && k==='d'){ e.preventDefault(); C.duplicate(); }
  else if(mod && k==='c' && C.sel){ elClip=MTB.cleanOuter(C.sel); MTB.toast(T('copied')); }
  else if(mod && k==='v' && elClip){ e.preventDefault(); C.insert(elClip, C.sections().includes(C.sel)?'section':'after'); }
  else if(mod && e.key==='ArrowUp'){ e.preventDefault(); C.selectParent(); }
  else if(e.altKey && (e.key==='ArrowUp'||e.key==='ArrowDown')){ e.preventDefault(); C.move(e.key==='ArrowUp'?-1:1); }
  else if((e.key==='Delete'||e.key==='Backspace') && C.sel){ e.preventDefault(); C.remove(); }
  else if(e.key==='Escape'){ if(C.sel) C.select(null); }
  else if(e.key==='Enter' && C.sel && C.isText(C.sel)){ e.preventDefault(); C.startEdit(C.sel); }
}

/* ---------- start ---------- */
async function init(){
  MTB.setUiLang(MTB.uiLang());
  C.frame=$('#frame');
  $('#langBtn').querySelector('.lang-mark').textContent = L()?'ع':'EN';
  // canvas events
  C.on('select', ()=>{ MTB.inspector.render(); if(MTB.panels && $('#p-layers').classList.contains('on')){ MTB.revealLayer(C.sel); MTB.panels.layers(); } });
  C.on('change', (x)=>{ if(!x.initial) app.dirty(); app.refreshTop(); if(!x.soft) app.afterChange(); });
  C.on('editstart', ()=>{ $('#rich').hidden=false; });
  C.on('editend', ()=>{ $('#rich').hidden=true; });
  C.on('key', onKey);
  C.on('dropfile', async ({el,file})=>{ if(!/^image\//.test(file.type)) return; const src=await MTB.compress(file); if(el.tagName==='IMG') MTB.setImage(el,src); else { C.setStyle(el,'background-image',`url("${src}")`,true); C.setStyle(el,'background-size','cover',true); C.commit('bg'); } });
  C.on('link', h=>{ const ps=app.project&&app.project.pages; const i=ps?ps.findIndex(x=>x.file===h.split('#')[0]):-1; if(i>=0) return app.switchPage(i); MTB.toast((L()?'Link: ':'اللينك: ')+h); });
  C.on('tbar', a=>{ const el=C.sel; if(!el) return;
    if(a==='photo'){ if(el.tagName==='IMG') MTB.inspector.img(el,'upload'); else MTB.inspector.bg(el,'upload'); }
    else if(a==='add') app.setPanel('add');
    else if(a==='more'){ if(MTB.mobile()) app.setPanel('inspect'); else { const b=document.querySelector('#insp'); b && b.scrollIntoView({block:'nearest'}); } } });
  C.on('mounted', ()=>{ try{ MTB.refreshBase(); }catch(e){}  if(!MTB.pref.get('tour1') && !MTB.isArtifact) setTimeout(()=>MTB.tour(0),700); });
  const hb=$('#helpBtn'); if(hb) hb.onclick=()=>MTB.help();
  document.addEventListener('keydown', onKey);
  // toolbar
  $('#homeBtn').onclick=()=>app.home();
  $('#undoBtn').onclick=()=>C.undo(); $('#redoBtn').onclick=()=>C.redo();
  $$('[data-device]').forEach(b=>b.onclick=()=>{ app.device=b.dataset.device; MTB.pref.set('device',app.device); app.applyDevice(); });
  $('#previewBtn').onclick=()=>app.setMode($('#app').dataset.mode==='preview'?'edit':'preview');
  $('#clientBtn').onclick=()=>{ app.clientEdit=true; app.setMode('client'); };
  $('#cbExit').onclick=()=>app.setMode('edit');
  $('#cbUndo').onclick=()=>C.undo();
  $('#cbEdit').onclick=()=>{ app.clientEdit=!app.clientEdit; C.setMode(app.clientEdit?'edit':'preview'); $('#cbEdit').classList.toggle('on',app.clientEdit); };
  $('#cbDevice').onclick=()=>{ app.device = app.device==='phone'?'desktop':'phone'; app.applyDevice(); };
  $('#langBtn').onclick=()=>{ MTB.setUiLang(L()?'ar':'en'); $('#langBtn').querySelector('.lang-mark').textContent=L()?'ع':'EN'; if(C.doc) C._wire && null; app.refreshAll(); if(!$('#ai').hidden) MTB.ai.render(); };
  $('#aiBtn').onclick=()=>app.toggleAI();
  $('#exportBtn').onclick=()=>MTB.exportDialog();
  $('#publishBtn').onclick=()=>MTB.publishDialog();
  $('#projName').onchange=()=>{ if(app.project){ app.project.name=$('#projName').value.trim()||app.project.name; app.saveNow(); } };
  $$('.rail [data-panel]').forEach(b=>b.onclick=()=>app.setPanel(b.dataset.panel));
  $('.sheet-handle').onclick=()=>$('#app').classList.remove('sheet-open');
  // rich text
  $$('#rich [data-cmd]').forEach(b=>{ b.onmousedown=e=>e.preventDefault(); b.onclick=async()=>{ const c=b.dataset.cmd; if(c==='link'){ const u=await MTB.ask(T('link'),'https://',''); if(u) C.exec('createLink',u); } else C.exec(c); }; });
  $('#richColor').oninput=e=>C.exec('foreColor',e.target.value);
  $('#richDone').onclick=()=>{ const el=C.editing; C.endEdit(); C.select(el); };
  window.addEventListener('resize', ()=>app.applyDevice());
  new ResizeObserver(()=>app.applyDevice()).observe($('#wrap'));
  window.addEventListener('beforeunload', ()=>{ if(app.project && C.doc){ app.project.html=C.serialize(); MTB.store.saveProject(app.project); } });
  document.addEventListener('visibilitychange', ()=>{ if(document.hidden) app.saveNow(); });
  $('#empty').innerHTML=`<div><h2>${T('welcome')}</h2><p>${T('welcomeSub')}</p><button type="button" class="btn primary" id="emptyGo">${T('newSite')}</button></div>`;
  $('#emptyGo').onclick=()=>app.home();
  if(MTB.mobile()) $('#app').classList.remove('sheet-open');
  MTB.panels.add();
  const last = location.hash==='#home' ? null : MTB.pref.get('last',null);
  if(!(last && await app.open(last))){ $('#empty').hidden=false; app.home(); }
  if(MTB.pref.get('aimode',null)===null && MTB.isArtifact) app.toggleAI(true);
}
document.readyState==='loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
