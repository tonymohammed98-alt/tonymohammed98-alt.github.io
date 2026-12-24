/* MT Bokra Studio by Mohamed Tony. The canvas: loads a page into a frame, selection, inline text editing, undo history. */
(function(){
const MTB = window.MTB = window.MTB || {};
const T = (k,v)=>MTB.T(k,v);
const TEXT_TAGS = new Set('H1 H2 H3 H4 H5 H6 P SPAN A BUTTON LI B STRONG EM I SMALL LABEL BLOCKQUOTE FIGCAPTION TD TH DT DD SUMMARY BDI CITE Q TIME MARK U S SUP SUB CODE PRE ADDRESS LEGEND CAPTION'.split(' '));
const SINGLE_LINE = new Set('H1 H2 H3 H4 H5 H6 A BUTTON SPAN LABEL SUMMARY SMALL B STRONG BDI TD TH DT LEGEND CAPTION'.split(' '));
const SKIP = new Set(['SCRIPT','STYLE','LINK','META','NOSCRIPT','TEMPLATE','BASE','TITLE']);
const BLOCKS = new Set('DIV SECTION ARTICLE ASIDE HEADER FOOTER MAIN NAV UL OL TABLE FORM FIGURE P H1 H2 H3 H4 H5 H6 BLOCKQUOTE DETAILS DL FIELDSET HR PRE IMG PICTURE VIDEO IFRAME SVG'.split(' '));

const EDIT_CSS = `
iframe,video,embed,object{pointer-events:none!important}
[contenteditable=true]{outline:2px solid #2563eb!important;outline-offset:3px;cursor:text!important;-webkit-user-modify:read-write}
.reveal,.fade-in,.fade-up,.fadeIn,[data-aos],.aos-init,.js-reveal,.wow,.will-animate,.is-hidden-anim,.anim,.animate-on-scroll,.reveal-up,.reveal-left,.reveal-right,.scroll-reveal,.sr,.lazyload,.lazy,.gs-reveal,[data-reveal],[data-animate],[data-scroll]{opacity:1!important;transform:none!important;visibility:visible!important}
html{scroll-behavior:auto!important}
a,button{cursor:default}
`;

const C = MTB.canvas = {
  frame:null, doc:null, win:null, sel:null, hover:null, editing:null, mode:'edit',
  hist:[], hi:-1, base:null, runScripts:false, ui:null, listeners:{},
  on(ev,fn){ (this.listeners[ev]=this.listeners[ev]||[]).push(fn); },
  emit(ev,a){ (this.listeners[ev]||[]).forEach(f=>{ try{f(a);}catch(e){ console.error(e); } }); }
};

/* ---------- turning a site's scripts off while editing, and back on for export ---------- */
function neutralize(html){
  const d = new DOMParser().parseFromString(html,'text/html');
  d.querySelectorAll('script').forEach(s=>{
    const t=(s.getAttribute('type')||'').toLowerCase();
    if(t.includes('json')||t==='text/mtb-off') return;
    s.setAttribute('data-mtb-type', s.getAttribute('type')||''); s.setAttribute('type','text/mtb-off');
  });
  d.querySelectorAll('*').forEach(el=>{
    for(const a of [...el.attributes]){ if(/^on[a-z]+$/i.test(a.name)){ el.setAttribute('data-mtb-'+a.name, a.value); el.removeAttribute(a.name); } }
  });
  d.querySelectorAll('meta[http-equiv]').forEach(m=>{ if(/refresh/i.test(m.getAttribute('http-equiv'))){ m.setAttribute('data-mtb-http-equiv',m.getAttribute('http-equiv')); m.removeAttribute('http-equiv'); } });
  d.querySelectorAll('dialog[open]').forEach(x=>x.removeAttribute('open'));
  // photos the site would load with its own scripts or only when scrolled to: show them while editing
  d.querySelectorAll('img,source').forEach(el=>{
    const ds = el.getAttribute('data-src')||el.getAttribute('data-lazy-src')||el.getAttribute('data-original')||el.getAttribute('data-lazy');
    const cur = el.getAttribute(el.tagName==='SOURCE'?'srcset':'src')||'';
    const tiny = !cur || /^data:image\/(gif|svg)|blank|placeholder|spacer|1x1|pixel/i.test(cur);
    if(ds && tiny && el.tagName==='IMG'){ el.setAttribute('data-mtb-osrc', cur||'__none__'); el.setAttribute('src', ds); }
    const dss = el.getAttribute('data-srcset')||el.getAttribute('data-lazy-srcset');
    if(dss && !el.getAttribute('srcset')){ el.setAttribute('data-mtb-osrcset','__none__'); el.setAttribute('srcset', dss); }
    if(el.getAttribute('loading')==='lazy'){ el.setAttribute('data-mtb-loading','lazy'); el.removeAttribute('loading'); }
  });
  d.querySelectorAll('[data-bg],[data-background],[data-bg-src],[data-background-image]').forEach(el=>{
    const u = el.getAttribute('data-bg')||el.getAttribute('data-background')||el.getAttribute('data-bg-src')||el.getAttribute('data-background-image');
    if(!u || /url\(/.test(el.getAttribute('style')||'')) return;
    el.setAttribute('data-mtb-ostyle', el.getAttribute('style')||'__none__');
    el.setAttribute('style', (el.getAttribute('style')||'')+';background-image:url("'+u.replace(/"/g,'')+'")');
  });
  const dt = d.doctype ? '<!DOCTYPE html>' : '<!DOCTYPE html>';
  return dt+'\n'+d.documentElement.outerHTML;
}
function restoreTree(root){
  root.querySelectorAll('script[data-mtb-type]').forEach(s=>{ const t=s.getAttribute('data-mtb-type'); if(t) s.setAttribute('type',t); else s.removeAttribute('type'); s.removeAttribute('data-mtb-type'); });
  root.querySelectorAll('*').forEach(el=>{
    for(const a of [...el.attributes]){
      if(a.name.startsWith('data-mtb-on')){ el.setAttribute(a.name.slice(9), a.value); el.removeAttribute(a.name); }
      else if(a.name==='data-mtb-http-equiv'){ el.setAttribute('http-equiv',a.value); el.removeAttribute(a.name); }
      else if(a.name==='data-mtb-loading'){ el.setAttribute('loading',a.value); el.removeAttribute(a.name); }
      else if(a.name==='data-mtb-osrc'){ if(el.getAttribute('src')===(el.getAttribute('data-src')||el.getAttribute('data-lazy-src')||el.getAttribute('data-original')||el.getAttribute('data-lazy'))){ if(a.value==='__none__') el.removeAttribute('src'); else el.setAttribute('src',a.value); } el.removeAttribute(a.name); }
      else if(a.name==='data-mtb-osrcset'){ if(el.getAttribute('srcset')===(el.getAttribute('data-srcset')||el.getAttribute('data-lazy-srcset'))) el.removeAttribute('srcset'); el.removeAttribute(a.name); }
      else if(a.name==='data-mtb-ostyle'){ const st=el.getAttribute('style')||''; const added=st.lastIndexOf(';background-image:url('); if(added>=0 && !st.slice(added+1).includes(';')){ if(a.value==='__none__') el.removeAttribute('style'); else el.setAttribute('style',a.value); } el.removeAttribute(a.name); }
    }
  });
}
MTB.neutralize = neutralize;

/* ---------- mount a page ---------- */
C.mount = function(html, opts){
  opts = opts||{};
  this.base = opts.base||null; this.runScripts = !!opts.runScripts;
  this.sel = null; this.editing = null; this.hover = null;
  const src = this.runScripts ? html : neutralize(html);
  const frame = this.frame;
  return new Promise(res=>{
    let done=false; const finish=()=>{ if(done) return; done=true; this._wire(); this.hist=[]; this.hi=-1; this.commit('open',true); res(); };
    frame.onload = ()=>{ frame.onload=null; finish(); };
    const d = frame.contentDocument; d.open(); d.write(src); d.close();
    setTimeout(finish, 1800);
    // add base + edit style as early as possible
    this._prep(frame.contentDocument);
  });
};
C._prep = function(d){
  if(!d || !d.head) return;
  if(this.base && !d.querySelector('base[data-mtb-ui]')){
    const b=d.createElement('base'); b.href=this.base; b.setAttribute('data-mtb-ui','');
    d.head.insertBefore(b, d.head.firstChild);
  }
  if(!d.querySelector('style[data-mtb-ui]')){ const s=d.createElement('style'); s.setAttribute('data-mtb-ui',''); s.textContent=EDIT_CSS; d.head.appendChild(s); }
};
C._wire = function(){
  const d = this.doc = this.frame.contentDocument, w = this.win = this.frame.contentWindow;
  this._prep(d);
  if(!d.getElementById('mtb-helpers') && !d.getElementById('mtb-base')){
    const s=d.createElement('style'); s.id='mtb-helpers'; s.textContent=MTB.helperCss; d.head.appendChild(s);
  }
  // overlay in a shadow root so the site's CSS can not touch it
  const host = d.createElement('mtb-ui'); host.setAttribute('data-mtb-ui','');
  host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483647;display:block';
  d.documentElement.appendChild(host);
  const sh = host.attachShadow({mode:'open'});
  const rtl = MTB.uiLang()!=='en';
  sh.innerHTML = `<style>
   .b{position:fixed;pointer-events:none;box-sizing:border-box;border-radius:2px;display:none}
   .hov{border:1px dashed #2563eb;background:rgba(37,99,235,.04)}
   .sel{border:2px solid #2563eb}
   .tag{position:fixed;display:none;pointer-events:auto;align-items:center;gap:2px;background:#2563eb;color:#fff;font:500 12px/1 'IBM Plex Sans Arabic',Inter,system-ui,sans-serif;border-radius:6px;padding:3px;box-shadow:0 4px 14px rgba(15,23,42,.25);direction:${rtl?'rtl':'ltr'};white-space:nowrap}
   .tag span{padding:0 8px}
   .tag button{all:unset;cursor:pointer;width:28px;height:28px;display:grid;place-items:center;border-radius:4px}
   .tag button:hover{background:rgba(255,255,255,.18)}
   .tag svg{width:16px;height:16px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
   .hl{position:fixed;display:none;pointer-events:none;background:#2563eb;color:#fff;font:500 11px/1 Inter,system-ui,sans-serif;padding:3px 6px;border-radius:3px}
   .drop{position:fixed;display:none;height:3px;background:#f59e0b;pointer-events:none;border-radius:2px}
   @media (pointer:coarse){.tag button{width:38px;height:38px}.tag svg{width:19px;height:19px}}
  </style><div class="b hov"></div><div class="hl"></div><div class="b sel"></div><div class="drop"></div>
  <div class="tag"><span></span>
   <button data-a="up" title="${T('moveUp')}"><svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button>
   <button data-a="down" title="${T('moveDown')}"><svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button>
   <button data-a="parent" title="${T('parent')}"><svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg></button>
   <button data-a="photo" title="${T('changePhoto')}"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 8"/></svg></button>
   <button data-a="add" title="${T('addBelow')}"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
   <button data-a="edit" title="${T('editText')}"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/></svg></button>
   <button data-a="dup" title="${T('duplicate')}"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></button>
   <button data-a="del" title="${T('delete')}"><svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>
   <button data-a="more" title="${T('settings')}"><svg viewBox="0 0 24 24"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg></button>
  </div>`;
  this.ui = {host, hov:sh.querySelector('.hov'), hl:sh.querySelector('.hl'), sel:sh.querySelector('.sel'), tag:sh.querySelector('.tag'), tagName:sh.querySelector('.tag span'), drop:sh.querySelector('.drop')};
  this.ui.tag.addEventListener('click', e=>{ const b=e.target.closest('button'); if(!b) return; e.preventDefault(); e.stopPropagation(); this.action(b.dataset.a); });
  this.ui.tag.addEventListener('pointerdown', e=>e.stopPropagation());

  const opt = {capture:true};
  d.addEventListener('click', e=>this._click(e), opt);
  d.addEventListener('dblclick', e=>this._dbl(e), opt);
  d.addEventListener('mouseover', e=>this._over(e), opt);
  d.addEventListener('mouseleave', ()=>{ this.hover=null; }, opt);
  d.addEventListener('submit', e=>e.preventDefault(), opt);
  d.addEventListener('keydown', e=>this._key(e), opt);
  d.addEventListener('paste', e=>this._paste(e), opt);
  d.addEventListener('input', ()=>{ if(this.editing) this.emit('typing'); }, opt);
  d.addEventListener('dragover', e=>{ if(this.mode!=='edit') return; if([...(e.dataTransfer?.items||[])].some(i=>i.kind==='file')){ e.preventDefault(); const t=this._smart(e.target); this.hover=t; } }, opt);
  d.addEventListener('drop', e=>{ const f=e.dataTransfer?.files?.[0]; if(!f||this.mode!=='edit') return; e.preventDefault(); const t=this._smart(e.target); if(t){ this.select(t); this.emit('dropfile',{el:t,file:f}); } }, opt);
  d.addEventListener('selectionchange', ()=>this.emit('selchange'));
  const loop = ()=>{ if(this.doc!==d) return; this._draw(); w.requestAnimationFrame(loop); };
  w.requestAnimationFrame(loop);
  this.emit('mounted');
};

/* ---------- picking what was clicked ---------- */
C._smart = function(t){
  if(!t || t.nodeType!==1) t = t && t.parentElement;
  if(!t) return null;
  if(t.closest && t.closest('mtb-ui')) return null;
  if(t.closest('svg') && t.tagName.toLowerCase()!=='svg') t = t.closest('svg');
  const ab = t.closest('a,button');
  if(ab && t.tagName!=='IMG' && ab!==t){ if(!(this.sel && ab.contains(this.sel) && ab!==this.sel && t!==this.sel)) t = ab; }
  if(t===this.doc.documentElement) t = this.doc.body;
  return t;
};
C._click = function(e){
  const path = e.composedPath ? e.composedPath() : [];
  if(path.some(n=>n && n.tagName==='MTB-UI')) return;
  if(this.mode==='preview'){
    const a = e.target.closest && e.target.closest('a[href]');
    if(a){ const h=a.getAttribute('href')||''; e.preventDefault(); if(h.startsWith('#') && h.length>1){ const t=this.doc.getElementById(decodeURIComponent(h.slice(1))); t && t.scrollIntoView({behavior:'smooth'}); } else this.emit('link',h); }
    else if(e.target.closest && e.target.closest('button[type=submit],input[type=submit]')) e.preventDefault();
    return;
  }
  if(this.editing && this.editing.contains(e.target)) return;
  e.preventDefault(); e.stopPropagation();
  if(this.editing) this.endEdit();
  const t = this._smart(e.target);
  if(!t) return;
  if(t===this.sel && this.isText(t)){ this.startEdit(t, e); return; }
  this.select(t);
};
C._dbl = function(e){
  if(this.mode!=='edit') return;
  const t = this._smart(e.target); if(!t) return;
  e.preventDefault();
  if(this.isText(t)){ this.select(t); this.startEdit(t,e); }
};
C._over = function(e){ if(this.mode!=='edit') return; this.hover = this._smart(e.target); };
C.isText = function(el){
  if(!el || el.nodeType!==1) return false;
  if(el.closest('svg')) return false;
  if(TEXT_TAGS.has(el.tagName)){
    // a link or button that only holds a picture is not text
    return [...el.childNodes].some(n=>n.nodeType===3 && n.textContent.trim()) || !!el.querySelector('span,b,strong,em,i,bdi,small') && !el.querySelector('img,svg,div,section');
  }
  if(['DIV','SECTION','ARTICLE','HEADER','FOOTER'].includes(el.tagName)){
    const hasText = [...el.childNodes].some(n=>n.nodeType===3 && n.textContent.trim());
    const hasBlock = [...el.children].some(c=>BLOCKS.has(c.tagName));
    return hasText && !hasBlock;
  }
  return false;
};

/* ---------- drawing the boxes ---------- */
C._draw = function(){
  const u=this.ui; if(!u) return;
  const place=(box,el)=>{ if(!el||!el.isConnected){ box.style.display='none'; return null; } const r=el.getBoundingClientRect(); box.style.display='block'; box.style.left=r.left+'px'; box.style.top=r.top+'px'; box.style.width=r.width+'px'; box.style.height=r.height+'px'; return r; };
  const show = this.mode==='edit';
  const hv = show && this.hover && this.hover!==this.sel ? this.hover : null;
  const hr = place(u.hov, hv);
  if(hr){ u.hl.style.display='block'; u.hl.textContent=this.label(hv); u.hl.style.left=Math.max(0,hr.left)+'px'; u.hl.style.top=Math.max(0,hr.top-18)+'px'; } else u.hl.style.display='none';
  const sr = place(u.sel, show && !this.editing ? this.sel : null);
  if(sr){
    u.tag.style.display='flex'; u.tagName.textContent=this.label(this.sel);
    u.tag.querySelector('[data-a=edit]').style.display = this.isText(this.sel)?'grid':'none';
    u.tag.querySelector('[data-a=photo]').style.display = this._selPhoto?'grid':'none';
    u.tag.querySelector('[data-a=add]').style.display = this._selSec?'grid':'none';
    u.tag.querySelector('[data-a=parent]').style.display = this._selSec?'none':'grid';
    const tw=u.tag.offsetWidth, th=u.tag.offsetHeight, vw=this.win.innerWidth, vh=this.win.innerHeight;
    let top = sr.top - th - 6; if(top<4) top = Math.min(sr.bottom+6, vh-th-4); if(top<4) top=4;
    let left = MTB.uiLang()==='en' ? sr.left : sr.right - tw; left=Math.max(4,Math.min(left,vw-tw-4));
    u.tag.style.left=left+'px'; u.tag.style.top=top+'px';
  } else u.tag.style.display='none';
};
const NAMES = {H1:['عنوان رئيسي','Main heading'],H2:['عنوان','Heading'],H3:['عنوان صغير','Small heading'],H4:['عنوان','Heading'],P:['فقرة','Paragraph'],A:['لينك','Link'],BUTTON:['زرار','Button'],IMG:['صورة','Image'],SECTION:['قسم','Section'],HEADER:['هيدر','Header'],FOOTER:['فوتر','Footer'],NAV:['قائمة','Menu'],UL:['قائمة','List'],OL:['قائمة','List'],LI:['عنصر قائمة','List item'],DIV:['صندوق','Box'],SPAN:['كلام','Text'],IFRAME:['خريطة أو فيديو','Embed'],ARTICLE:['كارت','Card'],BLOCKQUOTE:['اقتباس','Quote'],MAIN:['المحتوى','Main'],BODY:['الصفحة','Page'],SVG:['أيقونة','Icon'],FORM:['فورم','Form'],INPUT:['خانة','Field'],VIDEO:['فيديو','Video'],DETAILS:['سؤال','Question'],SUMMARY:['السؤال','Question'],FIGURE:['صورة','Figure'],SMALL:['كلام صغير','Small text'],B:['كلام عريض','Bold text'],STRONG:['كلام عريض','Bold text'],HR:['خط','Divider']};
C.label = function(el){
  if(!el) return '';
  const sec = el.getAttribute && el.getAttribute('data-mtb-section');
  if(sec){ const s=MTB.sections.find(x=>x.id===sec); if(s) return MTB.uiLang()==='en'?s.en:s.ar; }
  const n = NAMES[el.tagName] || [el.tagName.toLowerCase(), el.tagName.toLowerCase()];
  if(el.classList.contains('mtb-btn')) return MTB.uiLang()==='en'?'Button':'زرار';
  return MTB.uiLang()==='en'?n[1]:n[0];
};

/* ---------- selection ---------- */
C.select = function(el){
  if(this.editing && el!==this.editing) this.endEdit();
  this.sel = el || null;
  this._selSec = !!(el && this.sections().includes(el));
  this._selPhoto = !!(el && (el.tagName==='IMG' || (this.win && /url\(/.test(this.win.getComputedStyle(el).backgroundImage||''))));
  this.emit('select', this.sel);
};
C.selectPath = function(path){ let el=this.doc && this.doc.body; if(!el||!path) return null; for(const i of path){ el = el && el.children[i]; } return el||null; };
C.pathOf = function(el){ const p=[]; while(el && el!==this.doc.body && el.parentElement){ p.unshift([...el.parentElement.children].indexOf(el)); el=el.parentElement; } return el===this.doc.body?p:null; };

/* ---------- typing on the page ---------- */
C.startEdit = function(el, ev){
  if(!this.isText(el)) return;
  this.editing = el; this._before = el.innerHTML;
  el.setAttribute('contenteditable','true'); el.setAttribute('spellcheck','false');
  el.focus({preventScroll:true});
  try{
    const d=this.doc; let r=null;
    if(ev && d.caretRangeFromPoint) r=d.caretRangeFromPoint(ev.clientX, ev.clientY);
    else if(ev && d.caretPositionFromPoint){ const p=d.caretPositionFromPoint(ev.clientX,ev.clientY); if(p){ r=d.createRange(); r.setStart(p.offsetNode,p.offset); } }
    if(!r || !el.contains(r.startContainer)){ r=d.createRange(); r.selectNodeContents(el); r.collapse(false); }
    const s=this.win.getSelection(); s.removeAllRanges(); s.addRange(r);
  }catch(e){}
  this.emit('editstart', el);
};
C.endEdit = function(){
  const el=this.editing; if(!el) return;
  el.removeAttribute('contenteditable'); el.removeAttribute('spellcheck');
  this.editing=null;
  try{ this.win.getSelection().removeAllRanges(); }catch(e){}
  if(el.innerHTML!==this._before) this.commit('text');
  this.emit('editend', el);
};
C.exec = function(cmd,val){ if(!this.editing) return; this.doc.execCommand('styleWithCSS',false,true); this.doc.execCommand(cmd,false,val); this.emit('typing'); };
C._paste = function(e){
  if(!this.editing) return;
  e.preventDefault();
  const t=(e.clipboardData||window.clipboardData).getData('text/plain');
  this.doc.execCommand('insertText',false,t);
};
C._key = function(e){
  if(this.editing){
    if(e.key==='Escape'){ e.preventDefault(); const el=this.editing; this.endEdit(); this.select(el); return; }
    if(e.key==='Enter' && !e.shiftKey){
      if(SINGLE_LINE.has(this.editing.tagName)){ e.preventDefault(); const el=this.editing; this.endEdit(); this.select(el); return; }
      e.preventDefault(); this.doc.execCommand('insertLineBreak');
    }
    if((e.ctrlKey||e.metaKey) && ['b','i','u'].includes(e.key.toLowerCase())) return; // native
    return;
  }
  this.emit('key', e);
};

/* ---------- changes ---------- */
const isSkip = el=>!el || SKIP.has(el.tagName) || el.tagName==='MTB-UI';
function sib(el,dir){ let s = dir<0? el.previousElementSibling : el.nextElementSibling; while(s && isSkip(s)) s = dir<0? s.previousElementSibling : s.nextElementSibling; return s; }
C.action = function(a){
  const el=this.sel; if(!el) return;
  if(a==='parent') return this.selectParent();
  if(a==='edit') return this.startEdit(el);
  if(a==='del') return this.remove();
  if(a==='dup') return this.duplicate();
  if(a==='up') return this.move(-1);
  if(a==='down') return this.move(1);
  this.emit('tbar', a);
};
C.selectParent = function(){ const el=this.sel; if(!el||el===this.doc.body) return; const p=el.parentElement; if(p && p!==this.doc.documentElement) this.select(p); };
C.remove = function(){
  const el=this.sel; if(!el||el===this.doc.body) return;
  const next = sib(el,1)||sib(el,-1)||el.parentElement;
  el.remove(); this.commit('delete'); this.select(next && next!==this.doc.documentElement ? next : null);
};
C.duplicate = function(){
  const el=this.sel; if(!el||el===this.doc.body) return;
  const c = el.cloneNode(true); if(c.id) c.id = c.id+'-2';
  c.querySelectorAll('[id]').forEach(x=>x.id=x.id+'-2');
  el.after(c); this.commit('duplicate'); this.select(c);
};
C.move = function(dir){
  const el=this.sel; if(!el||el===this.doc.body) return;
  const s = sib(el,dir); if(!s) return;
  if(dir<0) s.before(el); else s.after(el);
  this.commit('move'); this.select(el);
  el.scrollIntoView({block:'nearest',behavior:'smooth'});
};
C.fragment = function(html){
  const t=this.doc.createElement('template'); t.innerHTML = html.trim();
  return t.content;
};
/* where: 'after' the selected section, 'inside' the selected box, or 'end' of the main area */
C.insert = function(html, where){
  const d=this.doc; if(!d) return null;
  const frag=this.fragment(html); const first=frag.firstElementChild;
  if(!first) return null;
  let ref = this.sel;
  if(where==='section'){
    ref = this.sectionOf(this.sel);
    const id = first.getAttribute('data-mtb-section');
    if(id==='header'||id==='bar'){ const b=d.body; const top=[...b.children].find(c=>!isSkip(c)); top? top.before(frag) : b.prepend(frag); }
    else if(id==='footer'){ const main=d.querySelector('main'); main? main.after(frag) : d.body.append(frag); }
    else if(ref && ref.parentElement){ const tag=ref.getAttribute('data-mtb-section'); if(tag==='header'||tag==='bar'){ const main=d.querySelector('main'); main? main.prepend(frag) : ref.after(frag); } else if(tag==='footer'){ ref.before(frag); } else ref.after(frag); }
    else { const main=d.querySelector('main'); const foot=d.querySelector('[data-mtb-section=footer]'); if(main) main.append(frag); else if(foot) foot.before(frag); else d.body.append(frag); }
  } else {
    if(ref && ref!==d.body && !this.isText(ref) && ref.tagName!=='IMG' && ref.children.length>=0 && /^(DIV|SECTION|ARTICLE|MAIN|ASIDE|HEADER|FOOTER|NAV|LI|FORM|FIGURE|BLOCKQUOTE|DETAILS)$/.test(ref.tagName)){
      const inner = ref.querySelector(':scope > .mtb-in') || ref; inner.append(frag);
    } else if(ref && ref!==d.body){ ref.after(frag); }
    else { const main=d.querySelector('main')||d.body; main.append(frag); }
  }
  this.commit('add'); this.select(first);
  setTimeout(()=>first.scrollIntoView({block:'center',behavior:'smooth'}),30);
  return first;
};
C.replace = function(el, html){
  const frag=this.fragment(html); const first=frag.firstElementChild; if(!first) return null;
  el.replaceWith(frag); this.commit('replace'); this.select(first); return first;
};
C.sectionOf = function(el){
  if(!el) return null;
  const secs = this.sections();
  while(el && !secs.includes(el)) el = el.parentElement;
  return el;
};
/* top-level parts of the page; the inside of <main> counts as top level */
C.sections = function(){
  const d=this.doc; if(!d||!d.body) return [];
  const out=[];
  const walk=(parent)=>{ for(const c of parent.children){ if(isSkip(c)||c.tagName==='DIALOG'||/(^|\s)(skip|skip-link|sr-only|vh|visually-hidden)(\s|$)/.test(c.getAttribute('class')||'')) continue; if(c.tagName==='MAIN' || (c.children.length===1 && c.tagName==='DIV' && c.children[0].tagName==='MAIN')) walk(c.tagName==='MAIN'?c:c.children[0]); else out.push(c); } };
  walk(d.body);
  return out;
};
C.setStyle = function(el, prop, val, silent){
  if(!el) return;
  if(val===''||val==null) el.style.removeProperty(prop); else el.style.setProperty(prop, val);
  if(!el.getAttribute('style')) el.removeAttribute('style');
  if(!silent) this.commitSoon('style');
};
let soonT=null;
C.commitSoon = function(label){ clearTimeout(soonT); soonT=setTimeout(()=>this.commit(label),350); this.emit('change',{soft:true}); };

/* ---------- history ---------- */
C.snapshot = function(){
  const d=this.doc; if(!d||!d.body) return null;
  const head = [...d.head.childNodes].filter(n=>!(n.nodeType===1 && n.hasAttribute('data-mtb-ui'))).map(n=>n.nodeType===1?n.outerHTML:(n.nodeType===3?n.textContent:'')).join('');
  const bodyClone = d.body.cloneNode(true);
  bodyClone.querySelectorAll('[contenteditable]').forEach(x=>{x.removeAttribute('contenteditable');x.removeAttribute('spellcheck');});
  return {head, body: bodyClone.innerHTML, html:{lang:d.documentElement.getAttribute('lang')||'', dir:d.documentElement.getAttribute('dir')||'', cls:d.documentElement.getAttribute('class')||'', style:d.documentElement.getAttribute('style')||''}, bodyAttrs:[...d.body.attributes].map(a=>[a.name,a.value])};
};
C.commit = function(label, initial){
  clearTimeout(soonT);
  const s=this.snapshot(); if(!s) return;
  const top=this.hist[this.hi];
  if(top && top.body===s.body && top.head===s.head && JSON.stringify(top.html)===JSON.stringify(s.html) && JSON.stringify(top.bodyAttrs)===JSON.stringify(s.bodyAttrs)) { return; }
  this.hist = this.hist.slice(0,this.hi+1); this.hist.push(s); if(this.hist.length>80) this.hist.shift(); this.hi=this.hist.length-1;
  this.emit('change',{label, initial:!!initial});
};
C.apply = function(s){
  const d=this.doc; if(!d||!s) return;
  const path = this.sel ? this.pathOf(this.sel) : null;
  [...d.head.childNodes].forEach(n=>{ if(!(n.nodeType===1 && n.hasAttribute('data-mtb-ui'))) n.remove(); });
  d.head.insertAdjacentHTML('beforeend', s.head);
  const ui=[...d.head.querySelectorAll('[data-mtb-ui]')]; ui.forEach(n=>d.head.appendChild(n)); // keep editor styles last
  const b = d.querySelector('base[data-mtb-ui]'); if(b) d.head.insertBefore(b, d.head.firstChild);
  d.body.innerHTML = s.body;
  [...d.body.attributes].forEach(a=>d.body.removeAttribute(a.name)); s.bodyAttrs.forEach(([n,v])=>d.body.setAttribute(n,v));
  const h=d.documentElement; ['lang','dir','class','style'].forEach((k,i)=>{ const v=[s.html.lang,s.html.dir,s.html.cls,s.html.style][i]; if(v) h.setAttribute(k,v); else h.removeAttribute(k); });
  this.editing=null; this.hover=null;
  this.select(path ? this.selectPath(path) : null);
};
C.canUndo = function(){ return this.hi>0; };
C.canRedo = function(){ return this.hi<this.hist.length-1; };
C.undo = function(){ if(this.editing) this.endEdit(); if(!this.canUndo()) return; this.hi--; this.apply(this.hist[this.hi]); this.emit('change',{label:'undo',nav:true}); };
C.redo = function(){ if(!this.canRedo()) return; this.hi++; this.apply(this.hist[this.hi]); this.emit('change',{label:'redo',nav:true}); };

/* ---------- the clean page, as it will be published ---------- */
C.serialize = function(){
  const d=this.doc; if(!d) return '';
  const clone = d.documentElement.cloneNode(true);
  clone.querySelectorAll('mtb-ui,[data-mtb-ui]').forEach(n=>n.remove());
  clone.querySelectorAll('[contenteditable]').forEach(x=>{x.removeAttribute('contenteditable');x.removeAttribute('spellcheck');});
  restoreTree(clone);
  return '<!DOCTYPE html>\n'+clone.outerHTML;
};
/* the page as stored in a project: same as serialize, keeps scripts restored */
C.setMode = function(m){
  if(this.editing) this.endEdit();
  this.mode = m; this.hover=null;
  if(m!=='edit') this.select(null);
  this.emit('mode',m);
};
})();
