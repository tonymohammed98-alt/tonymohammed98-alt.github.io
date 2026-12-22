/* MT Bokra Studio by Mohamed Tony. Working with Claude.
   1. Inside a claude.ai page: Claude edits the page live through the page's own "ask Claude" feature.
   2. On GitHub with the user's own Anthropic API key (typed by the user, kept in this browser only): the same live chat.
   3. Always: send the request to Claude Duet, which edits the same site folder on GitHub, and load its changes here. */
(function(){
const MTB = window.MTB = window.MTB || {};
const T=(k,v)=>MTB.T(k,v), C=()=>MTB.canvas, esc=s=>MTB.esc(s);
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const L=()=>MTB.uiLang()==='en';
const A = MTB.ai = {log:[], busy:false, sample:null, apiHistory:[], abort:null, mode:null, watchT:null};

/* ---------- the tools Claude uses on the page ---------- */
const clip=(s,n)=> s.length>n ? s.slice(0,n)+`\n<!-- cut: ${s.length-n} more characters -->` : s;
function secs(){ return C().sections(); }
function secAt(i){ const s=secs()[i]; if(!s) throw new Error('No section at index '+i+'. There are '+secs().length+' sections.'); return s; }
function cleanHtml(h){ const out = MTB.clean(h); if(!out.trim()) throw new Error('The HTML was empty after cleaning. Scripts and event attributes are not allowed.'); return out; }
function studioClass(html){ const d=C().doc; if(d.body.classList.contains('mtb')||!/class="[^"]*mtb-/.test(html)) return html; MTB.ensureBase(); return html.replace(/^(\s*<\w+)([^>]*?)\sclass="/, '$1$2 class="mtb ').replace(/^(\s*<\w+)(?![^>]*class=)/, '$1 class="mtb"'); }
const TOOLS = [
 {name:'get_page', description:'Read a summary of the page: title, language, theme colours and fonts, every top-level section with its index, and the selected element. Call this first.', schema:{type:'object',properties:{},required:[]},
  run(){ const c=C(), d=c.doc; const th=MTB.readTheme();
    return JSON.stringify({title:d.title, lang:d.documentElement.lang||'', dir:d.documentElement.dir||'', studio_page: !!d.getElementById('mtb-base'), theme: th?{bg:th.bg,surface:th.surface,ink:th.ink,muted:th.muted,line:th.line,accent:th.accent,accentInk:th.accentInk,display_font:th.display,text_font:th.text,radius:th.radius}:null,
      sections: secs().map((s,i)=>({index:i, name:c.label(s), tag:s.tagName.toLowerCase(), id:s.id||undefined, type:s.getAttribute('data-mtb-section')||undefined, text:(s.innerText||'').replace(/\s+/g,' ').trim().slice(0,160)})),
      selected: c.sel ? {name:c.label(c.sel), tag:c.sel.tagName.toLowerCase(), section_index: secs().indexOf(c.sectionOf(c.sel)), html: clip(MTB.cleanOuter(c.sel),3000)} : null}); }},
 {name:'get_section_html', description:'Read the full HTML of one section by its index.', schema:{type:'object',properties:{index:{type:'integer'}},required:['index']},
  run(i){ return clip(MTB.cleanOuter(secAt(i.index)),24000); }},
 {name:'replace_section_html', description:'Replace one section with new HTML (one root element). Keep the section\'s classes and ids unless asked to change them. No scripts.', schema:{type:'object',properties:{index:{type:'integer'},html:{type:'string'}},required:['index','html']},
  run(i){ const s=secAt(i.index); C().replace(s, studioClass(cleanHtml(i.html))); return 'Replaced section '+i.index+'.'; }},
 {name:'insert_section_html', description:'Insert a new section after the section at after_index (use -1 for the top of the main content). One root element, no scripts.', schema:{type:'object',properties:{after_index:{type:'integer'},html:{type:'string'}},required:['after_index','html']},
  run(i){ const c=C(); const html=studioClass(cleanHtml(i.html)); const list=secs();
    const frag=c.fragment(html); const first=frag.firstElementChild;
    if(i.after_index<0 || !list.length){ const main=c.doc.querySelector('main')||c.doc.body; main.prepend(frag); } else { (list[i.after_index]||list[list.length-1]).after(frag); }
    c.commit('add'); c.select(first); first.scrollIntoView({block:'center'}); return 'Inserted. The page now has '+secs().length+' sections.'; }},
 {name:'add_library_section', description:'Add a ready-made studio section after the section at after_index. Types: '+MTB.sections.map(s=>s.id).join(', ')+'. Then edit its text with replace_section_html if needed.', schema:{type:'object',properties:{type:{type:'string'},after_index:{type:'integer'}},required:['type','after_index']},
  run(i){ const s=MTB.sections.find(x=>x.id===i.type); if(!s) throw new Error('Unknown type'); const html=MTB.sectionHtml(i.type, MTB.docLang(), MTB.app.project.wa); return TOOLS.find(t=>t.name==='insert_section_html').run({after_index:i.after_index, html}); }},
 {name:'delete_section', description:'Delete the section at index.', schema:{type:'object',properties:{index:{type:'integer'}},required:['index']},
  run(i){ secAt(i.index).remove(); C().commit('delete'); C().select(null); return 'Deleted.'; }},
 {name:'move_section', description:'Move the section at index so it ends up at position to.', schema:{type:'object',properties:{index:{type:'integer'},to:{type:'integer'}},required:['index','to']},
  run(i){ const list=secs(); const s=secAt(i.index); const t=list[i.to]; if(!t) throw new Error('Bad target'); if(i.to>i.index) t.after(s); else t.before(s); C().commit('move'); return 'Moved.'; }},
 {name:'replace_selected_html', description:'Replace the element the user selected with new HTML (one root element, no scripts).', schema:{type:'object',properties:{html:{type:'string'}},required:['html']},
  run(i){ const c=C(); if(!c.sel) throw new Error('Nothing is selected.'); c.replace(c.sel, cleanHtml(i.html)); return 'Replaced the selected element.'; }},
 {name:'set_theme', description:'Studio pages only: change theme colours (hex) and fonts. Any of: bg, surface, ink, muted, line, accent, accentInk, display_font, text_font (Google Fonts names), radius (px).', schema:{type:'object',properties:{bg:{type:'string'},surface:{type:'string'},ink:{type:'string'},muted:{type:'string'},line:{type:'string'},accent:{type:'string'},accentInk:{type:'string'},display_font:{type:'string'},text_font:{type:'string'},radius:{type:'integer'}},required:[]},
  run(i){ const t=MTB.readTheme(); if(!t) throw new Error('This page has no studio theme. Use add_page_css with CSS variables instead.'); ['bg','surface','ink','muted','line','accent','accentInk'].forEach(k=>{ if(i[k] && /^#[0-9a-f]{3,8}$/i.test(i[k])) t[k]=i[k]; }); if(i.display_font) t.display=i.display_font; if(i.text_font) t.text=i.text_font; if(i.radius!=null) t.radius=i.radius; t.palette='custom'; MTB.writeTheme(t); C().commit('theme'); return 'Theme updated.'; }},
 {name:'add_page_css', description:'Add CSS for the whole page (kept in one editable block). Use it for site colour variables or small fixes. No @import of other sites.', schema:{type:'object',properties:{css:{type:'string'}},required:['css']},
  run(i){ const d=C().doc; let s=d.getElementById('mtb-custom'); if(!s){ s=d.createElement('style'); s.id='mtb-custom'; d.head.appendChild(s); } s.textContent += '\n'+String(i.css).replace(/<\/?style[^>]*>/gi,'').replace(/@import[^;]+;/gi,''); C().commit('css'); return 'CSS added.'; }},
 {name:'set_page_info', description:'Set the page title, the Google description, or the language (ar or en).', schema:{type:'object',properties:{title:{type:'string'},description:{type:'string'},lang:{type:'string',enum:['ar','en']}},required:[]},
  run(i){ const d=C().doc; if(i.title) d.title=i.title; if(i.description!=null){ let m=d.querySelector('meta[name=description]'); if(!m){ m=d.createElement('meta'); m.name='description'; d.head.appendChild(m); } m.content=i.description; } if(i.lang){ d.documentElement.lang=i.lang; d.documentElement.dir=i.lang==='en'?'ltr':'rtl'; } C().commit('page'); return 'Page info updated.'; }}
];
A.tools = TOOLS;
const SYSTEM = `You are Claude, working inside MT Bokra Studio, a visual website editor made by Mohamed Tony for small shops in Egypt. The person talking to you is the site builder, often sitting with the shop owner. You change the open page with your tools; every tool call is one step the person can undo.
How to work:
- Call get_page first. Read a section's HTML before you replace it. Change only what was asked, and keep the rest of the section exactly as it is.
- Studio pages use classes that start with mtb- (mtb-sec, mtb-in, mtb-btn, mtb-grid, mtb-split, mtb-card, mtb-pic, mtb-list, mtb-price, mtb-muted, mtb-alt, mtb-dark) and theme variables --c-bg, --c-surface, --c-ink, --c-muted, --c-line, --c-accent, --c-accent-ink, --f-display, --f-text, --r, --sp. Reuse them. Other sites have their own classes: copy their style.
- Arabic pages are right to left. Write natural Egyptian Arabic the way a shop owner talks, with no hype and no exclamation marks. English is plain and short.
- Never invent prices, reviews, ratings, phone numbers or awards. If they are missing, leave the existing text or write a clearly marked sample.
- Design: one accent colour, real photos lead, generous spacing, no purple gradients, no glows, no emoji as icons, buttons 44px tall or more, text contrast 4.5:1 or better. WhatsApp green buttons use #0b6b3a with white text.
- No scripts, no event attributes, no external stylesheets. Images: keep the existing src values, or use the studio's placeholder if a new photo is needed.
- When you finish, reply in the person's language in one or two short sentences saying what you changed. If the request is unclear, ask one short question instead of guessing.`;
A.system = SYSTEM;

/* ---------- panel ---------- */
A.render = async function(){
  const box=$('#ai'); if(!box) return;
  if(A.mode===null) A.mode = await A.detect();
  const pr = MTB.app.project||{};
  const live = A.mode==='sample' || A.mode==='api';
  const apiKey = A.key();
  box.innerHTML = `<div class="ai-head"><div><b>${T('aiTitle')}</b><small>${A.mode==='sample'?T('claudeLive'):A.mode==='api'?'Claude API':'Claude Duet'}</small></div><button type="button" class="ib" id="aiClose" aria-label="${T('close')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
   ${!MTB.isArtifact?`<div class="seg full"><button type="button" data-aim="bridge" class="${A.mode==='bridge'?'on':''}">Claude Duet</button><button type="button" data-aim="api" class="${A.mode==='api'?'on':''}">${L()?'Live chat (API key)':'شات مباشر (مفتاح API)'}</button></div>`:''}
   <div class="ai-log" id="aiLog">${A.log.length?A.log.map(m=>`<div class="msg ${m.who}">${esc(m.text)}</div>`).join(''):`<div class="msg claude">${T(live?'aiHello':'aiOff')}</div>`}</div>
   ${A.mode==='api' && !apiKey ? A.keyForm() : ''}
   ${A.mode==='bridge' ? A.bridgeTools(pr) : ''}
   <div class="ai-ex">${['ex1','ex2','ex3','ex4'].map(k=>`<button type="button" class="chip-t" data-ex="${k}">${T(k)}</button>`).join('')}</div>
   <div class="ai-comp"><textarea id="aiIn" rows="3" placeholder="${T('aiPlaceholder')}"></textarea>
    <div class="row"><label class="chk"><input type="checkbox" id="aiSel" checked><span>${T('aiUseSel')}</span></label>
    ${A.busy?`<button type="button" class="btn small" id="aiStop">${T('aiStop')}</button>`:`<button type="button" class="btn small primary" id="aiSend">${A.mode==='bridge'?T('aiCopy'):T('send')}</button>`}</div>
    ${A.mode==='bridge'?`<p class="hint">${T('aiCopyHint')}</p>`:''}${A.mode==='sample'?`<p class="hint">${T('claudeLiveHint')}</p>`:''}${A.mode==='api'&&apiKey?`<p class="hint">${L()?'Uses your own Anthropic API key; each request is billed to your Anthropic Console account.':'بيستخدم مفتاح Anthropic بتاعك، وكل طلب بيتحسب على حسابك في Anthropic Console.'} <button type="button" class="lnkbtn" id="aiForget">${L()?'Remove the key':'شيل المفتاح'}</button></p>`:''}
   </div>`;
  $('#aiClose').onclick=()=>MTB.app.toggleAI(false);
  $$('[data-aim]',box).forEach(b=>b.onclick=()=>{ A.mode=b.dataset.aim; MTB.pref.set('aimode',A.mode); A.render(); });
  $$('[data-ex]',box).forEach(b=>b.onclick=()=>{ $('#aiIn').value=T(b.dataset.ex); $('#aiIn').focus(); });
  const send=$('#aiSend'); if(send) send.onclick=()=>A.send();
  const stop=$('#aiStop'); if(stop) stop.onclick=()=>{ A.abort && A.abort.abort(); };
  $('#aiIn').addEventListener('keydown',e=>{ if(e.key==='Enter' && (e.ctrlKey||e.metaKey)) A.send(); });
  const fg=$('#aiForget'); if(fg) fg.onclick=()=>{ A.setKey('',false); A.render(); };
  A.wireKeyForm(box); A.wireBridge(box);
  const log=$('#aiLog'); log.scrollTop=log.scrollHeight;
};
A.detect = async function(){
  if(window.claude && window.claude.use){
    try{ const s = await Promise.race([window.claude.use('sample'), new Promise(r=>setTimeout(()=>r(null),8000))]); if(s){ A.sample=s; return 'sample'; } }catch(e){}
  }
  const m = MTB.pref.get('aimode','bridge'); return m==='api'?'api':'bridge';
};
A.say = function(who,text){ A.log.push({who,text}); const log=$('#aiLog'); if(!log) return; const d=document.createElement('div'); d.className='msg '+who; d.textContent=text; log.appendChild(d); log.scrollTop=log.scrollHeight; return d; };

/* ---------- send ---------- */
A.send = async function(){
  const inp=$('#aiIn'); const text=(inp.value||'').trim(); if(!text || A.busy) return;
  const useSel = $('#aiSel').checked;
  if(A.mode==='bridge') return A.copyRequest(text, useSel);
  A.say('me',text); inp.value='';
  A.busy=true; A.render();
  const live = A.say('claude', T('aiThinking'));
  try{
    const ask = useSel && C().sel ? text+`\n\n(The user selected: ${C().label(C().sel)}, <${C().sel.tagName.toLowerCase()}> in section ${secs().indexOf(C().sectionOf(C().sel))}.)` : text;
    const answer = A.mode==='sample' ? await A.runSample(ask, live) : await A.runApi(ask, live);
    live.textContent = answer || T('aiDone'); A.log[A.log.length-1].text = live.textContent;
  }catch(e){
    const msg = e && (e.code==='not_granted') ? (L()?'Claude was not allowed here.':'مسموحش لClaude يشتغل هنا.') : e && e.code==='rate_limited' ? (L()?'Claude is busy. Try again in a minute.':'Claude مشغول، جرب كمان دقيقة.') : (e && e.name==='AbortError') ? (L()?'Stopped.':'وقفت.') : T('aiError',{e:(e&&e.message)||e});
    live.textContent = msg; A.log[A.log.length-1].text = msg;
  }
  A.busy=false; A.abort=null; A.render(); MTB.app.afterChange();
};
/* claude.ai page: the platform runs Claude and calls our tools */
A.runSample = async function(ask, live){
  const s=A.sample; A.abort=new AbortController();
  const hist = A.log.slice(0,-2).slice(-10).map(m=>({role:m.who==='me'?'user':'assistant', content:m.text})).filter(m=>m.content);
  while(hist.length && hist[0].role!=='user') hist.shift();
  const msgs = [...hist, {role:'user', content: SYSTEM+'\n\nRequest:\n'+ask}];
  const r = await s(msgs, {modelTier:'default', cache:false, signal:A.abort.signal,
    onText:({text})=>{ if(text && text!=='Thinking...') live.textContent=text; },
    tools: TOOLS.map(t=>({name:t.name, description:t.description, inputSchema:t.schema, execute:(input)=>{ const out=t.run(input||{}); MTB.app.afterChange(); return out; }}))});
  return r && r.text;
};
/* GitHub page with the user's own key: the official Anthropic SDK, loaded only when used */
A.key = function(){ try{ return sessionStorage.getItem('mtb.akey')||localStorage.getItem('mtb.akey')||''; }catch(e){ return ''; } };
A.setKey = function(k,remember){ try{ sessionStorage.removeItem('mtb.akey'); localStorage.removeItem('mtb.akey'); if(k) (remember?localStorage:sessionStorage).setItem('mtb.akey',k.trim()); }catch(e){} A.client=null; };
A.keyForm = function(){ return `<div class="box keyform"><label class="fld"><span>Anthropic API key</span><input class="in" id="akIn" type="password" autocomplete="off" dir="ltr" placeholder="sk-ant-…"></label><label class="chk"><input type="checkbox" id="akRem"><span>${T('ghRemember')}</span></label><p class="hint">${L()?'Create a key in the Anthropic Console (platform.claude.com, separate from your Claude plan; usage is billed there). The key stays in this browser and is sent only to Anthropic.':'اعمل مفتاح من Anthropic Console (platform.claude.com، منفصل عن اشتراك Claude، والاستخدام بيتحسب هناك). المفتاح بيفضل في المتصفح ده وبيروح لـ Anthropic بس.'}</p><button type="button" class="btn small primary" id="akSave">${T('ok')}</button></div>`; };
A.wireKeyForm = function(box){ const b=$('#akSave',box); if(b) b.onclick=()=>{ const v=$('#akIn',box).value.trim(); if(v){ A.setKey(v,$('#akRem',box).checked); A.render(); } }; };
A.runApi = async function(ask, live){
  const key=A.key(); if(!key) throw new Error(L()?'Add your API key first.':'حط مفتاح الـ API الأول.');
  if(!A.client){ const mod = await import(new URL('vendor/anthropic-sdk.mjs', document.baseURI).href); const Anthropic=mod.default; A.client = new Anthropic({apiKey:key, dangerouslyAllowBrowser:true}); A.Anthropic=Anthropic; }
  const client=A.client;
  const tools = TOOLS.map(t=>({name:t.name, description:t.description, input_schema:t.schema, eager_input_streaming:true}));
  A.apiHistory.push({role:'user', content:ask});
  A.abort = new AbortController();
  let retries=0, last='';
  for(let turn=0; turn<16; turn++){
    const stream = client.beta.messages.stream({
      model:'claude-opus-5-6', max_tokens:32000, system:SYSTEM, tools, messages:A.apiHistory,
      output_config:{effort:'medium'}, betas:['server-side-fallback-2026-07-01'], fallbacks:'default'
    },{signal:A.abort.signal});
    let txt=''; stream.on('text',d=>{ txt+=d; live.textContent=txt; });
    let msg;
    try{ msg = await stream.finalMessage(); retries=0; }
    catch(e){ if(e instanceof A.Anthropic.APIError || e.name==='AbortError' || retries++>=2) throw e; continue; }
    if(txt) last=txt;
    A.apiHistory.push({role:'assistant', content:msg.content});
    if(msg.stop_reason==='pause_turn') continue;
    if(msg.stop_reason!=='tool_use') break;
    const results=[];
    for(const b of msg.content){ if(b.type!=='tool_use') continue;
      const t=TOOLS.find(x=>x.name===b.name);
      try{
        const input=b.input||{}; for(const r of (t?t.schema.required:[])) if(!(r in input)) throw new Error('Missing '+r);
        if(!t) throw new Error('Unknown tool');
        const out=t.run(input); MTB.app.afterChange(); results.push({type:'tool_result', tool_use_id:b.id, content:String(out)});
      }catch(e){ results.push({type:'tool_result', tool_use_id:b.id, content:String(e.message||e), is_error:true}); }
    }
    A.apiHistory.push({role:'user', content:results});
  }
  return last;
};

/* ---------- Claude Duet bridge through GitHub ---------- */
A.bridgeTools = function(pr){
  const ready = MTB.gh && MTB.gh.ready();
  return `<div class="box bridge">
    ${pr.slug?`<p class="hint">${esc(MTB.gh.pagesBase()+pr.slug+'/')}</p>`:`<p class="hint">${T('aiNoFolder')}</p>`}
    <div class="row wrap">
      ${pr.slug&&ready?`<button type="button" class="btn small" id="brPull">${T('aiPull')}</button>`:''}
      ${!pr.slug?`<button type="button" class="btn small primary" id="brPub">${T('publish')}</button>`:''}
      <a class="btn small ghost" href="https://claude.ai/messages" target="_blank" rel="noopener">${L()?'Open Claude Duet':'افتح Claude Duet'}</a>
      <a class="btn small ghost" href="https://claude.ai/artifact/AbgnQk6q1KirPqTGMyJ5YM" target="_blank" rel="noopener">${T('aiOpenClaude')}</a>
    </div>
    ${pr.slug&&ready?`<label class="chk"><input type="checkbox" id="brWatch" ${A.watchT?'checked':''}><span>${T('aiWatch')}</span></label>`:''}
    <details><summary>${T('aiPaste')}</summary><p class="hint">${T('aiPasteHint')}</p><textarea class="in code" id="brCode" rows="5" dir="ltr" spellcheck="false"></textarea><button type="button" class="btn small" id="brApply">${T('apply')}</button></details>
  </div>`;
};
A.wireBridge = function(box){
  const p=$('#brPull',box); if(p) p.onclick=()=>MTB.app.pullFromGitHub();
  const pb=$('#brPub',box); if(pb) pb.onclick=()=>MTB.publishDialog();
  const w=$('#brWatch',box); if(w) w.onchange=()=>A.watch(w.checked);
  const ap=$('#brApply',box); if(ap) ap.onclick=()=>{ const v=MTB.clean($('#brCode',box).value||''); if(!v.trim()) return MTB.toast(T('pasteFail')); const c=C(); if(c.sel && c.sel!==c.doc.body) c.replace(c.sel, v); else c.insert(v,'section'); MTB.toast(T('aiDone')); };
};
A.copyRequest = async function(text, useSel){
  const pr=MTB.app.project, c=C(), g=MTB.gh.cfg();
  const lines = [L()?'Request from MT Bokra Studio':'طلب من MT Bokra Studio', '', text, ''];
  if(pr.slug){ lines.push(`Site: ${MTB.gh.pagesBase()}${pr.slug}/`, `GitHub: ${g.owner}/${g.repo}, branch ${g.branch}, file ${pr.slug}/index.html`, L()?'Please edit that file on GitHub and commit; I will load your change in the studio.':'عدل الملف ده على جيتهب واعمل commit، وأنا هحمل التعديل في الاستوديو.'); }
  else lines.push(L()?'(The site is not on GitHub yet.)':'(الموقع لسه مش على جيتهب.)');
  if(useSel && c.sel){ lines.push('', (L()?'Selected part':'الجزء المختار')+`: ${c.label(c.sel)} (section ${secs().indexOf(c.sectionOf(c.sel))})`, '```html', clip(MTB.cleanOuter(c.sel),4000), '```'); }
  const msg=lines.join('\n');
  try{ await navigator.clipboard.writeText(msg); MTB.toast(T('copied')); }catch(e){ MTB.dialog({title:T('aiCopy'), body:`<textarea class="in code" rows="10" dir="auto">${esc(msg)}</textarea>`}); }
  A.say('me', text); A.say('claude', L()?'Copied. Paste it in your Claude Duet chat. When Claude commits, press "Load Claude\'s changes".':'اتنسخ. الصقه في شات Claude Duet، ولما Claude يعمل commit دوس "حمّل تعديلات Claude".');
  $('#aiIn').value='';
  if(pr.slug && MTB.gh.ready() && !A.watchT) A.watch(true);
};
A.watch = function(on){
  clearInterval(A.watchT); A.watchT=null;
  if(!on) return;
  const tick = async()=>{
    const pr=MTB.app.project; if(!pr.slug||document.hidden) return;
    try{ const l=await MTB.gh.latest(pr.slug+'/index.html'); if(l && pr.ghSha && l.sha!==pr.ghSha && l.sha!==A.notified){ A.notified=l.sha; MTB.toast(T('aiChanged'), {label:T('aiLoadIt'), fn:()=>MTB.app.pullFromGitHub()}, 15000); A.say('claude', T('aiChanged')+' '+(l.msg||'')); } }catch(e){}
  };
  A.watchT=setInterval(tick, 20000); tick();
};
})();
