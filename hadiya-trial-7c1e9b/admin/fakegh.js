/* in-memory stand-in for the few GitHub API calls the admin page makes */
function fakeGitHub(files,dir,opt={}){ // files: {path:Uint8Array}
 const blobs=new Map(),trees=new Map(),commits=new Map();let n=0,ref;const id=p=>p+(++n).toString(16).padStart(8,'0');const log=[];
 const putB=b=>{const s=id('b');blobs.set(s,b);return s};
 const nest=(flat)=>{const root={};for(const p in flat){const a=p.split('/');let o=root;a.slice(0,-1).forEach(k=>o=o[k]=o[k]||{});o[a.at(-1)]=flat[p]}
  const mk=o=>{const s=id('t');trees.set(s,Object.entries(o).map(([path,v])=>typeof v==='string'?{path,type:'blob',sha:v}:{path,type:'tree',sha:mk(v)}));return s};const s=mk(root);trees.get(s).flat=flat;return s};
 const flat={};for(const p in files)flat[p]=putB(files[p]);
 const mkC=(tree,parents,date)=>{const s=id('c');commits.set(s,{sha:s,tree:{sha:tree},parents,date});return s};
 ref=mkC(nest(flat),[],'2026-12-31T19:27:43Z');
 const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json'}});
 const api=async(url,o={})=>{const u=url.split('/repos/')[1].split('/').slice(2).join('/'),m=o.method||'GET',au=(o.headers||{}).Authorization;log.push(m+' '+u.slice(0,60));
  if(opt.offline&&opt.offline())throw new TypeError('net');
  if(!/^Bearer github_pat_\w+$/.test(au))return J({},401);if(au.includes('readonly')&&m!=='GET')return J({message:'Resource not accessible by personal access token'},403);if(au.includes('expired'))return J({},401);
  const b=o.body&&JSON.parse(o.body);let x;
  if(u==='git/ref/heads/main')return J({object:{sha:ref}});
  if(m==='GET'&&(x=u.match(/^git\/commits\/(.+)/)))return J(commits.get(x[1]));
  if(m==='GET'&&(x=u.match(/^git\/trees\/(.+)/)))return J({tree:trees.get(x[1])});
  if(m==='GET'&&(x=u.match(/^git\/blobs\/(.+)/)))return new Response(blobs.get(x[1]));
  if(m==='POST'&&u==='git/blobs')return J({sha:putB(b.encoding==='utf-8'?new TextEncoder().encode(b.content):Uint8Array.from(atob(b.content),c=>c.charCodeAt(0)))},201);
  if(m==='POST'&&u==='git/trees'){const f={...trees.get(b.base_tree).flat};for(const e of b.tree)f[e.path]=e.sha||putB(new TextEncoder().encode(e.content));return J({sha:nest(f)},201)}
  if(m==='POST'&&u==='git/commits'){const s=mkC(b.tree,b.parents,b.author.date);commits.get(s).raw=b;return J({sha:s},201)}
  if(m==='PATCH'){if(!commits.get(b.sha).parents.includes(ref))return J({},422);ref=b.sha;return J({})}
  if(u.startsWith('commits?')){const o=[];let c=ref,path=dir+'/index.html';while(c){const k=commits.get(c),p=commits.get(k.parents[0]),f=trees.get(k.tree.sha).flat,g=p&&trees.get(p.tree.sha).flat;if(!p||f[path]!==g[path])o.push({sha:c,commit:{author:{date:k.date}}});c=k.parents[0]}return J(o)}
  return J({},404)};
 return{api,log,flat:()=>trees.get(commits.get(ref).tree.sha).flat,blobs,commits,file(p){const s=this.flat()[p];return s&&blobs.get(s)},
  outside(path,bytes){const f={...this.flat(),[path]:putB(bytes)};ref=mkC(nest(f),[ref],new Date().toISOString())}}}
if(typeof module!=='undefined')module.exports=fakeGitHub;
