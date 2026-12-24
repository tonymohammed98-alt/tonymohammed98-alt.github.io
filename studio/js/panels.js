/* MT Bokra Studio by Mohamed Tony. Left panels: add, layers, theme, page, photos. */
(function(){
const MTB = window.MTB = window.MTB || {};
const T=(k,v)=>MTB.T(k,v), C=()=>MTB.canvas;
const esc = s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
MTB.esc = esc;
const $ = (s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const L = ()=>MTB.uiLang()==='en';
const nm = o=>L()?o.en:o.ar;
const docLang = ()=>{ const d=C().doc; return d && (d.documentElement.getAttribute('lang')||'ar').slice(0,2)==='en'?'en':'ar'; };
MTB.docLang = docLang;
const P = MTB.panels = {};

/* ---------- Add ---------- */
let addTab='sections', addQ='';
const pvTheme = ()=>{ const d=C().doc; const st=d&&d.getElementById('mtb-theme'); if(st){ try{ return JSON.parse(st.getAttribute('data-theme')||'{}'); }catch(e){} } return {}; };
P.add = async function(){
  const el=$('#p-add');
  const blocks = addTab==='mine' ? await MTB.store.listBlocks() : [];
  const q = addQ.trim().toLowerCase();
  const match = o=>!q || (o.ar+' '+o.en).toLowerCase().includes(q);
  let body='';
  if(addTab==='sections'){
    body = MTB.groups.map(([g,ar,en])=>{
      const items = MTB.sections.filter(s=>s.group===g && match(s));
      if(!items.length) return '';
      return `<h4>${L()?en:ar}</h4><div class="tiles">${items.map(s=>`<button type="button" class="tile" data-sec="${s.id}"><span class="mini pvbox" aria-hidden="true">${MTB.previewFrame(MTB.previewDoc(MTB.sectionHtml(s.id, docLang(), MTB.app.project&&MTB.app.project.wa), {lang:docLang(), theme:pvTheme()}), 900, 0.11)}</span><span>${esc(nm(s))}</span></button>`).join('')}</div>`;
    }).join('');
  } else if(addTab==='elements'){
    const items = MTB.elements.filter(match);
    body = `<div class="tiles">${items.map(s=>`<button type="button" class="tile small" data-el="${s.id}"><span>${esc(nm(s))}</span></button>`).join('')}<button type="button" class="tile small" data-icon="1"><span>${L()?'Icon':'أيقونة'}</span></button></div>`;
  } else {
    body = blocks.length ? `<div class="list">${blocks.filter(b=>!q||b.name.toLowerCase().includes(q)).map(b=>`<div class="row"><button type="button" class="grow" data-block="${b.id}">${esc(b.name)}</button><button type="button" class="ib" data-delblock="${b.id}" title="${T('delete')}"><svg viewBox="0 0 24 24"><path d="M4 7h16M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div>`).join('')}</div>` : `<p class="hint">${T('noMyBlocks')}</p>`;
  }
  el.innerHTML = `<div class="ph"><h3>${T('add')}</h3></div>
   <div class="seg full" role="tablist"><button type="button" data-tab="sections" class="${addTab==='sections'?'on':''}">${T('sections')}</button><button type="button" data-tab="elements" class="${addTab==='elements'?'on':''}">${T('elements')}</button><button type="button" data-tab="mine" class="${addTab==='mine'?'on':''}">${T('myblocks')}</button></div>
   <input class="in search" type="search" placeholder="${T('search')}" value="${esc(addQ)}">
   <p class="hint">${T('addHint')}</p><div class="pbody">${body}</div>`;
  el.querySelector('.search').addEventListener('input',e=>{ addQ=e.target.value; const pos=e.target.selectionStart; P.add().then(()=>{ const s=$('#p-add .search'); s.focus(); s.setSelectionRange(pos,pos); }); });
  $$('[data-tab]',el).forEach(b=>b.onclick=()=>{ addTab=b.dataset.tab; P.add(); });
  $$('[data-sec]',el).forEach(b=>b.onclick=()=>MTB.addSection(b.dataset.sec));
  MTB.fitPreviews(el);
  $$('[data-el]',el).forEach(b=>b.onclick=()=>{ const e=MTB.elements.find(x=>x.id===b.dataset.el); MTB.ensureBase(); C().insert(e.html(MTB.ctx(docLang(),MTB.app.project.wa)),'inside'); MTB.toast(T('sectionAdded')); MTB.mobileClose(); });
  $$('[data-icon]',el).forEach(b=>b.onclick=()=>MTB.iconPicker());
  $$('[data-block]',el).forEach(b=>b.onclick=async()=>{ const bl=(await MTB.store.listBlocks()).find(x=>x.id===b.dataset.block); if(bl){ C().insert(bl.html, bl.section?'section':'inside'); MTB.toast(T('sectionAdded')); MTB.mobileClose(); } });
  $$('[data-delblock]',el).forEach(b=>b.onclick=async()=>{ await MTB.store.deleteBlock(b.dataset.delblock); P.add(); });
};
/* studio sections need the studio's base styles; add them to a site that was not made here */
MTB.ensureBase = function(){
  const d=C().doc; if(!d||d.getElementById('mtb-base')) return false;
  const th = MTB.defaultTheme();
  const st=d.createElement('style'); st.id='mtb-theme'; st.setAttribute('data-theme',JSON.stringify(th)); st.textContent = MTB.themeCss(th).replace(':root','.mtb');
  const base=d.createElement('style'); base.id='mtb-base'; base.textContent = MTB.baseCss.replace(/^\*\{[^}]*\}/m,'').replace('html{overflow-x:clip;scroll-behavior:smooth;scroll-padding-top:80px}','');
  const ln=d.createElement('link'); ln.rel='stylesheet'; ln.id='mtb-fonts'; ln.href=MTB.fontsHref([th.display,th.text]);
  d.head.append(ln,st,base); d.documentElement.setAttribute('data-mtb-foreign','');
  return true;
};
/* keep the studio's base styles current, so sections added later look right in older projects */
MTB.refreshBase = function(){
  const d=C().doc; const el=d&&d.getElementById('mtb-base'); if(!el) return false;
  const css = d.documentElement.hasAttribute('data-mtb-foreign') ? MTB.baseCss.replace(/^\*\{[^}]*\}/m,'').replace('html{overflow-x:clip;scroll-behavior:smooth;scroll-padding-top:80px}','') : MTB.baseCss;
  if(el.textContent===css) return false; el.textContent=css; return true;
};
MTB.addSection = function(id){
  try{ MTB.refreshBase(); }catch(e){}
  MTB.ensureBase();
  let html = MTB.sectionHtml(id, docLang(), MTB.app.project.wa);
  const d=C().doc;
  if(!d.body.classList.contains('mtb')) html = html.replace(/^<(\w+)([^>]*?)class="/, '<$1$2class="mtb ').replace(/^<(\w+)(?![^>]*class=)/, '<$1 class="mtb"');
  C().insert(html,'section'); MTB.toast(T('sectionAdded')); MTB.mobileClose();
};

/* ---------- Layers ---------- */
let open = new Set();
P.layers = function(){
  const el=$('#p-layers'); const c=C(); if(!c.doc){ el.innerHTML=''; return; }
  const secs=c.sections(); const sel=c.sel;
  const row=(n,depth,isSec)=>{
    const kids=[...n.children].filter(k=>!['SCRIPT','STYLE','LINK','META','NOSCRIPT','TEMPLATE','BR'].includes(k.tagName) && k.tagName!=='MTB-UI');
    const key = c.pathOf(n)?.join('.')||'';
    const isOpen = open.has(key);
    const hidden = n.hasAttribute('hidden');
    const txt = (n.innerText||'').trim().replace(/\s+/g,' ').slice(0,38);
    return `<div class="lyr${n===sel?' on':''}${hidden?' off':''}" data-key="${key}" style="--d:${depth}">
      ${kids.length&&depth<6?`<button type="button" class="tw${isOpen?' open':''}" data-tw="${key}" aria-label="expand"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>`:'<span class="tw"></span>'}
      ${isSec?'<span class="grip" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/></svg></span>':''}
      <button type="button" class="lname" data-pick="${key}"><b>${esc(c.label(n))}</b><small>${esc(txt)}</small></button>
      <button type="button" class="ib sm" data-eye="${key}" title="${hidden?T('show'):T('hide')}"><svg viewBox="0 0 24 24">${hidden?'<path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.4 5.2A9 9 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.1 6.1A17 17 0 0 0 2 12s3.6 7 10 7a9 9 0 0 0 4-1"/>':'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'}</svg></button>
    </div>${isOpen?kids.map(k=>row(k,depth+1,false)).join(''):''}`;
  };
  el.innerHTML = `<div class="ph"><h3>${T('layers')}</h3></div><div class="pbody"><div class="layers" id="lyrs">${secs.map(s=>`<div class="lgrp" data-skey="${c.pathOf(s)?.join('.')}">${row(s,0,true)}</div>`).join('') || `<p class="hint">${T('emptyPage')}</p>`}</div></div>`;
  const get = k=>c.selectPath(k===''?[]:k.split('.').map(Number));
  $$('[data-pick]',el).forEach(b=>b.onclick=()=>{ const n=get(b.dataset.pick); if(n){ c.select(n); n.scrollIntoView({block:'center',behavior:'smooth'}); MTB.mobileClose(); } });
  $$('[data-tw]',el).forEach(b=>b.onclick=()=>{ const k=b.dataset.tw; open.has(k)?open.delete(k):open.add(k); P.layers(); });
  $$('[data-eye]',el).forEach(b=>b.onclick=()=>{ const n=get(b.dataset.eye); if(!n) return; n.hasAttribute('hidden')?n.removeAttribute('hidden'):n.setAttribute('hidden',''); c.commit('hide'); });
  if(window.Sortable && secs.length>1){
    Sortable.create($('#lyrs'),{handle:'.grip',animation:160,draggable:'.lgrp',onEnd:(ev)=>{
      if(ev.oldIndex===ev.newIndex) return;
      const list=c.sections(); const moved=list[ev.oldIndex]; const target=list[ev.newIndex];
      if(!moved||!target) return;
      if(ev.newIndex>ev.oldIndex) target.after(moved); else target.before(moved);
      c.commit('move'); c.select(moved);
    }});
  }
};
MTB.revealLayer = function(el){
  const c=C(); if(!el) return;
  let p=el.parentElement; while(p && p!==c.doc.body){ const k=c.pathOf(p); if(k) open.add(k.join('.')); p=p.parentElement; }
};

/* ---------- Theme ---------- */
function readTheme(){
  const st=C().doc && C().doc.getElementById('mtb-theme');
  if(!st) return null;
  try{ return Object.assign(MTB.defaultTheme(), JSON.parse(st.getAttribute('data-theme')||'{}')); }catch(e){ return MTB.defaultTheme(); }
}
function writeTheme(t){
  const d=C().doc; const st=d.getElementById('mtb-theme');
  st.setAttribute('data-theme',JSON.stringify(t));
  st.textContent = d.documentElement.hasAttribute('data-mtb-foreign') ? MTB.themeCss(t).replace(':root','.mtb') : MTB.themeCss(t);
  let ln=d.getElementById('mtb-fonts'); if(!ln){ ln=d.createElement('link'); ln.rel='stylesheet'; ln.id='mtb-fonts'; d.head.insertBefore(ln, st); }
  ln.href = MTB.fontsHref([t.display,t.text]);
  C().commitSoon('theme');
}
MTB.readTheme = readTheme; MTB.writeTheme = writeTheme;
/* colours declared as CSS variables in a site that was not made here */
function siteVars(){
  const d=C().doc; const out={};
  d.querySelectorAll('style').forEach(s=>{ if(s.id==='mtb-theme'||s.id==='mtb-base'||s.hasAttribute('data-mtb-ui')) return;
    const css=s.textContent; const re=/:root\s*\{([^}]*)\}/g; let m;
    while((m=re.exec(css))){ m[1].split(';').forEach(dec=>{ const i=dec.indexOf(':'); if(i<0) return; const k=dec.slice(0,i).trim(), v=dec.slice(i+1).trim(); if(k.startsWith('--') && isColor(v)) out[k]=v; }); }
  });
  const ov = d.getElementById('mtb-overrides');
  if(ov){ const m=/:root\s*\{([^}]*)\}/.exec(ov.textContent); if(m) m[1].split(';').forEach(dec=>{ const i=dec.indexOf(':'); if(i>0){ const k=dec.slice(0,i).trim(); if(k in out || k.startsWith('--')) out[k]=dec.slice(i+1).replace('!important','').trim(); } }); }
  return out;
}
const isColor = v=>/^#([0-9a-f]{3,8})$/i.test(v)||/^(rgb|hsl)a?\(/i.test(v);
function writeOverride(vars, fonts){
  const d=C().doc; let ov=d.getElementById('mtb-overrides');
  if(!ov){ ov=d.createElement('style'); ov.id='mtb-overrides'; d.head.appendChild(ov); }
  const prev = ov.getAttribute('data-fonts'); const f = fonts!==undefined ? fonts : (prev?JSON.parse(prev):{});
  const cur = {}; const m=/:root\s*\{([^}]*)\}/.exec(ov.textContent||''); if(m) m[1].split(';').forEach(dec=>{ const i=dec.indexOf(':'); if(i>0) cur[dec.slice(0,i).trim()]=dec.slice(i+1).replace('!important','').trim(); });
  Object.assign(cur, vars||{});
  let css = ':root{'+Object.entries(cur).map(([k,v])=>k+':'+v).join(';')+'}';
  if(f.display) css += `h1,h2,h3,h4{font-family:"${f.display}",system-ui,sans-serif!important}`;
  if(f.text) css += `body{font-family:"${f.text}",system-ui,sans-serif!important}`;
  ov.textContent = css; ov.setAttribute('data-fonts', JSON.stringify(f));
  let ln=d.getElementById('mtb-fonts-ov'); const href=MTB.fontsHref([f.display,f.text]);
  if(href){ if(!ln){ ln=d.createElement('link'); ln.rel='stylesheet'; ln.id='mtb-fonts-ov'; d.head.insertBefore(ln, ov); } ln.href=href; } else if(ln) ln.remove();
  C().commitSoon('theme');
}
MTB.toHex = function(c){
  if(!c) return '#000000'; if(/^#[0-9a-f]{6}$/i.test(c)) return c.toLowerCase();
  if(/^#[0-9a-f]{3}$/i.test(c)) return '#'+c.slice(1).split('').map(x=>x+x).join('');
  const m=/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/.exec(c); if(m) return '#'+[m[1],m[2],m[3]].map(n=>Math.round(+n).toString(16).padStart(2,'0')).join('');
  try{ const cv=document.createElement('canvas').getContext('2d'); cv.fillStyle=c; return cv.fillStyle.length===7?cv.fillStyle:'#000000'; }catch(e){ return '#000000'; }
};
const fontOpts = (list,cur,keep)=>(keep?`<option value="">${T('keep')}</option>`:'')+list.map(f=>`<option value="${esc(f)}"${f===cur?' selected':''} style="font-family:'${esc(f)}'">${esc(f)}</option>`).join('');
P.theme = function(){
  const el=$('#p-theme'); const c=C(); if(!c.doc){ el.innerHTML=''; return; }
  const t=readTheme();
  let html=`<div class="ph"><h3>${T('theme')}</h3></div><div class="pbody">`;
  if(t){
    html += `<h4>${T('palettes')}</h4><div class="pals">${MTB.palettes.map(p=>`<button type="button" class="pal${t.palette===p.id?' on':''}" data-pal="${p.id}" title="${esc(nm(p))}"><span style="background:${p.v.bg}"></span><span style="background:${p.v.surface}"></span><span style="background:${p.v.ink}"></span><span style="background:${p.v.accent}"></span><small>${esc(nm(p))}</small></button>`).join('')}</div>
    <h4>${T('colors')}</h4><div class="colors">${MTB.colorVars.map(([k,ar,en])=>`<label class="crow"><input type="color" data-cv="${k}" value="${MTB.toHex(t[k])}"><span>${L()?en:ar}</span><code>${esc(t[k])}</code></label>`).join('')}</div>
    <h4>${T('fonts')}</h4>
    <label class="fld"><span>${T('fDisplay')}</span><select class="in" data-tf="display">${fontOpts(MTB.fonts.display,t.display)}</select></label>
    <label class="fld"><span>${T('fText')}</span><select class="in" data-tf="text">${fontOpts(MTB.fonts.text,t.text)}</select></label>
    <label class="fld"><span>${T('baseSize')} <output>${t.size}px</output></span><input type="range" min="14" max="20" step="1" value="${t.size}" data-tn="size" data-u="px"></label>
    <label class="fld"><span>${T('corners')} <output>${t.radius}px</output></span><input type="range" min="0" max="28" step="1" value="${t.radius}" data-tn="radius" data-u="px"></label>
    <label class="fld"><span>${T('maxWidth')} <output>${t.max}px</output></span><input type="range" min="880" max="1440" step="20" value="${t.max}" data-tn="max" data-u="px"></label>
    <label class="fld"><span>${T('spacing')} <output>${t.space}px</output></span><input type="range" min="36" max="160" step="4" value="${t.space}" data-tn="space" data-u="px"></label>`;
  }
  if(!t || c.doc.documentElement.hasAttribute('data-mtb-foreign')){
    const vars=siteVars(); const ks=Object.keys(vars);
    const ov=c.doc.getElementById('mtb-overrides'); const f = ov && ov.getAttribute('data-fonts') ? JSON.parse(ov.getAttribute('data-fonts')) : {};
    html += `<h4>${T('siteVars')}</h4>${ks.length?`<div class="colors">${ks.map(k=>`<label class="crow"><input type="color" data-sv="${esc(k)}" value="${MTB.toHex(vars[k])}"><span>${esc(k.replace(/^--/,''))}</span><code>${esc(vars[k])}</code></label>`).join('')}</div>`:`<p class="hint">${T('noVars')}</p>`}
    <h4>${T('overrideFonts')}</h4>
    <label class="fld"><span>${T('fDisplay')}</span><select class="in" data-of="display">${fontOpts(MTB.fonts.display,f.display,true)}</select></label>
    <label class="fld"><span>${T('fText')}</span><select class="in" data-of="text">${fontOpts(MTB.fonts.text,f.text,true)}</select></label>`;
  }
  html += `</div>`;
  el.innerHTML = html;
  $$('[data-pal]',el).forEach(b=>b.onclick=()=>{ const p=MTB.palettes.find(x=>x.id===b.dataset.pal); const nt=Object.assign(readTheme(),p.v,{palette:p.id}); writeTheme(nt); c.commit('theme'); P.theme(); });
  $$('[data-cv]',el).forEach(i=>i.oninput=()=>{ const nt=readTheme(); nt[i.dataset.cv]=i.value; nt.palette='custom'; writeTheme(nt); i.parentElement.querySelector('code').textContent=i.value; });
  $$('[data-tf]',el).forEach(s=>s.onchange=()=>{ const nt=readTheme(); nt[s.dataset.tf]=s.value; writeTheme(nt); });
  $$('[data-tn]',el).forEach(r=>r.oninput=()=>{ const nt=readTheme(); nt[r.dataset.tn]=+r.value; writeTheme(nt); r.parentElement.querySelector('output').textContent=r.value+'px'; });
  $$('[data-sv]',el).forEach(i=>i.oninput=()=>{ writeOverride({[i.dataset.sv]:i.value}); i.parentElement.querySelector('code').textContent=i.value; });
  $$('[data-of]',el).forEach(s=>s.onchange=()=>{ const ov=c.doc.getElementById('mtb-overrides'); const f = ov && ov.getAttribute('data-fonts') ? JSON.parse(ov.getAttribute('data-fonts')) : {}; f[s.dataset.of]=s.value; writeOverride(null,f); });
};

/* ---------- Page ---------- */
function meta(d,sel,attr){ const m=d.querySelector(sel); return m? (m.getAttribute(attr)||'') : ''; }
function setMeta(d,name,val,isProp){
  const sel = isProp?`meta[property="${name}"]`:`meta[name="${name}"]`;
  let m=d.querySelector(sel); if(!m){ m=d.createElement('meta'); m.setAttribute(isProp?'property':'name',name); d.head.appendChild(m); }
  m.setAttribute('content',val);
}
P.page = async function(){
  const el=$('#p-page'); const c=C(); const d=c.doc; if(!d){ el.innerHTML=''; return; }
  const pr=MTB.app.project; const lang=docLang();
  const vers = await MTB.store.listVersions(pr.id); if(C().doc!==d) return;
  const hasFloat = !!d.querySelector('.mtb-float');
  const custom = d.getElementById('mtb-custom');
  const pages = MTB.app.pages(); const curI = pr.cur||0;
  const pagesBox = `<div class="pages-box"><div class="pages-head"><b>${T('sitePages')}</b><button type="button" class="btn small primary" id="pgAdd">+ ${T('addPage')}</button></div>
   ${pages.map((pg,i)=>`<div class="pg-row${i===curI?' on':''}"><button type="button" class="pg-open" data-pgo="${i}"><b>${esc(pg.name)}</b><code dir="ltr">${esc(pg.file)}</code></button>
     ${i>0?`<button type="button" class="ib sm" data-pgu="${i}" title="${T('moveUp')}"><svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button><button type="button" class="ib sm" data-pgr="${i}" title="${T('rename')}"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/></svg></button><button type="button" class="ib sm danger" data-pgd="${i}" title="${T('delete')}"><svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>`:`<button type="button" class="ib sm" data-pgr="${i}" title="${T('rename')}"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/></svg></button>`}</div>`).join('')}
   ${pages.length===1?`<p class="hint">${T('pagesHint')}</p>`:''}</div>`;
  el.innerHTML = `<div class="ph"><h3>${T('page')}</h3></div><div class="pbody">${pagesBox}
   <label class="fld"><span>${T('pTitle')}</span><input class="in" id="pgTitle" value="${esc(d.title)}"></label>
   <label class="fld"><span>${T('pDesc')}</span><textarea class="in" id="pgDesc" rows="3">${esc(meta(d,'meta[name=description]','content'))}</textarea></label>
   <div class="fld"><span>${T('plang')}</span><div class="seg"><button type="button" data-lang="ar" class="${lang==='ar'?'on':''}">${T('arabic')}</button><button type="button" data-lang="en" class="${lang==='en'?'on':''}">${T('english')}</button></div></div>
   <label class="fld"><span>${T('waNum')}</span><input class="in" id="pgWa" dir="ltr" inputmode="tel" placeholder="2010xxxxxxxx" value="${esc(pr.wa||'')}"></label>
   <label class="chk"><input type="checkbox" id="pgFloat" ${hasFloat?'checked':''}><span>${T('floatWa')}</span></label>
   <div class="fld"><span>${T('siteIcon')}</span><div class="row"><img id="pgIcoPrev" alt="" style="width:32px;height:32px;border-radius:6px;object-fit:cover;background:#eee" src="${esc((d.querySelector('link[rel~=icon]')||{}).href||'')}"><button type="button" class="btn small" id="pgIcoUp">${T('upload')}</button><button type="button" class="btn small" id="pgIcoPick">${T('fromPage')}</button></div><p class="hint">${T('siteIconHint')}</p></div>
   <div class="fld"><span>${T('ogImg')}</span><div class="row"><input class="in" id="pgOg" dir="ltr" value="${esc(meta(d,'meta[property="og:image"]','content'))}"><button type="button" class="btn small" id="pgOgPick">${T('fromPage')}</button></div></div>
   ${custom||d.getElementById('mtb-base')?`<label class="fld"><span>${T('customCss')}</span><textarea class="in code" id="pgCss" rows="5" dir="ltr" spellcheck="false">${esc(custom?custom.textContent:'')}</textarea></label>`:`<label class="fld"><span>${T('customCss')}</span><textarea class="in code" id="pgCss" rows="5" dir="ltr" spellcheck="false"></textarea></label>`}
   <details class="box"><summary>${T('findReplace')}</summary>
     <label class="fld"><span>${T('find')}</span><input class="in" id="frF"></label>
     <label class="fld"><span>${T('replaceWith')}</span><input class="in" id="frR"></label>
     <button type="button" class="btn small" id="frGo">${T('replaceAll')}</button></details>
   <details class="box"><summary>${T('check')}</summary><div id="chkOut"></div><button type="button" class="btn small" id="chkGo">${T('runCheck')}</button></details>
   <details class="box" open><summary>${T('versions')}</summary>
     <button type="button" class="btn small" id="verSave">${T('saveVersion')}</button>
     <div class="list">${vers.length?vers.map(v=>`<div class="row"><span class="grow">${esc(v.label||'')} <small>${new Date(v.at).toLocaleString(L()?'en-GB':'ar-EG',{dateStyle:'medium',timeStyle:'short'})}</small></span><button type="button" class="btn small ghost" data-ver="${v.vid}">${T('restore')}</button></div>`).join(''):`<p class="hint">${T('noVersions')}</p>`}</div></details>
   ${pr.source&&pr.source.foreign?`<label class="chk"><input type="checkbox" id="pgScripts" ${pr.runScripts?'checked':''}><span>${T('scripts')}</span></label><p class="hint">${T('scriptsHint')}</p>`:''}
   <button type="button" class="btn small ghost" id="kbBtn">${T('shortcuts')}</button>
  </div>`;
  const ch = (fn)=>e=>{ fn(e.target.value); c.commitSoon('page'); };
  $('#pgTitle').oninput = ch(v=>{ d.title=v; setMeta(d,'og:title',v,true); });
  $('#pgDesc').oninput = ch(v=>{ setMeta(d,'description',v); setMeta(d,'og:description',v,true); });
  $('#pgOg').oninput = ch(v=>setMeta(d,'og:image',v,true));
  const setIco = src=>{ let l=d.querySelector('link[rel~=icon]'); if(!l){ l=d.createElement('link'); l.rel='icon'; d.head.appendChild(l); } l.setAttribute('href',src); $('#pgIcoPrev').src=src; c.commit('page'); };
  $('#pgIcoUp').onclick = ()=>MTB.pickFile('image/*', async f=>setIco(await MTB.compress(f, 256)));
  $('#pgIcoPick').onclick = ()=>MTB.pickPageImage(setIco);
  $('#pgOgPick').onclick = ()=>MTB.pickPageImage(src=>{ $('#pgOg').value=src; setMeta(d,'og:image',src,true); c.commit('page'); });
  el.querySelectorAll('[data-pgo]').forEach(b=>b.onclick=()=>MTB.app.switchPage(+b.dataset.pgo));
  el.querySelectorAll('[data-pgu]').forEach(b=>b.onclick=()=>MTB.app.movePage(+b.dataset.pgu,-1));
  el.querySelectorAll('[data-pgr]').forEach(b=>b.onclick=async()=>{ const i=+b.dataset.pgr; const v=await MTB.ask(T('rename'), T('pageName'), pages[i].name); if(v&&v.trim()) MTB.app.renamePage(i, v.trim()); });
  el.querySelectorAll('[data-pgd]').forEach(b=>b.onclick=async()=>{ const i=+b.dataset.pgd; const ok=await MTB.confirm(T('deletePageQ',{n:pages[i].name})); if(ok) MTB.app.deletePage(i); });
  $('#pgAdd').onclick = async()=>{
    const v = await MTB.choose(T('addPage'), T('addPageHow'), [{label:T('pageBlank'),value:'blank',primary:true},{label:T('pageCopy'),value:'copy'},{label:T('cancel'),value:null}]);
    if(!v) return; const name = await MTB.ask(T('addPage'), T('pageName'), v==='copy'?pages[curI].name+' 2':(L()?'About':'من إحنا'));
    if(name && name.trim()) MTB.app.addPage(name.trim(), v);
  };
  $('#pgWa').oninput = e=>{ pr.wa=e.target.value.replace(/[^\d]/g,''); if(pr.wa.length>=10){ d.querySelectorAll('a[href*="wa.me/"],form[action*="wa.me/"]').forEach(x=>{ const at=x.tagName==='FORM'?'action':'href'; x.setAttribute(at, x.getAttribute(at).replace(/wa\.me\/\d*/,'wa.me/'+pr.wa)); }); c.commitSoon('wa'); } MTB.app.dirty(); };
  $$('[data-lang]',el).forEach(b=>b.onclick=()=>{ d.documentElement.lang=b.dataset.lang; d.documentElement.dir=b.dataset.lang==='en'?'ltr':'rtl'; c.commit('lang'); P.page(); });
  $('#pgFloat').onchange = e=>{
    const f=d.querySelector('.mtb-float');
    if(e.target.checked && !f){ MTB.ensureBase(); d.body.insertAdjacentHTML('beforeend',`<a class="mtb-float${d.body.classList.contains('mtb')?'':' mtb'}" href="https://wa.me/${(pr.wa||'201000000000')}" target="_blank" rel="noopener" aria-label="WhatsApp">${MTB.waIcon}<span>${lang==='en'?'WhatsApp':'واتساب'}</span></a>`); }
    else if(!e.target.checked && f) f.remove();
    c.commit('float');
  };
  $('#pgCss').oninput = ch(v=>{ let s=d.getElementById('mtb-custom'); if(!s){ s=d.createElement('style'); s.id='mtb-custom'; d.head.appendChild(s); } s.textContent=v; });
  $('#frGo').onclick = ()=>{
    const f=$('#frF').value, r=$('#frR').value; if(!f) return;
    let n=0; const w=d.createTreeWalker(d.body,NodeFilter.SHOW_TEXT,{acceptNode:x=>x.parentElement&&!['SCRIPT','STYLE'].includes(x.parentElement.tagName)&&!x.parentElement.closest('mtb-ui')?1:2});
    const nodes=[]; while(w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(t=>{ if(t.textContent.includes(f)){ n+=t.textContent.split(f).length-1; t.textContent=t.textContent.split(f).join(r); } });
    d.querySelectorAll('[alt],[title],[placeholder]').forEach(x=>['alt','title','placeholder'].forEach(a=>{ const v=x.getAttribute(a); if(v&&v.includes(f)){ n+=v.split(f).length-1; x.setAttribute(a,v.split(f).join(r)); } }));
    if(n) c.commit('replace'); MTB.toast(T('replaced',{n}));
  };
  $('#chkGo').onclick = ()=>{
    const out=[]; const h1=d.querySelectorAll('h1').length; if(h1!==1) out.push([T('checkH1',{n:h1}),'h1']);
    const noAlt=[...d.querySelectorAll('img')].filter(i=>!i.hasAttribute('alt')); if(noAlt.length) out.push([T('checkAlt',{n:noAlt.length}),noAlt[0]]);
    if(!d.title || d.title.length>65) out.push([T('checkTitle'),null]);
    if(!meta(d,'meta[name=description]','content')) out.push([T('checkDesc'),null]);
    const dead=[...d.querySelectorAll('a[href="#"],a:not([href])')].filter(a=>!a.closest('mtb-ui')); if(dead.length) out.push([T('checkLinks',{n:dead.length}),dead[0]]);
    if(!d.querySelector('a[href*="wa.me"],a[href*="whatsapp"]')) out.push([T('checkWa'),null]);
    const box=$('#chkOut'); box.innerHTML = out.length? out.map((o,i)=>`<button type="button" class="chkrow" data-i="${i}">${esc(o[0])}</button>`).join('') : `<p class="ok">${T('checkOk')}</p>`;
    $$('.chkrow',box).forEach(b=>b.onclick=()=>{ let t=out[+b.dataset.i][1]; if(t==='h1') t=d.querySelector('h1'); if(t&&t.nodeType===1){ c.select(t); t.scrollIntoView({block:'center',behavior:'smooth'}); } });
  };
  $('#verSave').onclick = async()=>{ await MTB.app.saveVersion(); P.page(); };
  $$('[data-ver]',el).forEach(b=>b.onclick=async()=>{ const v=await MTB.store.getVersion(b.dataset.ver); if(v){ await MTB.app.saveVersion(T('undoAction')); await MTB.app.load(v.html); P.page(); } });
  const sc=$('#pgScripts'); if(sc) sc.onchange=async e=>{ pr.runScripts=e.target.checked; const html=c.serialize(); await MTB.app.load(html); };
  $('#kbBtn').onclick = ()=>MTB.shortcuts();
};

/* ---------- Photos ---------- */
P.media = async function(){
  const el=$('#p-media'); const c=C(); const d=c.doc; if(!d){ el.innerHTML=''; return; }
  const imgs=[...d.querySelectorAll('img')].filter(i=>!i.closest('mtb-ui'));
  const lib = (await MTB.store.get('library'))||[];
  el.innerHTML = `<div class="ph"><h3>${T('media')}</h3></div><div class="pbody">
   <button type="button" class="btn primary full" id="mUp">${T('upload')}</button><p class="hint">${T('uploadHint')}</p>
   <h4>${T('pagePhotos')} <small>${imgs.length}</small></h4>
   <div class="thumbs">${imgs.map((im,i)=>`<button type="button" class="thumb" data-pi="${i}"><img src="${esc(im.currentSrc||im.src)}" alt="" loading="lazy"></button>`).join('')}</div>
   <h4>${T('library')} <small>${lib.length}</small></h4>
   <div class="thumbs">${lib.map((src,i)=>`<button type="button" class="thumb" data-li="${i}"><img src="${src}" alt="" loading="lazy"></button>`).join('')}</div></div>`;
  $$('[data-pi]',el).forEach(b=>b.onclick=()=>{ const im=imgs[+b.dataset.pi]; c.select(im); im.scrollIntoView({block:'center',behavior:'smooth'}); MTB.mobileClose(); });
  $$('[data-li]',el).forEach(b=>b.onclick=()=>{ const src=lib[+b.dataset.li]; const s=c.sel; if(s && s.tagName==='IMG'){ MTB.setImage(s,src); } else MTB.toast(T('noSel')); });
  $('#mUp').onclick = ()=>MTB.pickFile('image/*', async f=>{ const src=await MTB.compress(f); lib.unshift(src); await MTB.store.set('library', lib.slice(0,40)); const s=c.sel; if(s&&s.tagName==='IMG') MTB.setImage(s,src); P.media(); });
};

P.refresh = function(which){
  const open = $('.panel.on'); const id = which || (open && open.id.slice(2));
  if(id && P[id]) P[id]();
};
})();
