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
  window.GB=GB;
})();
