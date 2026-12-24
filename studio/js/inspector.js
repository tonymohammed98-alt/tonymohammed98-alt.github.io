/* MT Bokra Studio by Mohamed Tony. The right panel: content, style, layout and advanced settings for the selected element. */
(function(){
const MTB = window.MTB = window.MTB || {};
const T=(k,v)=>MTB.T(k,v), C=()=>MTB.canvas, esc=s=>MTB.esc(s);
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const L=()=>MTB.uiLang()==='en';
let tab = MTB.pref.get('itab2','quick');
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
  const tabs = [['quick',T('quick')],['content',T('content')],['style',T('style')],['layout',T('layout')],['advanced',T('advanced')]];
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
  $$('[data-itab]',box).forEach(b=>b.onclick=()=>{ tab=b.dataset.itab; MTB.pref.set('itab2',tab); I.render(); });
  I.wire(box, el); I.wireQuick(box, el);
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


/* ---------- quick tab: the few things people change most, with big buttons ---------- */
const SW = ['#111111','#ffffff','#f6f1e7','#b8862f','#0b6b3a','#9b1c31','#1f4e8c','#6b4fa0'];
function swatches(prop, el){
  const raw = inl(el,prop)||''; const cur = raw && !raw.startsWith('var(') ? MTB.toHex(raw).toLowerCase() : raw;
  const d=C().doc; const theme = d && d.getElementById('mtb-theme');
  const tv = theme ? ['ink','accent','bg','surface','muted'].map(k=>`<button type="button" class="sw" data-q="${prop}" data-v="var(--c-${k})" style="background:var(--x-${k})" title="${k}"></button>`).join('') : '';
  return `<div class="sws">${tv}${SW.map(c=>`<button type="button" class="sw${cur===c?' on':''}" data-q="${prop}" data-v="${c}" style="background:${c}" title="${c}"></button>`).join('')}<label class="sw pick" title="${T('moreColours')}"><input type="color" data-qpick="${prop}" value="${MTB.toHex(val(el,prop))}"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></label>${cur?`<button type="button" class="sw clr" data-q="${prop}" data-v="" title="${T('remove')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`:''}</div>`;
}
const big = (attr, v, icon, label, cls='')=>`<button type="button" class="qb ${cls}" ${attr}="${v}"><svg viewBox="0 0 24 24">${icon}</svg><span>${label}</span></button>`;
const IC = {
  photo:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 8"/>',
  crop:'<path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14"/>',
  page:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  pen:'<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  bold:'<path d="M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z"/>',
  wa:'<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1c-1-.4-1.6-1-2-2l1-1-1-2Z"/>',
  tel:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><path d="m4 4 16 16"/>',
  sliders:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'
};
I.tab_quick = function(el,k){
  const c=C(); let h='';
  const isSec = c.sections().includes(el);
  const fs = Math.round(parseFloat(cs(el).fontSize)||16);
  if(k.isText){
    const simple = !el.children.length || [...el.children].every(x=>['B','STRONG','EM','I','BDI','SMALL','SPAN','BR'].includes(x.tagName));
    if(!el.children.length) h += `<label class="qfld"><span>${T('text')}</span><textarea class="in big" data-text rows="${Math.min(6,Math.max(2,Math.ceil((el.textContent||'').length/34)))}">${esc(el.textContent)}</textarea></label>`;
    else if(simple) h += `<p class="hint">${T('editOnPageHint')}</p>`;
    h += `<div class="qrow">${big('data-qa','edit',IC.pen,T('editOnPage'))}</div>`;
    const w = parseInt(cs(el).fontWeight)||400;
    h += `<div class="qsec"><span>${T('textSize')}</span><div class="stepper"><button type="button" class="qi" data-qa="smaller" title="${T('smaller')}"><svg viewBox="0 0 24 24">${IC.minus}</svg></button><output>${fs}</output><button type="button" class="qi" data-qa="bigger" title="${T('bigger')}"><svg viewBox="0 0 24 24">${IC.plus}</svg></button><button type="button" class="qi${w>=600?' on':''}" data-qa="bold" title="${T('bold')}"><svg viewBox="0 0 24 24">${IC.bold}</svg></button></div></div>`;
    h += `<div class="qsec"><span>${T('align')}</span>${seg('align',[['start',L()?'Start':'البداية'],['center',L()?'Centre':'النص'],['end',L()?'End':'النهاية']], inl(el,'text-align'))}</div>`;
    h += `<div class="qsec"><span>${T('textColour')}</span>${swatches('color',el)}</div>`;
  }
  if(k.isLink){
    const href = el.getAttribute('href')||''; const kind=linkKind(href); const w=waParts(href);
    const pgs = (MTB.app.project.pages||[]); const multi = pgs.length>1; const pgKind = multi && pgs.some(x=>x.file===href.split('#')[0]);
    const kk = pgKind?'page':kind;
    h += `<div class="qsec"><span>${T('whenPressed')}</span>${seg('lkind',[['wa',T('lt_wa')],['tel',T('lt_tel')],['sec',T('lt_sec')],...(multi?[['page',T('lt_page')]]:[]),['url',T('lt_url')]],kk)}</div>`;
    if(kk==='page'){ h += `<label class="qfld"><span>${T('lt_page')}</span><select class="in big" data-href-page>${pgs.map(x=>`<option value="${esc(x.file)}" ${href.split('#')[0]===x.file?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`; }
    else
    if(kind==='wa') h += `<label class="qfld"><span>${T('waNum')}</span><input class="in big" data-wa-n dir="ltr" inputmode="tel" value="${esc(w.n)}"></label><label class="qfld"><span>${T('waMsg')}</span><textarea class="in" data-wa-m rows="2">${esc(w.m)}</textarea></label>`;
    else if(kind==='tel') h += `<label class="qfld"><span>${T('number')}</span><input class="in big" data-href-pre="tel:" dir="ltr" inputmode="tel" value="${esc(href.replace('tel:',''))}"></label>`;
    else if(kind==='sec'){ const ids=[...c.doc.querySelectorAll('[id]')].filter(x=>!x.closest('mtb-ui')&&!['STYLE','SCRIPT','LINK'].includes(x.tagName)).map(x=>x.id).slice(0,60); h += `<label class="qfld"><span>${T('lt_sec')}</span><select class="in big" data-href-sec><option value="">—</option>${ids.map(i=>`<option ${href==='#'+i?'selected':''}>${esc(i)}</option>`).join('')}</select></label>`; }
    else h += `<label class="qfld"><span>${T('link')}</span><input class="in big" data-href dir="ltr" value="${esc(href)}" placeholder="https://"></label>`;
    const bg = val(el,'background-color'); const filled = !/rgba\(0, 0, 0, 0\)|transparent/.test(bg);
    if(filled || /btn|button/i.test(el.className||'')) h += `<div class="qsec"><span>${T('buttonColour')}</span>${swatches('background-color',el)}</div>`;
  }
  if(k.isImg){
    h += `<div class="imgprev big"><img src="${esc(el.currentSrc||el.src)}" alt=""></div>
      <div class="qgrid">${big('data-img','upload',IC.photo,T('changePhoto'),'primary')}${big('data-img','crop',IC.crop,T('crop'))}${big('data-img','page',IC.page,T('fromPage'))}</div>`
      + `<div class="qsec"><span>${L()?'Shape':'الشكل'}</span>${seg('ratio',[['',L()?'As is':'زي ما هي'],['1/1','1:1'],['4/3','4:3'],['3/4','3:4'],['16/9','16:9']], inl(el,'aspect-ratio').replace(/\s/g,''))}</div>`
      + `<label class="qfld"><span>${T('altShort')}</span><input class="in" data-attr="alt" value="${esc(el.getAttribute('alt')||'')}"></label>`;
  }
  if(k.isSvg){ h += `<div class="qsec"><span>${T('color')}</span>${swatches('color',el)}</div>`; }
  if(!k.isImg && !k.isText && !k.isSvg && !k.isLink && !k.isFrame){
    const bgi = val(el,'background-image'); const hasBg = bgi && bgi!=='none';
    h += `<div class="qsec"><span>${T('bgColour')}</span>${swatches('background-color',el)}</div>`;
    h += `<div class="qsec"><span>${T('bgimg')}</span><div class="qgrid">${big('data-bg','upload',IC.photo,hasBg?T('changePhoto'):T('addPhoto'))}${big('data-bg','page',IC.page,T('fromPage'))}${hasBg?big('data-bg','remove',IC.trash,T('remove')):''}</div></div>`;
    const pb = num(cs(el).paddingTop)||0; const sp = pb<24?'s':pb<64?'m':'l';
    h += `<div class="qsec"><span>${T('spacing')}</span>${seg('qspace',[['s',T('spS')],['m',T('spM')],['l',T('spL')]], sp)}</div>`;
    h += `<label class="chk big"><input type="checkbox" data-cls="mtb-hide-sm" ${el.classList.contains('mtb-hide-sm')?'checked':''}><span>${T('hidePhone')}</span></label>`;
    if(isSec) h += `<div class="qrow">${big('data-qa','addbelow',IC.plus,T('addBelow'),'primary')}</div>`;
  }
  if(k.isFrame) h += I.tab_content(el,k);
  h += `<button type="button" class="linkbtn" data-itab="style"><svg viewBox="0 0 24 24">${IC.sliders}</svg>${T('allSettings')}</button>`;
  return h;
};
I.wireQuick = function(box, el){
  const c=C(); const q=s=>$$(s,box);
  q('[data-q]').forEach(b=>b.onclick=()=>{ set(el,b.dataset.q,b.dataset.v); c.commit('style'); I.render(); });
  q('[data-qpick]').forEach(i=>{ i.oninput=()=>set(el,i.dataset.qpick,i.value); i.onchange=()=>{ c.commit('style'); I.render(); }; });
  q('[data-qa]').forEach(b=>b.onclick=()=>{
    const a=b.dataset.qa;
    if(a==='edit'){ c.startEdit(el); MTB.mobileClose(); return; }
    if(a==='bigger'||a==='smaller'){ const f=parseFloat(cs(el).fontSize)||16; const step = f>=40?4:2; set(el,'font-size', Math.max(10,Math.min(140,f+(a==='bigger'?step:-step)))+'px'); c.commit('style'); I.render(); return; }
    if(a==='bold'){ const w=parseInt(cs(el).fontWeight)||400; set(el,'font-weight', w>=600?'400':'700'); c.commit('style'); I.render(); return; }
    if(a==='addbelow'){ MTB.app.setPanel('add'); return; }
  });
};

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
  q('[data-href-page]').forEach(s=>s.onchange=()=>{ el.setAttribute('href',s.value); c.commit('link'); });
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
  else if(name==='qspace'){ const v2={s:'16px',m:'48px',l:'96px'}[v]; set(el,'padding-block-start',v2); set(el,'padding-block-end',v2); }
  else if(name==='cols'){ set(el,'grid-template-columns',`repeat(${v},minmax(0,1fr))`); }
  else if(name==='lkind'){ const pgs=MTB.app.project.pages||[]; const k={url:'https://',wa:'https://wa.me/'+(MTB.app.project.wa||''),tel:'tel:',mail:'mailto:',sec:'#',page:(pgs.find((x,i)=>i!==(MTB.app.project.cur||0))||pgs[0]||{file:'index.html'}).file}[v]; el.setAttribute('href',k); if(v==='page'){ el.removeAttribute('target'); el.removeAttribute('rel'); } }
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
