/* Golden Bag – shared data layer. Built by MT Bokra (Mohamed Tony). */
(function(){
  const KEY='gb1_data_v1', OKEY='gb1_orders_v1';
  const clone=o=>JSON.parse(JSON.stringify(o));
  const GB={
    CATS:{handbag:'هاند باج',crossbody:'كروس',shoulder:'شولدر',tote:'توت',mini:'ميني',clutch:'كلاتش',set:'أطقم',acc:'إكسسوارات'},
    BADGES:{new:'جديد',best:'الأكثر طلبًا',set:'طقم',sale:'عرض',soon:'قريبًا'},
    load(){ try{const s=localStorage.getItem(KEY); if(s) return JSON.parse(s);}catch(e){} return clone(window.GB_DEFAULT); },
    save(d){ localStorage.setItem(KEY,JSON.stringify(d)); },
    reset(){ localStorage.removeItem(KEY); },
    orders(){ try{return JSON.parse(localStorage.getItem(OKEY)||'[]')}catch(e){return []} },
    saveOrders(o){ localStorage.setItem(OKEY,JSON.stringify(o)); },
    money(n){ return (n||n===0)? Number(n).toLocaleString('ar-EG')+' ج.م' : ''; },
    wa(num,text){ return 'https://wa.me/'+String(num).replace(/\D/g,'')+'?text='+encodeURIComponent(text); },
    esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  };

  /* Online mode (Supabase). Off until config.js has a URL and key. */
  const C=window.GB_CONFIG||{}, URL_=(C.supabaseUrl||'').replace(/\/$/,''), AK=C.supabaseKey||'';
  const TK='gb1_admin_session';
  GB.cloud=!!(URL_&&AK);
  const sess=()=>{try{return JSON.parse(sessionStorage.getItem(TK)||'null')}catch(e){return null}};
  async function call(path,opt={},retry=true){
    const s=sess(); const h=Object.assign({apikey:AK,Authorization:'Bearer '+(s?s.access_token:AK),'Content-Type':'application/json'},opt.headers||{});
    const r=await fetch(URL_+path,Object.assign({},opt,{headers:h}));
    if(r.status===401&&s&&retry&&await GB.refresh()) return call(path,opt,false);
    if(!r.ok) throw new Error((await r.text())||r.status);
    return r.status===204?null:r.json().catch(()=>null);
  }
  GB.isAdmin=()=>!!sess();
  GB.login=async(email,password)=>{const r=await fetch(URL_+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:AK,'Content-Type':'application/json'},body:JSON.stringify({email,password})});const j=await r.json();if(!r.ok)throw new Error(j.error_description||j.msg||'login');sessionStorage.setItem(TK,JSON.stringify(j));return j};
  GB.refresh=async()=>{const s=sess();if(!s)return false;try{const r=await fetch(URL_+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:AK,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.refresh_token})});if(!r.ok){sessionStorage.removeItem(TK);return false}sessionStorage.setItem(TK,JSON.stringify(await r.json()));return true}catch(e){return false}};
  GB.logout=()=>sessionStorage.removeItem(TK);
  /* store content: one row (id 1) with the whole catalog */
  GB.pull=async()=>{const r=await call('/rest/v1/store_data?id=eq.1&select=data');return r&&r[0]?r[0].data:null};
  GB.push=d=>call('/rest/v1/store_data?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id:1,data:d,updated_at:new Date().toISOString()})});
  /* orders */
  const row=o=>({id:o.id,date:o.date,name:o.name,phone:o.phone,area:o.area||'',addr:o.addr||'',pay:o.pay||'',note:o.note||'',items:o.items||[],total:o.total||0,status:o.status||'جديد',source:o.source||''});
  GB.addOrder=o=>call('/rest/v1/orders',{method:'POST',keepalive:true,headers:{Prefer:'return=minimal'},body:JSON.stringify(row(o))});
  GB.fetchOrders=()=>call('/rest/v1/orders?select=*&order=date.desc&limit=500');
  GB.setOrderStatus=(id,status)=>call('/rest/v1/orders?id=eq.'+encodeURIComponent(id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({status})});
  window.GB=GB;
})();
