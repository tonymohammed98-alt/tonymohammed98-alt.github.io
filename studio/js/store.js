/* MT Bokra Studio by Mohamed Tony. Projects, versions and blocks, saved in this browser (IndexedDB). */
(function(){
const MTB = window.MTB = window.MTB || {};
const DB='mtb-studio', VER=1, mem={projects:{},versions:{},blocks:{},kv:{}};
let dbp=null;
function open(){
  if(dbp) return dbp;
  dbp = new Promise((res)=>{
    let r; try{ r = indexedDB.open(DB,VER); }catch(e){ return res(null); }
    r.onupgradeneeded = ()=>{ const d=r.result;
      if(!d.objectStoreNames.contains('projects')) d.createObjectStore('projects',{keyPath:'id'});
      if(!d.objectStoreNames.contains('versions')) { const s=d.createObjectStore('versions',{keyPath:'vid'}); s.createIndex('pid','pid'); }
      if(!d.objectStoreNames.contains('blocks')) d.createObjectStore('blocks',{keyPath:'id'});
      if(!d.objectStoreNames.contains('kv')) d.createObjectStore('kv');
    };
    r.onsuccess = ()=>res(r.result); r.onerror = ()=>res(null); r.onblocked = ()=>res(null);
  });
  return dbp;
}
function tx(store,mode,fn){
  return open().then(d=>{
    if(!d){ return fn(null); }
    return new Promise((res,rej)=>{ const t=d.transaction(store,mode); const s=t.objectStore(store); let out; Promise.resolve(fn(s)).then(v=>out=v);
      t.oncomplete=()=>res(out); t.onerror=()=>rej(t.error); t.onabort=()=>rej(t.error); });
  });
}
const req = r=>new Promise((res,rej)=>{ r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
const uid = ()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
MTB.uid = uid;

MTB.store = {
  async listProjects(){ return tx('projects','readonly',s=> s? req(s.getAll()) : Object.values(mem.projects)).then(a=>(a||[]).map(p=>({id:p.id,name:p.name,updated:p.updated,slug:p.slug,thumb:p.thumb,source:p.source})).sort((a,b)=>b.updated-a.updated)); },
  async getProject(id){ return tx('projects','readonly',s=> s? req(s.get(id)) : mem.projects[id]); },
  async saveProject(p){ p.updated = Date.now(); return tx('projects','readwrite',s=>{ if(s) s.put(p); else mem.projects[p.id]=p; }); },
  async deleteProject(id){
    await tx('projects','readwrite',s=>{ if(s) s.delete(id); else delete mem.projects[id]; });
    const vs = await this.listVersions(id); for(const v of vs) await tx('versions','readwrite',s=>{ if(s) s.delete(v.vid); else delete mem.versions[v.vid]; });
  },
  async addVersion(pid,html,label){ const v={vid:uid(),pid,html,label:label||'',at:Date.now()};
    await tx('versions','readwrite',s=>{ if(s) s.put(v); else mem.versions[v.vid]=v; });
    const all = await this.listVersions(pid); if(all.length>30){ for(const old of all.slice(30)) await tx('versions','readwrite',s=>{ if(s) s.delete(old.vid); else delete mem.versions[old.vid]; }); }
    return v; },
  async listVersions(pid){ return tx('versions','readonly',s=> s? req(s.index('pid').getAll(pid)) : Object.values(mem.versions).filter(v=>v.pid===pid)).then(a=>(a||[]).sort((x,y)=>y.at-x.at)); },
  async getVersion(vid){ return tx('versions','readonly',s=> s? req(s.get(vid)) : mem.versions[vid]); },
  async listBlocks(){ return tx('blocks','readonly',s=> s? req(s.getAll()) : Object.values(mem.blocks)).then(a=>(a||[]).sort((x,y)=>y.at-x.at)); },
  async saveBlock(b){ b.id=b.id||uid(); b.at=Date.now(); return tx('blocks','readwrite',s=>{ if(s) s.put(b); else mem.blocks[b.id]=b; }); },
  async deleteBlock(id){ return tx('blocks','readwrite',s=>{ if(s) s.delete(id); else delete mem.blocks[id]; }); },
  async get(k){ return tx('kv','readonly',s=> s? req(s.get(k)) : mem.kv[k]); },
  async set(k,v){ return tx('kv','readwrite',s=>{ if(s) s.put(v,k); else mem.kv[k]=v; }); }
};
/* Small settings that are safe in localStorage (never the GitHub token unless the user ticks remember). */
MTB.pref = {
  get(k,d){ try{ const v=localStorage.getItem('mtb.'+k); return v==null?d:JSON.parse(v); }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem('mtb.'+k,JSON.stringify(v)); }catch(e){} }
};
})();
