/* MT Bokra Studio by Mohamed Tony. The right panel: content, style, layout and advanced settings for the selected element. */
(function(){
const MTB = window.MTB = window.MTB || {};
const T=(k,v)=>MTB.T(k,v), C=()=>MTB.canvas, esc=s=>MTB.esc(s);
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const L=()=>MTB.uiLang()==='en';
let tab = MTB.pref.get('itab','style');
let styleClip = null;
const I = MTB.inspector = {};

const cs = el=>C().win.getComputedStyle(el);
const inl = (el,p)=>el.style.getPropertyValue(p);
const val = (el,p)=>inl(el,p)||cs(el).getPropertyValue(p);
const num = v=>{ const n=parseFloat(v); return isNaN(n)?'':Math.round(n*100)/100; };
const set = (el,p,v)=>{ C().setStyle(el,p,v); };
const withPx = v=>{ v=String(v).trim(); return /^-?\d+(\.\d+)?$/.test(v)? v+'px' : v; };
const themeChips = ()=>{ const d=C().doc; if(!d||!d.getElementById('mtb-theme')) return ''; return `<div class="chips">${['bg','surface','ink','muted','line','accent','accent-ink'].map(k=>`<button type="button" class="chip" data-var="var(--c-${k})" style="background:var(--x-${k})" title="${k}"></button>`).join('')}</div>`; };

function fld(label, inner, extra){ return `<div class="fld${extra?' '+extra:''}"><span>${label}</span>${inner}</div>`; }
function seg(name, opts, cur){ return `<div class="seg" data-seg="${name}">${opts.map(([v,l])=>`<button type="button" data-v="${esc(v)}" class="${cur===v?'on':''}">${l}</button>`).join('')}</div>`; }
function colorCtl(prop, el){ const v=val(el,prop); const transparent = /rgba\(0, 0, 0, 0\)|transparent/.test(v); return `<div class="color" data-color="${prop}"><input type="color" value="${transparent?'#ffffff':MTB.toHex(v)}"><code>${transparent?T('none'):esc(inl(el,prop)||MTB.toHex(v))}</code><button type="button" class="ib sm" data-clear="${prop}" title="${T('remove')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>${themeChips()}`; }
function numCtl(prop, el, ph){ return `<input class="in" data-num="${prop}" value="${esc(inl(el,prop)||'')}" placeholder="${esc(ph!=null?ph:num(cs(el).getPropertyValue(prop)))}" inputmode="decimal" dir="ltr">`; }

/* ---------- link helper ---------- */
function linkKind(h){ if(/wa\.me|whatsapp/.test(h)) return 'wa'; if(h.startsWith('tel:')) return 'tel'; if(h.startsWith('mailto:')) return 'mail'; if(h.startsWith('#')) return 'sec'; return 'url'; }
function waParts(h){ try{ const u=new URL(h); return {n:u.pathname.replace(/\D/g,''), m:u.searchParams.get('text')||''}; }catch(e){ return {n:'',m:''}; } }

I.render = function(){
  const box=$('#inspBody'); const c=C(); const el=c.sel;
  if(!el || !c.doc){
    box.innerHTML = `<div class="ins-empty"><svg viewBox="0 0 24 24"><path d="M9 3H5a2 2 0 0 0-2 2v4M15 3h4a2 2 0 0 1 2 2v4M9 21H5a2 2 0 0 1-2-2v-4M15 21h4a2 2 0 0 0 2-2v-4"/><path d="m10 10 5 2-2 1-1 2Z"/></svg><p>${T('selectSomething')}</p><p class="hint">${T('selectTip')}</p></div>`;
    return;
  }
  // breadcrumb
  const crumbs=[]; let p=el; while(p && p!==c.doc.documentElement && crumbs.length<6){ crumbs.unshift(p); p=p.parentElement; }
  const isImg = el.tagName==='IMG', isLink = el.tagName==='A' || (el.tagName==='BUTTON'), isFrame = el.tagName==='IFRAME', isText = c.isText(el), isSvg=el.tagName.toLowerCase()==='svg';
  const tabs = [['content',T('content')],['style',T('style')],['layout',T('layout')],['advanced',T('advanced')]];
  box.innerHTML = `
   <div class="ins-head"><b>${esc(c.label(el))}</b><code>&lt;${el.tagName.toLowerCase()}&gt;</code></div>
   <div class="crumbs">${crumbs.map((n,i)=>`<button type="button" data-crumb="${i}" class="${n===el?'on':''}">${esc(c.label(n))}</button>`).join('<span>›</span>')}</div>
   <div class="acts">
     <button type="button" class="ib" data-act="up" title="${T('moveUp')}"><svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button>
     <button type="button" class="ib" data-act="down" title="${T('moveDown')}"><svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button>
     <button type="button" class="ib" data-act="dup" title="${T('duplicate')}"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></button>
     <button type="button" class="ib" data-act="copyst" title="${T('copyStyle')}"><svg viewBox="0 0 24 24"><path d="M18 4H6v6h12z"/><path d="M12 10v4M10 14h4v6h-4z"/></svg></button>
     <button type="button" class="ib" data-act="pastest" title="${T('pasteStyle')}" ${styleClip==null?'disabled':''}><svg viewBox="0 0 24 24"><path d="M9 4h6v3H9zM7 6H5v15h14V6h-2"/><path d="m9 14 2 2 4-4"/></svg></button>
     <button type="button" class="ib" data-act="block" title="${T('saveBlock')}"><svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4Z"/></svg></button>
     <button type="button" class="ib danger" data-act="del" title="${T('delete')}"><svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>
   </div>
   <div class="seg full tabs">${tabs.map(([k,l])=>`<button type="button" data-itab="${k}" class="${tab===k?'on':''}">${l}</button>`).join('')}</div>
   <div class="ins-body">${I['tab_'+tab](el,{isImg,isLink,isFrame,isText,isSvg})}</div>`;
  // theme chip colours come from the page
  const d=c.doc; if(d.getElementById('mtb-theme')){ const rcs=c.win.getComputedStyle(d.body.classList.contains('mtb')?d.documentElement:(d.querySelector('.mtb')||d.documentElement)); ['bg','surface','ink','muted','line','accent','accent-ink'].forEach(k=>box.style.setProperty('--x-'+k, rcs.getPropertyValue('--c-'+k)||'#ccc')); }
  // wire
  $$('[data-crumb]',box).forEach(b=>b.onclick=()=>{ c.select(crumbs[+b.dataset.crumb]); });
  $$('[data-act]',box).forEach(b=>b.onclick=()=>I.act(b.dataset.act));
  $$('[data-itab]',box).forEach(b=>b.onclick=()=>{ tab=b.dataset.itab; MTB.pref.set('itab',tab); I.render(); });
  I.wire(box, el);
};
I.act = async function(a){
  const c=C(), el=c.sel; if(!el) return;
  if(a==='up') c.move(-1); else if(a==='down') c.move(1); else if(a==='dup') c.duplicate(); else if(a==='del') c.remove();
  else if(a==='copyst'){ styleClip = el.getAttribute('style')||''; MTB.toast(T('copied')); I.render(); }
  else if(a==='pastest'){ if(styleClip!=null){ if(styleClip) el.setAttribute('style',styleClip); else el.removeAttribute('style'); c.commit('style'); I.render(); } }
  else if(a==='block'){
    const name = await MTB.ask(T('saveBlock'), T('blockName'), c.label(el));
    if(name){ const sec = c.sections().includes(el); await MTB.store.saveBlock({name, html: MTB.cleanOuter(el), section:sec}); MTB.toast(T('saved')); }
  }
};
MTB.cleanOuter = function(el){ const x=el.cloneNode(true); x.removeAttribute('contenteditable'); x.querySelectorAll('[contenteditable]').forEach(n=>n.removeAttribute('contenteditable')); return x.outerHTML; };

/* ---------- tabs ---------- */
I.tab_content = function(el,k){
  let h='';
  if(k.isText){
    const simple = !el.children.length;
    h += fld(T('text'), simple ? `<textarea class="in" data-text rows="${Math.min(8,Math.max(2,Math.ceil((el.textContent||'').length/38)))}">${esc(el.textContent)}</textarea>` : `<p class="hint">${T('selectTip')}</p>`);
    h += `<button type="button" class="btn small" data-startedit>${T('editText')}</button>`;
  }
  if(k.isLink){
    const href = el.getAttribute('href')||''; const kind=linkKind(href); const w=waParts(href);
    const ids=[...C().doc.querySelectorAll('[id]')].filter(x=>!x.closest('mtb-ui')&&!['STYLE','SCRIPT','LINK'].includes(x.tagName)).map(x=>x.id).slice(0,60);
    h += `<h4>${T('link')}</h4>`+fld(T('linkType'), seg('lkind',[['url',T('lt_url')],['wa',T('lt_wa')],['tel',T('lt_tel')],['mail',T('lt_mail')],['sec',T('lt_sec')]],kind));
    if(kind==='wa') h += fld(T('waNum'),`<input class="in" data-wa-n dir="ltr" inputmode="tel" value="${esc(w.n)}">`)+fld(T('waMsg'),`<textarea class="in" data-wa-m rows="2">${esc(w.m)}</textarea>`);
    else if(kind==='tel') h += fld(T('number'),`<input class="in" data-href-pre="tel:" dir="ltr" inputmode="tel" value="${esc(href.replace('tel:',''))}">`);
    else if(kind==='mail') h += fld('Email',`<input class="in" data-href-pre="mailto:" dir="ltr" value="${esc(href.replace('mailto:',''))}">`);
    else if(kind==='sec') h += fld(T('lt_sec'),`<select class="in" data-href-sec><option value="">—</option>${ids.map(i=>`<option ${href==='#'+i?'selected':''}>${esc(i)}</option>`).join('')}</select>`);
    else h += fld(T('link'),`<input class="in" data-href dir="ltr" value="${esc(href)}" placeholder="https://">`);
    if(el.tagName==='A') h += `<label class="chk"><input type="checkbox" data-newtab ${el.target==='_blank'?'checked':''}><span>${T('newtab')}</span></label>`;
  }
  if(k.isImg){
    const ar = inl(el,'aspect-ratio');
    h += `<div class="imgprev"><img src="${esc(el.currentSrc||el.src)}" alt=""></div>
      <div class="row wrap"><button type="button" class="btn small primary" data-img="upload">${T('upload')}</button><button type="button" class="btn small" data-img="crop">${T('crop')}</button><button type="button" class="btn small" data-img="page">${T('fromPage')}</button><button type="button" class="btn small" data-img="url">${T('fromUrl')}</button></div>`
      + fld(T('alt'),`<input class="in" data-attr="alt" value="${esc(el.getAttribute('alt')||'')}">`)
      + fld(T('fit'), seg('fit',[['cover',T('cover')],['contain',T('contain')]], val(el,'object-fit')==='contain'?'contain':'cover'))
      + fld(L()?'Shape':'الشكل', seg('ratio',[['',L()?'Auto':'زي ما هي'],['1/1','1:1'],['4/3','4:3'],['3/4','3:4'],['16/9','16:9']], ar.replace(/\s/g,'')));
  }
  if(k.isFrame){
    const src=el.getAttribute('src')||'';
    if(/google\.[^/]+\/maps|maps\.google/.test(src)) h += fld(T('mapPlace'),`<input class="in" data-map value="${esc(decodeURIComponent((src.match(/[?&]q=([^&]+)/)||[])[1]||'').replace(/\+/g,' '))}">`);
    else h += fld(T('ytUrl'),`<input class="in" data-yt dir="ltr" value="${esc(src)}">`);
  }
  if(k.isSvg){ h += fld(T('color'), colorCtl('color',el)) + fld(T('size'), numCtl('width',el)); }
  if(!k.isImg && !k.isText && !k.isSvg){
    const bg = val(el,'background-image');
    h += `<h4>${T('bgimg')}</h4><div class="row wrap"><button type="button" class="btn small" data-bg="upload">${T('upload')}</button><button type="button" class="btn small" data-bg="page">${T('fromPage')}</button>${bg&&bg!=='none'?`<button type="button" class="btn small ghost" data-bg="remove">${T('remove')}</button>`:''}</div>`;
  }
  if(!h) h = `<p class="hint">${T('selectTip')}</p>`;
  return h;
};
I.tab_style = function(el,k){
  const fam = inl(el,'font-family');
  const fonts = [...new Set([...MTB.fonts.display,...MTB.fonts.text])];
  const hasTheme = !!C().doc.getElementById('mtb-theme');
  const anim = el.classList.contains('mtb-appear')?'up':el.classList.contains('mtb-appear-zoom')?'zoom':'';
  const sh = inl(el,'box-shadow'); const shv = !sh?'':sh.includes('40px')?'strong':sh.includes('18px')?'medium':'soft';
  return `<h4>${T('font')}</h4>`
   + fld(T('font'),`<select class="in" data-ff><option value="">${T('keep')}</option>${hasTheme?`<option value="var(--f-display)" ${fam==='var(--f-display)'?'selected':''}>${L()?'Theme heading font':'خط العناوين'}</option><option value="var(--f-text)" ${fam==='var(--f-text)'?'selected':''}>${L()?'Theme text font':'خط الكلام'}</option>`:''}${fonts.map(f=>`<option value="${esc(f)}" ${fam.includes(f)?'selected':''}>${esc(f)}</option>`).join('')}</select>`)
   + `<div class="two">${fld(T('size'),`<div class="rng"><input type="range" min="10" max="120" value="${num(cs(el).fontSize)}" data-range="font-size"><output>${num(cs(el).fontSize)}</output></div>`)}${fld(T('weight'),`<select class="in" data-sel="font-weight">${['',300,400,500,600,700,800].map(w=>`<option value="${w}" ${String(inl(el,'font-weight'))===String(w)?'selected':''}>${w||T('keep')}</option>`).join('')}</select>`)}</div>`
   + `<div class="two">${fld(T('lineh'),numCtl('line-height',el,''))}${fld(T('letter'),numCtl('letter-spacing',el,'0'))}</div>`
   + fld(T('align'), seg('align',[['start',L()?'Start':'البداية'],['center',L()?'Centre':'النص'],['end',L()?'End':'النهاية'],['justify',L()?'Justify':'ضبط']], inl(el,'text-align')))
   + fld(T('color'), colorCtl('color',el))
   + `<h4>${T('bg')}</h4>` + fld(T('bg'), colorCtl('background-color',el))
   + `<h4>${T('border')}</h4><div class="two">${fld(L()?'Thickness':'السُمك',numCtl('border-width',el,'0'))}${fld(T('radius'),`<div class="rng"><input type="range" min="0" max="60" value="${num(cs(el).borderTopLeftRadius)}" data-range="border-radius"><output>${num(cs(el).borderTopLeftRadius)}</output></div>`)}</div>`
   + fld(L()?'Border style':'نوع الإطار', seg('bstyle',[['',T('none')],['solid','—'],['dashed','- -'],['dotted','···']], inl(el,'border-style')))
   + fld(L()?'Border colour':'لون الإطار', colorCtl('border-color',el))
   + fld(T('shadow'), seg('shadow',[['',T('none')],['soft',T('soft')],['medium',T('medium')],['strong',T('strong')]], shv))
   + fld(T('opacity'),`<div class="rng"><input type="range" min="0" max="100" value="${Math.round((parseFloat(cs(el).opacity)||1)*100)}" data-range="opacity"><output>${Math.round((parseFloat(cs(el).opacity)||1)*100)}</output></div>`)
   + fld(T('animation'), seg('anim',[['',T('none')],['up',T('animUp')],['zoom',T('animZoom')]], anim));
};
I.tab_layout = function(el,k){
  const box=(pre)=>{ const s=['block-start','inline-end','block-end','inline-start']; return `<div class="box4">${s.map(x=>`<input class="in" data-num="${pre}-${x}" value="${esc(inl(el,pre+'-'+x)||'')}" placeholder="${num(cs(el).getPropertyValue(pre+'-'+x))}" inputmode="decimal" dir="ltr" aria-label="${pre} ${x}">`).join('')}<button type="button" class="ib sm" data-all="${pre}" title="${L()?'Same on all sides':'نفس الرقم في كل الجهات'}"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/></svg></button></div>`; };
  const disp = cs(el).display;
  const flexish = /flex|grid/.test(disp);
  let h = fld(T('padding'), box('padding')) + fld(T('margin'), box('margin'))
   + `<div class="two">${fld(T('width'),numCtl('width',el,'auto'))}${fld(T('maxw'),numCtl('max-width',el,'none'))}</div>`
   + `<div class="two">${fld(T('height'),numCtl('height',el,'auto'))}${fld(T('minh'),numCtl('min-height',el,'0'))}</div>`
   + fld(T('display'), seg('display',[['block','Block'],['flex','Flex'],['grid','Grid'],['inline-block','Inline'],['none',T('hide')]], inl(el,'display')));
  if(flexish){
    if(disp.includes('flex')) h += fld(T('direction'), seg('fdir',[['row',L()?'Side by side':'جنب بعض'],['column',L()?'Stacked':'تحت بعض']], inl(el,'flex-direction')));
    h += fld(T('justify'), seg('justify',[['flex-start',L()?'Start':'البداية'],['center',L()?'Centre':'النص'],['flex-end',L()?'End':'النهاية'],['space-between',L()?'Spread':'متوزعة']], inl(el,'justify-content')))
     + fld(T('items'), seg('items',[['stretch',L()?'Stretch':'ممدودة'],['flex-start',L()?'Start':'البداية'],['center',L()?'Centre':'النص'],['flex-end',L()?'End':'النهاية']], inl(el,'align-items')))
     + fld(T('gap'), numCtl('gap',el));
    if(disp.includes('grid')) h += fld(T('columns'), seg('cols',[['1','1'],['2','2'],['3','3'],['4','4'],['5','5'],['6','6']], (inl(el,'grid-template-columns').match(/repeat\((\d)/)||[])[1]||''));
  }
  h += fld(L()?'Position':'المكان', seg('pos',[['',L()?'Normal':'عادي'],['relative',L()?'Relative':'نسبي'],['sticky',L()?'Sticks on scroll':'ثابت مع السكرول']], inl(el,'position')))
   + `<h4>${T('visibility')}</h4><label class="chk"><input type="checkbox" data-cls="mtb-hide-sm" ${el.classList.contains('mtb-hide-sm')?'checked':''}><span>${T('hidePhone')}</span></label><label class="chk"><input type="checkbox" data-cls="mtb-hide-lg" ${el.classList.contains('mtb-hide-lg')?'checked':''}><span>${T('hideDesk')}</span></label>`;
  return h;
};
I.tab_advanced = function(el){
  return fld(T('id'),`<input class="in" data-attr="id" dir="ltr" value="${esc(el.id)}">`)
   + fld(T('classes'),`<input class="in" data-classes dir="ltr" value="${esc(el.getAttribute('class')||'')}">`)
   + fld(T('css'),`<textarea class="in code" data-rawstyle rows="4" dir="ltr" spellcheck="false">${esc((el.getAttribute('style')||'').replace(/;\s*/g,';\n'))}</textarea>`)
   + fld(T('html'),`<textarea class="in code" data-outer rows="9" dir="ltr" spellcheck="false">${esc(MTB.cleanOuter(el))}</textarea>`)
   + `<button type="button" class="btn small primary" data-applyhtml>${T('apply')}</button>`;
};

/* ---------- wiring ---------- */
I.wire = function(box, el){
  const c=C();
  const q=s=>$$(s,box);
  q('[data-text]').forEach(t=>t.oninput=()=>{ el.textContent=t.value; c.commitSoon('text'); });
  q('[data-startedit]').forEach(b=>b.onclick=()=>{ c.startEdit(el); MTB.mobileClose(); });
  q('[data-href]').forEach(i=>i.oninput=()=>{ el.setAttribute('href',i.value); c.commitSoon('link'); });
  q('[data-href-pre]').forEach(i=>i.oninput=()=>{ el.setAttribute('href',i.dataset.hrefPre+i.value.trim()); c.commitSoon('link'); });
  q('[data-href-sec]').forEach(s=>s.onchange=()=>{ el.setAttribute('href','#'+s.value); c.commit('link'); });
  const waUp=()=>{ const n=(box.querySelector('[data-wa-n]').value||'').replace(/\D/g,''); const m=box.querySelector('[data-wa-m]').value; el.setAttribute('href','https://wa.me/'+n+(m?'?text='+encodeURIComponent(m):'')); el.setAttribute('target','_blank'); el.setAttribute('rel','noopener'); c.commitSoon('link'); };
  q('[data-wa-n],[data-wa-m]').forEach(i=>i.oninput=waUp);
  q('[data-newtab]').forEach(i=>i.onchange=()=>{ if(i.checked){ el.target='_blank'; el.rel='noopener'; } else { el.removeAttribute('target'); el.removeAttribute('rel'); } c.commit('link'); });
  q('[data-seg]').forEach(s=>s.querySelectorAll('button').forEach(b=>b.onclick=()=>{ I.seg(el, s.dataset.seg, b.dataset.v); }));
  q('[data-attr]').forEach(i=>i.oninput=()=>{ const a=i.dataset.attr; if(i.value) el.setAttribute(a,i.value); else el.removeAttribute(a); c.commitSoon('attr'); });
  q('[data-classes]').forEach(i=>i.onchange=()=>{ if(i.value.trim()) el.setAttribute('class',i.value.trim()); else el.removeAttribute('class'); c.commit('class'); });
  q('[data-rawstyle]').forEach(t=>t.onchange=()=>{ const v=t.value.replace(/\n/g,' ').trim(); if(v) el.setAttribute('style',v); else el.removeAttribute('style'); c.commit('style'); });
  q('[data-applyhtml]').forEach(b=>b.onclick=()=>{ const v=box.querySelector('[data-outer]').value; const clean=MTB.clean(v); if(!clean.trim()) return MTB.toast(T('pasteFail')); c.replace(el, clean); });
  q('[data-num]').forEach(i=>i.onchange=()=>{ set(el,i.dataset.num, i.value?withPx(i.value):''); c.commit('style'); });
  q('[data-all]').forEach(b=>b.onclick=()=>{ const pre=b.dataset.all; const first=box.querySelector(`[data-num="${pre}-block-start"]`).value; ['block-start','inline-end','block-end','inline-start'].forEach(x=>{ set(el,pre+'-'+x, first?withPx(first):''); }); c.commit('style'); I.render(); });
  q('[data-range]').forEach(r=>r.oninput=()=>{ const p=r.dataset.range; const v = p==='opacity' ? (r.value/100).toFixed(2) : r.value+'px'; set(el,p,v); r.nextElementSibling.textContent=r.value; });
  q('[data-range]').forEach(r=>r.onchange=()=>c.commit('style'));
  q('[data-sel]').forEach(s=>s.onchange=()=>{ set(el,s.dataset.sel,s.value); c.commit('style'); });
  q('[data-ff]').forEach(s=>s.onchange=()=>{
    const v=s.value; if(v && !v.startsWith('var(')){ MTB.loadFont(v); set(el,'font-family',`"${v}",system-ui,sans-serif`); } else set(el,'font-family',v);
    c.commit('style'); });
  q('[data-color]').forEach(w=>{ const prop=w.dataset.color; const inp=w.querySelector('input'); const code=w.querySelector('code');
    inp.oninput=()=>{ set(el,prop,inp.value); code.textContent=inp.value; if(prop==='border-color' && !inl(el,'border-style')){ set(el,'border-style','solid'); if(!inl(el,'border-width')) set(el,'border-width','1px'); } };
    inp.onchange=()=>c.commit('style');
    const chips = w.nextElementSibling && w.nextElementSibling.classList.contains('chips') ? w.nextElementSibling : null;
    if(chips) chips.querySelectorAll('[data-var]').forEach(ch=>ch.onclick=()=>{ set(el,prop,ch.dataset.var); c.commit('style'); I.render(); });
  });
  q('[data-clear]').forEach(b=>b.onclick=()=>{ set(el,b.dataset.clear,''); c.commit('style'); I.render(); });
  q('[data-cls]').forEach(i=>i.onchange=()=>{ el.classList.toggle(i.dataset.cls, i.checked); if(!el.className) el.removeAttribute('class'); c.commit('class'); });
  q('[data-img]').forEach(b=>b.onclick=()=>I.img(el,b.dataset.img));
  q('[data-bg]').forEach(b=>b.onclick=()=>I.bg(el,b.dataset.bg));
  q('[data-map]').forEach(i=>i.onchange=()=>{ el.setAttribute('src','https://www.google.com/maps?q='+encodeURIComponent(i.value)+'&output=embed'); c.commit('map'); });
  q('[data-yt]').forEach(i=>i.onchange=()=>{ const id=(i.value.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)||[])[1]; el.setAttribute('src', id?'https://www.youtube-nocookie.com/embed/'+id:i.value); c.commit('video'); });
};
I.seg = function(el, name, v){
  const c=C();
  const map = {align:'text-align',bstyle:'border-style',fit:'object-fit',display:'display',fdir:'flex-direction',justify:'justify-content',items:'align-items',pos:'position'};
  if(map[name]){ set(el,map[name],v); if(name==='bstyle' && v && !inl(el,'border-width')) set(el,'border-width','1px'); if(name==='pos' && v==='sticky'){ set(el,'top','0'); set(el,'z-index','20'); } if(name==='fit') { if(!inl(el,'width')) set(el,'width','100%'); } }
  else if(name==='ratio'){ set(el,'aspect-ratio',v); if(v){ set(el,'object-fit',inl(el,'object-fit')||'cover'); set(el,'width','100%'); set(el,'height','auto'); } }
  else if(name==='shadow'){ set(el,'box-shadow',{'':'',soft:'0 2px 8px rgba(0,0,0,.08)',medium:'0 8px 18px rgba(0,0,0,.12)',strong:'0 18px 40px rgba(0,0,0,.18)'}[v]); }
  else if(name==='anim'){ el.classList.remove('mtb-appear','mtb-appear-zoom'); if(v==='up') el.classList.add('mtb-appear'); if(v==='zoom') el.classList.add('mtb-appear-zoom'); if(!el.className) el.removeAttribute('class'); }
  else if(name==='cols'){ set(el,'grid-template-columns',`repeat(${v},minmax(0,1fr))`); }
  else if(name==='lkind'){ const k={url:'https://',wa:'https://wa.me/'+(MTB.app.project.wa||''),tel:'tel:',mail:'mailto:',sec:'#'}[v]; el.setAttribute('href',k); }
  c.commit('style'); I.render();
};
I.img = async function(el, how){
  const c=C();
  if(how==='upload') MTB.pickFile('image/*', async f=>{ MTB.setImage(el, await MTB.compress(f)); });
  else if(how==='url'){ const u=await MTB.ask(T('fromUrl'),'https://',''); if(u && /^https?:\/\//.test(u)) MTB.setImage(el,u); }
  else if(how==='page') MTB.pickPageImage(src=>MTB.setImage(el,src));
  else if(how==='crop') MTB.crop(el);
};
I.bg = function(el, how){
  const c=C();
  const apply=src=>{ set(el,'background-image',`url("${src}")`); set(el,'background-size','cover'); set(el,'background-position','center'); c.commit('bg'); I.render(); };
  if(how==='upload') MTB.pickFile('image/*', async f=>apply(await MTB.compress(f)));
  else if(how==='page') MTB.pickPageImage(apply);
  else { ['background-image','background-size','background-position'].forEach(p=>set(el,p,'')); c.commit('bg'); I.render(); }
};
MTB.setImage = function(el, src){
  el.setAttribute('src',src); el.removeAttribute('srcset');
  const pic = el.closest('picture'); if(pic) pic.querySelectorAll('source').forEach(s=>s.remove());
  C().commit('image'); I.render(); MTB.panels.refresh();
};
MTB.loadFont = function(f){ const d=C().doc; if(!d) return; const id='mtb-font-'+f.replace(/\W/g,''); if(d.getElementById(id)) return; const l=d.createElement('link'); l.rel='stylesheet'; l.id=id; l.href=MTB.fontsHref([f]); d.head.appendChild(l); };
})();
