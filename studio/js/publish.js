/* MT Bokra Studio by Mohamed Tony. Export and publishing to GitHub Pages.
   The GitHub token is typed by the user, kept only in this browser, and never written into any file. */
(function(){
const MTB = window.MTB = window.MTB || {};
const T=(k,v)=>MTB.T(k,v), esc=s=>MTB.esc(s);
const $=(s,r=document)=>r.querySelector(s);
const API='https://api.github.com';
const DEFAULT_PROTECTED = ['golden-bag','golden-bag-v2','gold1','tamam','tamam-v2','teamboard','studio','_generator','_live','_wa','.well-known','assets','vendor'];

/* ---------- GitHub ---------- */
const gh = MTB.gh = {
  cfg(){
    const c = MTB.pref.get('gh',{owner:'tonymohammed98-alt',repo:'tonymohammed98-alt.github.io',branch:'main'});
    let token=''; try{ token = sessionStorage.getItem('mtb.ghtoken') || localStorage.getItem('mtb.ghtoken') || ''; }catch(e){}
    return Object.assign({owner:'',repo:'',branch:'main'}, c, {token});
  },
  save(c, token, remember){
    MTB.pref.set('gh',{owner:c.owner.trim(),repo:c.repo.trim(),branch:(c.branch||'main').trim()});
    try{ sessionStorage.removeItem('mtb.ghtoken'); localStorage.removeItem('mtb.ghtoken');
      if(token){ (remember?localStorage:sessionStorage).setItem('mtb.ghtoken',token.trim()); } }catch(e){}
  },
  forget(){ try{ sessionStorage.removeItem('mtb.ghtoken'); localStorage.removeItem('mtb.ghtoken'); }catch(e){} },
  ready(){ const c=this.cfg(); return !!(c.token && c.owner && c.repo); },
  protectedList(){ return MTB.pref.get('protected', DEFAULT_PROTECTED); },
  pagesBase(){ const c=this.cfg(); const host=c.owner.toLowerCase()+'.github.io'; return c.repo.toLowerCase()===host ? `https://${host}/` : `https://${host}/${c.repo}/`; },
  async api(path, opts){
    const c=this.cfg(); opts=opts||{};
    const r = await fetch(API+path, Object.assign({}, opts, {headers:Object.assign({'Accept':'application/vnd.github+json','Authorization':'Bearer '+c.token,'X-GitHub-Api-Version':'2022-11-28'}, opts.headers||{})}));
    if(r.status===404 && opts.allow404) return null;
    if(!r.ok){ let m=r.status+''; try{ const j=await r.json(); m += ' '+(j.message||''); }catch(e){} throw new Error(m); }
    if(opts.raw) return r.text();
    return r.status===204?null:r.json();
  },
  repoPath(){ const c=this.cfg(); return `/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}`; },
  async test(){ const j=await this.api(this.repoPath()); return j && j.permissions ? j.permissions.push : true; },
  async listDirs(){ const c=this.cfg(); const j=await this.api(this.repoPath()+'/contents?ref='+encodeURIComponent(c.branch)); return (j||[]).filter(x=>x.type==='dir' && !x.name.startsWith('.') && !x.name.startsWith('_')).map(x=>x.name); },
  async latest(path){ const c=this.cfg(); const j=await this.api(this.repoPath()+'/commits?sha='+encodeURIComponent(c.branch)+'&path='+encodeURIComponent(path)+'&per_page=1'); const x=j&&j[0]; return x?{sha:x.sha, msg:x.commit.message, date:x.commit.author&&x.commit.author.date, author:(x.commit.author&&x.commit.author.name)||''}:null; },
  async read(path){ const c=this.cfg(); return this.api(this.repoPath()+'/contents/'+path.split('/').map(encodeURIComponent).join('/')+'?ref='+encodeURIComponent(c.branch),{headers:{'Accept':'application/vnd.github.raw'},raw:true,allow404:true}); },
  async commit(files, message, onStep){
    const c=this.cfg(), R=this.repoPath();
    const ref = await this.api(R+'/git/ref/heads/'+encodeURIComponent(c.branch));
    const head = ref.object.sha;
    const hc = await this.api(R+'/git/commits/'+head);
    const tree=[];
    for(let i=0;i<files.length;i++){
      const f=files[i]; onStep && onStep(T('uploadingFile',{f:f.path})+` (${i+1}/${files.length})`);
      const b = await this.api(R+'/git/blobs',{method:'POST',body:JSON.stringify({content:f.b64, encoding:'base64'})});
      tree.push({path:f.path, mode:'100644', type:'blob', sha:b.sha});
    }
    const nt = await this.api(R+'/git/trees',{method:'POST',body:JSON.stringify({base_tree:hc.tree.sha, tree})});
    const cm = await this.api(R+'/git/commits',{method:'POST',body:JSON.stringify({message, tree:nt.sha, parents:[head]})});
    await this.api(R+'/git/refs/heads/'+encodeURIComponent(c.branch),{method:'PATCH',body:JSON.stringify({sha:cm.sha})});
    return cm.sha;
  }
};

/* ---------- encoding helpers ---------- */
function bytesToB64(bytes){ let s=''; const ch=0x8000; for(let i=0;i<bytes.length;i+=ch) s+=String.fromCharCode.apply(null, bytes.subarray(i,i+ch)); return btoa(s); }
const textB64 = t=>bytesToB64(new TextEncoder().encode(t));
function dataUrlParts(u){ const m=/^data:([^;,]+)?((?:;[^,]*)*),(.*)$/s.exec(u); if(!m) return null; const mime=m[1]||'application/octet-stream'; const isB64=/;base64/.test(m[2]); const b64 = isB64? m[3] : textB64(decodeURIComponent(m[3])); return {mime,b64}; }
const EXT = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','image/svg+xml':'svg','font/woff2':'woff2','font/woff':'woff','image/x-icon':'ico','image/avif':'avif'};
async function hash(s){ const d=await crypto.subtle.digest('SHA-1', new TextEncoder().encode(s.length>200000? s.slice(0,100000)+s.length+s.slice(-100000) : s)); return [...new Uint8Array(d)].slice(0,6).map(b=>b.toString(16).padStart(2,'0')).join(''); }
async function fetchB64(url){ const r=await fetch(url); if(!r.ok) throw new Error(r.status+''); const b=new Uint8Array(await r.arrayBuffer()); return {b64:bytesToB64(b), mime:r.headers.get('content-type')||''}; }
MTB.bytesToB64 = bytesToB64; MTB.textB64 = textB64;

/* Rewrites every picture, font and icon link in the page.
   mode 'files': pictures pasted into the page become files in the folder; same-site files are copied if copy is on.
   mode 'embed': everything from this site is put inside the one HTML file. */
MTB.prepare = async function(html, opts){
  const base = opts.base || location.href;
  const baseDir = new URL('.', base).href;
  const doc = new DOMParser().parseFromString(html,'text/html');
  const files = []; const seen = new Map();
  const same = u=>{ try{ return new URL(u).origin===location.origin; }catch(e){ return false; } };
  async function fix(u, kind){
    if(!u) return u; u=u.trim();
    if(u.startsWith('#')||/^(mailto:|tel:|javascript:|about:|blob:)/i.test(u)) return u;
    if(seen.has(u)) return seen.get(u);
    let out=u;
    if(u.startsWith('data:')){
      if(opts.mode==='files' && kind!=='page'){ const p=dataUrlParts(u); if(p){ const name='img/s-'+(await hash(p.b64))+'.'+(EXT[p.mime]||'bin'); if(!files.some(f=>f.path===name)) files.push({path:name,b64:p.b64}); out = kind==='og' ? opts.folderUrl+name : name; } }
    } else {
      let abs; try{ abs=new URL(u, base).href; }catch(e){ return u; }
      const asset = kind!=='page' && kind!=='css';
      if(asset && opts.sameFolder && opts.mode==='files' && abs.startsWith(baseDir)){ out = abs.slice(baseDir.length); seen.set(u,out); return out; }
      if(asset && same(abs) && (opts.mode==='embed' || opts.copy)){
        try{
          const got = await fetchB64(abs);
          if(opts.mode==='embed'){ out = 'data:'+(got.mime.split(';')[0]||'application/octet-stream')+';base64,'+got.b64; }
          else { let rel = abs.startsWith(baseDir) ? abs.slice(baseDir.length).split(/[?#]/)[0] : 'assets/'+abs.split('/').pop().split(/[?#]/)[0]; rel=rel.replace(/^\/+/,''); if(!files.some(f=>f.path===rel)) files.push({path:rel,b64:got.b64}); out = kind==='og' ? opts.folderUrl+rel : rel; }
        }catch(e){ out = abs; }
      } else out = (kind==='page' && opts.sameFolder) ? u : abs;
    }
    seen.set(u,out); return out;
  }
  async function fixCss(css){
    const re=/url\(\s*(['"]?)([^'")]+)\1\s*\)/g; const parts=[]; let last=0, m;
    while((m=re.exec(css))){ parts.push(css.slice(last,m.index)); const kind=/\.(woff2?|ttf|otf)(\?|$)/i.test(m[2])?'font':'img'; parts.push('url("'+(await fix(m[2],kind))+'")'); last=re.lastIndex; }
    parts.push(css.slice(last)); return parts.join('');
  }
  const jobs = [];
  doc.querySelectorAll('img[src],source[src],video[poster],video[src],audio[src],input[type=image][src]').forEach(el=>{ const a=el.hasAttribute('poster')&&!el.hasAttribute('src')?'poster':'src'; jobs.push(fix(el.getAttribute(a),'img').then(v=>el.setAttribute(a,v))); if(el.hasAttribute('poster')&&a==='src') jobs.push(fix(el.getAttribute('poster'),'img').then(v=>el.setAttribute('poster',v))); });
  doc.querySelectorAll('[srcset]').forEach(el=>{ jobs.push((async()=>{ const parts=el.getAttribute('srcset').split(',').map(s=>s.trim()).filter(Boolean); const out=[]; for(const p of parts){ const [u,...rest]=p.split(/\s+/); out.push([await fix(u,'img'),...rest].join(' ')); } el.setAttribute('srcset',out.join(', ')); })()); });
  doc.querySelectorAll('link[href]').forEach(el=>{ const rel=(el.getAttribute('rel')||'').toLowerCase(); const kind = /icon|apple-touch/.test(rel)?'img': rel.includes('preload')?'font':'css'; if(rel.includes('preconnect')) return; jobs.push(fix(el.getAttribute('href'),kind).then(v=>el.setAttribute('href',v))); });
  doc.querySelectorAll('meta[property="og:image"],meta[name="twitter:image"]').forEach(el=>{ jobs.push(fix(el.getAttribute('content'),'og').then(v=>{ if(v && !/^https?:/.test(v) && !v.startsWith('data:')) v=opts.folderUrl+v; el.setAttribute('content',v); })); });
  doc.querySelectorAll('[style]').forEach(el=>{ const s=el.getAttribute('style'); if(s.includes('url(')) jobs.push(fixCss(s).then(v=>el.setAttribute('style',v))); });
  doc.querySelectorAll('style').forEach(el=>{ if(el.textContent.includes('url(')) jobs.push(fixCss(el.textContent).then(v=>el.textContent=v)); });
  doc.querySelectorAll('script[src]').forEach(el=>jobs.push(fix(el.getAttribute('src'),'page').then(v=>el.setAttribute('src',v))));
  doc.querySelectorAll('a[href]').forEach(el=>{ const h=el.getAttribute('href'); if(h && !h.startsWith('#') && !/^[a-z]+:/i.test(h) && !h.startsWith('//')) jobs.push(fix(h,'page').then(v=>el.setAttribute('href',v))); });
  await Promise.all(jobs);
  const out = '<!DOCTYPE html>\n'+doc.documentElement.outerHTML;
  return {html:out, files};
};

/* ---------- export dialog ---------- */
MTB.exportDialog = async function(){
  const name = (MTB.app.project.name||'site').replace(/[^\w\u0600-\u06FF-]+/g,'-');
  const dl = await MTB.downloader();
  const body = `<div class="opts">
    <button type="button" class="opt" data-x="html"><b>${T('exportHtml')}</b><span>${T('exportHtmlHint')}</span></button>
    <button type="button" class="opt" data-x="proj"><b>${T('exportProject')}</b><span>${T('exportProjectHint')}</span></button>
    <button type="button" class="opt" data-x="copy"><b>${T('copyHtml')}</b><span>HTML</span></button></div>`;
  MTB.dialog({title:T('export'), body, onMount:(dlg,close)=>{
    dlg.querySelectorAll('[data-x]').forEach(b=>b.onclick=async()=>{
      const x=b.dataset.x; b.disabled=true;
      try{
        const raw = MTB.canvas.serialize();
        const {html} = await MTB.prepare(raw,{mode:'embed', base:MTB.app.project.base||location.href, folderUrl:''});
        if(x==='html') await dl(name+'.html', html, 'text/html');
        else if(x==='proj'){ await MTB.app.saveNow(); const pr=MTB.app.project; let pages; if(pr.pages && pr.pages.length>1){ pages=[]; for(const pg of pr.pages){ pages.push({id:pg.id,name:pg.name,file:pg.file,html:(await MTB.prepare(pg.html,{mode:'embed', base:pr.base||location.href, folderUrl:''})).html}); } } await dl(name+'.mtbstudio.json', JSON.stringify({kind:'mtb-studio-project',v:2,name:pr.name,slug:pr.slug||'',wa:pr.wa||'',html,pages}), 'application/json'); }
        else { await navigator.clipboard.writeText(html); MTB.toast(T('copied')); }
        close();
      }catch(e){ MTB.toast(String(e.message||e)); b.disabled=false; }
    });
  }});
};
MTB.downloader = async function(){
  let cap=null; try{ if(window.claude && window.claude.use) cap = await Promise.race([window.claude.use('downloads'), new Promise(r=>setTimeout(()=>r(null),1500))]); }catch(e){}
  return async (filename, text, type)=>{
    if(cap){ await cap.save({filename, data:new Blob([text],{type})}); return; }
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([text],{type})); a.download=filename; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1500);
  };
};

/* ---------- GitHub setup ---------- */
MTB.ghSetup = function(){
  return new Promise(resolve=>{
    const c=gh.cfg();
    let remembered=false; try{ remembered=!!localStorage.getItem('mtb.ghtoken'); }catch(e){}
    MTB.dialog({title:T('ghSetup'), body:`
      <div class="two"><label class="fld"><span>${T('ghOwner')}</span><input class="in" id="ghO" dir="ltr" value="${esc(c.owner)}"></label><label class="fld"><span>${T('ghRepo')}</span><input class="in" id="ghR" dir="ltr" value="${esc(c.repo)}"></label></div>
      <label class="fld"><span>${T('ghBranch')}</span><input class="in" id="ghB" dir="ltr" value="${esc(c.branch)}"></label>
      <label class="fld"><span>${T('ghToken')}</span><input class="in" id="ghT" type="password" autocomplete="off" dir="ltr" placeholder="github_pat_…" value="${c.token?'••••••••':''}"></label>
      <label class="chk"><input type="checkbox" id="ghRem" ${remembered?'checked':''}><span>${T('ghRemember')}</span></label>
      <p class="hint">${T('ghTokenHint')}</p>
      <p><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">${T('ghMake')}</a></p>
      <p class="hint" id="ghMsg"></p>`,
      buttons:[{label:T('test'),value:'test'},{label:T('cancel'),value:null},{label:T('ok'),value:'ok',primary:true}],
      onButton:async(v,dlg,close)=>{
        if(!v){ close(); resolve(false); return; }
        const tok=dlg.querySelector('#ghT').value; const keep = tok==='••••••••' ? c.token : tok;
        gh.save({owner:dlg.querySelector('#ghO').value, repo:dlg.querySelector('#ghR').value, branch:dlg.querySelector('#ghB').value}, keep, dlg.querySelector('#ghRem').checked);
        const msg=dlg.querySelector('#ghMsg'); msg.textContent='…';
        try{ const push=await gh.test(); msg.textContent = T('connected')+(push===false?' (read only)':''); if(v==='ok'){ close(); resolve(true); } }
        catch(e){ msg.textContent = T('notConnected')+': '+e.message; if(v==='ok'){} }
        return true;
      }
    });
  });
};

const slugify = s=>(s||'site').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g,'').trim().replace(/[\s_]+/g,'-').replace(/-+/g,'-').slice(0,48) || 'site';
MTB.slugify = slugify;

/* ---------- publish ---------- */
MTB.publishDialog = async function(){
  if(MTB.isArtifact){ MTB.dialog({title:T('publish'), body:`<p>${T('artifactPublish')}</p>`, buttons:[{label:T('export'),value:'x',primary:true},{label:T('close'),value:null}], onButton:(v,d,close)=>{ close(); if(v) MTB.exportDialog(); }}); return; }
  if(!gh.ready()){ const ok=await MTB.ghSetup(); if(!ok) return; }
  const pr=MTB.app.project;
  const def = pr.slug || pr.suggest || slugify(pr.name);
  const prot = gh.protectedList();
  MTB.dialog({title:T('ghTitle'), body:`
    <label class="fld"><span>${T('folder')}</span><input class="in" id="pbS" dir="ltr" value="${esc(def)}"></label>
    <p class="hint" id="pbU"></p>
    <label class="chk"><input type="checkbox" id="pbC" checked><span>${T('copyAssets')}</span></label>
    <details class="box"><summary>${T('protected')}</summary><textarea class="in code" id="pbP" rows="4" dir="ltr">${esc(prot.join('\n'))}</textarea></details>
    <details class="box"><summary>${T('ghSetup')}</summary><p class="hint">${esc(gh.cfg().owner)}/${esc(gh.cfg().repo)} · ${esc(gh.cfg().branch)}</p><button type="button" class="btn small" id="pbSet">${T('ghSetup')}</button></details>
    <div class="progress" id="pbProg" hidden></div>`,
    buttons:[{label:T('cancel'),value:null},{label:T('publishNow'),value:'go',primary:true}],
    onMount:(dlg)=>{ const s=dlg.querySelector('#pbS'), u=dlg.querySelector('#pbU'); const up=()=>{ u.textContent=T('folderHint',{u:gh.pagesBase()+s.value.trim()+'/'}); }; s.oninput=up; up(); dlg.querySelector('#pbSet').onclick=()=>MTB.ghSetup(); },
    onButton:async(v,dlg,close)=>{
      if(!v){ close(); return; }
      const slug=dlg.querySelector('#pbS').value.trim().toLowerCase();
      const plist=dlg.querySelector('#pbP').value.split(/\s+/).map(x=>x.trim()).filter(Boolean); MTB.pref.set('protected',plist);
      if(!/^[a-z0-9][a-z0-9-]{0,62}$/.test(slug)){ MTB.toast(T('slugBad')); return true; }
      if(plist.includes(slug)){ MTB.toast(T('isProtected')); return true; }
      const prog=dlg.querySelector('#pbProg'); prog.hidden=false; prog.textContent=T('publishing');
      dlg.querySelectorAll('.dlg-foot button').forEach(b=>b.disabled=true);
      try{
        const latest = await gh.latest(slug+'/index.html');
        if(latest && pr.slug!==slug){
          const typed = await MTB.ask(T('ghTitle'), T('exists'), '');
          if(typed!==slug){ prog.hidden=true; dlg.querySelectorAll('.dlg-foot button').forEach(b=>b.disabled=false); return true; }
        } else if(latest && pr.slug===slug && pr.ghSha && latest.sha!==pr.ghSha){
          const choice = await MTB.choose(T('aiChanged'), `${esc(latest.msg||'')} · ${latest.date?new Date(latest.date).toLocaleString():''}`, [{label:T('aiLoadIt'),value:'load'},{label:L()?'Replace with mine':'اكتب نسختي عليها',value:'mine',danger:true},{label:T('cancel'),value:null}]);
          if(choice==='load'){ close(); await MTB.app.pullFromGitHub(); return; }
          if(choice!=='mine'){ prog.hidden=true; dlg.querySelectorAll('.dlg-foot button').forEach(b=>b.disabled=false); return true; }
        }
        const folderUrl = gh.pagesBase()+slug+'/';
        await MTB.app.saveNow();
        const sameFolder = pr.base && pr.base===folderUrl;
        const pgs = (pr.pages && pr.pages.length>1) ? pr.pages : [{file:'index.html', html:MTB.canvas.serialize()}];
        const all = [];
        for(const pg of pgs){
          const {html, files} = await MTB.prepare(pg.html,{mode:'files', base:pr.base||location.href, copy:dlg.querySelector('#pbC').checked, folderUrl, sameFolder});
          all.push({path:slug+'/'+pg.file, b64:textB64(html)});
          files.forEach(f=>{ if(!all.some(x=>x.path===slug+'/'+f.path)) all.push({path:slug+'/'+f.path, b64:f.b64}); });
        }
        const sha = await gh.commit(all, `Studio: ${pr.name||slug} (${slug})`, s=>prog.textContent=s);
        const after = await gh.latest(slug+'/index.html').catch(()=>null);
        pr.slug = slug; pr.ghSha = (after&&after.sha)||sha; pr.publishedAt = Date.now(); pr.pagesUrl = folderUrl;
        await MTB.app.saveNow(); await MTB.app.saveVersion(L()?'Published':'اتنشر');
        prog.innerHTML = `${T('published')} <a href="${esc(folderUrl)}" target="_blank" rel="noopener" dir="ltr">${esc(folderUrl)}</a>`;
        dlg.querySelectorAll('.dlg-foot button').forEach(b=>b.disabled=false);
        const go=dlg.querySelector('.dlg-foot button.primary'); if(go){ go.textContent=T('close'); go.onclick=()=>close(); }
        MTB.app.refreshTop();
        return true;
      }catch(e){ prog.textContent=T('pubFail',{e:e.message||e}); dlg.querySelectorAll('.dlg-foot button').forEach(b=>b.disabled=false); return true; }
    }
  });
};
const L=()=>MTB.uiLang()==='en';
})();
